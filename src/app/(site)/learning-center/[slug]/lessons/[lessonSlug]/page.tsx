import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock3,
  Download,
  ExternalLink,
  FileText,
  LockKeyhole,
  PlayCircle,
} from "lucide-react";
import { Markdown } from "@/components/admin/markdown";
import { DashboardNotice, ProgressBar } from "@/components/dashboard/dashboard-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { parseApprovedVideoUrl } from "@/lib/learning/video";
import { pageMetadata } from "@/lib/seo";
import { getCurrentAccount } from "@/server/auth";
import { getLessonForLearning } from "@/server/learning";
import {
  enrollAction,
  submitQuizAction,
  toggleLessonCompleteAction,
} from "@/server/actions/learning";
import { NotFoundError } from "@/server/errors";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; lessonSlug: string }>;
}): Promise<Metadata> {
  const { slug, lessonSlug } = await params;
  try {
    const data = await getLessonForLearning(slug, lessonSlug);
    return pageMetadata({
      title: `${data.lesson.title} | ${data.course.title}`,
      description:
        data.lesson.summary ||
        `A lesson in the ${data.course.title} course from the Nonprofit Resource Hub.`,
      path: `/learning-center/${slug}/lessons/${lessonSlug}`,
    });
  } catch {
    return { title: "Lesson not found" };
  }
}

