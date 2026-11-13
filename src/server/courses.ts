import "server-only";
import type { Prisma } from "@prisma/client";
import { z } from "zod";
import type { courseInputSchema, COURSE_LEVELS } from "@/lib/cms-schemas";
import { COURSE_CATEGORY_VALUES } from "@/lib/learning/constants";
import type { LessonInput, QuizInput } from "@/lib/learning/schemas";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";
import type { Actor } from "@/server/authorization";
import { requireCapability } from "@/server/authorization";
import { writeAudit } from "@/server/audit";
import { NotFoundError, ValidationError } from "@/server/errors";

async function uniqueSlug(desired: string, excludeId?: string) {
  const base = slugify(desired);
  let candidate = base;
  let suffix = 2;
  for (;;) {
    const found = await prisma.course.findFirst({
      where: { slug: candidate, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { id: true },
    });
    if (!found) return candidate;
    candidate = `${base.slice(0, 95)}-${suffix++}`;
  }
}

async function uniqueLessonSlug(desired: string, excludeId?: string) {
  const base = slugify(desired);
  let candidate = base;
  let suffix = 2;
  for (;;) {
    const found = await prisma.courseLesson.findFirst({
      where: { slug: candidate, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { id: true },
    });
    if (!found) return candidate;
    candidate = `${base.slice(0, 90)}-${suffix++}`;
  }
}

async function requireCourseForPublish(courseId: string) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: {
      title: true,
      category: true,
      modules: {
        select: {
          id: true,
          lessons: { select: { id: true } },
        },
      },
    },
  });
  if (!course) throw new NotFoundError("Course not found.");
  if (course.modules.length === 0) {
    throw new ValidationError("Add at least one module before publishing this course.");
  }
  if (course.modules.some((module) => module.lessons.length === 0)) {
    throw new ValidationError(
      "Every module needs at least one lesson before this course can be published.",
    );
  }
  return course;
}

export async function listCourses(
  actor: Actor,
  options?: { q?: string; status?: string; category?: string },
) {
  await requireCapability(actor, "courses.manage");
  const search = options?.q?.trim();
  const parsedStatus = z
    .enum(["DRAFT", "PUBLISHED", "ARCHIVED"])
    .safeParse(options?.status);
  const parsedCategory = z.enum(COURSE_CATEGORY_VALUES).safeParse(options?.category);
  const where: Prisma.CourseWhereInput = {
    ...(parsedStatus.success ? { status: parsedStatus.data } : {}),
    ...(parsedCategory.success ? { category: parsedCategory.data } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search } },
            { description: { contains: search } },
          ],
        }
      : {}),
  };
  return prisma.course.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    take: 200,
    include: {
      createdBy: { select: { name: true } },
      featuredImage: { select: { id: true, filename: true } },
      _count: { select: { modules: true, enrollments: true, certificates: true } },
    },
  });
}

export async function getCourse(id: string) {
  const course = await prisma.course.findUnique({
    where: { id },
    include: {
      featuredImage: true,
      createdBy: true,
      modules: {
        orderBy: { position: "asc" },
        include: {
          lessons: {
            orderBy: { position: "asc" },
            include: {
              quiz: {
                include: {
                  questions: {
                    orderBy: { position: "asc" },
                    include: {
                      options: { orderBy: { position: "asc" } },
                    },
                  },
                },
              },
              _count: { select: { progress: true } },
              relatedArticles: { include: { content: { select: { id: true, title: true, slug: true } } } },
              relatedTemplates: { include: { download: { select: { id: true, title: true, slug: true } } } },
              resources: { include: { download: { select: { id: true, title: true, slug: true } } } },
            },
          },
        },
      },
    },
  });
  if (!course) throw new NotFoundError("Course not found.");
  return course;
}

export async function createCourse(
  actor: Actor,
  input: z.infer<typeof courseInputSchema>,
  featuredImageId?: string | null,
) {
  await requireCapability(actor, "courses.manage");
  if (input.status === "PUBLISHED") {
    throw new ValidationError(
      "Create the course as a draft, then add modules and lessons before publishing it.",
    );
  }
  const course = await prisma.course.create({
    data: {
      title: input.title.trim(),
      slug: await uniqueSlug(input.slug || input.title),
      description: input.description.trim(),
      level: input.level,
      category: input.category,
      targetAudience: input.targetAudience.trim(),
      learningObjectives: input.learningObjectives.trim(),
      estimatedMinutes: input.estimatedMinutes,
      certificateEnabled: input.certificateEnabled,
      featuredImageId: featuredImageId ?? null,
      status: input.status,
      publishedAt: null,
      createdById: actor.id,
    },
  });
  await writeAudit({
    actor,
    action: "course.create",
    entityType: "Course",
    entityId: course.id,
    summary: `Created course “${course.title}” (${course.status}).`,
  });
  return course;
}

