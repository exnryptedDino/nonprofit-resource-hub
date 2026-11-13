import type { Metadata } from "next";
import Link from "next/link";
import { Award, BookOpen, CheckCircle2, Search, ShieldCheck } from "lucide-react";
import { CourseCard } from "@/components/learning/course-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { SectionHeading } from "@/components/ui/section-heading";
import { COURSE_LEVEL_OPTIONS } from "@/lib/learning/constants";
import { pageMetadata } from "@/lib/seo";
import { listCourseCategoryCounts, listPublishedCourses } from "@/server/learning";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Nonprofit Learning Center",
  description:
    "Structured, self-paced courses for nonprofit founders, staff, board members, and volunteers, with progress tracking and knowledge checks.",
  path: "/learning-center",
});

export default async function LearningCenterPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; level?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const [courses, categories] = await Promise.all([
    listPublishedCourses(sp),
    listCourseCategoryCounts(),
  ]);
  const totalCourses = categories.reduce((total, category) => total + category.count, 0);
  const activeCategory = categories.find((category) => category.value === sp.category);

  return (
    <>
      <PageHero
        eyebrow="Nonprofit learning center"
        title="Build practical nonprofit skills, one lesson at a time"
        description="Self-paced courses for founders, staff, board members, and volunteers. Track progress, complete knowledge checks, and return to the lesson where you stopped."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Learning Center" }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="#courses" variant="light">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Browse {totalCourses} course{totalCourses === 1 ? "" : "s"}
          </Button>
          <Button href="/dashboard/learning" variant="outlineLight">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            My learning dashboard
          </Button>
        </div>
      </PageHero>

      <section className="border-b border-ink-200 bg-surface-50 py-7">
        <Container>
          <form
            method="get"
            action="/learning-center"
            className="grid gap-3 rounded-xl border border-ink-200 bg-white p-4 shadow-card lg:grid-cols-[1fr_220px_180px_auto]"
          >
            <div className="relative">
              <label htmlFor="q" className="sr-only">
                Search courses
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-600"
                aria-hidden="true"
              />
              <input
                id="q"
                name="q"
                type="search"
                defaultValue={sp.q ?? ""}
                placeholder="Search courses and audiences"
                className="h-10 w-full rounded-lg border border-ink-300 bg-white pl-9 pr-3 text-sm text-ink-900 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-700/15"
              />
            </div>
            <div>
              <label htmlFor="category" className="sr-only">
                Category
              </label>
              <select
                id="category"
                name="category"
                defaultValue={sp.category ?? ""}
                className="h-10 w-full rounded-lg border border-ink-300 bg-white px-3 text-sm text-ink-900 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-700/15"
              >
                <option value="">All categories</option>
                {categories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label} ({category.count})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="level" className="sr-only">
                Difficulty
              </label>
              <select
                id="level"
                name="level"
                defaultValue={sp.level ?? ""}
                className="h-10 w-full rounded-lg border border-ink-300 bg-white px-3 text-sm text-ink-900 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-700/15"
              >
                <option value="">All levels</option>
                {COURSE_LEVEL_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="h-10 rounded-lg bg-navy-900 px-5 text-sm font-semibold text-white hover:bg-navy-800"
            >
              Filter
            </button>
          </form>

          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/learning-center">
              <Badge variant={!sp.category ? "green" : "navy"}>All courses</Badge>
            </Link>
            {categories.map((category) => (
              <Link
                key={category.value}
                href={`/learning-center?category=${category.value}`}
              >
                <Badge variant={sp.category === category.value ? "green" : "navy"}>
                  {category.label} ({category.count})
                </Badge>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section id="courses" className="scroll-mt-24 py-12 sm:py-16">
        <Container>
          <SectionHeading
            eyebrow="Course catalog"
            title={
              activeCategory
                ? `${activeCategory.label} courses`
                : "Start with the skill you need now"
            }
            description={
              courses.total === 0
                ? "No courses match this search yet. Clear a filter or check back after the next course is published."
                : `${courses.total} published course${courses.total === 1 ? "" : "s"}. Every course is self-paced and free to read. Sign in to save progress and earn a participation certificate when the course offers one.`
            }
          />

          {courses.items.length === 0 ? (
            <div className="mt-8 rounded-xl border border-dashed border-ink-300 bg-surface-50 px-6 py-12 text-center">
              <BookOpen className="mx-auto h-8 w-8 text-ink-300" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-semibold text-navy-900">
                No published courses match
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-ink-600">
                Try clearing the search and category filters. Course records are
                shown only after an administrator publishes them.
              </p>
              <Button href="/learning-center" className="mt-5">
                Clear filters
              </Button>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {courses.items.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}

          {courses.pages > 1 ? (
            <nav className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label="Course pages">
              {Array.from({ length: courses.pages }, (_, index) => index + 1).map((page) => {
                const params = new URLSearchParams();
                if (sp.q) params.set("q", sp.q);
                if (sp.category) params.set("category", sp.category);
                if (sp.level) params.set("level", sp.level);
                if (page > 1) params.set("page", String(page));
                return (
                  <Link
                    key={page}
                    href={`/learning-center${params.toString() ? `?${params.toString()}` : ""}`}
                    aria-current={page === courses.page ? "page" : undefined}
                    className={
                      page === courses.page
                        ? "rounded-md bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white"
                        : "rounded-md border border-ink-300 bg-white px-3 py-1.5 text-xs font-semibold text-ink-700 hover:border-green-600/40"
                    }
                  >
                    {page}
                  </Link>
                );
              })}
            </nav>
          ) : null}
        </Container>
      </section>

      <section className="border-t border-ink-200 bg-surface-50 py-12 sm:py-16">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-green-800">
                How learning works
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-navy-950">
                Read freely. Sign in to keep your place.
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                {[
                  {
                    title: "Enroll",
                    body: "Choose a course and add it to your private learning dashboard.",
                  },
                  {
                    title: "Complete lessons",
                    body: "Mark each lesson complete and take its knowledge check when one is available.",
                  },
                  {
                    title: "Finish",
                    body: "Complete every lesson and pass every knowledge check to unlock a participation certificate.",
                  },
                ].map((step) => (
                  <div
                    key={step.title}
                    className="rounded-xl border border-ink-200 bg-white p-4"
                  >
                    <h3 className="text-sm font-semibold text-navy-900">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-600">
                      {step.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <aside className="rounded-xl border border-green-200 bg-green-50 p-5">
              <div className="flex items-center gap-2 text-green-900">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                <h2 className="text-sm font-semibold">What a certificate means</h2>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-green-950/90">
                A Nonprofit Resource Hub certificate records completion of an
                educational course. It is not professional licensure, government
                accreditation, a legal qualification, or proof of competence.
              </p>
              <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-green-900/90">
                <Award className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                Certificates are available only when a course has them enabled and
                all lessons and knowledge checks are complete.
              </p>
              <Button href="/community/guidelines" variant="outline" size="sm" className="mt-4">
                Community learning guidelines
              </Button>
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}
