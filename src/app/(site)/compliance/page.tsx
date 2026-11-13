import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  CalendarDays,
  ExternalLink,
  FileCheck2,
  Landmark,
  MapPin,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { DisclaimerNotice } from "@/components/ui/notices";
import { PageHero } from "@/components/ui/page-hero";
import { FEDERAL_COMPLIANCE_SECTIONS } from "@/content/federal-compliance";
import { STATE_RESOURCES } from "@/content/state-resources";
import { pageMetadata, absoluteUrl, serializeJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Nonprofit compliance center",
  description:
    "Federal nonprofit compliance topics and official state resource pages for all 50 states and Washington, DC, with Pennsylvania fully reviewed and an organization-scoped compliance calendar.",
  path: "/compliance",
});

export default function ComplianceCenterPage() {
  const pennsylvania = STATE_RESOURCES.find((state) => state.code === "PA");
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Nonprofit Compliance Center",
    description:
      "Federal compliance education, official state resource starting points, and an organization-scoped compliance calendar.",
    url: absoluteUrl("/compliance"),
    isPartOf: { "@type": "WebSite", url: absoluteUrl("/") },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <PageHero
        eyebrow="Compliance center"
        title="Know what to check, who it applies to, and where the official source is"
        description="A source-backed guide to federal nonprofit requirements and official state starting points, plus a private calendar where an organization records the dates its team has confirmed. It does not decide which filings apply."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Compliance" }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="/compliance/federal" variant="light">
            <Landmark className="h-4 w-4" aria-hidden="true" />
            Federal compliance
          </Button>
          <Button href="/state-resources" variant="outlineLight">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            State resources
          </Button>
          <Button href="/dashboard/compliance" variant="outlineLight">
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            Open compliance calendar
          </Button>
        </div>
      </PageHero>

      <section className="border-b border-ink-200 bg-surface-50 py-8">
        <Container>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                label: "Federal topics",
                value: FEDERAL_COMPLIANCE_SECTIONS.length,
                hint: "Each with official sources",
              },
              {
                label: "State profiles",
                value: STATE_RESOURCES.length,
                hint: "50 states and Washington, DC",
              },
              {
                label: "Fully reviewed state",
                value: "1",
                hint: "Pennsylvania, linked line by line",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-ink-200 bg-white p-4"
              >
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-600">
                  {stat.label}
                </p>
                <p className="mt-1.5 text-2xl font-bold text-navy-950">
                  {stat.value}
                </p>
                <p className="mt-0.5 text-[11px] text-ink-600">{stat.hint}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <div className="rounded-xl border border-ink-200 bg-white p-6 shadow-card sm:p-8">
              <Badge variant="green">
                <Landmark className="h-3.5 w-3.5" aria-hidden="true" />
                Federal starting points
              </Badge>
              <h2 className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-navy-950">
                The federal rules most nonprofits meet first
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-600">
                Eleven plain-language sections explain who a rule applies to,
                what the law requires, and which practices are recommended but
                not legally mandatory. Every section links to the IRS, the
                Uniform Guidance, or another official source.
              </p>
              <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                {FEDERAL_COMPLIANCE_SECTIONS.slice(0, 8).map((section) => (
                  <li key={section.slug}>
                    <Link
                      href={`/compliance/federal#section-${section.slug}`}
                      className="group flex items-center justify-between gap-2 rounded-lg border border-ink-100 bg-surface-50 px-3 py-2 text-[13px] font-medium text-ink-700 hover:border-green-600/40 hover:text-green-800"
                    >
                      {section.title}
                      <ArrowRight
                        className="h-3.5 w-3.5 shrink-0 text-green-700"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
              <Button href="/compliance/federal" className="mt-6" size="sm">
                Read the federal guide
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            <div className="rounded-xl border border-green-200 bg-green-50/60 p-6 sm:p-8">
              <Badge variant="green">Pennsylvania first</Badge>
              <h2 className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-navy-950">
                A fully reviewed state profile
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-700">
                Pennsylvania covers incorporation, the Department of State,
                charitable registration and fees, Department of Revenue
                treatment, sales-tax exemption, annual reports, and employer
                requirements. Each statement carries an official source and a
                review date.
              </p>
              {pennsylvania ? (
                <Link
                  href="/state-resources/pennsylvania"
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-green-900 hover:underline"
                >
                  Open the Pennsylvania profile
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : null}
              <div className="mt-6 border-t border-green-200 pt-4 text-xs leading-relaxed text-ink-600">
                The other 50 jurisdictions are official-link directories, with
                coverage clearly labeled. We do not fill gaps with guessed fees
                or deadlines.
              </div>
            </div>
          </div>

          <div className="mt-10 rounded-xl border border-ink-200 bg-white p-6 shadow-card sm:p-7">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-green-800">
                  All 11 federal sections
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-navy-950">
                  Start with the question in front of you
                </h2>
              </div>
              <Link
                href="/compliance/federal"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-800 hover:underline"
              >
                Open the full guide
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <ul className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {FEDERAL_COMPLIANCE_SECTIONS.map((section, index) => (
                <li key={section.slug}>
                  <Link
                    href={`/compliance/federal#section-${section.slug}`}
                    className="group flex h-full gap-3 rounded-lg border border-ink-100 p-3 hover:border-green-600/40 hover:bg-surface-50"
                  >
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-50 text-[10px] font-bold text-navy-800">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[13px] font-semibold leading-snug text-navy-900 group-hover:text-green-800">
                      {section.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section className="border-y border-ink-200 bg-surface-50 py-12 sm:py-16">
        <Container>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Scale,
                title: "Legal requirements are separated",
                body: "A legal requirement is tied to a statute or official agency instruction. Recommended practices are labeled as practices, not obligations.",
              },
              {
                icon: ShieldCheck,
                title: "Nothing is assigned automatically",
                body: "The calendar is empty until an organization records a date. A different organization's deadline is not evidence that yours applies.",
              },
              {
                icon: FileCheck2,
                title: "Sources stay visible",
                body: "Every regulatory section says who it applies to, when it was reviewed, and which official page to reopen before acting.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-ink-200 bg-white p-5"
              >
                <item.icon
                  className="h-5 w-5 text-green-700"
                  aria-hidden="true"
                />
                <h2 className="mt-3 text-sm font-semibold text-navy-900">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-[13px] leading-relaxed text-ink-600">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-green-800">
                State resource center
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-navy-950 sm:text-3xl">
                One page for every state and Washington, DC
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-600">
                Each profile links the official state business filing office,
                charity regulator, tax agency, and workforce agency, and labels
                whether the state has been summarized or is still an
                official-link directory. Pennsylvania is the first fully
                developed profile.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {["PA", "CA", "NY", "TX", "FL", "IL", "OH", "GA"].map((code) => {
                  const state = STATE_RESOURCES.find((item) => item.code === code);
                  if (!state) return null;
                  return (
                    <Link
                      key={code}
                      href={`/state-resources/${state.slug}`}
                      className="rounded-full border border-ink-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 hover:border-green-600/45 hover:text-green-800"
                    >
                      {state.name}
                    </Link>
                  );
                })}
              </div>
              <Button href="/state-resources" className="mt-6" variant="secondary">
                Browse all jurisdictions
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            <div className="rounded-xl border border-navy-800 bg-navy-950 p-6 text-white">
              <CalendarDays className="h-6 w-6 text-green-200" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-semibold">
                Keep the dates your team confirms
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-navy-100">
                Add a date, set an in-app reminder, mark it complete, and filter
                by organization. The calendar stores what your organization
                records; it does not generate a filing checklist.
              </p>
              <Button href="/dashboard/compliance" variant="light" className="mt-5" size="sm">
                Open compliance calendar
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <p className="mt-4 text-xs leading-relaxed text-navy-100/75">
                A free account and an organization workspace are required.
              </p>
            </div>
          </div>

          <div className="mt-10">
            <DisclaimerNotice />
          </div>

          <div className="mt-6 flex flex-wrap gap-4 text-xs font-semibold text-green-800">
            <Link href="/funding" className="inline-flex items-center gap-1 hover:underline">
              Grant directory
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </Link>
            <Link href="/library" className="inline-flex items-center gap-1 hover:underline">
              Knowledge center
              <BookOpenCheck className="h-3 w-3" aria-hidden="true" />
            </Link>
            <Link href="/dashboard/reminders" className="inline-flex items-center gap-1 hover:underline">
              Personal reminders
              <CalendarDays className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}