export async function updateCourse(
  actor: Actor,
  id: string,
  input: z.infer<typeof courseInputSchema>,
  featuredImageId?: string | null,
  removeFeaturedImage = false,
) {
  await requireCapability(actor, "courses.manage");
  const existing = await getCourse(id);
  if (input.status === "PUBLISHED") await requireCourseForPublish(id);
  const course = await prisma.course.update({
    where: { id },
    data: {
      title: input.title.trim(),
      slug:
        input.slug && input.slug !== existing.slug
          ? await uniqueSlug(input.slug, id)
          : existing.slug,
      description: input.description.trim(),
      level: input.level,
      category: input.category,
      targetAudience: input.targetAudience.trim(),
      learningObjectives: input.learningObjectives.trim(),
      estimatedMinutes: input.estimatedMinutes,
      certificateEnabled: input.certificateEnabled,
      featuredImageId: removeFeaturedImage
        ? null
        : featuredImageId ?? existing.featuredImageId,
      status: input.status,
      publishedAt:
        input.status === "PUBLISHED"
          ? (existing.publishedAt ?? new Date())
          : null,
    },
  });
  await writeAudit({
    actor,
    action: input.status === "PUBLISHED" ? "course.publish" : "course.update",
    entityType: "Course",
    entityId: id,
    summary:
      input.status === "PUBLISHED"
        ? `Published course “${course.title}”.`
        : `Updated course “${course.title}”.`,
  });
  return course;
}

export async function deleteCourse(actor: Actor, id: string) {
  await requireCapability(actor, "courses.manage");
  const course = await getCourse(id);
  await prisma.course.delete({ where: { id } });
  await writeAudit({
    actor,
    action: "course.delete",
    entityType: "Course",
    entityId: id,
    summary: `Deleted course “${course.title}”.`,
  });
}

export async function addCourseModule(
  actor: Actor,
  courseId: string,
  title: string,
  description: string,
) {
  await requireCapability(actor, "courses.manage");
  await getCourse(courseId);
  const trimmedTitle = title.trim();
  if (trimmedTitle.length < 3) {
    throw new ValidationError("Module title must be at least 3 characters.");
  }
  const last = await prisma.courseModule.findFirst({
    where: { courseId },
    orderBy: { position: "desc" },
    select: { position: true },
  });
  const created = await prisma.courseModule.create({
    data: {
      courseId,
      title: trimmedTitle.slice(0, 160),
      description: description.trim().slice(0, 2_000) || null,
      position: (last?.position ?? 0) + 1,
    },
  });
  await writeAudit({
    actor,
    action: "course.module.create",
    entityType: "CourseModule",
    entityId: created.id,
    summary: `Added module “${created.title}”.`,
  });
  return created;
}

export async function updateCourseModule(
  actor: Actor,
  moduleId: string,
  input: { title: string; description: string; position: number },
) {
  await requireCapability(actor, "courses.manage");
  const existing = await prisma.courseModule.findUnique({
    where: { id: moduleId },
    include: { course: { select: { title: true } } },
  });
  if (!existing) throw new NotFoundError("Module not found.");
  const title = input.title.trim();
  if (title.length < 3) throw new ValidationError("Module title must be at least 3 characters.");
  const updated = await prisma.courseModule.update({
    where: { id: moduleId },
    data: {
      title: title.slice(0, 160),
      description: input.description.trim().slice(0, 2_000) || null,
      position: Math.max(0, input.position),
    },
  });
  await writeAudit({
    actor,
    action: "course.module.update",
    entityType: "CourseModule",
    entityId: moduleId,
    summary: `Updated module “${updated.title}” in “${existing.course.title}”.`,
  });
  return updated;
}

