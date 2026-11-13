import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAdmin } from "@/server/auth";
import { listNewsletterSubscribers } from "@/server/newsletter";

export const metadata: Metadata = { title: "Newsletter list" };

export default async function NewsletterAdminPage() {
  const user = await requireAdmin();
  if (!can(user.role, "users.manage")) redirect("/admin");
  const { subscribers, counts } = await listNewsletterSubscribers(user);

  return (
    <div>
      <AdminPageHeader
        eyebrow="Audience"
        title="Newsletter subscribers"
        description="Double opt-in consent records. Campaign sending is not implemented; this page is an operational view, not a broadcast tool. Do not export or use these addresses without an approved email process."
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Confirmed", value: counts.confirmed },
          { label: "Pending confirmation", value: counts.pending },
          { label: "Unsubscribed", value: counts.unsubscribed },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-ink-200 bg-white p-4 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-600">
              {item.label}
            </p>
            <p className="mt-2 text-2xl font-bold text-navy-950">{item.value}</p>
          </div>
        ))}
      </div>

      {subscribers.length === 0 ? (
        <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
          <EmptyState
            title="No newsletter subscribers yet"
            description="The footer signup stores a pending subscription and sends a confirmation link. Only confirmed addresses are eligible to receive a future newsletter."
          />
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-ink-200 bg-white shadow-card">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-ink-200 bg-surface-50 text-[11px] uppercase tracking-[0.1em] text-ink-600">
              <tr>
                <th className="px-5 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Confirmed</th>
                <th className="px-5 py-3 font-semibold">Added</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {subscribers.map((subscriber) => (
                <tr key={subscriber.id}>
                  <td className="max-w-[260px] truncate px-5 py-3 font-medium text-ink-800">
                    {subscriber.email}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        subscriber.status === "CONFIRMED"
                          ? "green"
                          : subscriber.status === "UNSUBSCRIBED"
                            ? "neutral"
                            : "warning"
                      }
                    >
                      {subscriber.status.toLowerCase()}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-600">
                    {subscriber.confirmedAt ? formatDateTime(subscriber.confirmedAt) : "—"}
                  </td>
                  <td className="px-5 py-3 text-xs text-ink-600">
                    {formatDateTime(subscriber.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
