import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/page-header";
import { LessonForm } from "@/components/admin/lesson-form";
import { can } from "@/lib/permissions";
import { requireAdmin } from "@/server/auth";
import { getCourse, listLearningFormOptions } from "@/server/courses";
import { NotFoundError } from "@/server/errors";

export const metadata = { title: "New lesson" };

export default async function NewLessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ module?: string }>;
}) {
  const user = await requireAdmin();
  if (!can(user.role, "courses.manage")) redirect("/admin");
  const courseId = (await params).id;
  let course;
  try {
    course = await getCourse(courseId);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
  if (course.modules.length === 0) {
    redirect(`/admin/courses/${courseId}?error=${encodeURIComponent("Add a module before adding lessons.")}`);
  }
  const selectedModule = (await searchParams).module;
  const moduleRecord =
    course.modules.find((module) => module.id === selectedModule) ?? course.modules[0];
  const options = await listLearningFormOptions();

  return (
    <div>
      <AdminPageHeader
        eyebrow="Course lesson"
        title={`New lesson in ${course.title}`}
        description="Lessons are Markdown-based, can link approved media and resources, and can have one knowledge check."
        actions={
          <Link
            href={`/admin/courses/${course.id}`}
            className="text-xs font-semibold text-green-800 hover:underline"
          >
            Back to course
          </Link>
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
          moduleId: moduleRecord.id,
          title: "",
          slug: "",
          summary: "",
          content: "",
          readingMaterials: "",
          videoUrl: "",
          estimatedMinutes: 0,
          position:
            Math.max(0, ...moduleRecord.lessons.map((lesson) => lesson.position)) + 1,
          relatedArticleIds: [],
          relatedTemplateIds: [],
          resourceIds: [],
        }}
      />
    </div>
  );
}
