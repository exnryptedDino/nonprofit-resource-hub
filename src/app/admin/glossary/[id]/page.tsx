import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/page-header";
import { GlossaryForm } from "@/components/admin/glossary-form";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { can } from "@/lib/permissions";
import { deleteGlossaryAction } from "@/server/actions/glossary";
import { requireAdmin } from "@/server/auth";
import { getGlossaryTerm } from "@/server/glossary";
import { NotFoundError } from "@/server/errors";

export const metadata = { title: "Edit glossary term" };

export default async function EditGlossaryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAdmin();
  if (!can(user.role, "glossary.manage")) redirect("/admin");

  let term;
  try {
    term = await getGlossaryTerm((await params).id);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }

  return (
    <div>
      <AdminPageHeader
        eyebrow="Glossary"
        title={term.term}
        description="Editing does not change the public glossary yet; the reviewed static glossary remains in place."
        actions={<Link href="/admin/glossary" className="text-xs font-semibold text-green-800 hover:underline">Back to glossary</Link>}
      />
      <GlossaryForm
        initial={{
          id: term.id,
          term: term.term,
          slug: term.slug,
          definition: term.definition,
          category: term.category ?? "",
          sourceUrl: term.sourceUrl ?? "",
          status: term.status,
        }}
        submitLabel="Save changes"
      />
      <div className="mt-6 max-w-3xl rounded-xl border border-red-200 bg-red-50/50 p-5">
        <h2 className="text-sm font-semibold text-navy-900">Delete this term</h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-600">
          Deletion is permanent. Archive the term instead if you may need it later.
        </p>
        <form action={deleteGlossaryAction} className="mt-3">
          <input type="hidden" name="id" value={term.id} />
          <ConfirmSubmit message={`Delete “${term.term}” permanently?`}>Delete term</ConfirmSubmit>
        </form>
      </div>
    </div>
  );
}
