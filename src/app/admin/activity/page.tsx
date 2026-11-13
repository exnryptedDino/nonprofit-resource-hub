import { redirect } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { formatDateTime } from "@/lib/format";
import { can } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/server/auth";

export const metadata = { title: "Activity log" };

export default async function ActivityPage() {
  const user = await requireAdmin();
  if (!can(user.role, "audit.view")) redirect("/admin");

  const entries = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div>
      <AdminPageHeader
        eyebrow="Access"
        title="Activity log"
        description="A durable record of administrative actions. Timestamps, actors, and affected entities are captured server-side, including system-scheduled publications."
      />

      {entries.length === 0 ? (
        <EmptyState title="No activity yet" description="Create, edit, publish, upload, or manage users and the action will appear here." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-ink-200 bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-ink-200 bg-surface-50 text-[11px] uppercase tracking-[0.1em] text-ink-600">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">When</th>
                  <th className="px-3 py-2.5 font-semibold">Actor</th>
                  <th className="px-3 py-2.5 font-semibold">Action</th>
                  <th className="px-3 py-2.5 font-semibold">Summary</th>
                  <th className="px-4 py-2.5 font-semibold">Entity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-200">
                {entries.map((entry) => (
                  <tr key={entry.id} className="align-top">
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-ink-600">{formatDateTime(entry.createdAt)}</td>
                    <td className="px-3 py-3">
                      <p className="text-xs font-semibold text-navy-900">{entry.actorName}</p>
                      <p className="text-[11px] text-ink-600">{entry.actorEmail}</p>
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-ink-700">{entry.action}</td>
                    <td className="max-w-[380px] px-3 py-3 text-xs leading-relaxed text-ink-700">{entry.summary}</td>
                    <td className="px-4 py-3 text-[11px] text-ink-600">
                      {entry.entityType}
                      {entry.entityId ? <span className="block font-mono text-[10px]">{entry.entityId.slice(0, 12)}…</span> : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <p className="mt-3 text-xs text-ink-600">Showing the latest {entries.length} entries (maximum 100).</p>
    </div>
  );
}
