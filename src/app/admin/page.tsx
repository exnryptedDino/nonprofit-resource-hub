import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CalendarClock,
  CheckCircle2,
  Clock3,
  Download,
  FilePenLine,
  FileText,
  Plus,
  Users,
} from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import { CONTENT_TYPE_LABELS } from "@/lib/cms-schemas";
import { formatDateTime, formatNumber } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAdmin } from "@/server/auth";
import { getDashboardData } from "@/server/dashboard";

export const metadata = { title: "Dashboard" };

export default async function AdminDashboardPage() {
  const user = await requireAdmin();
  if (!can(user.role, "content.read")) redirect("/admin/community");
  const data = await getDashboardData(user);

  const metrics = [
    {
      label: "Total articles",
      value: data.articles,
      hint: "Article-type content",
      icon: FileText,
    },
    {
      label: "Published",
      value: data.published,
      hint: "Live across all content types",
      icon: CheckCircle2,
    },
    {
      label: "Drafts",
      value: data.drafts,
      hint: "Not yet submitted",
      icon: FilePenLine,
    },
    {
      label: "Pending reviews",
      value: data.pending,
      hint: "Waiting for an editor",
      icon: Clock3,
      href: "/admin/articles?status=IN_REVIEW",
    },
    {
      label: "Scheduled",
      value: data.scheduled,
      hint: "Approved for a future date",
      icon: CalendarClock,
    },
    {
      label: "Total downloads",
      value: data.downloadCount,
      hint: "Counted from real downloads",
      icon: Download,
    },
    ...(data.users !== null
      ? [
          {
            label: "Administrative users",
            value: data.users,
            hint: "Staff accounts, not public users",
            icon: Users,
            href: "/admin/users",
          },
        ]
      : []),
  ];

  return (
    <div>
      <AdminPageHeader
        eyebrow="Overview"
        title="Welcome back"
        description="A live view of the content library, review queue, and administrative activity. Nothing here is sample data."
        actions={
          <>
            {can(user.role, "content.create") ? (
              <Button href="/admin/content/new?type=ARTICLE">
                <Plus className="h-4 w-4" aria-hidden="true" />
                New article
              </Button>
            ) : null}
            <Button href="/" variant="outline">
              View public site
            </Button>
          </>
        }
      />

      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          const content = (
            <div className="h-full rounded-xl border border-ink-200 bg-white p-4 shadow-card transition-colors hover:border-green-600/40">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-600">
                    {metric.label}
                  </dt>
                  <dd className="mt-2 text-3xl font-bold tracking-tight text-navy-950">
                    {formatNumber(metric.value)}
                  </dd>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-50 text-green-800 ring-1 ring-inset ring-green-100">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-ink-600">
                {metric.hint}
              </p>
            </div>
          );
          return (
            <div key={metric.label}>
              {metric.href ? <Link href={metric.href}>{content}</Link> : content}
            </div>
          );
        })}
      </dl>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <section className="rounded-xl border border-ink-200 bg-white shadow-card">
          <div className="flex items-center justify-between gap-3 border-b border-ink-200 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-navy-900">Recently updated content</h2>
              <p className="mt-0.5 text-xs text-ink-600">
                Where editing work stopped most recently.
              </p>
            </div>
            <Link
              href="/admin/articles"
              className="text-xs font-semibold text-green-800 hover:underline"
            >
              All content
            </Link>
          </div>

          {data.recentlyUpdated.length === 0 ? (
            <div className="p-5">
              <EmptyState
                title="No content yet"
                description="Create the first article or guide. It will stay private until an authorized role publishes it."
                action={
                  can(user.role, "content.create") ? (
                    <Button href="/admin/content/new?type=ARTICLE">
                      Create the first article
                    </Button>
                  ) : undefined
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="border-b border-ink-200 bg-surface-50 text-[11px] uppercase tracking-[0.1em] text-ink-600">
                  <tr>
                    <th className="px-5 py-2.5 font-semibold">Title</th>
                    <th className="px-3 py-2.5 font-semibold">Type</th>
                    <th className="px-3 py-2.5 font-semibold">Status</th>
                    <th className="px-5 py-2.5 text-right font-semibold">Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-200">
                  {data.recentlyUpdated.map((item) => (
                    <tr key={item.id} className="hover:bg-surface-50">
                      <td className="px-5 py-3">
                        <Link
                          href={`/admin/content/${item.id}`}
                          className="font-semibold text-navy-900 hover:text-green-800 hover:underline"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-ink-600">
                          {item.author.name}
                          {item.category ? ` · ${item.category.name}` : ""}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-xs text-ink-700">
                        {CONTENT_TYPE_LABELS[item.type]}
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge
                          status={item.status}
                          scheduledFor={item.scheduledFor}
                        />
                      </td>
                      <td className="px-5 py-3 text-right text-xs text-ink-600">
                        {formatDateTime(item.updatedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-ink-200 bg-white shadow-card">
          <div className="flex items-center justify-between gap-3 border-b border-ink-200 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-navy-900">
                {can(user.role, "audit.view") ? "Recent activity" : "Your recent edits"}
              </h2>
              <p className="mt-0.5 text-xs text-ink-600">
                {can(user.role, "audit.view")
                  ? "Administrative actions, newest first."
                  : "Revisions you saved most recently."}
              </p>
            </div>
            {can(user.role, "audit.view") ? (
              <Link
                href="/admin/activity"
                className="text-xs font-semibold text-green-800 hover:underline"
              >
                Full log
              </Link>
            ) : null}
          </div>

          {can(user.role, "audit.view") ? (
            data.recentActivity.length === 0 ? (
              <p className="px-5 py-8 text-sm text-ink-600">
                No administrative actions recorded yet.
              </p>
            ) : (
              <ul className="divide-y divide-ink-200">
                {data.recentActivity.map((entry) => (
                  <li key={entry.id} className="px-5 py-3">
                    <p className="text-[13px] leading-snug text-ink-700">{entry.summary}</p>
                    <p className="mt-1 text-[11px] text-ink-600">
                      {entry.actorName} · {formatDateTime(entry.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )
          ) : data.recentRevisions.length === 0 ? (
            <p className="px-5 py-8 text-sm text-ink-600">
              You have not saved any content yet.
            </p>
          ) : (
            <ul className="divide-y divide-ink-200">
              {data.recentRevisions.map((revision) => (
                <li key={revision.id} className="px-5 py-3">
                  <p className="text-[13px] leading-snug text-ink-700">
                    {revision.content.title}
                  </p>
                  <p className="mt-1 text-[11px] text-ink-600">
                    Version {revision.version} · {formatDateTime(revision.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-xl border border-ink-200 bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-navy-900">Library structure</h2>
            <p className="mt-0.5 text-xs text-ink-600">
              Taxonomy is shared across every content type.
            </p>
          </div>
          <div className="flex gap-6 text-sm">
            <Link href="/admin/categories" className="group">
              <span className="block text-xl font-bold text-navy-950">{data.categories}</span>
              <span className="text-xs text-ink-600 group-hover:text-green-800">Categories</span>
            </Link>
            <Link href="/admin/tags" className="group">
              <span className="block text-xl font-bold text-navy-950">{data.tags}</span>
              <span className="text-xs text-ink-600 group-hover:text-green-800">Tags</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
