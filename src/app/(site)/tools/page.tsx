import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, FileText, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { ToolIcon } from "@/components/tools/tool-icon";
import { pageMetadata } from "@/lib/seo";
import { TOOL_GROUPS, TOOLS, type ToolGroup } from "@/lib/tools/catalog";

export const metadata: Metadata = pageMetadata({
  title: "Interactive nonprofit calculators and planning tools",
  description:
    "Run nonprofit budgets, grant budgets, donation projections, volunteer value, employee costs, sustainability runway, startup roadmaps, board agendas, policy drafts, and startup cost estimates.",
  path: "/tools",
});

const groups: ToolGroup[] = ["calculators", "planning"];

const principles = [
  "Every result is calculated from the values you enter.",
  "Assumptions are visible and editable, not hidden.",
  "Invalid or empty required fields are rejected instead of silently treated as zero.",
  "Results can be reset, printed, and downloaded where appropriate.",
];

export default function ToolsPage() {
  return (
    <>
      <PageHero
        eyebrow="Nonprofit tools"
        title="Calculators and planners that do the actual work"
        description="Ten interactive tools for the financial and operating decisions nonprofits face. Run the numbers, build a checklist or agenda, or generate a draft policy. No account is required, and nothing you type is saved."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Tools" }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="#calculators" variant="light">
            Browse the tools
          </Button>
          <Button href="/library/downloads" variant="outlineLight">
            <FileText className="h-4 w-4" aria-hidden="true" />
            Download templates
          </Button>
        </div>
      </PageHero>

      <section className="border-b border-ink-200 bg-surface-50 py-8">
        <Container>
          <div className="grid gap-4 md:grid-cols-4">
            {principles.map((principle) => (
              <div key={principle} className="flex gap-2.5 rounded-lg border border-ink-200 bg-white p-4">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                <p className="text-[13px] leading-relaxed text-ink-700">{principle}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-green-800">
                Ten working tools
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-navy-950 sm:text-3xl">
                Start with the decision in front of you
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-600">
                Each tool explains its formula, validates required inputs, and produces a printable
                or downloadable result. These are planning aids, not legal, tax, accounting, or
                financial advice.
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm text-ink-600">
              <ShieldCheck className="h-4 w-4 text-green-700" aria-hidden="true" />
              Browser-only. No upload.
            </div>
          </div>

          <div className="mt-10 space-y-12">
            {groups.map((group) => {
              const groupTools = TOOLS.filter((tool) => tool.group === group);
              return (
                <section key={group} id={group} className="scroll-mt-24">
                  <div className="flex flex-wrap items-end justify-between gap-2 border-b border-ink-200 pb-4">
                    <div>
                      <h2 className="text-xl font-semibold tracking-[-0.02em] text-navy-950">
                        {TOOL_GROUPS[group].title}
                      </h2>
                      <p className="mt-1 text-sm text-ink-600">{TOOL_GROUPS[group].description}</p>
                    </div>
                    <Badge variant="neutral">{groupTools.length} tools</Badge>
                  </div>

                  <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {groupTools.map((tool) => (
                      <li key={tool.slug}>
                        <Link
                          href={`/tools/${tool.slug}`}
                          className="group flex h-full flex-col rounded-xl border border-ink-200 bg-white p-5 shadow-card transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-green-600/45 hover:shadow-lift"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <span className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] bg-green-50 text-green-800 ring-1 ring-inset ring-green-100">
                              <ToolIcon name={tool.icon} />
                            </span>
                            <span className="rounded-full bg-surface-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-ink-600 ring-1 ring-inset ring-ink-200">
                              {tool.output}
                            </span>
                          </div>
                          <h3 className="mt-4 text-[15px] font-semibold leading-snug text-navy-900 group-hover:text-green-800">
                            {tool.title}
                          </h3>
                          <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink-600">
                            {tool.description}
                          </p>
                          <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-green-800">
                            Open tool
                            <ArrowRight
                              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="border-t border-ink-200 bg-surface-50 py-12">
        <Container>
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-navy-950">Use the output with judgment</h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-700">
              These tools turn your inputs into arithmetic, checklists, schedules, or draft text.
              They do not know your state&apos;s current filing fees, your funder&apos;s exact
              indirect-cost rules, your payroll provider&apos;s rates, or your legal obligations.
              Confirm important figures with the official source or a qualified professional before
              relying on them.
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}
