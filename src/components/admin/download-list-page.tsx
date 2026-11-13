import Link from "next/link";
import { redirect } from "next/navigation";
import { Download, Plus, Search } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { Notice } from "@/components/admin/notice";
import { StatusBadge } from "@/components/admin/status-badge";
import { inputClass, selectClass } from "@/components/admin/form-fields";
import { Button } from "@/components/ui/button";
import { formatDateTime, formatNumber } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAdmin } from "@/server/auth";
import { listDownloads } from "@/server/downloads";

export async function DownloadListPage({
  kind,
  title,
  description,
  basePath,
  searchParams,
}: {
  kind: "TEMPLATE" | "DOWNLOAD";
  title: string;
  description: string;
  basePath: string;
  searchParams: Promise<{ q?: string; status?: string; saved?: string; deleted?: string; error?: string }>;
}) {
  const user = await requireAdmin();
  if (!can(user.role, "downloads.manage")) redirect("/admin");
  const sp = await searchParams;
  const status = ["DRAFT", "PUBLISHED", "ARCHIVED"].includes(sp.status ?? "")
    ? sp.status
    : undefined;
  const items = await listDownloads(user, kind, { q: sp.q, status });

  return (
    <div>
      <AdminPageHeader
        eyebrow="Library"
        title={title}
        description={description}
        actions={
          <Button href={`/admin/downloads/new?kind=${kind}`}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            New {kind === "TEMPLATE" ? "template" : "download"}
          </Button>
        }
      />

      <Notice
        error={sp.error}
        success={sp.deleted ? "Item deleted." : sp.saved ? "Item saved." : undefined}
      />

      <form method="get" action={basePath} className="mb-5 grid gap-3 rounded-xl border border-ink-200 bg-white p-4 shadow-card sm:grid-cols-[1fr_180px_auto]">
        <div className="relative">
          <label htmlFor="q" className="sr-only">Search</label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-600" aria-hidden="true" />
          <input id="q" name="q" type="search" defaultValue={sp.q ?? ""} placeholder="Search title or description" className={`${inputClass} pl-9`} />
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
        <button type="submit" className="h-10 rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-800">Filter</button>
      </form>

      {items.length === 0 ? (
        <EmptyState
          title={`No ${kind === "TEMPLATE" ? "templates" : "downloads"} yet`}
          description="Upload a document in the media library, then attach it here with a description and publication status. Downloads are counted when files are actually served."
          action={<Button href={`/admin/downloads/new?kind=${kind}`}>Add the first one</Button>}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-ink-200 bg-white shadow-card">
          <div className="border-b border-ink-200 px-4 py-3 text-xs text-ink-600">
            {items.length} item(s) · {user.name}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-ink-200 bg-surface-50 text-[11px] uppercase tracking-[0.1em] text-ink-600">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Title</th>
                  <th className="px-3 py-2.5 font-semibold">Category</th>
                  <th className="px-3 py-2.5 font-semibold">File</th>
                  <th className="px-3 py-2.5 font-semibold">Version</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="px-3 py-2.5 font-semibold">Downloads</th>
                  <th className="px-3 py-2.5 font-semibold">Updated</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-200">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-50">
                    <td className="max-w-[280px] px-4 py-3">
                      <Link href={`/admin/downloads/${item.id}`} className="font-semibold text-navy-900 hover:text-green-800 hover:underline">{item.title}</Link>
                      <p className="mt-0.5 truncate text-xs text-ink-600">/{item.slug}</p>
                    </td>
                    <td className="px-3 py-3 text-xs text-ink-600">{item.category?.name ?? "—"}</td>
                    <td className="max-w-[200px] px-3 py-3">
                      <Link href={`/api/media/${item.file.id}`} target="_blank" className="inline-flex items-center gap-1 truncate text-xs font-medium text-green-800 hover:underline">
                        <Download className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">{item.file.filename}</span>
                      </Link>
                    </td>
                    <td className="px-3 py-3 text-xs text-ink-600">{item.version ?? "—"}</td>
                    <td className="px-3 py-3"><StatusBadge status={item.status} /></td>
                    <td className="px-3 py-3 text-xs font-semibold text-navy-900">{formatNumber(item.downloadCount)}</td>
                    <td className="px-3 py-3 text-xs text-ink-600">{formatDateTime(item.updatedAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/admin/downloads/${item.id}`} className="inline-flex h-8 items-center rounded-md bg-navy-900 px-2.5 text-[11px] font-semibold text-white hover:bg-navy-800">Edit</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
