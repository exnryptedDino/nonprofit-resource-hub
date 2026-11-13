import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import { ToolPage } from "@/components/tools/tool-page";
import { BoardMeetingPlanner } from "@/components/tools/board-meeting-planner";
import { BudgetCalculator } from "@/components/tools/budget-calculator";
import { DonationCalculator } from "@/components/tools/donation-calculator";
import { EmployeeCostCalculator } from "@/components/tools/employee-cost-calculator";
import { GrantBudgetCalculator } from "@/components/tools/grant-budget-calculator";
import { PolicyGenerator } from "@/components/tools/policy-generator";
import { StartupCostEstimator } from "@/components/tools/startup-cost-estimator";
import { StartupRoadmap } from "@/components/tools/startup-roadmap";
import { SustainabilityCalculator } from "@/components/tools/sustainability-calculator";
import { VolunteerValueCalculator } from "@/components/tools/volunteer-value-calculator";
import { getTool, TOOLS } from "@/lib/tools/catalog";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

const toolComponents: Record<string, ComponentType> = {
  "startup-roadmap": StartupRoadmap,
  "budget-calculator": BudgetCalculator,
  "grant-budget-calculator": GrantBudgetCalculator,
  "donation-calculator": DonationCalculator,
  "volunteer-value-calculator": VolunteerValueCalculator,
  "employee-cost-calculator": EmployeeCostCalculator,
  "sustainability-calculator": SustainabilityCalculator,
  "board-meeting-planner": BoardMeetingPlanner,
  "policy-generator": PolicyGenerator,
  "startup-cost-estimator": StartupCostEstimator,
};

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return {};
  return pageMetadata({
    title: tool.title,
    description: tool.description,
    path: `/tools/${tool.slug}`,
  });
}

export default async function ToolRoute({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ calculator?: string; error?: string }>;
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const tool = getTool(slug);
  const ToolComponent = toolComponents[slug];
  if (!tool || !ToolComponent) notFound();
  const notice =
    query.calculator === "saved"
      ? "Calculator pinned to your dashboard."
      : query.calculator === "removed"
        ? "Calculator unpinned from your dashboard."
        : query.error;

  return (
    <ToolPage tool={tool} notice={notice}>
      <ToolComponent />
    </ToolPage>
  );
}
