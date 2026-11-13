import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  ExternalLink,
  Landmark,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { DisclaimerNotice } from "@/components/ui/notices";
import { PageHero } from "@/components/ui/page-hero";
import {
  STATE_RESOURCES,
  STATE_RESOURCE_REVIEWED,
} from "@/content/state-resources";
import { formatEditorialDate } from "@/lib/format";
import { absoluteUrl, pageMetadata, serializeJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "State nonprofit resource center",
  description:
    "Official state nonprofit resource pages for all 50 states and Washington, DC. Each profile links incorporation, charity, tax, and employment offices; Pennsylvania is fully reviewed.",
  path: "/state-resources",
});

export default function StateResourceCenterPage() {
  const pennsylvania = STATE_RESOURCES.find((state) => state.code === "PA");
  const detailed = STATE_RESOURCES.filter(
    (state) => state.coverage === "DETAILED",
  );
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "State nonprofit resource center",
    description:
      "Official state government starting points for nonprofit incorporation, charitable registration, tax, annual filings, and employment.",
    url: absoluteUrl("/state-resources"),
    dateModified: STATE_RESOURCE_REVIEWED,
    hasPart: STATE_RESOURCES.map((state) => ({
      "@type": "WebPage",
      name: `${state.name} nonprofit resources`,
      url: absoluteUrl(`/state-resources/${state.slug}`),
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <PageHero
        eyebrow="State resource center"
        title="Official state starting points, without invented rules"
        description="Every state and Washington, DC has a profile linking the official offices for nonprofit formation, charitable registration, tax, annual filings, and employment. Coverage is labeled: Pennsylvania is fully reviewed, and the other jurisdictions are official-link directories."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Compliance", href: "/compliance" },
          { label: "State resources" },
        ]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="/state-resources/pennsylvania" variant="light">
            <BadgeCheck className="h-4 w-4" aria-hidden="true" />
            Start with Pennsylvania
          </Button>
          <Button href="/compliance/federal" variant="outlineLight">
            <Landmark className="h-4 w-4" aria-hidden="true" />
            Federal guide
          </Button>
          <Button href="/dashboard/compliance" variant="outlineLight">
            Compliance calendar
          </Button>
        </div>
      </PageHero>

      <section className="border-b border-ink-200 bg-surface-50 py-8">
        <Container>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-ink-200 bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-600">
                Jurisdictions
              </p>
              <p className="mt-1.5 text-2xl font-bold text-navy-950">
                {STATE_RESOURCES.length}
              </p>
              <p className="mt-0.5 text-[11px] text-ink-600">
                50 states and Washington, DC
              </p>
            </div>
            <div className="rounded-xl border border-ink-200 bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-600">
                Fully reviewed
              </p>
              <p className="mt-1.5 text-2xl font-bold text-navy-950">
                {detailed.length}
              </p>
              <p className="mt-0.5 text-[11px] text-ink-600">
                Pennsylvania, with verified fees
              </p>
            </div>
            <div className="rounded-xl border border-ink-200 bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-600">
                Directory reviewed
              </p>
              <p className="mt-1.5 text-2xl font-bold text-navy-950">
                {formatEditorialDate(STATE_RESOURCE_REVIEWED)}
              </p>
              <p className="mt-0.5 text-[11px] text-ink-600">
                Link sources, not state-law conclusions
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-10 sm:py-14">
        <Container>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            {pennsylvania ? (
              <Link
                href="/state-resources/pennsylvania"
                className="group rounded-xl border border-green-200 bg-green-50/60 p-6 transition-colors hover:border-green-600/50 sm:p-8"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="green">Pennsylvania first</Badge>
                  <span className="text-[11px] text-ink-600">
                    Last reviewed {formatEditorialDate(pennsylvania.lastReviewedAt)}
                  </span>
                </div>
                <h2 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-navy-950">
                  The first fully developed state profile
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-700">
                  Incorporation, Department of State filings, charitable
                  registration and fees, Department of Revenue treatment,
                  sales-tax exemption, annual reporting, employer requirements,
                  and official charity resources — with an official source for
                  each statement.
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-green-900">
                  Read the Pennsylvania profile
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            ) : null}

            <div className="rounded-xl border border-ink-200 bg-white p-6 shadow-card sm:p-8">
              <ShieldCheck className="h-6 w-6 text-green-700" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-semibold text-navy-950">
                What &ldquo;official-link directory&rdquo; means
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">
                The profile gives you the official state offices and clearly
                states that this platform has not summarized that state&apos;s
                thresholds, forms, fees, or deadlines. It is a research starting
                point, not a claim that a requirement applies to your
                organization.
              </p>
              <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-ink-600">
                <li>No guessed fee amounts.</li>
                <li>No automatically assigned obligations.</li>
                <li>No secondary source presented as an official rule.</li>
              </ul>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-t border-ink-200 bg-surface-50 py-10 sm:py-14">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-green-800">
                All jurisdictions
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-navy-950 sm:text-3xl">
                Choose a state or Washington, DC
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-600">
                Each page lists the official nonprofit filing office, charity
                regulator, tax agency, workforce agency, and IRS state resource
                page. Select the jurisdiction where the organization is formed,
                registered, or raising funds.
              </p>
            </div>
            <Badge variant="navy">{STATE_RESOURCES.length} profiles</Badge>
          </div>

          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {STATE_RESOURCES.map((state) => (
              <li key={state.code}>
                <Link
                  href={`/state-resources/${state.slug}`}
                  className="group flex h-full items-start justify-between gap-3 rounded-xl border border-ink-200 bg-white p-4 transition-colors hover:border-green-600/45"
                >
                  <span className="flex min-w-0 gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-xs font-bold text-navy-900 ring-1 ring-inset ring-navy-100">
                      {state.code}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-navy-900 group-hover:text-green-800">
                        {state.name}
                      </span>
                      <span className="mt-0.5 block text-[11px] leading-relaxed text-ink-600">
                        {state.coverage === "DETAILED"
                          ? "Fully reviewed profile"
                          : "Official-link directory"}
                      </span>
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1">
                    {state.coverage === "DETAILED" ? (
                      <Badge variant="green" className="hidden sm:inline-flex">
                        Reviewed
                      </Badge>
                    ) : null}
                    <ArrowRight
                      className="h-4 w-4 text-green-700 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-4 text-xs font-semibold text-green-800">
            <Link href="/compliance/federal" className="inline-flex items-center gap-1 hover:underline">
              Federal compliance guide
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </Link>
            <Link href="/dashboard/compliance" className="inline-flex items-center gap-1 hover:underline">
              Organization compliance calendar
              <MapPin className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8">
            <DisclaimerNotice />
          </div>
        </Container>
      </section>
    </>
  );
}
