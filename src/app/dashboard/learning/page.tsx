import type { Metadata } from "next";
import Link from "next/link";
import { Award, BookOpen, GraduationCap, PlayCircle } from "lucide-react";
import {
  DashboardEmpty,
  DashboardPageHeader,
  DashboardPanel,
  DashboardStat,
  ProgressBar,
} from "@/components/dashboard/dashboard-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import {
  COURSE_CATEGORY_LABELS,
  COURSE_LEVEL_LABELS,
  type CourseLevel,
} from "@/lib/learning/constants";
import { listLearningProgress } from "@/server/account";
import { requireAccount } from "@/server/auth";
import { listMyLearning } from "@/server/learning";
import { toggleLearningAction } from "@/server/actions/account";

export const metadata: Metadata = { title: "Learning center" };

export default async function LearningPage() {
  const account = await requireAccount();
  const [learning, guides] = await Promise.all([
    listMyLearning(account.id),
    listLearningProgress(account.id),
  ]);

  return (
    <div>
      <DashboardPageHeader
        eyebrow="Learning center"
        title="Your courses and certificates"
        description="Resume unfinished lessons, review completed courses, and manage the completion records tied to your account. Course progress is private."
        actions={
          <Button href="/learning-center" variant="outline" size="sm">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Browse courses
          </Button>
        }
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStat
          label="Active courses"
          value={learning.activeCount}
          hint="Enrolled and not yet complete"
          href="/learning-center"
        />
        <DashboardStat
          label="Completed courses"
          value={learning.completedCount}
          hint="Courses with all requirements met"
        />
        <DashboardStat
          label="Certificates"
          value={learning.certificates.length}
          hint="Educational completion records"
        />
        <DashboardStat
          label="Guides read"
          value={guides.completedCount}
          hint="Knowledge-center reading marks"
          href="/dashboard/learning#guides"
        />
      </div>

      {learning.items.length === 0 ? (
        <DashboardEmpty
          title="You have not enrolled in a course yet"
          description="Choose a course from the learning center. Enrollment is free and keeps your progress private."
          action={<Button href="/learning-center">Browse the course catalog</Button>}
        />
      ) : (
        <DashboardPanel
          title="Your courses"
          description="Newest enrollment first. Resume the next unfinished lesson or review a completed course."
        >
          <ul className="space-y-4">
            {learning.items.map((item) => {
              const level =
                COURSE_LEVEL_LABELS[item.course.level as CourseLevel] ??
                item.course.level;
              return (
                <li
                  key={item.id}
                  className="rounded-xl border border-ink-200 p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="navy">
                          {COURSE_CATEGORY_LABELS[item.course.category]}
                        </Badge>
                        <Badge>{level}</Badge>
                        {item.completedAt ? (
                          <Badge variant="green">Completed</Badge>
                        ) : null}
                      </div>
                      <h3 className="mt-2 text-base font-semibold text-navy-900">
                        <Link
                          href={`/learning-center/${item.course.slug}`}
                          className="hover:text-green-800 hover:underline"
                        >
                          {item.course.title}
                        </Link>
                      </h3>
                      <p className="mt-1 text-xs text-ink-600">
                        {item.completedCount} of {item.totalLessons} lessons complete
                        {item.course.estimatedMinutes > 0
                          ? ` · ${item.course.estimatedMinutes} min total`
                          : ""}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {item.resumeSlug ? (
                        <Button
                          href={`/learning-center/${item.course.slug}/lessons/${item.resumeSlug}`}
                          size="sm"
                        >
                          {item.percent === 100 ? "Review" : "Resume"}
                        </Button>
                      ) : null}
                      {item.certificate ? (
                        <Button
                          href={`/dashboard/learning/certificates/${item.certificate.id}`}
                          variant="outline"
                          size="sm"
                        >
                          <Award className="h-3.5 w-3.5" aria-hidden="true" />
                          Certificate
                        </Button>
                      ) : null}
                    </div>
                  </div>
                  <div className="mt-4">
                    <ProgressBar
                      value={item.percent}
                      label={`${item.course.title} lessons complete`}
                    />
                  </div>
                  {item.completedAt ? (
                    <p className="mt-2 text-xs text-ink-600">
                      Course completed {formatDate(item.completedAt)}.
                    </p>
                  ) : (
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-600">
                      <PlayCircle className="h-3.5 w-3.5 text-green-700" aria-hidden="true" />
                      Enrolled {formatDate(item.enrolledAt)}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </DashboardPanel>
      )}

      {learning.certificates.length > 0 ? (
        <div className="mt-6">
          <DashboardPanel
            title="Certificates"
            description="Private completion records for educational participation. Not professional licensure or accreditation."
          >
            <ul className="divide-y divide-ink-100">
              {learning.certificates.map((certificate) => (
                <li
                  key={certificate.id}
                  className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <Award className="h-5 w-5 shrink-0 text-green-700" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/dashboard/learning/certificates/${certificate.id}`}
                      className="text-sm font-semibold text-navy-900 hover:text-green-800 hover:underline"
                    >
                      {certificate.courseTitle}
                    </Link>
                    <p className="mt-0.5 text-xs text-ink-600">
                      {certificate.certificateNumber} · issued{" "}
                      {formatDate(certificate.issuedAt)}
                    </p>
                  </div>
                  <Link
                    href={`/dashboard/learning/certificates/${certificate.id}`}
                    className="text-xs font-semibold text-green-800 hover:underline"
                  >
                    View
                  </Link>
                </li>
              ))}
            </ul>
          </DashboardPanel>
        </div>
      ) : null}

      <div id="guides" className="mt-6 scroll-mt-24">
        <DashboardPanel
          title="Guide reading history"
          description="Self-reported completion of knowledge-center guides, separate from course progress. It does not certify knowledge or compliance."
          actions={
            <Button href="/library" variant="outline" size="sm">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Browse guides
            </Button>
          }
        >
          {guides.items.length === 0 ? (
            <p className="text-sm leading-relaxed text-ink-600">
              You have not marked any knowledge-center guides complete. Open a guide
              and use “Mark as complete” at the end of its page.
            </p>
          ) : (
            <ul className="divide-y divide-ink-100">
              {guides.items.map((item) => (
                <li
                  key={item.contentId}
                  className="flex flex-wrap items-start gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/library/${item.content.slug}`}
                      className="text-sm font-semibold text-navy-900 hover:text-green-800 hover:underline"
                    >
                      {item.content.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-ink-600">
                      {item.content.category?.name ?? "Knowledge center"} · completed{" "}
                      {formatDate(item.completedAt)}
                    </p>
                  </div>
                  <form action={toggleLearningAction}>
                    <input type="hidden" name="contentId" value={item.contentId} />
                    <input type="hidden" name="returnTo" value="/dashboard/learning" />
                    <button
                      type="submit"
                      className="inline-flex h-9 items-center rounded-lg border border-ink-300 bg-white px-3 text-xs font-semibold text-ink-700 hover:border-red-300 hover:text-red-700"
                    >
                      Reopen
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </DashboardPanel>
      </div>
    </div>
  );
}
