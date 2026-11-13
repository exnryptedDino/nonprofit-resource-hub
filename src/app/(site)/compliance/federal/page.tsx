import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Scale,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { DisclaimerNotice } from "@/components/ui/notices";
import { PageHero } from "@/components/ui/page-hero";
import {
  FEDERAL_COMPLIANCE_REVIEWED,
  FEDERAL_COMPLIANCE_SECTIONS,
} from "@/content/federal-compliance";
import { formatEditorialDate } from "@/lib/format";
import { absoluteUrl, pageMetadata, serializeJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Federal nonprofit compliance guide",
  description:
    "Eleven source-backed federal compliance sections for nonprofits: IRS exemption, 501(c)(3), EIN, Forms 1023 and 1023-EZ, 990, 990-EZ, 990-N, unrelated business income, employment, and federal grants.",
  path: "/compliance/federal",
});

export default function FederalCompliancePage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "Federal nonprofit compliance guide",
    description:
      "A source-backed guide to federal nonprofit tax, employment, and grant compliance.",
    dateModified: FEDERAL_COMPLIANCE_REVIEWED,
    url: absoluteUrl("/compliance/federal"),
    publisher: {
      "@type": "Organization",
      name: "Nonprofit Resource Hub",
      url: absoluteUrl("/"),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <PageHero
        eyebrow="Federal compliance"
        title="The federal questions that shape nonprofit compliance"
        description="Eleven sections cover the IRS recognition and filing rules, unrelated business income, federal employment obligations, and federal grant requirements. Each section separates legal requirements from recommended practices and links the official source."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Compliance", href: "/compliance" },
          { label: "Federal" },
        ]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="#section-irs-tax-exempt-status" variant="light">
            Start with tax-exempt status
          </Button>
          <Button href="/state-resources" variant="outlineLight">
            Check a state
          </Button>
          <Button href="/dashboard/compliance" variant="outlineLight">
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            Compliance calendar
          </Button>
        </div>
      </PageHero>

      <section className="border-b border-ink-200 bg-surface-50 py-7">
        <Container>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex gap-3 rounded-xl border border-ink-200 bg-white p-4">
              <Scale className="mt-0.5 h-5 w-5 shrink-0 text-green-700" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-navy-900">
                  Requirements vs. practices
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-ink-600">
                  &ldquo;Requirements&rdquo; are legal or regulatory obligations.
                  &ldquo;Recommended practices&rdquo; are governance or management steps
                  that support compliance but are not presented as mandatory.
                </p>
              </div>
            </div>
            <div className="flex gap-3 rounded-xl border border-ink-200 bg-white p-4">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-700" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-navy-900">
                  Who each section applies to
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-ink-600">
                  Every topic states who the rule targets. Not every nonprofit is
                  a 501(c)(3), has employees, or receives federal grants.
                </p>
              </div>
            </div>
            <div className="flex gap-3 rounded-xl border border-ink-200 bg-white p-4">
              <ExternalLink className="mt-0.5 h-5 w-5 shrink-0 text-green-700" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-navy-900">
                  Official sources, reviewed
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-ink-600">
                  Every section links to the IRS, eCFR, DOL, USCIS, OSHA, or
                  Grants.gov. Last reviewed{" "}
                  {formatEditorialDate(FEDERAL_COMPLIANCE_REVIEWED)}.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-10 sm:py-14">
        <Container className="max-w-6xl">
          <div className="grid gap-8 xl:grid-cols-[240px_minmax(0,1fr)] xl:items-start">
            <nav
              aria-label="Federal compliance topics"
              className="rounded-xl border border-ink-200 bg-white p-4 shadow-card xl:sticky xl:top-24"
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-600">
                On this page
              </p>
              <ol className="mt-3 space-y-1">
                {FEDERAL_COMPLIANCE_SECTIONS.map((section, index) => (
                  <li key={section.slug}>
                    <a
                      href={`#section-${section.slug}`}
                      className="flex gap-2 rounded-md px-2 py-1.5 text-xs font-medium text-ink-700 hover:bg-green-50 hover:text-green-900"
                    >
                      <span className="w-5 shrink-0 text-right text-[10px] font-bold tabular-nums text-ink-600">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="min-w-0">
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm leading-relaxed text-ink-700">
                <p className="font-semibold text-ink-900">
                  A general guide cannot decide your organization&apos;s obligations.
                </p>
                <p className="mt-1">
                  Federal rules depend on the Code section, activities, revenue,
                  employees, grants, and facts. Use this page to identify the right
                  question and the official source, then confirm with the agency or a
                  qualified professional.
                </p>
              </div>

              <div className="mt-8 space-y-10">
                {FEDERAL_COMPLIANCE_SECTIONS.map((section, index) => (
                  <section
                    key={section.slug}
                    id={`section-${section.slug}`}
                    aria-labelledby={`${section.slug}-heading`}
                    className="scroll-mt-24 rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-7"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-navy-50 text-[10px] font-bold text-navy-800">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <Badge variant="navy">Federal</Badge>
                      <span className="text-[11px] text-ink-600">
                        Reviewed {formatEditorialDate(FEDERAL_COMPLIANCE_REVIEWED)}
                      </span>
                    </div>
                    <h2
                      id={`${section.slug}-heading`}
                      className="mt-3 text-xl font-semibold tracking-[-0.015em] text-navy-950 sm:text-2xl"
                    >
                      {section.title}
                    </h2>
                    <p className="mt-3 text-[15px] leading-7 text-ink-700">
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

                    <div className="mt-5 grid gap-5 lg:grid-cols-2">
                      <div className="rounded-lg border border-navy-100 bg-navy-50/40 p-4">
                        <h3 className="text-sm font-semibold text-navy-900">
                          Legal or regulatory requirements
                        </h3>
                        <ul className="mt-2 space-y-2">
                          {section.requirements.map((item) => (
                            <li
                              key={item}
                              className="flex gap-2.5 text-[13px] leading-relaxed text-ink-700"
                            >
                              <span
                                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-navy-700"
                                aria-hidden="true"
                              />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-lg border border-green-100 bg-green-50/40 p-4">
                        <h3 className="text-sm font-semibold text-green-900">
                          Recommended practices
                        </h3>
                        <ul className="mt-2 space-y-2">
                          {section.practices.map((item) => (
                            <li
                              key={item}
                              className="flex gap-2.5 text-[13px] leading-relaxed text-ink-700"
                            >
                              <span
                                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-green-700"
                                aria-hidden="true"
                              />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {section.feeNote ? (
                      <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50/60 p-3 text-xs leading-relaxed text-amber-900">
                        <span className="font-semibold">Fee note:</span>{" "}
                        {section.feeNote}
                      </p>
                    ) : null}

                    <div className="mt-5 border-t border-ink-100 pt-4">
                      <h3 className="text-xs font-bold uppercase tracking-[0.1em] text-ink-600">
                        Official sources
                      </h3>
                      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                        {section.sources.map((source) => (
                          <li key={source.url}>
                            <a
                              href={source.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-start gap-1.5 text-[13px] font-semibold text-green-800 hover:underline"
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
              </div>

              <div className="mt-10 rounded-xl border border-ink-200 bg-white p-5 shadow-card">
                <h2 className="text-lg font-semibold text-navy-950">
                  Next: check the state and record the dates your team confirms
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">
                  Federal recognition does not satisfy state charity or tax
                  registrations. Use the state resource center for official state
                  starting points, then put the organization&apos;s confirmed dates
                  in the compliance calendar.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Button href="/state-resources" size="sm">
                    State resource center
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button href="/dashboard/compliance" variant="outline" size="sm">
                    Compliance calendar
                  </Button>
                </div>
              </div>

              <div className="mt-6">
                <DisclaimerNotice />
              </div>

              <p className="mt-5 text-xs leading-relaxed text-ink-600">
                This page was last reviewed{" "}
                {formatEditorialDate(FEDERAL_COMPLIANCE_REVIEWED)}. Tax rules,
                forms, and thresholds can change. Reopen the official source before
                filing or relying on a statement. See the{" "}
                <Link
                  href="/state-resources/pennsylvania"
                  className="font-semibold text-green-800 underline-offset-4 hover:underline"
                >
                  Pennsylvania profile
                </Link>{" "}
                for the first fully reviewed state guide.
              </p>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
