import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  CalendarDays,
  MapPin,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { GrantStatusBadge } from "@/components/funding/grant-status-badge";
import {
  GRANT_CATEGORY_LABELS,
  GRANT_RECURRENCE_LABELS,
  GRANT_SCOPE_LABELS,
  formatFundingRange,
} from "@/lib/funding/constants";
import { formatEditorialDate } from "@/lib/format";
import type { GrantCard as GrantCardData } from "@/server/grants";
import { toggleGrantSaveAction } from "@/server/actions/grants";

function deadlineLabel(grant: GrantCardData): string {
  if (grant.effectiveStatus === "CLOSED" && grant.deadline) {
    return `Closed ${formatEditorialDate(grant.deadline)}`;
  }
  if (grant.deadline) return `Deadline ${formatEditorialDate(grant.deadline)}`;
  if (grant.recurrence === "ROLLING") return "Rolling deadline";
  return grant.deadlineNotes || "No deadline listed";
}

function coverageLabel(grant: GrantCardData): string {
  if (grant.geographicScope === "NATIONAL") return "National";
  const codes = grant.states.map((state) => state.stateCode);
  if (codes.length === 0) return GRANT_SCOPE_LABELS[grant.geographicScope];
  return `${GRANT_SCOPE_LABELS[grant.geographicScope]}: ${codes.join(", ")}`;
}

export function GrantCard({
  grant,
  returnTo,
  signedIn,
}: {
  grant: GrantCardData;
  returnTo: string;
  signedIn: boolean;
}) {
  return (
    <article className="flex h-full flex-col rounded-xl border border-ink-200 bg-white p-5 shadow-card transition-[border-color,box-shadow] hover:border-green-600/45 hover:shadow-lift">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="navy">{GRANT_CATEGORY_LABELS[grant.category]}</Badge>
        <GrantStatusBadge status={grant.effectiveStatus} />
        {grant.verified ? (
          <Badge variant="green">
            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
            Verified
          </Badge>
        ) : (
          <Badge variant="warning">
            <ShieldAlert className="h-3 w-3" aria-hidden="true" />
            Unverified
          </Badge>
        )}
        {grant.shortlisted ? <Badge variant="green">Shortlisted</Badge> : null}
      </div>

      <h3 className="mt-3 text-lg font-semibold leading-snug tracking-[-0.01em] text-navy-950">
        <Link
          href={`/funding/opportunity/${grant.slug}`}
          className="underline-offset-4 hover:text-green-800 hover:underline"
        >
          {grant.title}
        </Link>
      </h3>
      <p className="mt-1 text-sm font-medium text-ink-700">
        {grant.fundingOrganization}
      </p>
      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-600">
        {grant.description}
      </p>

      <dl className="mt-5 grid gap-2 border-t border-ink-100 pt-4 text-xs text-ink-600">
        <div className="flex items-start gap-2">
          <span className="w-20 shrink-0 font-semibold text-ink-700">Funding</span>
          <span className="text-ink-900">
            {formatFundingRange(grant.amountMin, grant.amountMax)}
          </span>
        </div>
        <div className="flex items-start gap-2">
          <span className="w-20 shrink-0 font-semibold text-ink-700">Deadline</span>
          <span className="inline-flex items-start gap-1.5 text-ink-900">
            <CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {deadlineLabel(grant)}
          </span>
        </div>
        <div className="flex items-start gap-2">
          <span className="w-20 shrink-0 font-semibold text-ink-700">Coverage</span>
          <span className="inline-flex items-start gap-1.5 text-ink-900">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {coverageLabel(grant)}
          </span>
        </div>
        <div className="flex items-start gap-2">
          <span className="w-20 shrink-0 font-semibold text-ink-700">Timing</span>
          <span className="text-ink-900">
            {GRANT_RECURRENCE_LABELS[grant.recurrence]}
          </span>
        </div>
        <div className="flex items-start gap-2">
          <span className="w-20 shrink-0 font-semibold text-ink-700">Verified</span>
          <span className="text-ink-900">
            {grant.lastVerifiedAt
              ? formatEditorialDate(grant.lastVerifiedAt)
              : "Not yet verified"}
          </span>
        </div>
      </dl>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <Link
          href={`/funding/opportunity/${grant.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-800 hover:underline"
        >
          View details
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        {signedIn ? (
          <form action={toggleGrantSaveAction}>
            <input type="hidden" name="grantId" value={grant.id} />
            <input type="hidden" name="slug" value={grant.slug} />
            <input type="hidden" name="returnTo" value={returnTo} />
            <button
              type="submit"
              aria-pressed={grant.saved}
              className={
                grant.saved
                  ? "inline-flex h-9 items-center gap-1.5 rounded-lg border border-green-700/35 bg-green-50 px-3 text-xs font-semibold text-green-900 hover:bg-green-100"
                  : "inline-flex h-9 items-center gap-1.5 rounded-lg border border-ink-300 bg-white px-3 text-xs font-semibold text-ink-700 hover:border-green-700/40 hover:text-green-800"
              }
            >
              <Bookmark
                className={grant.saved ? "h-3.5 w-3.5 fill-current" : "h-3.5 w-3.5"}
                aria-hidden="true"
              />
              {grant.saved ? "Saved" : "Save"}
            </button>
          </form>
        ) : (
          <Link
            href={`/sign-in?next=${encodeURIComponent(`/funding/opportunity/${grant.slug}`)}`}
            className="text-xs font-semibold text-green-800 hover:underline"
          >
            Sign in to save
          </Link>
        )}
      </div>
    </article>
  );
}
