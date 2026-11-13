import Link from "next/link";
import { redirect } from "next/navigation";
import { Flag, Users } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { Notice } from "@/components/admin/notice";
import { SubmitButton } from "@/components/admin/action-form";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/format";
import { can } from "@/lib/permissions";
import {
  REPORT_CATEGORY_LABELS,
  REPORT_STATUS_LABELS,
} from "@/lib/account/constants";
import { requireAdmin } from "@/server/auth";
import { listAccountReports } from "@/server/public-accounts";
import { reviewAccountReportAction } from "@/server/actions/public-accounts";

export const metadata = { title: "Account reports" };

export default async function AccountReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; saved?: string; error?: string }>;
}) {
  const user = await requireAdmin();
  if (!can(user.role, "users.manage")) redirect("/admin");
  const params = await searchParams;
  const reports = await listAccountReports(user, { status: params.status });

  return (
    <div>
      <AdminPageHeader
        eyebrow="Oversight"
        title="Account reports"
        description="Review platform-conduct reports submitted by signed-in users. A report is not a legal finding; record a short resolution note when closing one."
      />

      <Notice
        error={params.error}
        success={params.saved ? "Report updated." : undefined}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {[
          { value: "", label: "All" },
          { value: "OPEN", label: "Open" },
          { value: "REVIEWED", label: "Reviewed" },
          { value: "DISMISSED", label: "Dismissed" },
        ].map((filter) => (
          <Link
            key={filter.value}
            href={filter.value ? `/admin/reports?status=${filter.value}` : "/admin/reports"}
            className={
              (params.status ?? "") === filter.value
                ? "rounded-full bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white"
                : "rounded-full border border-ink-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-700 hover:border-green-600/40"
            }
          >
            {filter.label}
          </Link>
        ))}
        <Link href="/admin/members" className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-green-800 hover:underline">
          <Users className="h-3.5 w-3.5" aria-hidden="true" />
          Manage public accounts
        </Link>
      </div>

      {reports.length === 0 ? (
        <div className="rounded-xl border border-ink-200 bg-white px-6 py-12 text-center shadow-card">
          <Flag className="mx-auto h-8 w-8 text-ink-300" aria-hidden="true" />
          <h2 className="mt-3 text-base font-semibold text-navy-900">No reports in this view</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-600">
            Reports submitted from account settings will appear here for administrator review.
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {reports.map((report) => (
            <li key={report.id} className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={report.status === "OPEN" ? "warning" : "neutral"}>
                      {REPORT_STATUS_LABELS[report.status]}
                    </Badge>
                    <Badge variant="navy">{REPORT_CATEGORY_LABELS[report.category]}</Badge>
                    <span className="text-xs text-ink-600">
                      {formatDateTime(report.createdAt)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-navy-900">
                    Reported by {report.reporter.name}{" "}
                    <span className="font-normal text-ink-600">({report.reporter.email})</span>
                  </p>
                  <p className="mt-1 text-xs text-ink-600">
                    Account: {report.subjectUser
                      ? `${report.subjectUser.name} (${report.subjectUser.email})`
                      : report.subjectEmail ?? "Not specified"}
                    {report.subjectUser ? (
                      <Link
                        href={`/admin/members?q=${encodeURIComponent(report.subjectUser.email)}`}
                        className="ml-2 font-semibold text-green-800 hover:underline"
                      >
                        Open account
                      </Link>
                    ) : null}
                  </p>
                </div>
                {report.subjectUser ? (
                  <Link
                    href={`/admin/members?q=${encodeURIComponent(report.subjectUser.email)}`}
                    className="text-xs font-semibold text-green-800 hover:underline"
                  >
                    Review account status
                  </Link>
                ) : null}
              </div>

              <div className="mt-3 max-h-64 overflow-y-auto whitespace-pre-line rounded-lg border border-ink-100 bg-surface-50 p-4 text-sm leading-relaxed text-ink-700">
                {report.details}
              </div>

              {report.status === "OPEN" ? (
                <form action={reviewAccountReportAction} className="mt-4 border-t border-ink-100 pt-4">
                  <input type="hidden" name="id" value={report.id} />
                  <div className="grid gap-3 sm:grid-cols-[180px_1fr_auto] sm:items-end">
                    <div>
                      <label htmlFor={`status-${report.id}`} className="block text-xs font-semibold text-ink-700">
                        Decision
                      </label>
                      <select
                        id={`status-${report.id}`}
                        name="status"
                        defaultValue="REVIEWED"
                        className="mt-1 h-10 w-full rounded-lg border border-ink-300 bg-white px-3 text-sm"
                      >
                        <option value="REVIEWED">Reviewed</option>
                        <option value="DISMISSED">Dismissed</option>
                        <option value="OPEN">Leave open</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`note-${report.id}`} className="block text-xs font-semibold text-ink-700">
                        Resolution note
                      </label>
                      <input
                        id={`note-${report.id}`}
                        name="resolutionNote"
                        maxLength={2000}
                        className="mt-1 h-10 w-full rounded-lg border border-ink-300 bg-white px-3 text-sm"
                        placeholder="What was reviewed and what action was taken."
                      />
                    </div>
                    <SubmitButton>Save decision</SubmitButton>
                  </div>
                </form>
              ) : (
                <div className="mt-4 rounded-lg border border-ink-100 bg-surface-50 p-3 text-xs leading-relaxed text-ink-600">
                  <p className="font-semibold text-ink-900">
                    {REPORT_STATUS_LABELS[report.status]}
                    {report.reviewedBy ? ` by ${report.reviewedBy.name}` : ""}
                    {report.reviewedAt ? ` · ${formatDateTime(report.reviewedAt)}` : ""}
                  </p>
                  {report.resolutionNote ? <p className="mt-1">{report.resolutionNote}</p> : null}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
