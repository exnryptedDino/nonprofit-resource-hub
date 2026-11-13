import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle, ExternalLink, Plus, ShieldCheck } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { Notice } from "@/components/admin/notice";
import { inputClass, selectClass } from "@/components/admin/form-fields";
import { GrantStatusBadge } from "@/components/funding/grant-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  GRANT_CATEGORIES,
  GRANT_CATEGORY_LABELS,
  formatFundingRange,
} from "@/lib/funding/constants";
import { formatEditorialDate } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAdmin } from "@/server/auth";
import {
  effectiveGrantStatus,
  getGrantAdminSummary,
  listAdminGrants,
} from "@/server/grants";

export const metadata = { title: "Grant directory" };

type SearchParams = Promise<{
  q?: string;
  category?: string;
  status?: string;
  verified?: string;
  review?: string;
  saved?: string;
  error?: string;
}>;

export default async function AdminGrantsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const user = await requireAdmin();
  if (!can(user.role, "grants.manage")) redirect("/admin");
  const params = await searchParams;
  const [grants, summary] = await Promise.all([
    listAdminGrants(user, {
      q: params.q,
      category: params.category,
      status: params.status,
      verified: params.verified,
      review: params.review,
    }),
    getGrantAdminSummary(user),
  ]);

  const returnParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value && !["saved", "error"].includes(key)) {
      returnParams.set(key, value);
    }
  }
  const returnTo = `/admin/grants${returnParams.size ? `?${returnParams.toString()}` : ""}`;

  return (
    <div>
      <AdminPageHeader
        eyebrow="Funding"
        title="Grant directory"
        description="Curate every public funding listing. Add opportunities manually from official sources, verify their details, update deadlines, archive expired records, and flag information that needs correction. Flagged listings are withheld from the public directory until the flag is cleared."
        actions={
          <>
            <Button href="/funding" variant="outline" size="sm">
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              Public directory
            </Button>
            <Button href="/admin/grants/new" size="sm">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add grant
            </Button>
          </>
        }
      />

      <Notice
        error={params.error}
        success={params.saved ? "Grant directory updated." : undefined}
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {[
          { label: "Total records", value: summary.total, hint: "All statuses" },
          { label: "Stored open", value: summary.open, hint: "Expiration still overrides" },
          { label: "Verified", value: summary.verified, hint: "Official source checked" },
          { label: "Needs review", value: summary.needsReview, hint: "Hidden from public" },
          { label: "Archived", value: summary.archived, hint: "Removed from public" },
        ].map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-ink-200 bg-white p-4 shadow-card"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-600">
              {metric.label}
            </p>
            <p className="mt-1.5 text-2xl font-bold text-navy-950">{metric.value}</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-ink-600">
              {metric.hint}
            </p>
          </div>
        ))}
      </div>

      <form
        method="get"
        action="/admin/grants"
        className="mb-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-[1fr_190px_160px_160px_170px_auto]"
      >
        <div>
          <label htmlFor="q" className="sr-only">
            Search grants
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={params.q ?? ""}
            placeholder="Search title or funder"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="category" className="sr-only">
            Category
          </label>
          <select
            id="category"
            name="category"
            defaultValue={params.category ?? ""}
            className={selectClass}
          >
            <option value="">All categories</option>
            {GRANT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {GRANT_CATEGORY_LABELS[category]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="status" className="sr-only">
            Status
          </label>
          <select
            id="status"
            name="status"
            defaultValue={params.status ?? ""}
            className={selectClass}
          >
            <option value="">All statuses</option>
            <option value="OPEN">Open</option>
            <option value="UPCOMING">Upcoming</option>
            <option value="CLOSED">Closed</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>
        <div>
          <label htmlFor="verified" className="sr-only">
            Verification
          </label>
          <select
            id="verified"
            name="verified"
            defaultValue={params.verified ?? ""}
            className={selectClass}
          >
            <option value="">All verification</option>
            <option value="VERIFIED">Verified</option>
            <option value="UNVERIFIED">Unverified</option>
          </select>
        </div>
        <div>
          <label htmlFor="review" className="sr-only">
            Review flag
          </label>
          <select
            id="review"
            name="review"
            defaultValue={params.review ?? ""}
            className={selectClass}
          >
            <option value="">All review states</option>
            <option value="NEEDS_REVIEW">Needs review</option>
            <option value="CLEAR">No review flag</option>
          </select>
        </div>
        <button
          type="submit"
          className="h-10 rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-800"
        >
          Filter
        </button>
      </form>

      <div className="overflow-hidden rounded-xl border border-ink-200 bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="border-b border-ink-200 bg-surface-50 text-[11px] uppercase tracking-[0.1em] text-ink-600">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Opportunity</th>
                <th className="px-3 py-2.5 font-semibold">Category</th>
                <th className="px-3 py-2.5 font-semibold">Funding</th>
                <th className="px-3 py-2.5 font-semibold">Deadline</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 font-semibold">Verification</th>
                <th className="px-3 py-2.5 font-semibold">Activity</th>
                <th className="px-4 py-2.5 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-200">
              {grants.map((grant) => {
                const effective = effectiveGrantStatus(grant);
                return (
                  <tr key={grant.id} className="align-top hover:bg-surface-50">
                    <td className="max-w-[340px] px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {grant.needsReview ? (
                          <Badge variant="warning">
                            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                            Needs review
                          </Badge>
                        ) : null}
                        {grant.verified ? (
                          <Badge variant="green">
                            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                            Verified
                          </Badge>
                        ) : (
                          <Badge>Unverified</Badge>
                        )}
                      </div>
                      <p className="mt-1.5 font-semibold text-navy-900">
                        <Link
                          href={`/admin/grants/${grant.id}`}
                          className="hover:text-green-800 hover:underline"
                        >
                          {grant.title}
                        </Link>
                      </p>
                      <p className="text-xs text-ink-600">{grant.fundingOrganization}</p>
                      {grant.needsReview && grant.reviewNote ? (
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-amber-800">
                          {grant.reviewNote}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-3 py-3">
                      <Badge variant="navy">
                        {GRANT_CATEGORY_LABELS[grant.category]}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 text-xs text-ink-700">
                      {formatFundingRange(grant.amountMin, grant.amountMax)}
                    </td>
                    <td className="px-3 py-3 text-xs text-ink-700">
                      {grant.deadline
                        ? formatEditorialDate(grant.deadline)
                        : grant.deadlineNotes || "No fixed deadline"}
                    </td>
                    <td className="px-3 py-3">
                      <GrantStatusBadge status={effective} />
                    </td>
                    <td className="px-3 py-3 text-xs">
                      <p
                        className={
                          grant.lastVerifiedAt
                            ? "font-semibold text-green-800"
                            : "text-ink-600"
                        }
                      >
                        {grant.lastVerifiedAt
                          ? formatEditorialDate(grant.lastVerifiedAt)
                          : "Never verified"}
                      </p>
                      <a
                        href={grant.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-green-800 hover:underline"
                      >
                        Official source
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </td>
                    <td className="px-3 py-3 text-xs text-ink-600">
                      <p>{grant._count.saves} saved</p>
                      <p>{grant._count.applications} tracked</p>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/grants/${grant.id}?returnTo=${encodeURIComponent(returnTo)}`}
                        className="text-xs font-semibold text-green-800 hover:underline"
                      >
                        Edit and review
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {grants.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <h2 className="text-base font-semibold text-navy-900">
              No grant records match
            </h2>
            <p className="mx-auto mt-1.5 max-w-lg text-sm leading-relaxed text-ink-600">
              The public directory stays empty until an administrator adds a real
              opportunity from an official source. Use the button above to create the
              first record, or clear the filters.
            </p>
          </div>
        ) : null}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-ink-600">
        {grants.length} record(s) shown. Verification is a manual editorial judgment; a
        verified badge means an administrator checked the official source on the recorded
        date, not that the funder endorses this directory.
      </p>
    </div>
  );
}
