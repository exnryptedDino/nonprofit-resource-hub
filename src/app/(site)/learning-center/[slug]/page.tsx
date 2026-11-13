import type { Metadata } from "next";
import Image from "next/image";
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
  GraduationCap,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { DashboardNotice, ProgressBar } from "@/components/dashboard/dashboard-ui";
import {
  COURSE_CATEGORY_LABELS,
  COURSE_LEVEL_LABELS,
  type CourseLevel,
} from "@/lib/learning/constants";
import { pageMetadata } from "@/lib/seo";
import { getCurrentAccount } from "@/server/auth";
import { getPublishedCourse } from "@/server/learning";
import { enrollAction } from "@/server/actions/learning";
import { NotFoundError } from "@/server/errors";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const { course } = await getPublishedCourse(slug);
    return pageMetadata({
      title: course.title,
      description: course.description.slice(0, 180),
      path: `/learning-center/${course.slug}`,
    });
  } catch {
    return { title: "Course not found" };
  }
}

export default async function CoursePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ enrolled?: string; error?: string }>;
}) {
  const { slug } = await params;
  const account = await getCurrentAccount();
  let data;
  try {
    data = await getPublishedCourse(slug, account?.id);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
  const sp = await searchParams;
  const { course, progress } = data;
  const enrolled = Boolean(progress.enrollment);
  const certificate = progress.enrollment?.certificate ?? null;
  const objectives = course.learningObjectives
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const level = COURSE_LEVEL_LABELS[course.level as CourseLevel] ?? course.level;

  return (
    <>
      <section className="border-b border-ink-200 bg-navy-950 py-10 text-white sm:py-14">
        <Container className="max-w-6xl">
          <Link
            href="/learning-center"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-100 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Learning center
          </Link>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div>
              <div className="flex flex-wrap gap-2">
                <Badge className="border-white/20 bg-white/10 text-white">
                  {COURSE_CATEGORY_LABELS[course.category]}
                </Badge>
                <Badge className="border-white/20 bg-white/10 text-white">
                  {level}
                </Badge>
                <Badge className="border-white/20 bg-white/10 text-white">
                  <BookOpen className="mr-1 h-3 w-3" aria-hidden="true" />
                  {progress.totalLessons} lessons
                </Badge>
              </div>
              <h1 className="mt-4 text-3xl font-bold leading-tight tracking-[-0.025em] text-white sm:text-4xl">
                {course.title}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-navy-100">
                {course.description}
              </p>
              <div className="mt-6 flex flex-wrap gap-4 text-sm text-navy-100">
                {course.targetAudience ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-green-200" aria-hidden="true" />
                    {course.targetAudience}
                  </span>
                ) : null}
                {course.estimatedMinutes > 0 ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 className="h-4 w-4 text-green-200" aria-hidden="true" />
                    {course.estimatedMinutes} minutes
                  </span>
                ) : null}
              </div>
            </div>
            {course.featuredImage ? (
              <Image
                src={`/api/public/media/${course.featuredImage.id}`}
                alt={course.featuredImage.altText ?? course.featuredImage.filename}
                width={880}
                height={500}
                sizes="(min-width: 1024px) 42vw, 100vw"
                priority
                className="h-auto w-full rounded-xl border border-white/15 object-cover shadow-2xl"
              />
            ) : null}
          </div>
        </Container>
      </section>

      <section className="py-10 sm:py-14">
        <Container className="max-w-6xl">
          <DashboardNotice
            error={sp.error}
            success={
              sp.enrolled
                ? "You are enrolled. Mark lessons complete to track your progress."
                : undefined
            }
          />
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
            <div className="space-y-8">
              <section className="rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-6">
                <h2 className="text-lg font-semibold text-navy-900">
                  What you will be able to do
                </h2>
                {objectives.length > 0 ? (
                  <ul className="mt-4 space-y-3">
                    {objectives.map((objective) => (
                      <li key={objective} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-700">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                        {objective}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-ink-600">
                    This course is organized into practical lessons. The instructor
                    has not added a separate objective list.
                  </p>
                )}
              </section>

              <section>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-navy-900">
                      Course outline
                    </h2>
                    <p className="mt-1 text-sm text-ink-600">
                      Work through the modules in order, or jump to the lesson you
                      need.
                    </p>
                  </div>
                  {progress.enrollment ? (
                    <Link
                      href={`/learning-center/${course.slug}/lessons/${progress.resumeSlug ?? ""}`}
                      className="text-sm font-semibold text-green-800 hover:underline"
                    >
                      {progress.percent === 100 ? "Review the course" : "Continue where you left off"}
                    </Link>
                  ) : null}
                </div>
                <div className="mt-5 space-y-4">
                  {course.modules.map((module) => (
                    <div
                      key={module.id}
                      className="overflow-hidden rounded-xl border border-ink-200 bg-white shadow-card"
                    >
                      <div className="border-b border-ink-100 bg-surface-50 px-4 py-3">
                        <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-green-800">
                          Module {module.position}
                        </p>
                        <h3 className="mt-1 text-sm font-semibold text-navy-900">
                          {module.title}
                        </h3>
                        {module.description ? (
                          <p className="mt-1 text-xs leading-relaxed text-ink-600">
                            {module.description}
                          </p>
                        ) : null}
                      </div>
                      <ol className="divide-y divide-ink-100">
                        {module.lessons.map((lesson) => {
                          const complete = progress.completedIds.has(lesson.id);
                          return (
                            <li
                              key={lesson.id}
                              className="flex flex-wrap items-center gap-3 px-4 py-3"
                            >
                              {complete ? (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                              ) : (
                                <Circle className="h-4 w-4 shrink-0 text-ink-300" aria-hidden="true" />
                              )}
                              <div className="min-w-0 flex-1">
                                <Link
                                  href={`/learning-center/${course.slug}/lessons/${lesson.slug}`}
                                  className="text-sm font-semibold text-navy-900 hover:text-green-800 hover:underline"
                                >
                                  {lesson.position}. {lesson.title}
                                </Link>
                                <p className="mt-0.5 text-xs text-ink-600">
                                  {lesson.estimatedMinutes > 0
                                    ? `${lesson.estimatedMinutes} min`
                                    : "Self-paced"}
                                  {lesson.quiz ? " · Knowledge check" : ""}
                                </p>
                              </div>
                              <ArrowRight className="h-4 w-4 text-ink-300" aria-hidden="true" />
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <aside className="space-y-5 lg:sticky lg:top-24">
              <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-green-700" aria-hidden="true" />
                  <h2 className="text-sm font-semibold text-navy-900">
                    {enrolled ? "Your progress" : "Start this course"}
                  </h2>
                </div>

                {account ? (
                  enrolled ? (
                    <div className="mt-4">
                      <ProgressBar
                        value={progress.percent}
                        label="Course completion"
                      />
                      <p className="mt-2 text-xs leading-relaxed text-ink-600">
                        {progress.completedCount} of {progress.totalLessons} lessons
                        complete.
                      </p>
                      {progress.resumeSlug ? (
                        <Button
                          href={`/learning-center/${course.slug}/lessons/${progress.resumeSlug}`}
                          className="mt-4 w-full"
                        >
                          {progress.completedCount === 0
                            ? "Start first lesson"
                            : progress.percent === 100
                              ? "Review course"
                              : "Resume next lesson"}
                        </Button>
                      ) : null}
                      {certificate ? (
                        <Link
                          href={`/dashboard/learning/certificates/${certificate.id}`}
                          className="mt-3 flex items-center justify-center gap-1.5 rounded-lg border border-green-300 bg-green-50 px-4 py-2.5 text-sm font-semibold text-green-900 hover:bg-green-100"
                        >
                          <Award className="h-4 w-4" aria-hidden="true" />
                          View certificate
                        </Link>
                      ) : null}
                    </div>
                  ) : (
                    <form action={enrollAction} className="mt-4">
                      <input type="hidden" name="courseSlug" value={course.slug} />
                      <input
                        type="hidden"
                        name="returnTo"
                        value={`/learning-center/${course.slug}`}
                      />
                      <button
                        type="submit"
                        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-green-700 px-4 text-sm font-semibold text-white hover:bg-green-800"
                      >
                        <GraduationCap className="h-4 w-4" aria-hidden="true" />
                        Enroll in this course
                      </button>
                      <p className="mt-2 text-center text-xs leading-relaxed text-ink-600">
                        Free. Enrollment keeps progress private to your account.
                      </p>
                    </form>
                  )
                ) : (
                  <div className="mt-4">
                    <p className="text-sm leading-relaxed text-ink-600">
                      Create a free account or sign in to enroll, resume lessons, and
                      earn a completion certificate.
                    </p>
                    <div className="mt-4 flex flex-col gap-2">
                      <Button
                        href={`/sign-in?next=${encodeURIComponent(`/learning-center/${course.slug}`)}`}
                        className="w-full"
                      >
                        Sign in to track progress
                      </Button>
                      <Button href="/register" variant="outline" className="w-full">
                        Create an account
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-ink-200 bg-surface-50 p-5">
                <h2 className="text-sm font-semibold text-navy-900">
                  About completion certificates
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-ink-600">
                  {course.certificateEnabled
                    ? "A certificate is issued only after all lessons are marked complete and every knowledge check is passed. It documents educational participation only; it is not a license, accreditation, or legal qualification."
                    : "This course does not issue a completion certificate. You can still enroll, complete lessons, and take any knowledge checks to track your learning."}
                </p>
                <Link
                  href="/learning-center"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-green-800 hover:underline"
                >
                  Browse other courses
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
