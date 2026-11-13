import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  ExternalLink,
  FileText,
  Info,
  MapPin,
  ShieldAlert,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { DisclaimerNotice } from "@/components/ui/notices";
import { PageHero } from "@/components/ui/page-hero";
import {
  STATE_RESOURCES,
  getStateResource,
  stateSourceList,
  type StateSectionBasis,
} from "@/content/state-resources";
import { formatEditorialDate } from "@/lib/format";
import { absoluteUrl, pageMetadata, serializeJsonLd } from "@/lib/seo";

type Params = Promise<{ state: string }>;

const basisLabels: Record<StateSectionBasis, string> = {
  LEGAL_REQUIREMENT: "Legal requirement",
  RECOMMENDED_PRACTICE: "Recommended practice",
  LEGAL_AND_PRACTICE: "Legal requirements + practical steps",
  INFORMATIONAL: "Official starting point",
};

export function generateStaticParams() {
  return STATE_RESOURCES.map((state) => ({ state: state.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { state: slug } = await params;
  const state = getStateResource(slug);
  if (!state) return { title: "State resource not found" };
  return pageMetadata({
    title: `${state.name} nonprofit resources`,
    description:
      state.coverage === "DETAILED"
        ? `A source-backed guide to ${state.name} nonprofit incorporation, charitable registration, state tax, annual reporting, and employer requirements.`
        : `Official ${state.name} government starting points for nonprofit formation, charitable registration, tax, annual filings, and employment. Coverage is directory-level.`,
    path: `/state-resources/${state.slug}`,
  });
}

export default async function StateResourcePage({ params }: { params: Params }) {
  const { state: slug } = await params;
  const state = getStateResource(slug);
  if (!state) notFound();

  const index = STATE_RESOURCES.findIndex((item) => item.slug === state.slug);
  const previous = index > 0 ? STATE_RESOURCES[index - 1] : null;
  const next =
    index < STATE_RESOURCES.length - 1 ? STATE_RESOURCES[index + 1] : null;
  const officialLinks = stateSourceList(state);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${state.name} nonprofit resources`,
    description: state.overview,
    url: absoluteUrl(`/state-resources/${state.slug}`),
    dateModified: state.lastReviewedAt,
    about: {
      "@type": "AdministrativeArea",
      name: state.name,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <PageHero
        eyebrow="State resource center"
        title={`${state.name} nonprofit resources`}
        description={
          state.coverage === "DETAILED"
            ? `A fully reviewed guide to nonprofit formation, charitable registration, state tax, annual reporting, and employer requirements in ${state.name}. Every regulatory statement links to an official source.`
            : `Official ${state.name} starting points for nonprofit formation, charitable registration, tax, annual filings, and employment. This is an official-link directory, not a summary of ${state.name} law.`
        }
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Compliance", href: "/compliance" },
          { label: "State resources", href: "/state-resources" },
          { label: state.name },
        ]}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="light">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {state.jurisdiction}
          </Badge>
          {state.coverage === "DETAILED" ? (
            <Badge variant="green">Fully reviewed profile</Badge>
          ) : (
            <Badge variant="neutral">Official-link directory</Badge>
          )}
          <span className="text-xs text-navy-100/80">
            Last reviewed {formatEditorialDate(state.lastReviewedAt)}
          </span>
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button href="#official-links" variant="light">
            Official links
          </Button>
          <Button href="/dashboard/compliance" variant="outlineLight">
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            Compliance calendar
          </Button>
          <Button href="/compliance/federal" variant="outlineLight">
            Federal guide
          </Button>
        </div>
      </PageHero>

      <section className="border-b border-ink-200 bg-surface-50 py-7">
        <Container>
          <div
            className={
              state.coverage === "DETAILED"
                ? "flex gap-3 rounded-xl border border-green-200 bg-green-50/70 p-4 sm:p-5"
                : "flex gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5"
            }
          >
            {state.coverage === "DETAILED" ? (
              <BadgeCheck
                className="mt-0.5 h-5 w-5 shrink-0 text-green-700"
                aria-hidden="true"
              />
            ) : (
              <ShieldAlert
                className="mt-0.5 h-5 w-5 shrink-0 text-warning"
                aria-hidden="true"
              />
            )}
            <div className="text-sm leading-relaxed text-ink-700">
              <p className="font-semibold text-ink-900">
                {state.coverage === "DETAILED"
                  ? "This profile has been reviewed against official sources."
                  : `This is an official-link directory for ${state.name}.`}
              </p>
              <p className="mt-1">
                {state.coverage === "DETAILED"
                  ? "Pennsylvania's incorporation, charitable registration, state tax, annual reporting, and employer requirements are summarized below. Fees are shown only where an official source states the amount. Rules can change; reopen the source before filing."
                  : `The links below were compiled from official sources, but we have not verified ${state.name}'s current incorporation rules, charity thresholds, tax exemptions, annual deadlines, or fees. Do not treat this page as a statement that a filing or fee applies. Confirm with the official office.`}
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-10 sm:py-14">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
            <div className="min-w-0 space-y-6">
              <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-6">
                <h2 className="text-lg font-semibold text-navy-950">
                  Overview
                </h2>
                <p className="mt-2 text-[15px] leading-7 text-ink-700">
                  {state.overview}
                </p>
                <div className="mt-4 grid gap-3 rounded-lg border border-ink-100 bg-surface-50 p-4 text-xs leading-relaxed text-ink-600 sm:grid-cols-3">
                  <div>
                    <p className="font-bold uppercase tracking-[0.1em] text-ink-600">
                      Jurisdiction
                    </p>
                    <p className="mt-1 font-semibold text-navy-900">
                      {state.jurisdiction}
                    </p>
                  </div>
                  <div>
                    <p className="font-bold uppercase tracking-[0.1em] text-ink-600">
                      Coverage
                    </p>
                    <p className="mt-1 font-semibold text-navy-900">
                      {state.coverage === "DETAILED"
                        ? "Fully reviewed"
                        : "Official-link directory"}
                    </p>
                  </div>
                  <div>
                    <p className="font-bold uppercase tracking-[0.1em] text-ink-600">
                      Last reviewed
                    </p>
                    <p className="mt-1 font-semibold text-navy-900">
                      {formatEditorialDate(state.lastReviewedAt)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-sm leading-relaxed text-ink-700">
                <p className="font-semibold text-ink-900">
                  Do not assume every nonprofit has identical deadlines.
                </p>
                <p className="mt-1">
                  Obligations depend on the organization&apos;s legal form, state
                  registrations, tax status, fiscal year, fundraising, employees,
                  grants, and funders. This page does not assign a filing
                  obligation. Use the section labeled legal requirement only as a
                  pointer to the official source, then confirm your
                  organization&apos;s circumstances.
                </p>
              </div>

              {state.sections.map((section, sectionIndex) => (
                <section
                  key={section.key}
                  id={section.key}
                  className="scroll-mt-24 rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-6"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-navy-50 text-[10px] font-bold text-navy-800">
                      {String(sectionIndex + 1).padStart(2, "0")}
                    </span>
                    {section.verification === "VERIFIED" ? (
                      <Badge variant="navy">{basisLabels[section.basis]}</Badge>
                    ) : (
                      <Badge variant="neutral">Official-link directory</Badge>
                    )}
                    <span className="text-[11px] text-ink-600">
                      Reviewed {formatEditorialDate(state.lastReviewedAt)}
                    </span>
                  </div>
                  <h2 className="mt-3 text-xl font-semibold tracking-[-0.015em] text-navy-950">
                    {section.title}
                  </h2>
                  <p className="mt-2 text-[15px] leading-7 text-ink-700">
                    {section.summary}
                  </p>

                  <div className="mt-4 rounded-lg border border-ink-100 bg-surface-50 p-4">
                    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-600">
                      Who this applies to
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-ink-700">
                      {section.whoItAppliesTo}
                    </p>
                  </div>

                  {section.details && section.details.length > 0 ? (
                    <ul className="mt-4 space-y-2">
                      {section.details.map((detail) => (
                        <li
                          key={detail}
                          className="flex gap-2.5 text-sm leading-relaxed text-ink-700"
                        >
                          <span
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-green-700"
                            aria-hidden="true"
                          />
                          {detail}
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  <div className="mt-4 border-t border-ink-100 pt-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-600">
                      Official links
                    </p>
                    <ul className="mt-2 space-y-2">
                      {section.links.map((source) => (
                        <li key={`${section.key}-${source.url}`}>
                          <a
                            href={source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-start gap-1.5 text-sm font-semibold text-green-800 hover:underline"
                          >
                            {source.label}
                            <ExternalLink
                              className="mt-0.5 h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="sr-only">(opens in a new tab)</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>
              ))}

              <section
                id="fees"
                className="scroll-mt-24 rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-semibold tracking-[-0.015em] text-navy-950">
                    Filing fees
                  </h2>
                  <Badge variant={state.fees.length ? "green" : "neutral"}>
                    {state.fees.length
                      ? `${state.fees.length} verified fee${state.fees.length === 1 ? "" : "s"}`
                      : "No verified amount"}
                  </Badge>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">
                  Fee amounts are published only when an official source states
                  them. Fees can change; confirm the current amount on the official
                  form before paying.
                </p>
                {state.fees.length > 0 ? (
                  <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                    {state.fees.map((fee) => (
                      <li
                        key={fee.label}
                        className="rounded-lg border border-ink-200 bg-surface-50 p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-sm font-semibold text-navy-900">
                            {fee.label}
                          </p>
                          <p className="shrink-0 text-lg font-bold tabular-nums text-green-800">
                            {fee.amount}
                          </p>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-ink-600">
                          {fee.note}
                        </p>
                        <a
                          href={fee.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-green-800 hover:underline"
                        >
                          Official fee source
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="mt-4 rounded-lg border border-dashed border-ink-300 bg-surface-50 p-4 text-sm leading-relaxed text-ink-600">
                    This directory does not publish a verified fee amount for{" "}
                    {state.name}. The official filing pages linked above may list
                    current fees. We have not substituted an estimate.
                  </div>
                )}
              </section>

              <section
                id="official-links"
                className="scroll-mt-24 rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-6"
              >
                <h2 className="flex items-center gap-2 text-xl font-semibold tracking-[-0.015em] text-navy-950">
                  <FileText className="h-5 w-5 text-green-700" aria-hidden="true" />
                  Official government links
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">
                  Every link below is an official state or federal source used on
                  this page. Open the source for current forms, instructions, and
                  fees.
                </p>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {officialLinks.map((source) => (
                    <li key={source.url}>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-start gap-2 rounded-lg border border-ink-100 bg-surface-50 p-3 text-[13px] font-semibold text-green-800 hover:border-green-600/40 hover:underline"
                      >
                        <ExternalLink
                          className="mt-0.5 h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        {source.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>

              <div className="flex flex-col gap-3 border-t border-ink-200 pt-6 sm:flex-row sm:justify-between">
                {previous ? (
                  <Link
                    href={`/state-resources/${previous.slug}`}
                    className="group max-w-sm rounded-lg border border-ink-200 bg-white p-4 hover:border-green-600/40"
                  >
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.1em] text-ink-600">
                      <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                      Previous jurisdiction
                    </span>
                    <span className="mt-1 block text-sm font-semibold text-navy-900 group-hover:text-green-800">
                      {previous.name}
                    </span>
                  </Link>
                ) : (
                  <span />
                )}
                {next ? (
                  <Link
                    href={`/state-resources/${next.slug}`}
                    className="group max-w-sm rounded-lg border border-ink-200 bg-white p-4 text-right hover:border-green-600/40 sm:ml-auto"
                  >
                    <span className="inline-flex items-center justify-end gap-1 text-[11px] font-bold uppercase tracking-[0.1em] text-ink-600">
                      Next jurisdiction
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <span className="mt-1 block text-sm font-semibold text-navy-900 group-hover:text-green-800">
                      {next.name}
                    </span>
                  </Link>
                ) : null}
              </div>

              <DisclaimerNotice />
            </div>

            <aside className="space-y-4 lg:sticky lg:top-24">
              <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                  <Info className="h-4 w-4 text-green-700" aria-hidden="true" />
                  How to use this profile
                </h2>
                <ol className="mt-3 space-y-2 text-[13px] leading-relaxed text-ink-700">
                  <li>1. Start with the section that matches your question.</li>
                  <li>2. Open the official source; check the current form and fee.</li>
                  <li>
                    3. Decide whether the requirement applies to this
                    organization&apos;s circumstances.
                  </li>
                  <li>4. Record the confirmed date in the organization calendar.</li>
                </ol>
                <Link
                  href="/dashboard/compliance"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-green-800 hover:underline"
                >
                  Open compliance calendar
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="rounded-xl border border-ink-200 bg-surface-50 p-5">
                <h2 className="text-sm font-semibold text-navy-900">
                  Source standard
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-ink-600">
                  Each regulatory statement has an official source link, the
                  applicable jurisdiction, a last-reviewed date, and an
                  explanation of who it applies to. Recommended practices are
                  labeled separately from legal requirements.
                </p>
              </div>

              <div className="rounded-xl border border-ink-200 bg-white p-5">
                <h2 className="text-sm font-semibold text-navy-900">
                  Other jurisdictions
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-ink-600">
                  Compare another state&apos;s official offices or return to the
                  full state directory.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {["PA", "CA", "NY", "TX", "FL"].map((code) => {
                    const item = STATE_RESOURCES.find(
                      (resource) => resource.code === code,
                    );
                    if (!item) return null;
                    return (
                      <Link
                        key={code}
                        href={`/state-resources/${item.slug}`}
                        className="rounded-full border border-ink-200 px-2.5 py-1 text-[11px] font-semibold text-navy-900 hover:border-green-600/45 hover:text-green-800"
                      >
                        {item.name}
                      </Link>
                    );
                  })}
                </div>
                <Link
                  href="/state-resources"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-green-800 hover:underline"
                >
                  All {STATE_RESOURCES.length} jurisdictions
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}
