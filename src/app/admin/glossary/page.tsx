import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { Notice } from "@/components/admin/notice";
import { StatusBadge } from "@/components/admin/status-badge";
import { inputClass, selectClass } from "@/components/admin/form-fields";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAdmin } from "@/server/auth";
import { listGlossaryTerms } from "@/server/glossary";

export const metadata = { title: "Glossary" };

export default async function GlossaryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; saved?: string; deleted?: string; error?: string }>;
}) {
  const user = await requireAdmin();
  if (!can(user.role, "glossary.manage")) redirect("/admin");
  const sp = await searchParams;
  const status = ["DRAFT", "PUBLISHED", "ARCHIVED"].includes(sp.status ?? "")
    ? (sp.status as "DRAFT" | "PUBLISHED" | "ARCHIVED")
    : undefined;
  const terms = await listGlossaryTerms(user, { q: sp.q, status });

  return (
    <div>
      <AdminPageHeader
        eyebrow="Library"
        title="Glossary"
        description="Definitions used across the platform. Publishing here does not yet change the public glossary, which is still the reviewed static set."
        actions={
          <Button href="/admin/glossary/new">
            <Plus className="h-4 w-4" aria-hidden="true" />
            New term
          </Button>
        }
      />

      <Notice
        error={sp.error}
        success={
          sp.deleted ? "Glossary term deleted." : sp.saved ? "Glossary term saved." : undefined
        }
      />

      <form method="get" action="/admin/glossary" className="mb-5 grid gap-3 rounded-xl border border-ink-200 bg-white p-4 shadow-card sm:grid-cols-[1fr_180px_auto]">
        <div className="relative">
          <label htmlFor="q" className="sr-only">Search terms</label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-600" aria-hidden="true" />
          <input id="q" name="q" type="search" defaultValue={sp.q ?? ""} placeholder="Search term or definition" className={`${inputClass} pl-9`} />
        </div>
        <div>
          <label htmlFor="status" className="sr-only">Status</label>
          <select id="status" name="status" defaultValue={status ?? ""} className={selectClass}>
            <option value="">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>
        <button type="submit" className="h-10 rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-800">
          Filter
        </button>
      </form>

      {terms.length === 0 ? (
        <EmptyState
          title="No glossary terms"
          description="Add a term with a reviewed definition. Terms are separate from article content and keep their own publication status."
          action={<Button href="/admin/glossary/new">Add the first term</Button>}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-ink-200 bg-white shadow-card">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-ink-200 bg-surface-50 text-[11px] uppercase tracking-[0.1em] text-ink-600">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Term</th>
                <th className="px-3 py-2.5 font-semibold">Category</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 font-semibold">Updated</th>
                <th className="px-4 py-2.5 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-200">
              {terms.map((term) => (
                <tr key={term.id} className="hover:bg-surface-50">
                  <td className="px-4 py-3">
                    <Link href={`/admin/glossary/${term.id}`} className="font-semibold text-navy-900 hover:text-green-800 hover:underline">
                      {term.term}
                    </Link>
                    <p className="mt-0.5 truncate text-xs text-ink-600">/{term.slug}</p>
                  </td>
                  <td className="px-3 py-3 text-xs text-ink-700">{term.category ?? "—"}</td>
                  <td className="px-3 py-3"><StatusBadge status={term.status} /></td>
                  <td className="px-3 py-3 text-xs text-ink-600">{formatDateTime(term.updatedAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/admin/glossary/${term.id}`} className="inline-flex h-8 items-center rounded-md bg-navy-900 px-2.5 text-[11px] font-semibold text-white hover:bg-navy-800">
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-3 text-xs text-ink-600">
        Signed in as {user.name}. Glossary management is limited to Content Managers and above.
      </p>
    </div>
  );
}
