import { beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { buildCertificatePdf } from "@/lib/learning/certificate";
import { parseApprovedVideoUrl } from "@/lib/learning/video";
import { NotFoundError, ValidationError } from "@/server/errors";
import {
  addCourseLesson,
  addCourseModule,
  createCourse,
  getCourse,
  saveCourseQuiz,
  updateCourse,
} from "@/server/courses";
import {
  enrollInCourse,
  getCertificateForUser,
  getLessonForLearning,
  getPublishedCourse,
  listMyLearning,
  setLessonComplete,
  submitQuizAttempt,
} from "@/server/learning";
import type { Actor } from "@/server/authorization";
import type { LessonInput, QuizInput } from "@/lib/learning/schemas";
import {
  createTestPublicUser,
  createTestUser,
  resetDatabase,
} from "./helpers";

beforeEach(resetDatabase);

const courseInput = {
  title: "Practical board service",
  slug: "",
  description:
    "A short course on board roles, meetings, and the records a small nonprofit needs.",
  level: "BEGINNER" as const,
  category: "NONPROFIT_GOVERNANCE" as const,
  targetAudience: "New board members",
  learningObjectives: "Explain board duties.\nPrepare useful meeting records.",
  estimatedMinutes: 30,
  certificateEnabled: true,
  status: "DRAFT" as const,
};

const lessonInput = (
  moduleId: string,
  title: string,
  position: number,
): LessonInput => ({
  moduleId,
  title,
  slug: "",
  summary: `A practical lesson about ${title.toLowerCase()}.`,
  content: `## ${title}\n\nThis lesson contains enough written guidance to support a learner. It explains the topic, gives an example, and records the limits of general educational information.`,
  readingMaterials: "",
  videoUrl: "",
  estimatedMinutes: 10,
  position,
  relatedArticleIds: [],
  relatedTemplateIds: [],
  resourceIds: [],
});

const quizInput: QuizInput = {
  title: "Board basics check",
  instructions: "Choose the best answer.",
  passingScore: 70,
  questions: [
    {
      prompt: "Which duty requires putting the organization's interests first?",
      explanation: "That is a plain-language description of the duty of loyalty.",
      options: [
        { text: "The duty of loyalty", isCorrect: true },
        { text: "The duty to schedule staff", isCorrect: false },
        { text: "The duty to approve all invoices", isCorrect: false },
      ],
    },
    {
      prompt: "What should minutes record?",
      explanation: "Minutes should preserve decisions and the process around them.",
      options: [
        { text: "Every informal comment", isCorrect: false },
        { text: "Motions, votes, disclosures, and follow-up owners", isCorrect: true },
        { text: "Only the meeting date", isCorrect: false },
      ],
    },
  ],
};

async function createPublishedCourse(manager: Actor) {
  const course = await createCourse(manager, courseInput);
  const courseModule = await addCourseModule(
    manager,
    course.id,
    "Roles and meetings",
    "The essentials of board service.",
  );
  const first = await addCourseLesson(
    manager,
    course.id,
    lessonInput(courseModule.id, "Understand board duties", 1),
  );
  const second = await addCourseLesson(
    manager,
    course.id,
    lessonInput(courseModule.id, "Record a decision", 2),
  );
  const quiz = await saveCourseQuiz(manager, course.id, first.id, quizInput);
  await updateCourse(manager, course.id, {
    ...courseInput,
    status: "PUBLISHED",
  });
  return { course, module: courseModule, first, second, quiz };
}

async function quizAnswerMap(quizId: string, correct: boolean) {
  const questions = await prisma.courseQuizQuestion.findMany({
    where: { quizId },
    orderBy: { position: "asc" },
    include: { options: { orderBy: { position: "asc" } } },
  });
  return Object.fromEntries(
    questions.map((question) => {
      const option = question.options.find((candidate) =>
        correct ? candidate.isCorrect : !candidate.isCorrect,
      );
      if (!option) throw new Error("Test fixture needs a wrong answer option.");
      return [question.id, option.id];
    }),
  );
}

describe("learning enrollment and progress", () => {
  it("enrolls a public learner once and lists the course as active", async () => {
    const manager = await createTestUser("CONTENT_MANAGER");
    const learner = await createTestPublicUser({ name: "Sam Learner" });
    const { course } = await createPublishedCourse(manager);

    const first = await enrollInCourse(learner.id, course.slug);
    const second = await enrollInCourse(learner.id, course.slug);
    expect(second.enrollment.id).toBe(first.enrollment.id);
    expect(
      await prisma.courseEnrollment.count({
        where: { userId: learner.id, courseId: course.id },
      }),
    ).toBe(1);

    const learning = await listMyLearning(learner.id);
    expect(learning.activeCount).toBe(1);
    expect(learning.items[0]?.course.title).toBe(courseInput.title);
    expect(learning.items[0]?.completedCount).toBe(0);
  });

  it("requires enrollment before marking a lesson complete", async () => {
    const manager = await createTestUser("CONTENT_MANAGER");
    const learner = await createTestPublicUser();
    const { first } = await createPublishedCourse(manager);

    await expect(
      setLessonComplete(learner.id, first.id, true),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it("tracks actual lesson progress and exposes a resume point", async () => {
    const manager = await createTestUser("CONTENT_MANAGER");
    const learner = await createTestPublicUser();
    const { course, first, second } = await createPublishedCourse(manager);
    await enrollInCourse(learner.id, course.slug);

    const completedFirst = await setLessonComplete(learner.id, first.id, true);
    expect(completedFirst.certificateId).toBeNull();

    const partial = await getPublishedCourse(course.slug, learner.id);
    expect(partial.progress.completedCount).toBe(1);
    expect(partial.progress.totalLessons).toBe(2);
    expect(partial.progress.percent).toBe(50);
    expect(partial.progress.resumeSlug).toBe(second.slug);

    await setLessonComplete(learner.id, second.id, true);
    const complete = await getLessonForLearning(
      course.slug,
      second.slug,
      learner.id,
    );
    expect(complete.progress.completedCount).toBe(2);
    expect(complete.progress.percent).toBe(100);
    expect(complete.progress.totalLessons).toBe(2);
    expect(complete.enrollment?.completedAt).toBeNull();
  });

  it("does not offer an unpublished course to learners", async () => {
    const manager = await createTestUser("CONTENT_MANAGER");
    const learner = await createTestPublicUser();
    const course = await createCourse(manager, {
      ...courseInput,
      title: "Unpublished course",
    });

    await expect(
      enrollInCourse(learner.id, course.slug),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe("knowledge checks and certificates", () => {
  it("scores quizzes from stored answer keys and requires a pass before completion", async () => {
    const manager = await createTestUser("CONTENT_MANAGER");
    const learner = await createTestPublicUser();
    const { course, quiz, first, second } = await createPublishedCourse(manager);
    await enrollInCourse(learner.id, course.slug);
    await setLessonComplete(learner.id, first.id, true);
    await setLessonComplete(learner.id, second.id, true);

    const wrong = await submitQuizAttempt(
      learner.id,
      quiz.id,
      await quizAnswerMap(quiz.id, false),
    );
    expect(wrong.passed).toBe(false);
    expect(wrong.score).toBe(0);
    expect(wrong.certificateId).toBeNull();

    const passed = await submitQuizAttempt(
      learner.id,
      quiz.id,
      await quizAnswerMap(quiz.id, true),
    );
    expect(passed.passed).toBe(true);
    expect(passed.score).toBe(100);
    expect(passed.certificateId).toBeTruthy();

    const certificate = await getCertificateForUser(
      learner.id,
      passed.certificateId!,
    );
    expect(certificate.certificateNumber).toMatch(/^NRH-\d{4}-[A-Z0-9]{10}$/);
    expect(certificate.courseTitle).toBe(courseInput.title);
    expect(certificate.recipientName).toBe(learner.name);

    const enrollment = await prisma.courseEnrollment.findUniqueOrThrow({
      where: { userId_courseId: { userId: learner.id, courseId: course.id } },
    });
    expect(enrollment.completedAt).not.toBeNull();
  });

  it("issues a real PDF and keeps certificates scoped to the learner", async () => {
    const manager = await createTestUser("CONTENT_MANAGER");
    const learner = await createTestPublicUser({ name: "Avery Example" });
    const otherLearner = await createTestPublicUser({ name: "Other Learner" });
    const { course, quiz, first, second } = await createPublishedCourse(manager);
    await enrollInCourse(learner.id, course.slug);
    await setLessonComplete(learner.id, first.id, true);
    await setLessonComplete(learner.id, second.id, true);
    const result = await submitQuizAttempt(
      learner.id,
      quiz.id,
      await quizAnswerMap(quiz.id, true),
    );
    const certificate = await getCertificateForUser(
      learner.id,
      result.certificateId!,
    );

    const bytes = await buildCertificatePdf({
      certificateNumber: certificate.certificateNumber,
      recipientName: certificate.recipientName,
      courseTitle: certificate.courseTitle,
      issuedAt: certificate.issuedAt,
    });
    expect(new TextDecoder().decode(bytes.slice(0, 4))).toBe("%PDF");

    await expect(
      getCertificateForUser(otherLearner.id, result.certificateId!),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it("requires every question to be answered", async () => {
    const manager = await createTestUser("CONTENT_MANAGER");
    const learner = await createTestPublicUser();
    const { course, quiz } = await createPublishedCourse(manager);
    await enrollInCourse(learner.id, course.slug);

    await expect(
      submitQuizAttempt(learner.id, quiz.id, {}),
    ).rejects.toBeInstanceOf(ValidationError);
  });
});

describe("approved video embeds", () => {
  it("accepts only YouTube and Vimeo URLs and normalizes them", () => {
    expect(parseApprovedVideoUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toEqual({
      provider: "YouTube",
      embedUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
      watchUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    });
    expect(parseApprovedVideoUrl("https://vimeo.com/123456789")?.embedUrl).toBe(
      "https://player.vimeo.com/video/123456789",
    );
    expect(parseApprovedVideoUrl("https://example.com/video.mp4")).toBeNull();
    expect(parseApprovedVideoUrl("javascript:alert(1)")).toBeNull();
  });
});

describe("public lesson reads", () => {
  it("does not expose a quiz answer key in the learner payload", async () => {
    const manager = await createTestUser("CONTENT_MANAGER");
    const learner = await createTestPublicUser();
    const { course, first } = await createPublishedCourse(manager);
    await enrollInCourse(learner.id, course.slug);

    const data = await getLessonForLearning(course.slug, first.slug, learner.id);
    expect(data.lesson.quiz?.questions).toHaveLength(2);
    for (const question of data.lesson.quiz?.questions ?? []) {
      for (const option of question.options) {
        expect(option).not.toHaveProperty("isCorrect");
      }
    }
  });

  it("returns course completion review data without inventing a certificate", async () => {
    const manager = await createTestUser("CONTENT_MANAGER");
    const learner = await createTestPublicUser();
    const { course } = await createPublishedCourse(manager);
    await enrollInCourse(learner.id, course.slug);

    const loaded = await getCourse(course.id);
    expect(loaded.modules[0]?.lessons).toHaveLength(2);
    const detail = await getPublishedCourse(course.slug, learner.id);
    expect(detail.progress.enrollment?.certificate).toBeNull();
  });
});
