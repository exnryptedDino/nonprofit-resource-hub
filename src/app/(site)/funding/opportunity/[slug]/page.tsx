import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  FileText,
  MapPin,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { Notice } from "@/components/admin/notice";
import { GrantStatusBadge } from "@/components/funding/grant-status-badge";
import { GrantTrackingPanel } from "@/components/funding/grant-tracking";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { DisclaimerNotice } from "@/components/ui/notices";
import {
  GRANT_CATEGORY_LABELS,
  GRANT_ORGANIZATION_TYPE_LABELS,
  GRANT_RECURRENCE_LABELS,
  GRANT_SCOPE_LABELS,
  formatFundingRange,
} from "@/lib/funding/constants";
import { formatEditorialDate } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { US_STATES } from "@/lib/states";
import { getCurrentAccount } from "@/server/auth";
import { getPublicGrantBySlug } from "@/server/grants";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;
type SearchParams = Promise<{
  saved?: string;
  tracked?: string;
  error?: string;
}>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const grant = await getPublicGrantBySlug(slug);
  if (!grant) return { title: "Grant opportunity not found" };
  return pageMetadata({
    title: `${grant.title} — ${grant.fundingOrganization}`,
    description: grant.description.slice(0, 160),
    path: `/funding/opportunity/${grant.slug}`,
  });
}

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-t border-ink-100 py-3 first:border-t-0 first:pt-0 last:pb-0">
      <dt className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink-600">
        {label}
      </dt>
      <dd className="mt-1 text-sm leading-relaxed text-navy-900">{children}</dd>
    </div>
  );
}

