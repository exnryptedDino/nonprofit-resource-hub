import Link from "next/link";
import { ArrowRight, Check, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

const startHereSteps = [
  { label: "Clarify your mission and structure", href: "/resources/starting-a-nonprofit" },
  { label: "Build a founding board", href: "/resources/governance-and-leadership" },
  { label: "Incorporate and apply for exemption", href: "/resources/starting-a-nonprofit" },
  { label: "Set up finance and compliance", href: "/resources/legal-and-compliance" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-navy-950">
      <div className="hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden="true" />
      <Container className="relative grid gap-12 py-16 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-16 lg:py-24">
        <div className="animate-rise">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/[0.07] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-navy-100 ring-1 ring-inset ring-white/15 sm:text-[11px] sm:tracking-[0.14em]">
            <span className="h-1.5 w-1.5 rounded-full bg-green-600" aria-hidden="true" />
            Nationwide nonprofit resource platform
          </p>

          <h1 className="mt-6 text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-white sm:text-5xl lg:text-[3.5rem]">
            Everything nonprofits need.{" "}
            <span className="text-green-200">All in one place.</span>
          </h1>

          <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-navy-100 sm:text-lg">
            From starting your first nonprofit to managing and growing an established organization,
            find the information, tools, and resources you need.
          </p>

          <form
            action="/search"
            method="get"
            role="search"
            className="mt-8 flex flex-col gap-2 rounded-xl bg-white p-2 shadow-lift sm:flex-row sm:items-center"
          >
            <div className="flex flex-1 items-center gap-2.5 px-2.5">
              <Search className="h-5 w-5 shrink-0 text-ink-600" aria-hidden="true" />
              <label htmlFor="site-search" className="sr-only">
                Search nonprofit resources
              </label>
              <input
                id="site-search"
                name="q"
                type="search"
                autoComplete="off"
                placeholder="Search formation, compliance, grants, governance…"
                className="h-11 w-full min-w-0 bg-transparent text-[15px] text-ink-900 placeholder:text-ink-600"
              />
            </div>
            <Button type="submit" className="sm:h-11">
              Search resources
            </Button>
          </form>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Button href="/resources" variant="primary" size="lg">
              Explore resources
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button href="/resources/starting-a-nonprofit" variant="outlineLight" size="lg">
              Start a nonprofit
            </Button>
          </div>

          <p className="mt-6 flex items-center gap-2 text-[13px] text-navy-100/85">
            <Check className="h-4 w-4 text-green-100" aria-hidden="true" />
            Free to read. No account required.
          </p>
        </div>

        <div className="animate-rise-delayed">
          <div className="rounded-2xl border border-white/15 bg-white p-6 shadow-lift sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-green-800">
                  New to nonprofits?
                </p>
                <h2 className="mt-2 text-xl font-semibold tracking-[-0.015em] text-navy-900">
                  A clear path from idea to organization
                </h2>
              </div>
              <span className="hidden shrink-0 rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-semibold text-green-800 ring-1 ring-inset ring-green-100 sm:inline-flex">
                Start here
              </span>
            </div>

            <ol className="mt-6 space-y-1">
              {startHereSteps.map((step, index) => (
                <li key={step.label}>
                  <Link
                    href={step.href}
                    className="group -mx-2 flex items-start gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-surface-50"
                  >
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-900 text-[11px] font-bold text-white">
                      {index + 1}
                    </span>
                    <span className="text-sm font-medium leading-snug text-ink-700 group-hover:text-navy-900">
                      {step.label}
                    </span>
                    <ArrowRight
                      className="ml-auto mt-0.5 h-4 w-4 shrink-0 text-ink-300 transition-transform group-hover:translate-x-0.5 group-hover:text-green-700"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ol>

            <p className="mt-5 border-t border-ink-100 pt-4 text-xs leading-relaxed text-ink-600">
              Introductory guidance reviewed November 2026. General information only — not legal or
              tax advice.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
