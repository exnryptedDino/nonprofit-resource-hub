import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Flag, History, ShieldAlert, ShieldCheck, Undo2 } from "lucide-react";
import { ActionForm, SubmitButton } from "@/components/admin/action-form";
import { Field, inputClass, selectClass } from "@/components/admin/form-fields";
import { Notice } from "@/components/admin/notice";
import { AdminPageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  COMMUNITY_REPORT_LABELS,
} from "@/lib/community/constants";
import { formatDateTime } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAdmin } from "@/server/auth";
import {
  getModerationOverview,
  listCommunityReports,
  listModerationHistory,
  listSuspendedMembers,
} from "@/server/community";
import {
  removeCommunityContentAction,
  restoreCommunityContentAction,
  reviewCommunityReportAction,
  setMemberStatusAction,
} from "@/server/actions/community";
import { cn } from "@/lib/cn";
import type { CommunityReportStatus } from "@prisma/client";

export const metadata: Metadata = { title: "Community moderation" };

export default async function CommunityModerationPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; error?: string }>;
}) {
  const user = await requireAdmin();
  if (!can(user.role, "community.moderate")) redirect("/admin");
  const params = await searchParams;
  const status =
    params.status === "OPEN" ||
    params.status === "REVIEWED" ||
    params.status === "DISMISSED"
      ? (params.status as CommunityReportStatus)
      : undefined;
  const [overview, reports, history, suspended] = await Promise.all([
    getModerationOverview(user),
    listCommunityReports(user, status),
    listModerationHistory(user),
    listSuspendedMembers(user),
  ]);

  return (
    <div>
      <AdminPageHeader
        eyebrow="Community"
        title="Moderation and reports"
        description="Review reports, remove or restore content, and suspend public accounts that break the guidelines. Every decision is recorded in the moderation history."
        actions={
          <Button href="/community" variant="outline">
            View public community
          </Button>
        }
      />

      <Notice error={params.error} />

      <dl className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Open reports", value: overview.openReports, icon: Flag },
          { label: "Removed discussions", value: overview.removedDiscussions, icon: ShieldAlert },
          { label: "Removed replies", value: overview.removedReplies, icon: ShieldAlert },
          { label: "Suspended public accounts", value: overview.suspendedMembers, icon: ShieldCheck },
        ].map((metric) => (
          <div key={metric.label} className="rounded-xl border border-ink-200 bg-white p-4 shadow-card">
            <div className="flex items-start justify-between gap-3">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-600">
                  {metric.label}
                </dt>
                <dd className="mt-2 text-2xl font-bold text-navy-950">{metric.value}</dd>
              </div>
              <metric.icon className="h-4 w-4 text-green-700" aria-hidden="true" />
            </div>
          </div>
        ))}
      </dl>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {[
          { value: "", label: "All reports" },
          { value: "OPEN", label: "Open" },
          { value: "REVIEWED", label: "Reviewed" },
          { value: "DISMISSED", label: "Dismissed" },
        ].map((filter) => (
          <Link
            key={filter.value}
            href={filter.value ? `/admin/community?status=${filter.value}` : "/admin/community"}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-semibold",
              (status ?? "") === filter.value
                ? "bg-navy-900 text-white"
                : "border border-ink-200 bg-white text-ink-700 hover:border-green-600/40",
            )}
          >
            {filter.label}
          </Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start">
        <div className="space-y-4">
          {reports.length === 0 ? (
            <div className="rounded-xl border border-ink-200 bg-white px-6 py-12 text-center shadow-card">
              <Flag className="mx-auto h-8 w-8 text-ink-300" aria-hidden="true" />
              <h2 className="mt-3 text-base font-semibold text-navy-900">
                No reports in this view
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-600">
                Reported discussions and replies will appear here. No reports are invented for
                the queue.
              </p>
            </div>
          ) : (
            reports.map((report) => {
              const isReply = Boolean(report.reply);
              const target = report.reply ?? report.discussion;
              const author = report.reply?.author ?? report.discussion?.author;
              const title = report.reply
                ? report.reply.discussion.title
                : report.discussion?.title ?? "Removed discussion";
              const body = report.reply?.body ?? report.discussion?.body ?? "";
              const targetType = isReply ? "reply" : "discussion";
              const targetId = report.reply?.id ?? report.discussion?.id ?? "";
              const targetSlug = report.reply
                ? report.reply.discussion.slug
                : report.discussion?.slug;
              return (
                <article key={report.id} className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={report.status === "OPEN" ? "warning" : "neutral"}>
                          {report.status === "OPEN"
                            ? "Open"
                            : report.status === "REVIEWED"
                              ? "Reviewed"
                              : "Dismissed"}
                        </Badge>
                        <Badge variant="navy">
                          {COMMUNITY_REPORT_LABELS[report.category] ?? report.category}
                        </Badge>
                        <span className="text-xs text-ink-600">{formatDateTime(report.createdAt)}</span>
                      </div>
                      <p className="mt-2 text-sm font-semibold text-navy-900">
                        Reported by{" "}
                        {report.reporter.communityDisplayName?.trim() || "Community member"}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-600">
                        {isReply ? "Reply" : "Discussion"} in a public thread · author{" "}
                        {author
                          ? `${author.name} (${author.email})`
                          : "account unavailable"}
                      </p>
                    </div>
                    {targetSlug && !target?.removedAt ? (
                      <Link
                        href={`/community/discussions/${targetSlug}`}
                        className="text-xs font-semibold text-green-800 hover:underline"
                      >
                        Open public thread
                      </Link>
                    ) : null}
                  </div>

                  <div className="mt-3 rounded-lg border border-ink-100 bg-surface-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-600">
                      Report details
                    </p>
                    <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-ink-700">
                      {report.details}
                    </p>
                  </div>

                  <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/60 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="warning">{isReply ? "Reply" : "Discussion"}</Badge>
                      {target?.removedAt ? <Badge variant="neutral">Removed</Badge> : null}
                      <span className="text-xs font-semibold text-ink-700">{title}</span>
                    </div>
                    <p className="mt-2 max-h-56 overflow-y-auto whitespace-pre-wrap break-words text-sm leading-relaxed text-ink-800">
                      {body || "The content is no longer available."}
                    </p>
                    {target?.removalReason ? (
                      <p className="mt-2 text-xs italic text-ink-600">
                        Removal reason: {target.removalReason}
                      </p>
                    ) : null}
                  </div>

                  {targetId && target ? (
                    <div className="mt-4 border-t border-ink-100 pt-4">
                      {target.removedAt ? (
                        <form action={restoreCommunityContentAction} className="flex flex-wrap items-end gap-3">
                          <input type="hidden" name="targetType" value={targetType} />
                          <input type="hidden" name="id" value={targetId} />
                          <SubmitButton variant="quiet">
                            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Restore content
                          </SubmitButton>
                        </form>
                      ) : (
                        <ActionForm
                          action={removeCommunityContentAction}
                          submitLabel="Remove content"
                          className="space-y-3"
                        >
                          <input type="hidden" name="targetType" value={targetType} />
                          <input type="hidden" name="id" value={targetId} />
                          <Field label="Removal reason" htmlFor={`reason-${report.id}`} required>
                            <input
                              id={`reason-${report.id}`}
                              name="reason"
                              required
                              minLength={5}
                              maxLength={500}
                              className={inputClass}
                              placeholder="What guideline was broken?"
                            />
                          </Field>
                        </ActionForm>
                      )}

                      {author ? (
                        <div className="mt-4 rounded-lg border border-ink-100 bg-white p-3">
                          <p className="text-xs font-semibold text-ink-700">
                            Account action for {author.name}
                          </p>
                          <p className="mt-0.5 text-[11px] text-ink-600">
                            Status: {author.status === "ACTIVE" ? "Active" : "Suspended"}
                          </p>
                          <ActionForm
                            action={setMemberStatusAction}
                            submitLabel={author.status === "ACTIVE" ? "Suspend account" : "Reactivate account"}
                            className="mt-2 flex flex-wrap items-end gap-2"
                          >
                            <input type="hidden" name="userId" value={author.id} />
                            <input
                              type="hidden"
                              name="status"
                              value={author.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE"}
                            />
                            <Field
                              label="Decision reason"
                              htmlFor={`account-note-${report.id}`}
                              required
                              className="min-w-[220px] flex-1"
                            >
                              <input
                                id={`account-note-${report.id}`}
                                name="note"
                                required
                                minLength={5}
                                maxLength={500}
                                className={inputClass}
                                placeholder="Recorded in moderation history"
                              />
                            </Field>
                          </ActionForm>
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  {report.status === "OPEN" ? (
                    <div className="mt-4 border-t border-ink-100 pt-4">
                      <ActionForm
                        action={reviewCommunityReportAction}
                        submitLabel="Record decision"
                        className="grid gap-3 sm:grid-cols-[170px_1fr_auto] sm:items-end"
                      >
                        <input type="hidden" name="id" value={report.id} />
                        <Field label="Decision" htmlFor={`decision-${report.id}`} required>
                          <select
                            id={`decision-${report.id}`}
                            name="status"
                            defaultValue="REVIEWED"
                            className={selectClass}
                          >
                            <option value="REVIEWED">Reviewed</option>
                            <option value="DISMISSED">Dismissed</option>
                          </select>
                        </Field>
                        <Field label="Decision note" htmlFor={`note-${report.id}`} required>
                          <input
                            id={`note-${report.id}`}
                            name="note"
                            required
                            minLength={3}
                            maxLength={2000}
                            className={inputClass}
                            placeholder="What was reviewed and what action was taken?"
                          />
                        </Field>
                      </ActionForm>
                    </div>
                  ) : (
                    <div className="mt-4 rounded-lg border border-ink-100 bg-surface-50 p-3 text-xs leading-relaxed text-ink-600">
                      <p className="font-semibold text-ink-900">
                        {report.status === "REVIEWED" ? "Reviewed" : "Dismissed"}
                        {report.reviewedBy ? ` by ${report.reviewedBy.name}` : ""}
                        {report.reviewedAt ? ` · ${formatDateTime(report.reviewedAt)}` : ""}
                      </p>
                      {report.resolutionNote ? <p className="mt-1">{report.resolutionNote}</p> : null}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-navy-900">
              <ShieldAlert className="h-4 w-4 text-amber-700" aria-hidden="true" />
              Suspended public accounts
            </h2>
            {suspended.length === 0 ? (
              <p className="mt-2 text-xs text-ink-600">No suspended public accounts.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {suspended.map((member) => (
                  <li key={member.id} className="rounded-lg border border-ink-100 p-3">
                    <p className="text-sm font-semibold text-navy-900">
                      {member.communityDisplayName || member.name}
                    </p>
                    <p className="text-[11px] text-ink-600">{member.email}</p>
                    <p className="mt-0.5 text-[11px] text-ink-500">
                      Since {formatDateTime(member.updatedAt)}
                    </p>
                    <ActionForm
                      action={setMemberStatusAction}
                      submitLabel="Reactivate"
                      className="mt-2 space-y-2"
                    >
                      <input type="hidden" name="userId" value={member.id} />
                      <input type="hidden" name="status" value="ACTIVE" />
                      <Field label="Reason" htmlFor={`reactivate-${member.id}`} required>
                        <input
                          id={`reactivate-${member.id}`}
                          name="note"
                          required
                          minLength={5}
                          maxLength={500}
                          className={`${inputClass} h-8 text-xs`}
                          placeholder="Why restore access?"
                        />
                      </Field>
                    </ActionForm>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-navy-900">
              <History className="h-4 w-4 text-green-700" aria-hidden="true" />
              Moderation history
            </h2>
            {history.length === 0 ? (
              <p className="mt-2 text-xs text-ink-600">No moderation actions recorded yet.</p>
            ) : (
              <ul className="mt-3 max-h-[480px] space-y-3 overflow-y-auto pr-1">
                {history.map((entry) => (
                  <li key={entry.id} className="border-b border-ink-100 pb-2 last:border-0 last:pb-0">
                    <p className="text-[12px] leading-snug text-ink-700">{entry.summary}</p>
                    <p className="mt-1 text-[10px] text-ink-500">
                      {entry.actorName} · {formatDateTime(entry.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
