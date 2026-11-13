import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BookOpen, ExternalLink, Plus } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { CourseForm } from "@/components/admin/course-form";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { Field, inputClass, textareaClass } from "@/components/admin/form-fields";
import { Notice } from "@/components/admin/notice";
import { can } from "@/lib/permissions";
import { COURSE_CATEGORY_LABELS } from "@/lib/learning/constants";
import {
  deleteCourseAction,
  deleteLessonAction,
  deleteModuleAction,
  saveModuleAction,
} from "@/server/actions/courses";
import { requireAdmin } from "@/server/auth";
import { getCourse } from "@/server/courses";
import { NotFoundError } from "@/server/errors";

export const metadata = { title: "Edit course" };

export default async function EditCoursePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; deleted?: string; error?: string }>;
}) {
  const user = await requireAdmin();
  if (!can(user.role, "courses.manage")) redirect("/admin");

  let course;
  try {
    course = await getCourse((await params).id);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
  const sp = await searchParams;
  const lessonCount = course.modules.reduce(
    (count, module) => count + module.lessons.length,
    0,
  );

  return (
    <div>
      <AdminPageHeader
        eyebrow="Course"
        title={course.title}
        description={`${COURSE_CATEGORY_LABELS[course.category]} · ${course.modules.length} module(s) · ${lessonCount} lesson(s). Use the public course page to review the learner experience.`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/courses"
              className="text-xs font-semibold text-green-800 hover:underline"
            >
              Back to courses
            </Link>
            {course.status === "PUBLISHED" ? (
              <Link
                href={`/learning-center/${course.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1 text-xs font-semibold text-green-800 hover:underline"
              >
                View public course
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        }
      />

      <Notice
        error={sp.error}
        success={
          sp.saved
            ? "Course changes saved."
            : sp.deleted
              ? "Course content updated."
              : undefined
        }
      />

      <CourseForm
        initial={{
          id: course.id,
          title: course.title,
          slug: course.slug,
          description: course.description,
          level: course.level,
          category: course.category,
          targetAudience: course.targetAudience,
          learningObjectives: course.learningObjectives,
          estimatedMinutes: course.estimatedMinutes,
          certificateEnabled: course.certificateEnabled,
          status: course.status,
          featuredImage: course.featuredImage,
        }}
        submitLabel="Save course"
      />

      <section className="mt-6 max-w-4xl rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-navy-900">Modules and lessons</h2>
            <p className="mt-1 text-xs text-ink-600">
              Lessons are ordered within each module. Every module needs at least
              one lesson before this course can be published.
            </p>
          </div>
          <Link
            href={`/admin/courses/${course.id}/lessons/new`}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-navy-900 px-3 text-xs font-semibold text-white hover:bg-navy-800"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add lesson
          </Link>
        </div>

        {course.modules.length === 0 ? (
          <p className="mt-4 rounded-lg border border-dashed border-ink-300 bg-surface-50 px-4 py-6 text-center text-sm text-ink-600">
            No modules yet. Add the first module below, then add lessons to it.
          </p>
        ) : (
          <div className="mt-5 space-y-5">
            {course.modules.map((module) => (
              <div key={module.id} className="rounded-lg border border-ink-200">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink-100 bg-surface-50 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-navy-900">
                      {module.position}. {module.title}
                    </p>
                    {module.description ? (
                      <p className="mt-0.5 text-xs leading-relaxed text-ink-600">
                        {module.description}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/admin/courses/${course.id}/lessons/new?module=${module.id}`}
                      className="text-xs font-semibold text-green-800 hover:underline"
                    >
                      Add lesson
                    </Link>
                    <form action={deleteModuleAction}>
                      <input type="hidden" name="courseId" value={course.id} />
                      <input type="hidden" name="moduleId" value={module.id} />
                      <ConfirmSubmit
                        message={`Remove “${module.title}” and all its lessons?`}
                        variant="quiet"
                      >
                        Remove module
                      </ConfirmSubmit>
                    </form>
                  </div>
                </div>

                {module.lessons.length === 0 ? (
                  <p className="px-4 py-4 text-xs text-ink-600">
                    No lessons in this module yet.
                  </p>
                ) : (
                  <ol className="divide-y divide-ink-100">
                    {module.lessons.map((lesson) => (
                      <li
                        key={lesson.id}
                        className="flex flex-wrap items-start justify-between gap-3 px-4 py-3"
                      >
                        <div className="min-w-0">
                          <Link
                            href={`/admin/courses/${course.id}/lessons/${lesson.id}`}
                            className="text-sm font-semibold text-navy-900 hover:text-green-800 hover:underline"
                          >
                            {lesson.position}. {lesson.title}
                          </Link>
                          <p className="mt-0.5 text-xs text-ink-600">
                            {lesson.estimatedMinutes} min ·{" "}
                            {lesson.quiz ? "Knowledge check saved" : "No knowledge check"}
                            {lesson._count.progress > 0
                              ? ` · ${lesson._count.progress} completion(s)`
                              : ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <Link
                            href={`/admin/courses/${course.id}/lessons/${lesson.id}/quiz`}
                            className="text-xs font-semibold text-green-800 hover:underline"
                          >
                            {lesson.quiz ? "Edit quiz" : "Add quiz"}
                          </Link>
                          <form action={deleteLessonAction}>
                            <input type="hidden" name="courseId" value={course.id} />
                            <input type="hidden" name="lessonId" value={lesson.id} />
                            <ConfirmSubmit
                              message={`Delete lesson “${lesson.title}”?`}
                              variant="quiet"
                            >
                              Delete lesson
                            </ConfirmSubmit>
                          </form>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}

                <details className="border-t border-ink-100 px-4 py-3">
                  <summary className="cursor-pointer text-xs font-semibold text-ink-700">
                    Edit module details
                  </summary>
                  <form action={saveModuleAction} className="mt-3 space-y-3">
                    <input type="hidden" name="courseId" value={course.id} />
                    <input type="hidden" name="moduleId" value={module.id} />
                    <div className="grid gap-3 sm:grid-cols-[1fr_100px]">
                      <Field label="Module title" htmlFor={`module-title-${module.id}`}>
                        <input
                          id={`module-title-${module.id}`}
                          name="title"
                          defaultValue={module.title}
                          required
                          maxLength={160}
                          className={inputClass}
                        />
                      </Field>
                      <Field label="Position" htmlFor={`module-position-${module.id}`}>
                        <input
                          id={`module-position-${module.id}`}
                          name="position"
                          type="number"
                          min={0}
                          max={999}
                          defaultValue={module.position}
                          className={inputClass}
                        />
                      </Field>
                    </div>
                    <Field
                      label="Description"
                      htmlFor={`module-description-${module.id}`}
                    >
                      <textarea
                        id={`module-description-${module.id}`}
                        name="description"
                        rows={2}
                        maxLength={2000}
                        defaultValue={module.description ?? ""}
                        className={textareaClass}
                      />
                    </Field>
                    <button
                      type="submit"
                      className="inline-flex h-9 items-center rounded-lg border border-ink-300 bg-white px-3 text-xs font-semibold text-navy-900 hover:bg-ink-100"
                    >
                      Save module
                    </button>
                  </form>
                </details>
              </div>
            ))}
          </div>
        )}

        <form action={saveModuleAction} className="mt-6 space-y-4 rounded-lg border border-ink-200 bg-surface-50 p-4">
          <input type="hidden" name="courseId" value={course.id} />
          <h3 className="text-sm font-semibold text-navy-900">Add a module</h3>
          <Field label="Module title" htmlFor="moduleTitle" required>
            <input
              id="moduleTitle"
              name="title"
              required
              maxLength={160}
              className={inputClass}
            />
          </Field>
          <Field label="Description" htmlFor="moduleDescription">
            <textarea
              id="moduleDescription"
              name="description"
              rows={2}
              maxLength={2000}
              className={textareaClass}
            />
          </Field>
          <button
            type="submit"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-green-700 px-3.5 text-sm font-semibold text-white hover:bg-green-800"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Add module
          </button>
        </form>
      </section>

      <div className="mt-6 max-w-4xl rounded-xl border border-red-200 bg-red-50/50 p-5">
        <h2 className="text-sm font-semibold text-navy-900">Delete this course</h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-600">
          This removes the course, its modules, lessons, questions, enrollments,
          progress, and certificates. It cannot be undone.
        </p>
        <form action={deleteCourseAction} className="mt-3">
          <input type="hidden" name="id" value={course.id} />
          <ConfirmSubmit message={`Delete “${course.title}” and all learning records permanently?`}>
            Delete course
          </ConfirmSubmit>
        </form>
      </div>
    </div>
  );
}
