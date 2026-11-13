import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, FileText, GraduationCap, Scale, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { Section, SectionHeading } from "@/components/ui/section-heading";
import { categories } from "@/content/categories";
import { glossaryTerms } from "@/content/glossary";
import { templates } from "@/content/library";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About Us",
  description:
    "Why Nonprofit Resource Hub exists, how nonprofit guidance is researched and reviewed, and what is available on the platform today.",
  path: "/about",
});

const principles = [
  {
    title: "Authoritative sources first",
    description:
      "Compliance statements are checked against primary sources — the IRS, state charity regulators, and statutes — rather than other summaries.",
    icon: Scale,
  },
  {
    title: "A review date on every guide",
    description:
      "Each guide records when it was last reviewed. Requirements change, and a date tells you how much confidence to place in the detail.",
    icon: CheckCircle2,
  },
  {
    title: "No invented numbers or deadlines",
    description:
      "If a threshold, fee, or deadline is not verified, we say so instead of filling the gap with something plausible.",
    icon: ShieldCheck,
  },
  {
    title: "Advice has a boundary",
    description:
      "General information is not legal, tax, or accounting advice. Every guide says so, and none is written as if it were a substitute for counsel.",
    icon: FileText,
  },
];

const offerings = [
  {
    title: "A knowledge center",
    description:
      "Eleven introductory guides covering formation, governance, operations, finance, people, funding, compliance, programs, and growth.",
    icon: BookOpen,
    href: "/resources",
    linkLabel: "Browse the guides",
  },
  {
    title: "A resource library",
    description:
      "Templates and worksheets are being drafted and reviewed. Nothing is downloadable until it has been checked for accuracy and usability.",
    icon: FileText,
    href: "/resources",
    linkLabel: "See what is planned",
  },
  {
    title: "A learning center",
    description:
      "Structured paths will group the guides into sequences for founders, administrators, and fundraisers. Modules are being written now.",
    icon: GraduationCap,
    href: "/learning-center",
    linkLabel: "Visit the learning center",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About"
        title="A practical knowledge center for the people who run nonprofits"
        description="Nonprofit Resource Hub exists to make the operational side of a nonprofit understandable — from the first filing to the systems that keep an established organization healthy."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]}
      />

      <Section>
        <Container className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-green-800">
              Why this exists
            </p>
            <h2 className="mt-2.5 text-balance text-2xl font-semibold tracking-[-0.02em] text-navy-900 sm:text-3xl">
              Good intentions still need good systems
            </h2>
            <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-ink-600 sm:text-base">
              <p>
                Most nonprofit guidance is scattered across regulator websites, legal blogs, funder
                portals, and advice passed between founders. It is often accurate but hard to
                sequence, and it rarely explains what to do next.
              </p>
              <p>
                This platform organizes that knowledge around how an organization actually works:
                formation and governance, daily operations, finance and people, funding and growth.
                The goal is not to replace professional advisors. It is to help you ask better
                questions, keep better records, and know when to bring someone in.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-ink-200 bg-surface-50 p-6 sm:p-7">
            <h2 className="text-sm font-semibold text-navy-900">Available today</h2>
            <dl className="mt-4 space-y-4">
              <div className="flex items-baseline justify-between gap-4 border-b border-ink-200 pb-3">
                <dt className="text-sm text-ink-600">Introductory guides</dt>
                <dd className="text-xl font-semibold text-navy-900">{categories.length}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-ink-200 pb-3">
                <dt className="text-sm text-ink-600">Glossary definitions</dt>
                <dd className="text-xl font-semibold text-navy-900">{glossaryTerms.length}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-ink-200 pb-3">
                <dt className="text-sm text-ink-600">Templates in development</dt>
                <dd className="text-xl font-semibold text-navy-900">{templates.length}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-sm text-ink-600">Accounts</dt>
                <dd className="text-sm font-semibold text-warning">Not yet available</dd>
              </div>
            </dl>
            <p className="mt-5 text-xs leading-relaxed text-ink-600">
              Counts reflect content published on this site, not planned content.
            </p>
          </div>
        </Container>
      </Section>

      <Section tone="light">
        <Container>
          <SectionHeading
            eyebrow="What you will find"
            title="Three ways to use the platform"
            description="The public knowledge center is live. The management tools and structured learning paths are being built in later phases and are labeled as such."
          />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {offerings.map((offering) => {
              const Icon = offering.icon;
              return (
                <div
                  key={offering.title}
                  className="flex flex-col rounded-xl border border-ink-200 bg-white p-6 shadow-card"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] bg-green-50 text-green-800 ring-1 ring-inset ring-green-100">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-navy-900">{offering.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-600">
                    {offering.description}
                  </p>
                  <Link
                    href={offering.href}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-green-800 hover:text-green-900"
                  >
                    {offering.linkLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              );
            })}
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <SectionHeading
            eyebrow="Editorial standards"
            title="How the guidance is built"
            description="Nonprofit compliance is consequential. These rules apply to every guide, template, and glossary entry we publish."
          />
          <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {principles.map((principle, index) => {
              const Icon = principle.icon;
              return (
                <div key={principle.title} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-ink-200 bg-white text-navy-900">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-600">
                      Principle {String(index + 1).padStart(2, "0")}
                    </p>
                    <h3 className="mt-1 text-[15px] font-semibold text-navy-900">
                      {principle.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-600">
                      {principle.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </Section>

      <Section tone="navy" className="relative overflow-hidden">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <Container className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-green-100/85">
              What comes next
            </p>
            <h2 className="mt-2.5 text-balance text-2xl font-semibold tracking-[-0.02em] text-white sm:text-3xl">
              Built in phases, published when it is ready
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-navy-100">
              Next are accounts and organization profiles, followed by compliance tracking, people
              and volunteer records, and a curated funding directory. Features appear on the site
              only when they work — there are no placeholder dashboards or simulated tools.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
            <Button href="/resources" variant="light">
              Explore resources
            </Button>
            <Button href="/contact" variant="outlineLight">
              Contact us
            </Button>
          </div>
        </Container>
      </Section>
    </>
  );
}
