import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/page-header";
import { GlossaryForm } from "@/components/admin/glossary-form";
import { can } from "@/lib/permissions";
import { requireAdmin } from "@/server/auth";

export const metadata = { title: "New glossary term" };

export default async function NewGlossaryPage() {
  const user = await requireAdmin();
  if (!can(user.role, "glossary.manage")) redirect("/admin");

  return (
    <div>
      <AdminPageHeader
        eyebrow="Glossary"
        title="New term"
        description="Write a definition that stands on its own and cite an authoritative source where possible."
        actions={<Link href="/admin/glossary" className="text-xs font-semibold text-green-800 hover:underline">Back to glossary</Link>}
      />
      <GlossaryForm
        initial={{ term: "", slug: "", definition: "", category: "", sourceUrl: "", status: "DRAFT" }}
        submitLabel="Create term"
      />
    </div>
  );
}
