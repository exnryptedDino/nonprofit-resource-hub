import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  FileSearch,
  Landmark,
  Star,
} from "lucide-react";
import { GrantStatusBadge } from "@/components/funding/grant-status-badge";
import {
  DashboardEmpty,
  DashboardPageHeader,
  DashboardPanel,
  DashboardStat,
} from "@/components/dashboard/dashboard-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  GRANT_APPLICATION_STATUS_LABELS,
  formatFundingAmount,
} from "@/lib/funding/constants";
import { formatEditorialDate } from "@/lib/format";
import { requireAccount } from "@/server/auth";
import { getMyGrantWorkspace } from "@/server/grants";

export const metadata: Metadata = { title: "Grants and funding" };

export default async function MyGrantsPage() {
  const account = await requireAccount();
  const workspace = await getMyGrantWorkspace(account.id);

  return (
    <div>
      <DashboardPageHeader
        eyebrow="Grants & funding"
        title="Your grant workspace"
        description="A private shortlist and application tracker. Deadlines, notes, requested funding, and awarded funding are visible only to you and are not shared with organization members."
        actions={
          <Button href="/funding" size="sm">
            <FileSearch className="h-4 w-4" aria-hidden="true" />
            Find funding
          </Button>
        }
      />

      <dl className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStat
          label="Shortlist"
          value={workspace.shortlistCount}
          hint="Strongest opportunities you marked"
        />
        <DashboardStat
          label="Tracked applications"
          value={workspace.applicationCount}
          hint="Any status, including researching"
        />
        <DashboardStat
          label="Requested funding"
          value={formatFundingAmount(workspace.requestedTotal)}
          hint="Sum of amounts you entered"
        />
        <DashboardStat
          label="Awarded funding"
          value={formatFundingAmount(workspace.awardedTotal)}
          hint="Recorded awards only"
        />
      </dl>

      {workspace.nextDeadline ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="inline-flex items-center gap-2 text-sm text-amber-900">
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            <span>
              <strong>Next deadline:</strong> {workspace.nextDeadline.label} on{" "}
              {formatEditorialDate(workspace.nextDeadline.date)}
            </span>
          </p>
          <Link
            href={`/funding/opportunity/${workspace.nextDeadline.grantSlug}`}
            className="text-xs font-semibold text-amber-900 underline underline-offset-2"
          >
            Open opportunity
          </Link>
        </div>
      ) : null}

      <DashboardPanel
        title="Saved grants and applications"
        description="Shortlisted opportunities appear first. Open an opportunity to update its status, deadline, amounts, or notes."
        actions={<Badge variant="navy">{workspace.items.length} total</Badge>}
      >
        {workspace.items.length === 0 ? (
          <DashboardEmpty
            title="Your grant workspace is empty"
            description="Search the grant directory, save an opportunity, and add it to your shortlist. You can track every application stage from research through the final decision."
            action={
              <Button href="/funding" size="sm">
                <Landmark className="h-4 w-4" aria-hidden="true" />
                Open the grant directory
              </Button>
            }
          />
        ) : (
          <ul className="divide-y divide-ink-100">
            {workspace.items.map((item) => {
              const application = item.application;
              const deadline = application?.personalDeadline ?? item.grant.deadline;
              return (
                <li key={item.grant.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {item.shortlisted ? (
                          <Badge variant="green">
                            <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                            Shortlisted
                          </Badge>
                        ) : null}
                        <GrantStatusBadge status={item.grant.effectiveStatus} />
                        {application ? (
                          <Badge variant="navy">
                            {GRANT_APPLICATION_STATUS_LABELS[application.status]}
                          </Badge>
                        ) : item.saved ? (
                          <Badge>Saved</Badge>
                        ) : null}
                      </div>
                      <h3 className="mt-2 text-sm font-semibold text-navy-900">
                        <Link
                          href={`/funding/opportunity/${item.grant.slug}`}
                          className="hover:text-green-800 hover:underline"
                        >
                          {item.grant.title}
                        </Link>
                      </h3>
                      <p className="mt-0.5 text-xs text-ink-600">
                        {item.grant.fundingOrganization}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-600">
                        <span>
                          Requested:{" "}
                          <strong className="text-ink-900">
                            {formatFundingAmount(application?.requestedAmount)}
                          </strong>
                        </span>
                        <span>
                          Awarded:{" "}
                          <strong className="text-ink-900">
                            {formatFundingAmount(application?.awardedAmount)}
                          </strong>
                        </span>
                        <span>
                          Deadline:{" "}
                          <strong className="text-ink-900">
                            {deadline ? formatEditorialDate(deadline) : "Not set"}
                          </strong>
                        </span>
                      </div>

                      {application?.notes ? (
                        <p className="mt-2 line-clamp-2 whitespace-pre-line rounded-lg bg-surface-50 px-3 py-2 text-xs leading-relaxed text-ink-600">
                          {application.notes}
                        </p>
                      ) : null}
                    </div>

                    <Link
                      href={`/funding/opportunity/${item.grant.slug}#track`}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-ink-300 bg-white px-3 py-2 text-xs font-semibold text-navy-900 hover:border-green-700/40 hover:text-green-800"
                    >
                      Update tracker
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </DashboardPanel>

      <p className="mt-4 max-w-3xl text-xs leading-relaxed text-ink-600">
        Amounts and statuses are your own records. They are not reported to funders and
        do not confirm that funding was requested or awarded. This workspace is not
        visible to organization members.
      </p>
    </div>
  );
}
