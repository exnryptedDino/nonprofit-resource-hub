import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/page-header";
import { LessonForm } from "@/components/admin/lesson-form";
import { can } from "@/lib/permissions";
import { requireAdmin } from "@/server/auth";
import {
  getCourse,
  getLessonForAdmin,
  listLearningFormOptions,
} from "@/server/courses";
import { NotFoundError } from "@/server/errors";

export const metadata = { title: "Edit lesson" };

export default async function EditLessonPage({
  params,
}: {
  params: Promise<{ id: string; lessonId: string }>;
}) {
  const user = await requireAdmin();
  if (!can(user.role, "courses.manage")) redirect("/admin");
  const { id: courseId, lessonId } = await params;
  let course;
  let lesson;
  try {
    [course, lesson] = await Promise.all([
      getCourse(courseId),
      getLessonForAdmin(courseId, lessonId),
    ]);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
  const options = await listLearningFormOptions();

  return (
    <div>
      <AdminPageHeader
        eyebrow="Course lesson"
        title={lesson.title}
        description={`${course.title} · ${lesson.module.title}. Edit content, approved media, readings, and linked library items.`}
        actions={
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/admin/courses/${course.id}/lessons/${lesson.id}/quiz`}
              className="inline-flex h-9 items-center rounded-lg border border-ink-300 bg-white px-3 text-xs font-semibold text-navy-900 hover:bg-ink-100"
            >
              {lesson.quiz ? "Edit knowledge check" : "Add knowledge check"}
            </Link>
            <Link
              href={`/admin/courses/${course.id}`}
              className="text-xs font-semibold text-green-800 hover:underline"
            >
              Back to course
            </Link>
          </div>
        }
      />
      <LessonForm
        courseId={course.id}
        modules={course.modules.map((module) => ({
          id: module.id,
          title: module.title,
          position: module.position,
        }))}
        articles={options.articles}
        downloads={options.downloads}
        initial={{
          id: lesson.id,
          moduleId: lesson.moduleId,
          title: lesson.title,
          slug: lesson.slug,
          summary: lesson.summary,
          content: lesson.content,
          readingMaterials: lesson.readingMaterials,
          videoUrl: lesson.videoUrl ?? "",
          estimatedMinutes: lesson.estimatedMinutes,
          position: lesson.position,
          relatedArticleIds: lesson.relatedArticles.map((entry) => entry.content.id),
          relatedTemplateIds: lesson.relatedTemplates.map((entry) => entry.download.id),
          resourceIds: lesson.resources.map((entry) => entry.download.id),
        }}
      />
    </div>
  );
}
