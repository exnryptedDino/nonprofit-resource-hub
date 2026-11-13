import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Download,
  ExternalLink,
  HandCoins,
  Search,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { DisclaimerNotice } from "@/components/ui/notices";
import { PageHero } from "@/components/ui/page-hero";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Nonprofit fundraising resources",
  description:
    "Practical fundraising resources for nonprofits: readiness, revenue planning, prospect research, individual giving, sponsorships, templates, calculators, and funder stewardship.",
  path: "/funding/resources",
});

const sections = [
  {
    icon: CheckCircle2,
    title: "Build grant readiness before you apply",
    description:
      "A funder-ready organization can produce consistent financial, governance, and program information without rebuilding it for every application.",
    items: [
      "Current board list with affiliations and terms.",
      "Mission, vision, and program descriptions in plain language.",
      "Latest annual budget, actual financial statements, and current-year-to-date report.",
      "IRS determination letter, state registrations, and a current W-9.",
      "Program outcomes and participant data with documented sources.",
      "A written data-retention and financial-controls policy.",
    ],
  },
  {
    icon: HandCoins,
    title: "Plan a mixed revenue base",
    description:
      "No single grant should carry the whole organization. Map grants, individual giving, earned revenue, contracts, and reserves against your real operating costs.",
    items: [
      "Set a target for unrestricted operating reserves in months of expenses.",
      "Separate one-time program grants from recurring operating support.",
      "Decide which costs are never eligible for restricted grants.",
      "Review concentration risk: what happens if the largest funder leaves?",
      "Build a calendar around funder cycles, not only around emergencies.",
    ],
  },
  {
    icon: Search,
    title: "Research prospects systematically",
    description:
      "Use official funder pages, recent grant lists, and program guidelines to decide whether an opportunity is a real fit. Record evidence and last-checked dates.",
    items: [
      "Start with the funder's own website and most recent annual report.",
      "Check geography, applicant type, award range, and whether unsolicited requests are accepted.",
      "Note the application process and the earliest point to make contact.",
      "Use the directory to keep a shortlist, but verify every detail at the source.",
      "Do not scrape or republish a funder's data in violation of its terms.",
    ],
  },
  {
    icon: Users,
    title: "Strengthen individual giving",
    description:
      "Individual donors often provide the flexible support that grants cannot. Build a simple, consistent program before investing in complex tools.",
    items: [
      "Make the donate path easy to find and mobile-friendly.",
      "Thank every donor promptly and accurately describe the tax treatment of a gift.",
      "Segment communications by relationship and giving history.",
      "Use stories with consent and keep impact claims proportionate.",
      "Track retention and average gift, not only total dollars raised.",
    ],
  },
  {
    icon: BookOpen,
    title: "Approach sponsorships as business relationships",
    description:
      "Sponsorship support comes with promised benefits. Define deliverables, price them, and use a written agreement that matches your capacity.",
    items: [
      "Describe audience, reach, and deliverables clearly.",
      "Separate a qualified sponsorship payment from a charitable contribution in your records.",
      "Confirm logo, booth, speaking, or event benefits before you sell them.",
      "Set payment dates and cancellation terms in writing.",
      "Ask a tax adviser about unrelated business income and substantiation.",
    ],
  },
];

export default function FundraisingResourcesPage() {
  return (
    <>
      <PageHero
        eyebrow="Fundraising resources"
        title="Build a fundraising program that can sustain the work"
        description="Resources for planning revenue, preparing for grants, researching funders, strengthening individual giving, and managing sponsor relationships. These are planning aids, not a promise of funding."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Funding", href: "/funding" },
          { label: "Fundraising resources" },
        ]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="/funding" variant="light">
            Search the grant directory
          </Button>
          <Button href="/funding/education" variant="outlineLight">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Grant writing guides
          </Button>
        </div>
      </PageHero>

      <section className="border-b border-ink-200 bg-surface-50 py-8">
        <Container>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                title: "Tools",
                body: "Run budgets, donation projections, and sustainability scenarios.",
                href: "/tools",
                icon: Calculator,
              },
              {
                title: "Templates",
                body: "Download working documents from the template library.",
                href: "/library/downloads",
                icon: Download,
              },
              {
                title: "Grant directory",
                body: "Find curated opportunities with official sources.",
                href: "/funding",
                icon: Search,
              },
            ].map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="group flex items-start gap-3 rounded-xl border border-ink-200 bg-white p-4 transition-colors hover:border-green-600/45"
              >
                <item.icon
                  className="mt-0.5 h-5 w-5 shrink-0 text-green-700"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-navy-900 group-hover:text-green-800">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-600">
                    {item.body}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container>
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-green-800">
              Five areas to strengthen
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-navy-950 sm:text-3xl">
              Fundraising is a system, not a single ask
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-600">
              Use these checklists to identify gaps before a deadline. A funder can say
              no for reasons that have nothing to do with your mission; being ready with
              clear records and a realistic plan improves every conversation.
            </p>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            {sections.map((section) => (
              <section
                key={section.title}
                className="rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-6"
              >
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-800 ring-1 ring-inset ring-green-100">
                    <section.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-navy-950">
                      {section.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-600">
                      {section.description}
                    </p>
                  </div>
                </div>
                <ul className="mt-4 space-y-2 border-t border-ink-100 pt-4">
                  {section.items.map((item) => (
                    <li
                      key={item}
                      className="flex gap-2 text-sm leading-relaxed text-ink-700"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-green-700"
                        aria-hidden="true"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <section className="mt-8 rounded-xl border border-ink-200 bg-surface-50 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-navy-950">
                  Put the numbers behind the plan
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-600">
                  Calculate a program or grant budget, project donation revenue, or test
                  how long your reserves last. Each tool shows its assumptions and does
                  not save your inputs.
                </p>
              </div>
              <Button href="/tools" variant="outline">
                Open the calculators
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
              {[
                { label: "Grant budget calculator", href: "/tools/grant-budget-calculator" },
                { label: "Annual budget calculator", href: "/tools/budget-calculator" },
                { label: "Donation calculator", href: "/tools/donation-calculator" },
                { label: "Sustainability calculator", href: "/tools/sustainability-calculator" },
              ].map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-800 hover:underline"
                >
                  {tool.label}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>

          <section className="mt-8 rounded-xl border border-ink-200 bg-white p-6 shadow-card">
            <h2 className="text-lg font-semibold text-navy-950">
              Official fundraising guidance
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-600">
              Tax and charitable-solicitation rules depend on your structure,
              jurisdiction, and the type of payment. Use the official sources below and
              confirm your state registration and reporting obligations.
            </p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {[
                {
                  label: "IRS: Charitable organizations",
                  href: "https://www.irs.gov/charities-non-profits/charitable-organizations",
                },
                {
                  label: "IRS: Sponsorship",
                  href: "https://www.irs.gov/charities-non-profits/charitable-organizations/sponsorship",
                },
                {
                  label: "IRS: Publication 1828",
                  href: "https://www.irs.gov/pub/irs-pdf/p1828.pdf",
                },
                {
                  label: "Candid",
                  href: "https://candid.org/",
                },
              ].map((source) => (
                <li key={source.href}>
                  <a
                    href={source.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-800 hover:underline"
                  >
                    {source.label}
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-8">
            <DisclaimerNotice />
          </div>
        </Container>
      </section>
    </>
  );
}
