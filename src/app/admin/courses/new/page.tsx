import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/page-header";
import { CourseForm } from "@/components/admin/course-form";
import { can } from "@/lib/permissions";
import { requireAdmin } from "@/server/auth";

export const metadata = { title: "New course" };

export default async function NewCoursePage() {
  const user = await requireAdmin();
  if (!can(user.role, "courses.manage")) redirect("/admin");

  return (
    <div>
      <AdminPageHeader
        eyebrow="Courses"
        title="New course"
        description="Create the course shell first. Save it, then add modules in order."
        actions={<Link href="/admin/courses" className="text-xs font-semibold text-green-800 hover:underline">Back to courses</Link>}
      />
      <CourseForm
        initial={{
          title: "",
          slug: "",
          description: "",
          level: "BEGINNER",
          category: "STARTING_A_NONPROFIT",
          targetAudience: "",
          learningObjectives: "",
          estimatedMinutes: 0,
          certificateEnabled: false,
          status: "DRAFT",
        }}
        submitLabel="Create course"
      />
    </div>
  );
}