export async function deleteCourseModule(actor: Actor, moduleId: string) {
  await requireCapability(actor, "courses.manage");
  const existingModule = await prisma.courseModule.findUnique({
    where: { id: moduleId },
    include: { course: { select: { id: true, title: true } } },
  });
  if (!existingModule) throw new NotFoundError("Module not found.");
  await prisma.courseModule.delete({ where: { id: moduleId } });
  await writeAudit({
    actor,
    action: "course.module.delete",
    entityType: "CourseModule",
    entityId: moduleId,
    summary: `Removed module “${existingModule.title}” from “${existingModule.course.title}”.`,
  });
}

async function resolveLessonRelations(input: LessonInput) {
  const articleIds = [...new Set(input.relatedArticleIds)];
  const templateIds = [...new Set(input.relatedTemplateIds)];
  const resourceIds = [...new Set(input.resourceIds)];
  const [articles, templates, resources] = await Promise.all([
    prisma.content.findMany({
      where: { id: { in: articleIds }, deletedAt: null },
      select: { id: true },
    }),
    prisma.downloadAsset.findMany({
      where: { id: { in: templateIds }, status: "PUBLISHED" },
      select: { id: true },
    }),
    prisma.downloadAsset.findMany({
      where: { id: { in: resourceIds }, status: "PUBLISHED" },
      select: { id: true },
    }),
  ]);
  if (articles.length !== articleIds.length) {
    throw new ValidationError("One or more related articles could not be found.");
  }
  if (templates.length !== templateIds.length) {
    throw new ValidationError("One or more related templates are not published.");
  }
  if (resources.length !== resourceIds.length) {
    throw new ValidationError("One or more downloadable resources are not published.");
  }
  return { articleIds, templateIds, resourceIds };
}

function relationCreate(input: Awaited<ReturnType<typeof resolveLessonRelations>>) {
  return {
    relatedArticles: {
      create: input.articleIds.map((contentId, index) => ({
        content: { connect: { id: contentId } },
        position: index,
      })),
    },
    relatedTemplates: {
      create: input.templateIds.map((downloadId, index) => ({
        download: { connect: { id: downloadId } },
        position: index,
      })),
    },
    resources: {
      create: input.resourceIds.map((downloadId, index) => ({
        download: { connect: { id: downloadId } },
        position: index,
      })),
    },
  };
}

function relationUpdate(input: Awaited<ReturnType<typeof resolveLessonRelations>>) {
  return {
    relatedArticles: {
      deleteMany: {},
      create: input.articleIds.map((contentId, index) => ({
        content: { connect: { id: contentId } },
        position: index,
      })),
    },
    relatedTemplates: {
      deleteMany: {},
      create: input.templateIds.map((downloadId, index) => ({
        download: { connect: { id: downloadId } },
        position: index,
      })),
    },
    resources: {
      deleteMany: {},
      create: input.resourceIds.map((downloadId, index) => ({
        download: { connect: { id: downloadId } },
        position: index,
      })),
    },
  };
}

export async function addCourseLesson(
  actor: Actor,
  courseId: string,
  input: LessonInput,
) {
  await requireCapability(actor, "courses.manage");
  const courseModule = await prisma.courseModule.findFirst({
    where: { id: input.moduleId, courseId },
    select: { id: true, course: { select: { title: true } } },
  });
  if (!courseModule) throw new NotFoundError("That module does not belong to this course.");
  const relations = await resolveLessonRelations(input);
  const lesson = await prisma.courseLesson.create({
    data: {
      moduleId: courseModule.id,
      slug: await uniqueLessonSlug(input.slug || input.title),
      title: input.title.trim(),
      summary: input.summary.trim(),
      content: input.content,
      readingMaterials: input.readingMaterials,
      videoUrl: input.videoUrl.trim() || null,
      estimatedMinutes: input.estimatedMinutes,
      position: input.position,
      relatedArticles: relationCreate(relations).relatedArticles,
      relatedTemplates: relationCreate(relations).relatedTemplates,
      resources: relationCreate(relations).resources,
    },
  });
  await writeAudit({
    actor,
    action: "course.lesson.create",
    entityType: "CourseLesson",
    entityId: lesson.id,
    summary: `Added lesson “${lesson.title}” to “${courseModule.course.title}”.`,
  });
  return lesson;
}