export default async function LessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; lessonSlug: string }>;
  searchParams: Promise<{
    quiz?: string;
    score?: string;
    completed?: string;
    reopened?: string;
    certificate?: string;
    error?: string;
  }>;
}) {
  const { slug, lessonSlug } = await params;
  const account = await getCurrentAccount();
  let data;
  try {
    data = await getLessonForLearning(slug, lessonSlug, account?.id);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
  const sp = await searchParams;
  const { course, lesson, previousLesson, nextLesson, enrollment, completed, quizAttempts, progress } = data;
  const video = parseApprovedVideoUrl(lesson.videoUrl);
  const bestAttempt = quizAttempts[0] ?? null;
  const returnTo = `/learning-center/${course.slug}/lessons/${lesson.slug}`;
  const certificate = enrollment?.certificate;

  return (
    <>
      <section className="border-b border-ink-200 bg-surface-50 py-8">
        <Container className="max-w-6xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-600">
            <Link href="/learning-center" className="hover:text-navy-900 hover:underline">
              Learning center
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href={`/learning-center/${course.slug}`}
              className="hover:text-navy-900 hover:underline"
            >
              {course.title}
            </Link>
            <span aria-hidden="true">/</span>
            <span>{lesson.moduleTitle}</span>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge variant="navy">{lesson.moduleTitle}</Badge>
            {lesson.quiz ? <Badge variant="warning">Knowledge check</Badge> : null}
            {completed ? <Badge variant="green">Completed</Badge> : null}
          </div>
          <h1 className="mt-4 max-w-4xl text-3xl font-bold leading-tight tracking-[-0.025em] text-navy-950 sm:text-4xl">
            {lesson.title}
          </h1>
          {lesson.summary ? (
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-ink-600">
              {lesson.summary}
            </p>
          ) : null}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-600">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Lesson {lesson.position} of {progress.totalLessons}
            </span>
            {lesson.estimatedMinutes > 0 ? (
              <span className="inline-flex items-center gap-1.5">
                <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                {lesson.estimatedMinutes} minutes
              </span>
            ) : null}
            {enrollment ? (
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-green-700" aria-hidden="true" />
                {progress.completedCount} of {progress.totalLessons} lessons complete
              </span>
            ) : null}
          </div>
          {enrollment ? (
            <div className="mt-4 max-w-md">
              <ProgressBar value={progress.percent} label="Course completion" />
            </div>
          ) : null}
        </Container>
      </section>

      <section className="py-10 sm:py-14">
        <Container className="max-w-6xl">
          <DashboardNotice
            error={sp.error}
            success={
              sp.completed
                ? "Lesson marked complete. Your progress is saved privately."
                : sp.reopened
                  ? "Lesson reopened. You can mark it complete again when finished."
                  : sp.quiz === "passed"
                    ? `Knowledge check passed${sp.score ? ` with ${sp.score}%` : ""}.`
                    : sp.quiz === "retry"
                      ? `Knowledge check scored ${sp.score ?? "below passing"}. Review the lesson and try again.`
                      : undefined
            }
          />

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
            <article className="min-w-0">
              {video ? (
                <div className="mb-8 overflow-hidden rounded-xl border border-ink-200 bg-navy-950">
                  <div className="aspect-video">
                    <iframe
                      src={video.embedUrl}
                      title={`${lesson.title} video`}
                      className="h-full w-full"
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 px-3 py-2 text-xs text-navy-100">
                    <span className="inline-flex items-center gap-1.5">
                      <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Approved {video.provider} embed
                    </span>
                    <a
                      href={video.watchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-white hover:underline"
                    >
                      Open video
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              ) : null}

              <Markdown>{lesson.content}</Markdown>

              {lesson.readingMaterials ? (
                <section className="mt-10 rounded-xl border border-ink-200 bg-surface-50 p-5">
                  <h2 className="flex items-center gap-2 text-lg font-semibold text-navy-900">
                    <FileText className="h-5 w-5 text-green-700" aria-hidden="true" />
                    Reading materials
                  </h2>
                  <div className="mt-3">
                    <Markdown>{lesson.readingMaterials}</Markdown>
                  </div>
                </section>
              ) : null}

              {lesson.relatedArticles.length > 0 ? (
                <section className="mt-10">
                  <h2 className="text-lg font-semibold text-navy-900">Related reading</h2>
                  <ul className="mt-3 space-y-2">
                    {lesson.relatedArticles.map((entry) => (
                      <li key={entry.content.id}>
                        <Link
                          href={`/library/${entry.content.slug}`}
                          className="inline-flex items-start gap-2 text-sm font-semibold text-green-800 hover:underline"
                        >
                          <BookOpen className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                          {entry.content.title}
                        </Link>
                        {entry.content.summary ? (
                          <p className="ml-6 mt-0.5 text-xs leading-relaxed text-ink-600">
                            {entry.content.summary}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {lesson.resources.length > 0 || lesson.relatedTemplates.length > 0 ? (
                <section className="mt-10">
                  <h2 className="text-lg font-semibold text-navy-900">
                    Downloadable resources
                  </h2>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {[...lesson.resources, ...lesson.relatedTemplates].map((entry) => (
                      <Link
                        key={`${entry.download.id}-${entry.download.slug}`}
                        href={`/library/downloads/${entry.download.slug}`}
                        className="flex items-start gap-2 rounded-lg border border-ink-200 bg-white px-4 py-3 text-sm font-semibold text-navy-900 hover:border-green-600/40 hover:bg-green-50/40"
                      >
                        <Download className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                        <span>
                          {entry.download.title}
                          <span className="mt-0.5 block text-[11px] font-normal text-ink-600">
                            {entry.download.kind === "TEMPLATE" ? "Template" : "Download"}
                          </span>
                        </span>
                      </Link>
                    ))}
                  </div>
                </section>
              ) : null}

              {lesson.quiz ? (
                <section className="mt-10 rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="flex items-center gap-2 text-lg font-semibold text-navy-900">
                        <CheckCircle2 className="h-5 w-5 text-green-700" aria-hidden="true" />
                        {lesson.quiz.title}
                      </h2>
                      <p className="mt-1 text-sm leading-relaxed text-ink-600">
                        {lesson.quiz.instructions} Passing score:{" "}
                        {lesson.quiz.passingScore}%.
                      </p>
                    </div>
                    {bestAttempt ? (
                      <Badge variant={bestAttempt.passed ? "green" : "warning"}>
                        Best: {bestAttempt.score}% {bestAttempt.passed ? "passed" : "not passed"}
                      </Badge>
                    ) : null}
                  </div>

                  {!account ? (
                    <div className="mt-5 rounded-lg border border-ink-200 bg-surface-50 p-4">
                      <p className="flex items-start gap-2 text-sm leading-relaxed text-ink-700">
                        <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                        Sign in and enroll to submit this knowledge check.
                      </p>
                      <Button
                        href={`/sign-in?next=${encodeURIComponent(returnTo)}`}
                        size="sm"
                        className="mt-3"
                      >
                        Sign in to continue
                      </Button>
                    </div>
                  ) : !enrollment ? (
                    <div className="mt-5 rounded-lg border border-ink-200 bg-surface-50 p-4">
                      <p className="flex items-start gap-2 text-sm leading-relaxed text-ink-700">
                        <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                        Enroll in {course.title} to submit this knowledge check.
                      </p>
                      <form action={enrollAction} className="mt-3">
                        <input type="hidden" name="courseSlug" value={course.slug} />
                        <input type="hidden" name="returnTo" value={returnTo} />
                        <button
                          type="submit"
                          className="inline-flex h-9 items-center rounded-lg bg-green-700 px-3 text-sm font-semibold text-white hover:bg-green-800"
                        >
                          Enroll to take the quiz
                        </button>
                      </form>
                    </div>
                  ) : (
                    <form action={submitQuizAction} className="mt-5 space-y-5">
                      <input type="hidden" name="quizId" value={lesson.quiz.id} />
                      <input type="hidden" name="courseSlug" value={course.slug} />
                      <input type="hidden" name="lessonSlug" value={lesson.slug} />
                      <input type="hidden" name="returnTo" value={returnTo} />
                      {lesson.quiz.questions.map((question, questionIndex) => (
                        <fieldset key={question.id} className="rounded-lg border border-ink-200 p-4">
                          <legend className="px-1 text-sm font-semibold text-navy-900">
                            {questionIndex + 1}. {question.prompt}
                          </legend>
                          <div className="mt-3 space-y-2">
                            {question.options.map((option) => (
                              <label
                                key={option.id}
                                className="flex cursor-pointer items-start gap-2 rounded-md border border-transparent px-2 py-1.5 text-sm text-ink-700 hover:border-ink-200 hover:bg-surface-50"
                              >
                                <input
                                  type="radio"
                                  name={`answer-${question.id}`}
                                  value={option.id}
                                  required
                                  className="mt-1 h-4 w-4"
                                />
                                <span>{option.text}</span>
                              </label>
                            ))}
                          </div>
                        </fieldset>
                      ))}
                      <button
                        type="submit"
                        className="inline-flex h-10 items-center justify-center rounded-lg bg-green-700 px-5 text-sm font-semibold text-white hover:bg-green-800"
                      >
                        Submit knowledge check
                      </button>
                    </form>
                  )}
                </section>
              ) : null}

              <nav className="mt-10 flex flex-col justify-between gap-3 border-t border-ink-200 pt-6 sm:flex-row" aria-label="Lesson navigation">
                {previousLesson ? (
                  <Link
                    href={`/learning-center/${course.slug}/lessons/${previousLesson.slug}`}
                    className="flex items-start gap-2 rounded-lg border border-ink-200 bg-white px-4 py-3 text-sm font-semibold text-navy-900 hover:border-green-600/40"
                  >
                    <ArrowLeft className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                    <span>
                      <span className="block text-[11px] font-normal uppercase tracking-[0.08em] text-ink-600">
                        Previous
                      </span>
                      {previousLesson.title}
                    </span>
                  </Link>
                ) : <span />}
                {nextLesson ? (
                  <Link
                    href={`/learning-center/${course.slug}/lessons/${nextLesson.slug}`}
                    className="flex items-start justify-end gap-2 rounded-lg border border-ink-200 bg-white px-4 py-3 text-right text-sm font-semibold text-navy-900 hover:border-green-600/40"
                  >
                    <span>
                      <span className="block text-[11px] font-normal uppercase tracking-[0.08em] text-ink-600">
                        Next
                      </span>
                      {nextLesson.title}
                    </span>
                    <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                  </Link>
                ) : <span />}
              </nav>
            </article>

            <aside className="space-y-4 lg:sticky lg:top-24">
              <div className="rounded-xl border border-ink-200 bg-white p-4 shadow-card">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-600">
                  Lesson progress
                </p>
                {account && enrollment ? (
                  <>
                    {completed ? (
                      <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-green-800">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        You completed this lesson.
                      </p>
                    ) : (
                      <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-ink-600">
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-ink-300" aria-hidden="true" />
                        Not marked complete yet.
                      </p>
                    )}
                    <form action={toggleLessonCompleteAction} className="mt-3">
                      <input type="hidden" name="lessonId" value={lesson.id} />
                      <input type="hidden" name="returnTo" value={returnTo} />
                      <input type="hidden" name="completed" value={completed ? "false" : "true"} />
                      <button
                        type="submit"
                        className={
                          completed
                            ? "inline-flex h-9 w-full items-center justify-center rounded-lg border border-ink-300 bg-white px-3 text-xs font-semibold text-ink-700 hover:bg-ink-100"
                            : "inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-green-700 px-3 text-xs font-semibold text-white hover:bg-green-800"
                        }
                      >
                        {completed ? "Reopen lesson" : "Mark lesson complete"}
                      </button>
                    </form>
                    {certificate || sp.certificate ? (
                      <Link
                        href={`/dashboard/learning/certificates/${certificate?.id ?? sp.certificate}`}
                        className="mt-2 flex items-center justify-center gap-1.5 rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-xs font-semibold text-green-900 hover:bg-green-100"
                      >
                        <Award className="h-3.5 w-3.5" aria-hidden="true" />
                        View completion certificate
                      </Link>
                    ) : null}
                  </>
                ) : account ? (
                  <form action={enrollAction} className="mt-3">
                    <input type="hidden" name="courseSlug" value={course.slug} />
                    <input type="hidden" name="returnTo" value={returnTo} />
                    <p className="text-sm leading-relaxed text-ink-600">
                      Enroll in this course to save your place and track completion.
                    </p>
                    <button
                      type="submit"
                      className="mt-3 inline-flex h-9 w-full items-center justify-center rounded-lg bg-green-700 px-3 text-xs font-semibold text-white hover:bg-green-800"
                    >
                      Enroll in course
                    </button>
                  </form>
                ) : (
                  <Button
                    href={`/sign-in?next=${encodeURIComponent(returnTo)}`}
                    className="mt-3 w-full"
                    size="sm"
                  >
                    Sign in to track progress
                  </Button>
                )}
              </div>

              <div className="rounded-xl border border-ink-200 bg-surface-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-600">
                  Course
                </p>
                <Link
                  href={`/learning-center/${course.slug}`}
                  className="mt-2 block text-sm font-semibold text-navy-900 hover:text-green-800 hover:underline"
                >
                  {course.title}
                </Link>
                <Link
                  href={`/learning-center/${course.slug}`}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-green-800 hover:underline"
                >
                  View full outline
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}
