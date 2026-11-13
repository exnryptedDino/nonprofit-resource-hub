import "server-only";
import { randomUUID } from "node:crypto";
import type { CourseCategory, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireActiveAccount } from "@/server/account";
import { ForbiddenError, NotFoundError, ValidationError } from "@/server/errors";

function publicCourseWhere() {
  return {
    status: "PUBLISHED" as const,
    publishedAt: { lte: new Date() },
  };
}

const courseCardSelect = {
  id: true,
  title: true,
  slug: true,
  description: true,
  level: true,
  category: true,
  targetAudience: true,
  estimatedMinutes: true,
  publishedAt: true,
  featuredImage: { select: { id: true, altText: true, filename: true } },
  modules: {
    orderBy: { position: "asc" as const },
    select: {
      id: true,
      title: true,
      _count: { select: { lessons: true } },
    },
  },
} as const;

const lessonSummarySelect = {
  id: true,
  slug: true,
  title: true,
  summary: true,
  estimatedMinutes: true,
  position: true,
  quiz: { select: { id: true, title: true, passingScore: true } },
} as const;

function publishedRelatedContentWhere() {
  return {
    status: "PUBLISHED" as const,
    deletedAt: null,
    publishedAt: { lte: new Date() },
  };
}

function courseCategory(value: string | undefined): CourseCategory | null {
  const allowed = new Set([
    "STARTING_A_NONPROFIT",
    "NONPROFIT_GOVERNANCE",
    "FINANCIAL_MANAGEMENT",
    "GRANT_WRITING",
    "FUNDRAISING",
    "VOLUNTEER_MANAGEMENT",
    "HUMAN_RESOURCES",
    "NONPROFIT_TECHNOLOGY",
    "LEGAL_AND_COMPLIANCE",
    "ORGANIZATIONAL_GROWTH",
  ]);
  return value && allowed.has(value) ? (value as CourseCategory) : null;
}

function courseLevel(value: string | undefined) {
  return value === "BEGINNER" || value === "INTERMEDIATE" || value === "ADVANCED"
    ? value
    : null;
}

export async function listPublishedCourses(input: {
  q?: string;
  category?: string;
  level?: string;
  page?: string;
}) {
  const q = input.q?.trim().slice(0, 100) ?? "";
  const category = courseCategory(input.category);
  const level = courseLevel(input.level);
  const requestedPage = Number(input.page ?? "1");
  const page = Number.isInteger(requestedPage) && requestedPage > 0
    ? Math.min(requestedPage, 1000)
    : 1;
  const take = 12;
  const where = {
    ...publicCourseWhere(),
    ...(category ? { category } : {}),
    ...(level ? { level } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { description: { contains: q } },
            { targetAudience: { contains: q } },
          ],
        }
      : {}),
  };
  const [rows, total] = await Promise.all([
    prisma.course.findMany({
      where,
      orderBy: [{ publishedAt: "desc" }, { title: "asc" }],
      skip: (page - 1) * take,
      take,
      select: courseCardSelect,
    }),
    prisma.course.count({ where }),
  ]);
  return {
    items: rows.map((course) => ({
      ...course,
      lessonCount: course.modules.reduce(
        (totalLessons, module) => totalLessons + module._count.lessons,
        0,
      ),
    })),
    total,
    page,
    pages: Math.ceil(total / take),
    query: { q, category: category ?? "", level: level ?? "" },
  };
}

export async function listCourseCategoryCounts() {
  const rows = await prisma.course.groupBy({
    by: ["category"],
    where: publicCourseWhere(),
    _count: { _all: true },
  });
  const counts = new Map(rows.map((row) => [row.category, row._count._all]));
  return Object.entries({
    STARTING_A_NONPROFIT: "Starting a Nonprofit",
    NONPROFIT_GOVERNANCE: "Nonprofit Governance",
    FINANCIAL_MANAGEMENT: "Financial Management",
    GRANT_WRITING: "Grant Writing",
    FUNDRAISING: "Fundraising",
    VOLUNTEER_MANAGEMENT: "Volunteer Management",
    HUMAN_RESOURCES: "Human Resources",
    NONPROFIT_TECHNOLOGY: "Nonprofit Technology",
    LEGAL_AND_COMPLIANCE: "Legal and Compliance",
    ORGANIZATIONAL_GROWTH: "Organizational Growth",
  } as const).map(([value, label]) => ({
    value: value as CourseCategory,
    label,
    count: counts.get(value as CourseCategory) ?? 0,
  }));
}

