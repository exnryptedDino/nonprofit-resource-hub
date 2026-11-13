import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { Notice } from "@/components/admin/notice";
import { StatusBadge } from "@/components/admin/status-badge";
import { inputClass, selectClass } from "@/components/admin/form-fields";
import { Button } from "@/components/ui/button";
import { COURSE_CATEGORY_LABELS, COURSE_CATEGORY_OPTIONS } from "@/lib/learning/constants";
import { formatDateTime } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAdmin } from "@/server/auth";
import { listCourses } from "@/server/courses";

export const metadata = { title: "Courses" };

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
    category?: string;
    saved?: string;
    deleted?: string;
    error?: string;
  }>;
}) {
  const user = await requireAdmin();
  if (!can(user.role, "courses.manage")) redirect("/admin");
  const sp = await searchParams;
  const courses = await listCourses(user, {
    q: sp.q,
    status: sp.status,
    category: sp.category,
  });

  return (
    <div>
      <AdminPageHeader
        eyebrow="Learning center"
        title="Courses"
        description="Create courses, order modules and lessons, attach approved resources, and manage knowledge checks. Published courses appear at /learning-center."
        actions={
          <Button href="/admin/courses/new">
            <Plus className="h-4 w-4" aria-hidden="true" />
            New course
          </Button>
        }
      />

      <Notice
        error={sp.error}
        success={
          sp.deleted ? "Course deleted." : sp.saved ? "Course saved." : undefined
        }
      />

      <form
        method="get"
        action="/admin/courses"
        className="mb-5 grid gap-3 rounded-xl border border-ink-200 bg-white p-4 shadow-card lg:grid-cols-[1fr_180px_220px_auto]"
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
            placeholder="Search title or description"
            className={`${inputClass} pl-9`}
          />
        </div>
        <div>
          <label htmlFor="status" className="sr-only">
            Status
          </label>
          <select
            id="status"
            name="status"
            defaultValue={sp.status ?? ""}
            className={selectClass}
          >
            <option value="">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>
        <div>
          <label htmlFor="category" className="sr-only">
            Category
          </label>
          <select
            id="category"
            name="category"
            defaultValue={sp.category ?? ""}
            className={selectClass}
          >
            <option value="">All categories</option>
            {COURSE_CATEGORY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="h-10 rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-800"
        >
          Filter
        </button>
      </form>

      {courses.length === 0 ? (
        <EmptyState
          title="No courses match"
          description="Create a course shell, add at least one module and lesson, then publish it when it is ready."
          action={<Button href="/admin/courses/new">Create a course</Button>}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-ink-200 bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-ink-200 bg-surface-50 text-[11px] uppercase tracking-[0.1em] text-ink-600">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Course</th>
                  <th className="px-3 py-2.5 font-semibold">Category</th>
                  <th className="px-3 py-2.5 font-semibold">Level</th>
                  <th className="px-3 py-2.5 font-semibold">Modules</th>
                  <th className="px-3 py-2.5 font-semibold">Enrolled</th>
                  <th className="px-3 py-2.5 font-semibold">Certificates</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="px-3 py-2.5 font-semibold">Updated</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Action</th>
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
                      <p className="mt-0.5 text-xs text-ink-600">
                        /learning-center/{course.slug} · {course.createdBy.name}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-xs text-ink-700">
                      {COURSE_CATEGORY_LABELS[course.category]}
                    </td>
                    <td className="px-3 py-3 text-xs capitalize text-ink-700">
                      {course.level.toLowerCase()}
                    </td>
                    <td className="px-3 py-3 text-xs text-ink-700">
                      {course._count.modules}
                    </td>
                    <td className="px-3 py-3 text-xs text-ink-700">
                      {course._count.enrollments}
                    </td>
                    <td className="px-3 py-3 text-xs text-ink-700">
                      {course._count.certificates}
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge status={course.status} />
                    </td>
                    <td className="px-3 py-3 text-xs text-ink-600">
                      {formatDateTime(course.updatedAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/courses/${course.id}`}
                        className="inline-flex h-8 items-center rounded-md bg-navy-900 px-2.5 text-[11px] font-semibold text-white hover:bg-navy-800"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <p className="mt-3 text-xs text-ink-600">
        Course management is limited to Content Managers and above. Signed in as{" "}
        {user.name}.
      </p>
    </div>
  );
}
