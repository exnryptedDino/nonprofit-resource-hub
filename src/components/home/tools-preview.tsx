import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { Section, SectionHeading } from "@/components/ui/section-heading";
import { ToolIcon } from "@/components/tools/tool-icon";
import { TOOLS } from "@/lib/tools/catalog";

const featuredSlugs = [
  "startup-roadmap",
  "budget-calculator",
  "grant-budget-calculator",
  "donation-calculator",
  "volunteer-value-calculator",
  "startup-cost-estimator",
];

const featuredTools = featuredSlugs
  .map((slug) => TOOLS.find((tool) => tool.slug === slug))
  .filter((tool): tool is (typeof TOOLS)[number] => Boolean(tool));

export function ToolsPreview() {
  return (
    <Section>
      <Container>
        <SectionHeading
          eyebrow="Interactive tools"
          title="Run the numbers, build the plan, leave with a document"
          description="Free nonprofit calculators, checklists, and planning tools that use the information you enter. No account required, and nothing is saved."
          action={{ href: "/tools", label: "View all 10 tools" }}
        />

        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {featuredTools.map((tool) => (
            <Link
              key={tool.slug}
              href={`/tools/${tool.slug}`}
              className="group flex h-full flex-col rounded-xl border border-ink-200 bg-white p-5 shadow-card transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-green-600/45 hover:shadow-lift"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-green-800 ring-1 ring-inset ring-green-100">
                  <ToolIcon name={tool.icon} />
                </span>
                <Badge variant="neutral">{tool.group === "calculators" ? "Calculator" : "Planner"}</Badge>
              </div>
              <h3 className="mt-4 text-[15px] font-semibold text-navy-900 group-hover:text-green-800">
                {tool.shortTitle}
              </h3>
              <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink-600">{tool.description}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-green-800">
                Open tool
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </Section>
  );
}