async function courseProgress(
  courseId: string,
  accountId: string | null | undefined,
) {
  const course = await prisma.course.findFirst({
    where: { id: courseId, ...publicCourseWhere() },
    select: {
      id: true,
      certificateEnabled: true,
      modules: {
        orderBy: { position: "asc" },
        select: {
          lessons: {
            orderBy: { position: "asc" },
            select: { id: true, slug: true, title: true },
          },
        },
      },
    },
  });
  if (!course) throw new NotFoundError("Course not found.");
  const lessons = course.modules.flatMap((module) => module.lessons);
  const lessonIds = lessons.map((lesson) => lesson.id);
  const enrollment = accountId
    ? await prisma.courseEnrollment.findUnique({
        where: { userId_courseId: { userId: accountId, courseId } },
        include: {
          certificate: { select: { id: true, certificateNumber: true } },
        },
      })
    : null;
  const completed = accountId
    ? await prisma.courseLessonProgress.findMany({
        where: { userId: accountId, lessonId: { in: lessonIds } },
        select: { lessonId: true },
      })
    : [];
  const completedIds = new Set(completed.map((row) => row.lessonId));
  const completedCount = lessons.filter((lesson) => completedIds.has(lesson.id)).length;
  const resume =
    lessons.find((lesson) => !completedIds.has(lesson.id)) ?? lessons[0] ?? null;
  return {
    lessons,
    lessonIds,
    enrollment,
    completedIds,
    completedCount,
    totalLessons: lessons.length,
    percent: lessons.length === 0 ? 0 : Math.round((completedCount / lessons.length) * 100),
    resumeSlug: resume?.slug ?? null,
  };
}

export async function getPublishedCourse(slug: string, accountId?: string | null) {
  const course = await prisma.course.findFirst({
    where: { slug, ...publicCourseWhere() },
    select: {
      ...courseCardSelect,
      learningObjectives: true,
      certificateEnabled: true,
      modules: {
        orderBy: { position: "asc" },
        select: {
          id: true,
          title: true,
          description: true,
          position: true,
          lessons: {
            orderBy: { position: "asc" },
            select: lessonSummarySelect,
          },
        },
      },
    },
  });
  if (!course) throw new NotFoundError("Course not found.");
  const progress = await courseProgress(course.id, accountId);
  return {
    course,
    progress: {
      ...progress,
      enrollment: progress.enrollment
        ? {
            ...progress.enrollment,
            certificate: progress.enrollment.certificate,
          }
        : null,
    },
  };
}

