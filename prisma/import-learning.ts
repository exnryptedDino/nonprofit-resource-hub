import { PrismaClient } from "@prisma/client";
import { PHASE10_COURSES, validateLearningCatalog } from "./learning/courses";

const prisma = new PrismaClient();
const PUBLISHED_AT = new Date("2026-11-12T00:00:00.000Z");

async function main() {
  const errors = validateLearningCatalog();
  if (errors.length > 0) {
    throw new Error(`Learning catalog validation failed:\n- ${errors.join("\n- ")}`);
  }

  const actor =
    (await prisma.user.findFirst({ where: { role: "ADMIN" }, orderBy: { createdAt: "asc" } })) ??
    (await prisma.user.findFirst({ orderBy: { createdAt: "asc" } }));
  if (!actor) {
    throw new Error("No user exists to attribute the learning catalog import to.");
  }

  const articleSlugs = Array.from(
    new Set(
      PHASE10_COURSES.flatMap((course) =>
        course.modules.flatMap((module) =>
          module.lessons.flatMap((lesson) => lesson.relatedArticleSlugs ?? []),
        ),
      ),
    ),
  );
  const templateSlugs = Array.from(
    new Set(
      PHASE10_COURSES.flatMap((course) =>
        course.modules.flatMap((module) =>
          module.lessons.flatMap((lesson) => lesson.relatedTemplateSlugs ?? []),
        ),
      ),
    ),
  );

  const [articles, templates] = await Promise.all([
    prisma.content.findMany({
      where: {
        slug: { in: articleSlugs },
        status: "PUBLISHED",
        deletedAt: null,
      },
      select: { id: true, slug: true },
    }),
    prisma.downloadAsset.findMany({
      where: { slug: { in: templateSlugs }, status: "PUBLISHED" },
      select: { id: true, slug: true },
    }),
  ]);
  const articleBySlug = new Map(articles.map((row) => [row.slug, row.id]));
  const templateBySlug = new Map(templates.map((row) => [row.slug, row.id]));
  const missingArticles = articleSlugs.filter((slug) => !articleBySlug.has(slug));
  const missingTemplates = templateSlugs.filter((slug) => !templateBySlug.has(slug));

  let createdCourses = 0;
  let updatedCourses = 0;
  let createdLessons = 0;
  let updatedLessons = 0;
  let createdQuizzes = 0;

  for (const seed of PHASE10_COURSES) {
    const existing = await prisma.course.findUnique({ where: { slug: seed.slug } });
    const course = await prisma.course.upsert({
      where: { slug: seed.slug },
      create: {
        title: seed.title,
        slug: seed.slug,
        description: seed.description,
        category: seed.category,
        level: seed.level,
        targetAudience: seed.targetAudience,
        learningObjectives: seed.learningObjectives.join("\n"),
        estimatedMinutes: seed.estimatedMinutes,
        certificateEnabled: true,
        status: "PUBLISHED",
        publishedAt: PUBLISHED_AT,
        createdById: actor.id,
      },
      update: {
        title: seed.title,
        description: seed.description,
        category: seed.category,
        level: seed.level,
        targetAudience: seed.targetAudience,
        learningObjectives: seed.learningObjectives.join("\n"),
        estimatedMinutes: seed.estimatedMinutes,
        certificateEnabled: true,
        status: "PUBLISHED",
        publishedAt: existing?.publishedAt ?? PUBLISHED_AT,
      },
    });
    if (existing) updatedCourses += 1;
    else createdCourses += 1;

    const existingModules = await prisma.courseModule.findMany({
      where: { courseId: course.id },
      orderBy: { position: "asc" },
    });

    for (const [moduleIndex, moduleSeed] of seed.modules.entries()) {
      let moduleRecord = existingModules.find((row) => row.title === moduleSeed.title);
      if (moduleRecord) {
        moduleRecord = await prisma.courseModule.update({
          where: { id: moduleRecord.id },
          data: {
            description: moduleSeed.description,
            position: moduleIndex + 1,
          },
        });
      } else {
        moduleRecord = await prisma.courseModule.create({
          data: {
            courseId: course.id,
            title: moduleSeed.title,
            description: moduleSeed.description,
            position: moduleIndex + 1,
          },
        });
      }

      for (const [lessonIndex, lessonSeed] of moduleSeed.lessons.entries()) {
        const existingLesson = await prisma.courseLesson.findUnique({
          where: { slug: lessonSeed.slug },
          include: { module: { select: { courseId: true } } },
        });
        if (existingLesson && existingLesson.module.courseId !== course.id) {
          throw new Error(
            `Lesson ${lessonSeed.slug} already belongs to a different course.`,
          );
        }

        const articleLinks = (lessonSeed.relatedArticleSlugs ?? [])
          .map((slug) => articleBySlug.get(slug))
          .filter((id): id is string => Boolean(id));
        const templateLinks = (lessonSeed.relatedTemplateSlugs ?? [])
          .map((slug) => templateBySlug.get(slug))
          .filter((id): id is string => Boolean(id));

        let lesson;
        if (existingLesson) {
          lesson = await prisma.courseLesson.update({
            where: { id: existingLesson.id },
            data: {
              moduleId: moduleRecord.id,
              title: lessonSeed.title,
              summary: lessonSeed.summary,
              content: lessonSeed.content,
              readingMaterials: lessonSeed.readingMaterials ?? "",
              videoUrl: null,
              estimatedMinutes: lessonSeed.estimatedMinutes,
              position: lessonIndex + 1,
            },
          });
          updatedLessons += 1;
        } else {
          lesson = await prisma.courseLesson.create({
            data: {
              moduleId: moduleRecord.id,
              slug: lessonSeed.slug,
              title: lessonSeed.title,
              summary: lessonSeed.summary,
              content: lessonSeed.content,
              readingMaterials: lessonSeed.readingMaterials ?? "",
              estimatedMinutes: lessonSeed.estimatedMinutes,
              position: lessonIndex + 1,
            },
          });
          createdLessons += 1;
        }

        await prisma.$transaction([
          prisma.courseLessonArticle.deleteMany({ where: { lessonId: lesson.id } }),
          prisma.courseLessonTemplate.deleteMany({ where: { lessonId: lesson.id } }),
          prisma.courseLessonArticle.createMany({
            data: articleLinks.map((contentId, position) => ({
              lessonId: lesson.id,
              contentId,
              position,
            })),
          }),
          prisma.courseLessonTemplate.createMany({
            data: templateLinks.map((downloadId, position) => ({
              lessonId: lesson.id,
              downloadId,
              position,
            })),
          }),
        ]);

        if (lessonSeed.quiz) {
          const existingQuiz = await prisma.courseQuiz.findUnique({
            where: { lessonId: lesson.id },
            select: { id: true },
          });
          if (!existingQuiz) {
            await prisma.courseQuiz.create({
              data: {
                lessonId: lesson.id,
                title: lessonSeed.quiz.title,
                instructions: lessonSeed.quiz.instructions,
                passingScore: lessonSeed.quiz.passingScore,
                questions: {
                  create: lessonSeed.quiz.questions.map((question, questionIndex) => ({
                    prompt: question.prompt,
                    explanation: question.explanation,
                    position: questionIndex,
                    options: {
                      create: question.options.map((option, optionIndex) => ({
                        text: option.text,
                        isCorrect: Boolean(option.correct),
                        position: optionIndex,
                      })),
                    },
                  })),
                },
              },
            });
            createdQuizzes += 1;
          }
        }
      }
    }

    await prisma.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        actorEmail: actor.email,
        action: existing ? "course.import.update" : "course.import.create",
        entityType: "Course",
        entityId: course.id,
        summary: `Initial learning catalog: ${seed.title}`,
      },
    });
  }

  console.log(
    JSON.stringify(
      {
        courses: { created: createdCourses, updated: updatedCourses },
        lessons: { created: createdLessons, updated: updatedLessons },
        quizzesCreated: createdQuizzes,
        linkedArticles: articles.length,
        linkedTemplates: templates.length,
        missingArticleSlugs: missingArticles,
        missingTemplateSlugs: missingTemplates,
      },
      null,
      2,
    ),
  );

  if (missingArticles.length > 0 || missingTemplates.length > 0) {
    console.warn(
      "\nSome related resources were not found. Run the content and downloads imports, then rerun this import to link them.",
    );
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