export default async function GrantOpportunityPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const account = await getCurrentAccount();
  const grant = await getPublicGrantBySlug(slug, account?.id);
  if (!grant) notFound();

  const returnTo = `/funding/opportunity/${grant.slug}`;
  const stateNames = grant.states
    .map(({ stateCode }) => {
      const state = US_STATES.find((entry) => entry.code === stateCode);
      return state ? `${state.name} (${state.code})` : stateCode;
    })
    .join(", ");
  const officialApplicationUrl = grant.applicationUrl ?? grant.sourceUrl;
  const closed = grant.effectiveStatus === "CLOSED";
  const upcoming = grant.effectiveStatus === "UPCOMING";

  return (
    <>
      <section className="border-b border-ink-200 bg-surface-50 py-10 sm:py-14">
        <Container>
          <Link
            href="/funding"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-600 hover:text-navy-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Grant directory
          </Link>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge variant="navy">{GRANT_CATEGORY_LABELS[grant.category]}</Badge>
            <GrantStatusBadge status={grant.effectiveStatus} />
            {grant.verified ? (
              <Badge variant="green">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                Verified listing
              </Badge>
            ) : (
              <Badge variant="warning">
                <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                Unverified listing
              </Badge>
            )}
          </div>

          <h1 className="mt-4 max-w-4xl text-balance text-3xl font-bold leading-tight tracking-[-0.025em] text-navy-950 sm:text-4xl">
            {grant.title}
          </h1>
          <p className="mt-3 text-base font-medium text-ink-700">
            {grant.fundingOrganization}
          </p>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink-600">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              {grant.deadline
                ? `Deadline ${formatEditorialDate(grant.deadline)}`
                : grant.deadlineNotes || "No fixed deadline listed"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {GRANT_SCOPE_LABELS[grant.geographicScope]}
              {stateNames ? ` · ${stateNames}` : ""}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {grant.lastVerifiedAt
                ? `Last verified ${formatEditorialDate(grant.lastVerifiedAt)}`
                : "No verification date recorded"}
            </span>
          </div>
        </Container>
      </section>

      <section className="py-10 sm:py-14">
        <Container>
          <Notice
            error={query.error}
            success={
              query.tracked
                ? "Application details saved to your private grant workspace."
                : query.saved
                  ? "Your grant workspace was updated."
                  : undefined
            }
          />

          {closed ? (
            <div className="mb-6 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>
                <strong>This opportunity is closed.</strong> The deadline has passed, so
                it cannot be displayed as open even if the funder has not updated its
                page. Use the official source to check whether a new cycle has opened.
              </p>
            </div>
          ) : null}

          {upcoming ? (
            <div className="mb-6 flex gap-3 rounded-xl border border-navy-100 bg-navy-50 p-4 text-sm leading-relaxed text-navy-900">
              <CalendarDays className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>
                <strong>This opportunity opens in the future.</strong>
                {grant.opensAt
                  ? ` The listed opening date is ${formatEditorialDate(grant.opensAt)}.`
                  : ""}{" "}
                Confirm the current cycle on the official source before preparing an
                application.
              </p>
            </div>
          ) : null}

          {!grant.verified ? (
            <div className="mb-6 flex gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm leading-relaxed text-ink-700">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
              <p>
                <strong className="text-ink-900">Unverified listing.</strong> An
                administrator has not confirmed these details against the official
                source. Verify eligibility, amounts, and dates before you rely on them.
              </p>
            </div>
          ) : null}

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px] xl:items-start">
            <div className="space-y-6">
              <section className="rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-6">
                <h2 className="text-lg font-semibold text-navy-950">
                  About this opportunity
                </h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-700">
                  {grant.description}
                </p>
              </section>

              <section className="rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-6">
                <h2 className="text-lg font-semibold text-navy-950">Eligibility</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-700">
                  {grant.eligibilityRequirements}
                </p>

                <h3 className="mt-5 text-sm font-semibold text-navy-900">
                  Eligible organization types
                </h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {grant.audiences.map(({ orgType }) => (
                    <li key={orgType}>
                      <Badge>{GRANT_ORGANIZATION_TYPE_LABELS[orgType]}</Badge>
                    </li>
                  ))}
                </ul>

                <h3 className="mt-5 text-sm font-semibold text-navy-900">
                  Geographic eligibility
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-700">
                  {grant.geographicEligibility}
                </p>
                <p className="mt-1 text-xs text-ink-600">
                  Coverage: {GRANT_SCOPE_LABELS[grant.geographicScope]}
                  {stateNames ? ` · ${stateNames}` : ""}
                </p>
              </section>

              <section className="rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-6">
                <h2 className="text-lg font-semibold text-navy-950">
                  Important dates
                </h2>
                <dl className="mt-3 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-ink-100 bg-surface-50 p-4">
                    <dt className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink-600">
                      Application opens
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-navy-900">
                      {grant.opensAt
                        ? formatEditorialDate(grant.opensAt)
                        : "No opening date listed"}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-ink-100 bg-surface-50 p-4">
                    <dt className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink-600">
                      Application deadline
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-navy-900">
                      {grant.deadline
                        ? formatEditorialDate(grant.deadline)
                        : "No fixed deadline listed"}
                    </dd>
                  </div>
                </dl>
                {grant.deadlineNotes ? (
                  <p className="mt-3 text-sm leading-relaxed text-ink-700">
                    {grant.deadlineNotes}
                  </p>
                ) : null}
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-ink-600">
                  <CheckCircle2 className="h-3.5 w-3.5 text-green-700" aria-hidden="true" />
                  {GRANT_RECURRENCE_LABELS[grant.recurrence]}
                </p>
              </section>

              <section className="rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-6">
                <h2 className="text-lg font-semibold text-navy-950">
                  How to apply
                </h2>
                <div className="mt-3 flex gap-3">
                  <FileText
                    className="mt-0.5 h-5 w-5 shrink-0 text-green-700"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-sm font-semibold text-navy-900">
                      Required documents
                    </h3>
                    <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-700">
                      {grant.requiredDocuments}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-col gap-3 rounded-lg border border-ink-100 bg-surface-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-navy-900">
                      Apply through the official program
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-600">
                      This platform does not accept grant applications or collect
                      application fees.
                    </p>
                  </div>
                  <a
                    href={officialApplicationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-green-700 px-4 text-sm font-semibold text-white hover:bg-green-800"
                  >
                    {grant.applicationUrl ? "Open application" : "Open official source"}
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </section>

              <section className="rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-6">
                <h2 className="text-lg font-semibold text-navy-950">
                  Source and verification
                </h2>
                <dl className="mt-3">
                  <DetailRow label="Official source">
                    <a
                      href={grant.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 break-all font-semibold text-green-800 hover:underline"
                    >
                      {grant.sourceUrl}
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </DetailRow>
                  <DetailRow label="Verification">
                    {grant.verified && grant.lastVerifiedAt
                      ? `Verified against the official source on ${formatEditorialDate(grant.lastVerifiedAt)}.`
                      : "Not yet verified by an administrator. Confirm every detail at the official source."}
                  </DetailRow>
                  <DetailRow label="Directory record">
                    Added {formatEditorialDate(grant.createdAt)} · Last updated{" "}
                    {formatEditorialDate(grant.updatedAt)}
                  </DetailRow>
                </dl>
                <p className="mt-4 rounded-lg border border-ink-100 bg-surface-50 p-3 text-xs leading-relaxed text-ink-600">
                  A listing is informational. It is not a guarantee of funding,
                  eligibility, or an award. Funders can change deadlines, amounts, and
                  requirements without notice. Confirm the current terms directly with
                  the funding organization.
                </p>
              </section>

              <DisclaimerNotice />
            </div>

            <aside className="space-y-4 xl:sticky xl:top-24">
              <section className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-600">
                  Funding at a glance
                </p>
                <p className="mt-2 text-2xl font-bold tracking-tight text-navy-950">
                  {formatFundingRange(grant.amountMin, grant.amountMax)}
                </p>
                {grant.amountNotes ? (
                  <p className="mt-1 text-xs leading-relaxed text-ink-600">
                    {grant.amountNotes}
                  </p>
                ) : null}

                <dl className="mt-4">
                  <DetailRow label="Status">
                    <GrantStatusBadge status={grant.effectiveStatus} />
                  </DetailRow>
                  <DetailRow label="Deadline">
                    {grant.deadline
                      ? formatEditorialDate(grant.deadline)
                      : "No fixed deadline"}
                  </DetailRow>
                  <DetailRow label="Recurrence">
                    {GRANT_RECURRENCE_LABELS[grant.recurrence]}
                  </DetailRow>
                  <DetailRow label="Coverage">
                    {GRANT_SCOPE_LABELS[grant.geographicScope]}
                  </DetailRow>
                  <DetailRow label="Last verified">
                    {grant.lastVerifiedAt
                      ? formatEditorialDate(grant.lastVerifiedAt)
                      : "Not verified"}
                  </DetailRow>
                </dl>

                <a
                  href={officialApplicationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-800"
                >
                  Official program page
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </section>

              <GrantTrackingPanel
                grant={grant}
                returnTo={returnTo}
                signedIn={Boolean(account)}
              />

              <Link
                href="/funding/education"
                className="flex items-center justify-between gap-3 rounded-xl border border-ink-200 bg-surface-50 p-4 text-sm font-semibold text-green-800 hover:border-green-600/40"
              >
                Prepare a stronger application
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}