export async function getLessonForLearning(
  courseSlug: string,
  lessonSlug: string,
  accountId?: string | null,
) {
  const course = await prisma.course.findFirst({
    where: { slug: courseSlug, ...publicCourseWhere() },
    select: {
      id: true,
      title: true,
      slug: true,
      category: true,
      level: true,
      certificateEnabled: true,
      modules: {
        orderBy: { position: "asc" },
        select: {
          id: true,
          title: true,
          position: true,
          lessons: {
            orderBy: { position: "asc" },
            select: {
              ...lessonSummarySelect,
              content: true,
              readingMaterials: true,
              videoUrl: true,
              relatedArticles: {
                where: { content: publishedRelatedContentWhere() },
                orderBy: { position: "asc" },
                select: {
                  content: {
                    select: { id: true, title: true, slug: true, summary: true, type: true },
                  },
                },
              },
              relatedTemplates: {
                where: { download: { status: "PUBLISHED", publishedAt: { lte: new Date() } } },
                orderBy: { position: "asc" },
                select: {
                  download: {
                    select: { id: true, title: true, slug: true, kind: true, description: true },
                  },
                },
              },
              resources: {
                where: { download: { status: "PUBLISHED", publishedAt: { lte: new Date() } } },
                orderBy: { position: "asc" },
                select: {
                  download: {
                    select: { id: true, title: true, slug: true, kind: true, description: true },
                  },
                },
              },
              quiz: {
                select: {
                  id: true,
                  title: true,
                  instructions: true,
                  passingScore: true,
                  questions: {
                    orderBy: { position: "asc" },
                    select: {
                      id: true,
                      prompt: true,
                      position: true,
                      options: {
                        orderBy: { position: "asc" },
                        select: { id: true, text: true },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });
  if (!course) throw new NotFoundError("Course not found.");

  const flatLessons = course.modules.flatMap((module) =>
    module.lessons.map((lesson) => ({
      ...lesson,
      moduleTitle: module.title,
    })),
  );
  const index = flatLessons.findIndex((lesson) => lesson.slug === lessonSlug);
  if (index < 0) throw new NotFoundError("Lesson not found.");
  const lesson = flatLessons[index];
  const previousLesson = flatLessons[index - 1]
    ? {
        slug: flatLessons[index - 1].slug,
        title: flatLessons[index - 1].title,
        moduleTitle: flatLessons[index - 1].moduleTitle,
      }
    : null;
  const nextLesson = flatLessons[index + 1]
    ? {
        slug: flatLessons[index + 1].slug,
        title: flatLessons[index + 1].title,
        moduleTitle: flatLessons[index + 1].moduleTitle,
      }
    : null;

  const enrollment = accountId
    ? await prisma.courseEnrollment.findUnique({
        where: { userId_courseId: { userId: accountId, courseId: course.id } },
        select: { id: true, completedAt: true, certificate: { select: { id: true } } },
      })
    : null;
  const completed = accountId
    ? await prisma.courseLessonProgress.findUnique({
        where: { userId_lessonId: { userId: accountId, lessonId: lesson.id } },
        select: { completedAt: true },
      })
    : null;
  const attempts =
    accountId && lesson.quiz
      ? await prisma.courseQuizAttempt.findMany({
          where: { userId: accountId, quizId: lesson.quiz.id },
          orderBy: [{ score: "desc" }, { createdAt: "desc" }],
          take: 3,
          select: { id: true, score: true, passed: true, createdAt: true },
        })
      : [];
  const progress = await courseProgress(course.id, accountId);

  return {
    course: {
      id: course.id,
      title: course.title,
      slug: course.slug,
      category: course.category,
      level: course.level,
      certificateEnabled: course.certificateEnabled,
    },
    lesson,
    previousLesson,
    nextLesson,
    enrollment,
    completed: Boolean(completed),
    quizAttempts: attempts,
    progress: {
      completedCount: progress.completedCount,
      totalLessons: progress.totalLessons,
      percent: progress.percent,
    },
  };
}

export async function enrollInCourse(accountId: string, courseSlug: string) {
  await requireActiveAccount(accountId);
  const course = await prisma.course.findFirst({
    where: { slug: courseSlug, ...publicCourseWhere() },
    select: { id: true, slug: true },
  });
  if (!course) throw new NotFoundError("Course not found.");
  const enrollment = await prisma.courseEnrollment.upsert({
    where: { userId_courseId: { userId: accountId, courseId: course.id } },
    create: { userId: accountId, courseId: course.id },
    update: {},
  });
  return { enrollment, course };
}

export async function getEnrollment(accountId: string, courseId: string) {
  await requireActiveAccount(accountId);
  const enrollment = await prisma.courseEnrollment.findUnique({
    where: { userId_courseId: { userId: accountId, courseId } },
    select: { id: true, completedAt: true },
  });
  return enrollment;
}

async function completionForCourse(
  tx: Prisma.TransactionClient,
  accountId: string,
  courseId: string,
) {
  const [lessons, enrollment, account, course, existingCertificate] = await Promise.all([
    tx.courseLesson.findMany({
      where: { module: { courseId } },
      select: { id: true, quiz: { select: { id: true } } },
    }),
    tx.courseEnrollment.findUnique({
      where: { userId_courseId: { userId: accountId, courseId } },
    }),
    tx.user.findUnique({ where: { id: accountId }, select: { name: true } }),
    tx.course.findUnique({
      where: { id: courseId },
      select: { certificateEnabled: true, title: true },
    }),
    tx.courseCertificate.findUnique({
      where: { userId_courseId: { userId: accountId, courseId } },
    }),
  ]);
  if (!enrollment || !account || !course || lessons.length === 0) return null;
  const lessonIds = lessons.map((lesson) => lesson.id);
  const completed = await tx.courseLessonProgress.count({
    where: { userId: accountId, lessonId: { in: lessonIds } },
  });
  if (completed < lessons.length) return null;
  const quizIds = lessons
    .map((lesson) => lesson.quiz?.id)
    .filter((id): id is string => Boolean(id));
  if (quizIds.length > 0) {
    const passed = await tx.courseQuizAttempt.groupBy({
      by: ["quizId"],
      where: { userId: accountId, quizId: { in: quizIds }, passed: true },
    });
    if (passed.length < quizIds.length) return null;
  }

  const completedAt = enrollment.completedAt ?? new Date();
  await tx.courseEnrollment.update({
    where: { id: enrollment.id },
    data: { completedAt },
  });
  if (!course.certificateEnabled || existingCertificate) return existingCertificate;

  const certificateNumber = `NRH-${new Date().getUTCFullYear()}-${randomUUID()
    .replace(/-/g, "")
    .slice(0, 10)
    .toUpperCase()}`;
  return tx.courseCertificate.create({
    data: {
      certificateNumber,
      userId: accountId,
      courseId,
      enrollmentId: enrollment.id,
      recipientName: account.name,
      courseTitle: course.title,
    },
  });
}

export async function setLessonComplete(
  accountId: string,
  lessonId: string,
  completed: boolean,
) {
  await requireActiveAccount(accountId);
  const lesson = await prisma.courseLesson.findFirst({
    where: { id: lessonId, module: { course: publicCourseWhere() } },
    select: { id: true, module: { select: { courseId: true } } },
  });
  if (!lesson) throw new NotFoundError("Lesson not found.");
  const enrollment = await prisma.courseEnrollment.findUnique({
    where: { userId_courseId: { userId: accountId, courseId: lesson.module.courseId } },
  });
  if (!enrollment) throw new ValidationError("Enroll in this course before tracking progress.");

  if (!completed) {
    await prisma.courseLessonProgress.deleteMany({
      where: { userId: accountId, lessonId },
    });
    return { completed: false, certificateId: null as string | null };
  }

  await prisma.courseLessonProgress.upsert({
    where: { userId_lessonId: { userId: accountId, lessonId } },
    create: { userId: accountId, lessonId },
    update: {},
  });
  const certificate = await prisma.$transaction(async (tx) =>
    completionForCourse(tx, accountId, lesson.module.courseId),
  );
  return {
    completed: true,
    certificateId: certificate?.id ?? null,
  };
}

export async function submitQuizAttempt(
  accountId: string,
  quizId: string,
  answers: Record<string, string>,
) {
  await requireActiveAccount(accountId);
  const quiz = await prisma.courseQuiz.findFirst({
    where: {
      id: quizId,
      lesson: { module: { course: { ...publicCourseWhere() } } },
    },
    select: {
      id: true,
      passingScore: true,
      lesson: { select: { module: { select: { courseId: true } } } },
      questions: {
        orderBy: { position: "asc" },
        select: {
          id: true,
          prompt: true,
          explanation: true,
          options: { select: { id: true, text: true, isCorrect: true } },
        },
      },
    },
  });
  if (!quiz) throw new NotFoundError("Knowledge check not found.");
  const enrollment = await prisma.courseEnrollment.findUnique({
    where: {
      userId_courseId: {
        userId: accountId,
        courseId: quiz.lesson.module.courseId,
      },
    },
  });
  if (!enrollment) throw new ValidationError("Enroll in this course before taking the knowledge check.");

  let correctCount = 0;
  for (const question of quiz.questions) {
    const answerId = answers[question.id];
    const selected = question.options.find((option) => option.id === answerId);
    if (!selected) {
      throw new ValidationError("Answer every question before submitting the knowledge check.");
    }
    if (selected.isCorrect) correctCount += 1;
  }
  const score = quiz.questions.length === 0
    ? 0
    : Math.round((correctCount / quiz.questions.length) * 100);
  const passed = score >= quiz.passingScore;
  const attempt = await prisma.courseQuizAttempt.create({
    data: {
      quizId: quiz.id,
      userId: accountId,
      score,
      passed,
      answersJson: JSON.stringify(answers),
    },
    select: { id: true, score: true, passed: true, createdAt: true },
  });
  let certificateId: string | null = null;
  if (passed) {
    const certificate = await prisma.$transaction(async (tx) =>
      completionForCourse(tx, accountId, quiz.lesson.module.courseId),
    );
    certificateId = certificate?.id ?? null;
  }
  return {
    attempt,
    score,
    passed,
    correctCount,
    total: quiz.questions.length,
    certificateId,
  };
}

export async function getCertificateForUser(accountId: string, certificateId: string) {
  await requireActiveAccount(accountId);
  const certificate = await prisma.courseCertificate.findFirst({
    where: { id: certificateId, userId: accountId },
    select: {
      id: true,
      certificateNumber: true,
      recipientName: true,
      courseTitle: true,
      issuedAt: true,
      course: { select: { slug: true } },
    },
  });
  if (!certificate) throw new NotFoundError("Certificate not found.");
  return certificate;
}

export async function listMyLearning(accountId: string) {
  await requireActiveAccount(accountId);
  const enrollments = await prisma.courseEnrollment.findMany({
    where: { userId: accountId },
    orderBy: { enrolledAt: "desc" },
    select: {
      id: true,
      enrolledAt: true,
      completedAt: true,
      certificate: {
        select: { id: true, certificateNumber: true, issuedAt: true },
      },
      course: {
        select: {
          id: true,
          title: true,
          slug: true,
          category: true,
          level: true,
          estimatedMinutes: true,
          featuredImage: { select: { id: true } },
          modules: {
            orderBy: { position: "asc" },
            select: {
              lessons: {
                orderBy: { position: "asc" },
                select: { id: true, slug: true, title: true },
              },
            },
          },
        },
      },
    },
  });
  const lessonIds = enrollments.flatMap((enrollment) =>
    enrollment.course.modules.flatMap((module) => module.lessons.map((lesson) => lesson.id)),
  );
  const completed = lessonIds.length
    ? await prisma.courseLessonProgress.findMany({
        where: { userId: accountId, lessonId: { in: lessonIds } },
        select: { lessonId: true },
      })
    : [];
  const completedIds = new Set(completed.map((row) => row.lessonId));
  const items = enrollments.map((enrollment) => {
    const lessons = enrollment.course.modules.flatMap((module) => module.lessons);
    const completedCount = lessons.filter((lesson) => completedIds.has(lesson.id)).length;
    const resume = lessons.find((lesson) => !completedIds.has(lesson.id)) ?? lessons[0] ?? null;
    return {
      ...enrollment,
      lessons,
      completedCount,
      totalLessons: lessons.length,
      percent: lessons.length === 0 ? 0 : Math.round((completedCount / lessons.length) * 100),
      resumeSlug: resume?.slug ?? null,
    };
  });
  const certificates = await prisma.courseCertificate.findMany({
    where: { userId: accountId },
    orderBy: { issuedAt: "desc" },
    select: {
      id: true,
      certificateNumber: true,
      courseTitle: true,
      issuedAt: true,
      course: { select: { slug: true } },
    },
  });
  return {
    items,
    certificates,
    activeCount: items.filter((item) => !item.completedAt).length,
    completedCount: items.filter((item) => item.completedAt).length,
  };
}

export async function requireCourseCompletion(accountId: string, courseId: string) {
  await requireActiveAccount(accountId);
  return prisma.courseCertificate.findFirst({
    where: { userId: accountId, courseId },
    select: { id: true },
  });
}

export async function assertPublishedCourse(accountId: string, courseId: string) {
  await requireActiveAccount(accountId);
  const course = await prisma.course.findFirst({
    where: { id: courseId, ...publicCourseWhere() },
    select: { id: true },
  });
  if (!course) throw new ForbiddenError("That course is not available.");
}
