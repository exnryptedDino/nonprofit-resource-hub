import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { Notice } from "@/components/admin/notice";
import { StatusBadge } from "@/components/admin/status-badge";
import { formatDateTime } from "@/lib/format";
import { can } from "@/lib/permissions";
import { restoreRevisionAction } from "@/server/actions/content";
import { requireAdmin } from "@/server/auth";
import { getContent, listRevisions } from "@/server/content";
import { NotFoundError } from "@/server/errors";

export const metadata = {
  title: "Revision history",
  robots: { index: false, follow: false },
};

export default async function ContentHistoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ restored?: string; error?: string }>;
}) {
  const user = await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;

  let content;
  try {
    content = await getContent(user, id);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }

  const revisions = await listRevisions(user, id);
  const canRestore = can(user.role, "content.restore");

  return (
    <div>
      <AdminPageHeader
        eyebrow="History"
        title={content.title}
        description="Every save is captured with its editor and timestamp. Restoring a version creates a new revision, so nothing is lost."
        actions={
          <Link
            href={`/admin/content/${content.id}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-ink-300 bg-white px-3 text-xs font-semibold text-navy-900 hover:bg-ink-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to editor
          </Link>
        }
      />

      <Notice
        error={sp.error}
        success={sp.restored ? `Restored version ${sp.restored} as a new revision.` : undefined}
      />

      <div className="mb-4 flex items-center gap-2 text-xs text-ink-600">
        Current status
        <StatusBadge status={content.status} scheduledFor={content.scheduledFor} />
      </div>

      <div className="overflow-hidden rounded-xl border border-ink-200 bg-white shadow-card">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-ink-200 bg-surface-50 text-[11px] uppercase tracking-[0.1em] text-ink-600">
            <tr>
              <th className="px-4 py-2.5 font-semibold">Version</th>
              <th className="px-3 py-2.5 font-semibold">Saved</th>
              <th className="px-3 py-2.5 font-semibold">Editor</th>
              <th className="px-3 py-2.5 font-semibold">Status</th>
              <th className="px-3 py-2.5 font-semibold">Note</th>
              <th className="px-4 py-2.5 text-right font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-200">
            {revisions.map((revision, index) => (
              <tr key={revision.id} className="align-top">
                <td className="px-4 py-3">
                  <span className="font-semibold text-navy-900">v{revision.version}</span>
                  {index === 0 ? (
                    <span className="ml-2 rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-semibold text-green-800 ring-1 ring-inset ring-green-100">
                      Current
                    </span>
                  ) : null}
                </td>
                <td className="px-3 py-3 text-xs text-ink-600">
                  {formatDateTime(revision.createdAt)}
                </td>
                <td className="px-3 py-3 text-xs text-ink-700">
                  {revision.editor?.name ?? "System"}
                </td>
                <td className="px-3 py-3">
                  <StatusBadge status={revision.status} />
                </td>
                <td className="max-w-[220px] px-3 py-3 text-xs text-ink-600">
                  {revision.note ?? "—"}
                </td>
                <td className="px-4 py-3 text-right">
                  {canRestore && index !== 0 ? (
                    <form action={restoreRevisionAction} className="inline-flex">
                      <input type="hidden" name="contentId" value={content.id} />
                      <input type="hidden" name="revisionId" value={revision.id} />
                      <input type="hidden" name="version" value={revision.version} />
                      <ConfirmSubmit
                        variant="quiet"
                        message={`Restore version ${revision.version}? The current version stays in history.`}
                      >
                        <RotateCcw className="mr-1 h-3 w-3" aria-hidden="true" />
                        Restore
                      </ConfirmSubmit>
                    </form>
                  ) : (
                    <span className="text-xs text-ink-600">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!canRestore ? (
        <p className="mt-3 text-xs text-ink-600">
          Your role can view history but cannot restore revisions.
        </p>
      ) : null}
    </div>
  );
}
