import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { StatusBadge } from "@/components/admin/status-badge";
import { COURSE_CATEGORY_LABELS } from "@/lib/learning/constants";
import { formatDateTime } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAdmin } from "@/server/auth";
import { listCourseCompletionSummary, listRecentCourseEnrollments } from "@/server/courses";

export const metadata = { title: "Learning completion data" };

export default async function AdminLearningPage() {
  const user = await requireAdmin();
  if (!can(user.role, "courses.manage")) redirect("/admin");
  const includeIdentity = can(user.role, "users.manage");
  const [courses, recent] = await Promise.all([
    listCourseCompletionSummary(user),
    listRecentCourseEnrollments(user, { includeIdentity }),
  ]);
  const totalEnrollments = courses.reduce(
    (total, course) => total + course._count.enrollments,
    0,
  );
  const totalCompleted = courses.reduce(
    (total, course) => total + course.completedEnrollments,
    0,
  );
  const totalCertificates = courses.reduce(
    (total, course) => total + course._count.certificates,
    0,
  );

  return (
    <div>
      <AdminPageHeader
        eyebrow="Learning center"
        title="Completion data"
        description="Read-only course enrollment and completion totals. This page shows aggregate learning activity, not learner quiz answers or private browsing history."
        actions={
          <Link
            href="/admin/courses"
            className="text-xs font-semibold text-green-800 hover:underline"
          >
            Manage courses
          </Link>
        }
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Enrollments", value: totalEnrollments, hint: "All courses" },
          { label: "Completions", value: totalCompleted, hint: "All lessons and quizzes" },
          { label: "Certificates issued", value: totalCertificates, hint: "Participation records" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-ink-200 bg-white p-4 shadow-card"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-600">
              {stat.label}
            </p>
            <p className="mt-2 text-2xl font-bold text-navy-950">{stat.value}</p>
            <p className="mt-1 text-[11px] text-ink-600">{stat.hint}</p>
          </div>
        ))}
      </div>

      {courses.length === 0 ? (
        <EmptyState
          title="No courses yet"
          description="Create and publish a course to begin collecting aggregate completion data."
          action={
            <Link
              href="/admin/courses/new"
              className="inline-flex h-9 items-center rounded-lg bg-green-700 px-4 text-sm font-semibold text-white hover:bg-green-800"
            >
              Create a course
            </Link>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-ink-200 bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-ink-200 bg-surface-50 text-[11px] uppercase tracking-[0.1em] text-ink-600">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Course</th>
                  <th className="px-3 py-2.5 font-semibold">Category</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="px-3 py-2.5 font-semibold">Enrollments</th>
                  <th className="px-3 py-2.5 font-semibold">Completed</th>
                  <th className="px-3 py-2.5 font-semibold">Certificates</th>
                  <th className="px-3 py-2.5 font-semibold">Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-200">
                {courses.map((course) => (
                  <tr key={course.id} className="hover:bg-surface-50">
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/courses/${course.id}`}
                        className="font-semibold text-navy-900 hover:text-green-800 hover:underline"
                      >
                        {course.title}
                      </Link>
                    </td>
                    <td className="px-3 py-3 text-xs text-ink-700">
                      {COURSE_CATEGORY_LABELS[course.category]}
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge status={course.status} />
                    </td>
                    <td className="px-3 py-3 text-xs tabular-nums text-ink-700">
                      {course._count.enrollments}
                    </td>
                    <td className="px-3 py-3 text-xs tabular-nums text-ink-700">
                      {course.completedEnrollments}
                    </td>
                    <td className="px-3 py-3 text-xs tabular-nums text-ink-700">
                      {course._count.certificates}
                    </td>
                    <td className="px-3 py-3 text-xs tabular-nums text-ink-700">
                      {course._count.enrollments === 0
                        ? "—"
                        : `${Math.round((course.completedEnrollments / course._count.enrollments) * 100)}%`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <section className="mt-6 rounded-xl border border-ink-200 bg-white shadow-card">
        <div className="border-b border-ink-200 px-5 py-4">
          <h2 className="text-base font-semibold text-navy-900">Recent enrollments</h2>
          <p className="mt-1 text-xs text-ink-600">
            Newest first. Account names and emails are shown only to account
            administrators; other course managers see the enrollment without learner
            identity.
          </p>
        </div>
        <div className="p-5">
          {recent.length === 0 ? (
            <p className="text-sm text-ink-600">No enrollments yet.</p>
          ) : (
            <ul className="divide-y divide-ink-100">
              {recent.map((enrollment) => (
                <li
                  key={enrollment.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-navy-900">
                      {enrollment.course.title}
                    </p>
                    <p className="text-xs text-ink-600">
                      {enrollment.user
                        ? `${enrollment.user.name} · ${enrollment.user.email} · `
                        : "Learner identity hidden · "}
                      {enrollment.course.status.toLowerCase()}
                    </p>
                  </div>
                  <div className="text-right text-xs text-ink-600">
                    <p>Enrolled {formatDateTime(enrollment.enrolledAt)}</p>
                    {enrollment.completedAt ? (
                      <p className="font-semibold text-green-800">
                        Completed {formatDateTime(enrollment.completedAt)}
                        {enrollment.certificate
                          ? ` · ${enrollment.certificate.certificateNumber}`
                          : ""}
                      </p>
                    ) : (
                      <p>In progress</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
