import Link from "next/link";
import { ArrowUpRight, CircleDollarSign, HandHeart, Landmark, Receipt } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Section, SectionHeading } from "@/components/ui/section-heading";

const fundingTopics = [
  {
    title: "Grants",
    description:
      "Foundation, corporate, and government grants — from prospect research through reporting.",
    href: "/funding",
    note: "Search the grant directory",
    icon: Landmark,
  },
  {
    title: "Fundraising",
    description:
      "Individual giving, annual funds, major gifts, and campaigns that build lasting support.",
    href: "/funding/resources",
    note: "Fundraising resources",
    icon: HandHeart,
  },
  {
    title: "Sponsorships",
    description:
      "Corporate partnerships and event sponsorships, including what to promise and how to deliver.",
    href: "/funding/sponsorships",
    note: "Sponsorship opportunities",
    icon: Receipt,
  },
  {
    title: "Funding education",
    description:
      "Proposal writing, budgets, funder research, and the financial basics funders expect.",
    href: "/funding/education",
    note: "Seven grant-writing guides",
    icon: CircleDollarSign,
  },
];

export function FundingCenter() {
  return (
    <Section tone="navy" className="relative overflow-hidden">
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <Container className="relative">
        <SectionHeading
          tone="light"
          eyebrow="Funding center"
          title="Money is a system, not a single grant"
          description="A stable nonprofit combines several revenue sources and understands the restrictions attached to each one. Start with the guide that matches your next decision."
          action={{ href: "/funding", label: "Open the funding center" }}
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {fundingTopics.map((topic) => {
            const Icon = topic.icon;
            return (
              <Link
                key={topic.title}
                href={topic.href}
                className="group rounded-xl border border-white/10 bg-white/[0.05] p-5 transition-colors hover:border-white/25 hover:bg-white/[0.08] sm:p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-white ring-1 ring-inset ring-white/15">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 text-navy-100/60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-4 text-base font-semibold text-white">{topic.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-navy-100">{topic.description}</p>
                <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.12em] text-green-100/75">
                  {topic.note}
                </p>
              </Link>
            );
          })}
        </div>

        <p className="mt-8 max-w-3xl text-sm leading-relaxed text-navy-100/80">
          The grant directory is curated manually and starts empty. We publish an opportunity only
          when an administrator can trace it to an official source, record its eligibility and
          deadline, and show when the source was last checked. A listing never guarantees funding.
        </p>
      </Container>
    </Section>
  );
}