export async function updateCourseLesson(
  actor: Actor,
  lessonId: string,
  courseId: string,
  input: LessonInput,
) {
  await requireCapability(actor, "courses.manage");
  const existing = await prisma.courseLesson.findFirst({
    where: { id: lessonId, module: { courseId } },
    select: { id: true, slug: true, moduleId: true, module: { select: { course: { select: { title: true } } } } },
  });
  if (!existing) throw new NotFoundError("Lesson not found in this course.");
  const courseModule = await prisma.courseModule.findFirst({
    where: { id: input.moduleId, courseId },
    select: { id: true },
  });
  if (!courseModule) throw new NotFoundError("That module does not belong to this course.");
  const relations = await resolveLessonRelations(input);
  const lesson = await prisma.courseLesson.update({
    where: { id: lessonId },
    data: {
      moduleId: courseModule.id,
      slug:
        input.slug && input.slug !== existing.slug
          ? await uniqueLessonSlug(input.slug, lessonId)
          : existing.slug,
      title: input.title.trim(),
      summary: input.summary.trim(),
      content: input.content,
      readingMaterials: input.readingMaterials,
      videoUrl: input.videoUrl.trim() || null,
      estimatedMinutes: input.estimatedMinutes,
      position: input.position,
      relatedArticles: relationUpdate(relations).relatedArticles,
      relatedTemplates: relationUpdate(relations).relatedTemplates,
      resources: relationUpdate(relations).resources,
    },
  });
  await writeAudit({
    actor,
    action: "course.lesson.update",
    entityType: "CourseLesson",
    entityId: lesson.id,
    summary: `Updated lesson “${lesson.title}” in “${existing.module.course.title}”.`,
  });
  return lesson;
}

export async function deleteCourseLesson(actor: Actor, lessonId: string) {
  await requireCapability(actor, "courses.manage");
  const lesson = await prisma.courseLesson.findUnique({
    where: { id: lessonId },
    include: { module: { select: { course: { select: { title: true } } } } },
  });
  if (!lesson) throw new NotFoundError("Lesson not found.");
  await prisma.courseLesson.delete({ where: { id: lessonId } });
  await writeAudit({
    actor,
    action: "course.lesson.delete",
    entityType: "CourseLesson",
    entityId: lessonId,
    summary: `Deleted lesson “${lesson.title}” from “${lesson.module.course.title}”.`,
  });
}

export async function getLessonForAdmin(courseId: string, lessonId: string) {
  const lesson = await prisma.courseLesson.findFirst({
    where: { id: lessonId, module: { courseId } },
    include: {
      module: { select: { id: true, title: true } },
      quiz: {
        include: {
          questions: {
            orderBy: { position: "asc" },
            include: { options: { orderBy: { position: "asc" } } },
          },
        },
      },
      relatedArticles: { include: { content: { select: { id: true, title: true, slug: true } } } },
      relatedTemplates: { include: { download: { select: { id: true, title: true, slug: true } } } },
      resources: { include: { download: { select: { id: true, title: true, slug: true } } } },
    },
  });
  if (!lesson) throw new NotFoundError("Lesson not found.");
  return lesson;
}

export async function saveCourseQuiz(
  actor: Actor,
  courseId: string,
  lessonId: string,
  input: QuizInput,
) {
  await requireCapability(actor, "courses.manage");
  const lesson = await prisma.courseLesson.findFirst({
    where: { id: lessonId, module: { courseId } },
    select: { id: true, title: true, quiz: { select: { id: true } } },
  });
  if (!lesson) throw new NotFoundError("Lesson not found in this course.");

  const quiz = await prisma.$transaction(async (tx) => {
    if (lesson.quiz) {
      await tx.courseQuizAttempt.deleteMany({ where: { quizId: lesson.quiz.id } });
      await tx.courseQuizQuestion.deleteMany({ where: { quizId: lesson.quiz.id } });
      await tx.courseQuiz.update({
        where: { id: lesson.quiz.id },
        data: {
          title: input.title,
          instructions: input.instructions,
          passingScore: input.passingScore,
        },
      });
      const existing = await tx.courseQuiz.findUniqueOrThrow({
        where: { id: lesson.quiz.id },
      });
      await createQuestions(tx, existing.id, input);
      return existing;
    }
    const created = await tx.courseQuiz.create({
      data: {
        lessonId,
        title: input.title,
        instructions: input.instructions,
        passingScore: input.passingScore,
      },
    });
    await createQuestions(tx, created.id, input);
    return created;
  });

  await writeAudit({
    actor,
    action: "course.quiz.save",
    entityType: "CourseQuiz",
    entityId: quiz.id,
    summary: `Saved knowledge check for lesson “${lesson.title}”.`,
  });
  return quiz;
}

