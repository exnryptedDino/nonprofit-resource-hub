import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BarChart3, Download, Eye, Search, UserPlus, Wrench } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { formatDate, formatNumber } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAdmin } from "@/server/auth";
import { getAnalyticsOverview } from "@/server/analytics";

export const metadata: Metadata = { title: "Analytics" };

export default async function AnalyticsPage() {
  const user = await requireAdmin();
  if (!can(user.role, "analytics.view")) redirect("/admin");
  const data = await getAnalyticsOverview(user);

  const metrics = [
    { label: "Page views", value: data.totals.pageViews, icon: Eye },
    { label: "Unique visitors", value: data.totals.visitors, icon: UserPlus },
    { label: "Returning visitors", value: data.totals.returningVisitors, icon: UserPlus },
    { label: "Searches", value: data.totals.searches, icon: Search },
    { label: "Downloads", value: data.totals.downloads, icon: Download },
    { label: "Tool views", value: data.totals.toolViews, icon: Wrench },
    { label: "Registrations", value: data.totals.registrations, icon: UserPlus },
  ];
  const maxDaily = Math.max(1, ...data.daily.map((day) => day.views));

  return (
    <div>
      <AdminPageHeader
        eyebrow="Measurement"
        title="Privacy-conscious analytics"
        description="First-party, consent-gated totals for the last 30 days. No IP addresses, user agents, referrers, account IDs, or advertising identifiers are stored in these events."
      />

      <div className="rounded-xl border border-ink-200 bg-white p-4 shadow-card">
        <p className="text-xs leading-relaxed text-ink-600">
          <span className="font-semibold text-navy-900">Coverage:</span>{" "}
          {formatNumber(data.sampleSize)} event{data.sampleSize === 1 ? "" : "s"} in this view.
          Visitors who decline analytics are not counted. Returning visitors are unique
          first-party visitors with more than one visit in the period. Reports are limited to
          50,000 events; use the event table for investigation if the limit is reached.
        </p>
      </div>

      <dl className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div key={metric.label} className="rounded-xl border border-ink-200 bg-white p-4 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-600">
                    {metric.label}
                  </dt>
                  <dd className="mt-2 text-2xl font-bold tracking-tight text-navy-950">
                    {formatNumber(metric.value)}
                  </dd>
                </div>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-50 text-green-800">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </div>
          );
        })}
      </dl>

      {data.sampleSize === 0 ? (
        <div className="mt-6 rounded-xl border border-ink-200 bg-white p-5 shadow-card">
          <EmptyState
            title="No consenting analytics yet"
            description="Visitors see a consent banner on their first visit. Events appear here only after they allow analytics. Declining or ignoring the banner records nothing."
          />
        </div>
      ) : (
        <>
          <section className="mt-6 rounded-xl border border-ink-200 bg-white shadow-card">
            <div className="border-b border-ink-200 px-5 py-4">
              <h2 className="text-base font-semibold text-navy-900">Daily page views</h2>
              <p className="mt-0.5 text-xs text-ink-600">
                Last 14 days, based only on consenting visitors.
              </p>
            </div>
            <div className="space-y-3 p-5">
              {data.daily.map((day) => (
                <div key={day.date} className="grid grid-cols-[110px_1fr_66px] items-center gap-3">
                  <span className="text-xs text-ink-600">{formatDate(`${day.date}T00:00:00.000Z`)}</span>
                  <div className="h-2.5 overflow-hidden rounded-full bg-surface-50 ring-1 ring-inset ring-ink-100">
                    <div
                      className="h-full rounded-full bg-green-700"
                      style={{ width: `${Math.max(day.views > 0 ? 4 : 0, (day.views / maxDaily) * 100)}%` }}
                    />
                  </div>
                  <span className="text-right text-xs font-semibold tabular-nums text-navy-900">
                    {formatNumber(day.views)}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <TopList title="Popular pages" empty="No page views recorded." items={data.topPages} />
            <TopList title="Search activity" empty="No searches recorded." items={data.topSearches} />
            <TopList title="Most-used tools" empty="No tool views recorded." items={data.topTools} />
          </div>
        </>
      )}

      <div className="mt-6 rounded-xl border border-ink-200 bg-surface-50 p-4 text-xs leading-relaxed text-ink-600">
        <p className="flex items-center gap-2 font-semibold text-navy-900">
          <BarChart3 className="h-4 w-4" aria-hidden="true" />
          Measurement boundary
        </p>
        <p className="mt-1.5">
          These totals describe consenting browsers, not the entire population. They are useful
          for editorial decisions and should not be presented as audited audience figures.
        </p>
      </div>
    </div>
  );
}

function TopList({
  title,
  empty,
  items,
}: {
  title: string;
  empty: string;
  items: { label: string; count: number }[];
}) {
  return (
    <section className="rounded-xl border border-ink-200 bg-white shadow-card">
      <div className="border-b border-ink-200 px-5 py-4">
        <h2 className="text-base font-semibold text-navy-900">{title}</h2>
      </div>
      {items.length === 0 ? (
        <p className="px-5 py-6 text-sm text-ink-600">{empty}</p>
      ) : (
        <ul className="divide-y divide-ink-100">
          {items.map((item) => (
            <li key={item.label} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
              <span className="min-w-0 break-words font-medium text-ink-700">{item.label}</span>
              <span className="shrink-0 tabular-nums text-ink-600">{formatNumber(item.count)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