async function createQuestions(
  tx: Prisma.TransactionClient,
  quizId: string,
  input: QuizInput,
) {
  for (const [questionIndex, question] of input.questions.entries()) {
    await tx.courseQuizQuestion.create({
      data: {
        quizId,
        prompt: question.prompt,
        explanation: question.explanation || null,
        position: questionIndex,
        options: {
          create: question.options.map((option, optionIndex) => ({
            text: option.text,
            isCorrect: option.isCorrect,
            position: optionIndex,
          })),
        },
      },
    });
  }
}

export async function deleteCourseQuiz(actor: Actor, courseId: string, lessonId: string) {
  await requireCapability(actor, "courses.manage");
  const quiz = await prisma.courseQuiz.findFirst({
    where: { lessonId, lesson: { module: { courseId } } },
    select: { id: true, lesson: { select: { title: true } } },
  });
  if (!quiz) throw new NotFoundError("Knowledge check not found.");
  await prisma.courseQuiz.delete({ where: { id: quiz.id } });
  await writeAudit({
    actor,
    action: "course.quiz.delete",
    entityType: "CourseQuiz",
    entityId: quiz.id,
    summary: `Deleted knowledge check from “${quiz.lesson.title}”.`,
  });
}

export async function listLearningFormOptions() {
  const [articles, downloads] = await Promise.all([
    prisma.content.findMany({
      where: { status: "PUBLISHED", deletedAt: null, publishedAt: { lte: new Date() } },
      orderBy: { title: "asc" },
      select: { id: true, title: true, slug: true, type: true },
    }),
    prisma.downloadAsset.findMany({
      where: { status: "PUBLISHED", publishedAt: { lte: new Date() } },
      orderBy: { title: "asc" },
      select: { id: true, title: true, kind: true },
    }),
  ]);
  return { articles, downloads };
}

export async function listCourseCompletionSummary(actor: Actor) {
  await requireCapability(actor, "courses.manage");
  const [courses, completed] = await Promise.all([
    prisma.course.findMany({
      orderBy: [{ status: "asc" }, { title: "asc" }],
      take: 200,
      select: {
        id: true,
        title: true,
        status: true,
        category: true,
        _count: { select: { enrollments: true, certificates: true } },
      },
    }),
    prisma.courseEnrollment.groupBy({
      by: ["courseId"],
      where: { completedAt: { not: null } },
      _count: { _all: true },
    }),
  ]);
  const completedByCourse = new Map(completed.map((row) => [row.courseId, row._count._all]));
  return courses.map((course) => ({
    ...course,
    completedEnrollments: completedByCourse.get(course.id) ?? 0,
  }));
}

type RecentEnrollmentBase = Prisma.CourseEnrollmentGetPayload<{
  select: {
    id: true;
    enrolledAt: true;
    completedAt: true;
    certificate: { select: { id: true; certificateNumber: true } };
    course: { select: { title: true; slug: true; status: true } };
  };
}>;

export type RecentCourseEnrollment = RecentEnrollmentBase & {
  user?: { name: string; email: string };
};

export async function listRecentCourseEnrollments(
  actor: Actor,
  options: { limit?: number; includeIdentity?: boolean } = {},
): Promise<RecentCourseEnrollment[]> {
  await requireCapability(actor, "courses.manage");
  const { limit = 50, includeIdentity = false } = options;
  const select = {
    id: true,
    enrolledAt: true,
    completedAt: true,
    certificate: { select: { id: true, certificateNumber: true } },
    course: { select: { title: true, slug: true, status: true } },
  } as const;

  if (!includeIdentity) {
    return prisma.courseEnrollment.findMany({
      orderBy: { enrolledAt: "desc" },
      take: limit,
      select,
    });
  }

  return prisma.courseEnrollment.findMany({
    orderBy: { enrolledAt: "desc" },
    take: limit,
    select: {
      ...select,
      user: { select: { name: true, email: true } },
    },
  });
}

export const COURSE_LEVEL_VALUES = [
  "BEGINNER",
  "INTERMEDIATE",
  "ADVANCED",
] as const satisfies readonly (typeof COURSE_LEVELS)[number][];
