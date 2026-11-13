export type ToolGroup = "calculators" | "planning";

export type ToolIconName =
  | "map"
  | "calculator"
  | "landmark"
  | "gift"
  | "heart-handshake"
  | "users"
  | "activity"
  | "calendar"
  | "file-text"
  | "wallet";

export type ToolDefinition = {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  group: ToolGroup;
  icon: ToolIconName;
  output: string;
};

export const TOOL_GROUPS: Record<ToolGroup, { title: string; description: string }> = {
  calculators: {
    title: "Calculators",
    description: "Run the numbers with transparent formulas and downloadable summaries.",
  },
  planning: {
    title: "Planning and generators",
    description: "Build a checklist, agenda, or draft document from structured answers.",
  },
};

export const TOOLS: readonly ToolDefinition[] = [
  {
    slug: "startup-roadmap",
    title: "Nonprofit Startup Roadmap",
    shortTitle: "Startup roadmap",
    description:
      "Answer a short set of questions and get a customized startup checklist with priorities and progress tracking.",
    group: "planning",
    icon: "map",
    output: "Personalized checklist",
  },
  {
    slug: "budget-calculator",
    title: "Nonprofit Budget Calculator",
    shortTitle: "Budget calculator",
    description:
      "Enter annual operating costs to see monthly and annual totals, line-item shares, and a downloadable budget summary.",
    group: "calculators",
    icon: "calculator",
    output: "Annual and monthly budget",
  },
  {
    slug: "grant-budget-calculator",
    title: "Grant Budget Calculator",
    shortTitle: "Grant budget",
    description:
      "Total direct costs, apply an indirect rate, and calculate the full grant request with a clear audit trail.",
    group: "calculators",
    icon: "landmark",
    output: "Grant request total",
  },
  {
    slug: "donation-calculator",
    title: "Donation Calculator",
    shortTitle: "Donation calculator",
    description:
      "Project one-time gifts and recurring donations over a chosen period, including the combined total.",
    group: "calculators",
    icon: "gift",
    output: "Donation projection",
  },
  {
    slug: "volunteer-value-calculator",
    title: "Volunteer Value Calculator",
    shortTitle: "Volunteer value",
    description:
      "Estimate the value of volunteer hours at an hourly rate you choose, clearly separate from cash income.",
    group: "calculators",
    icon: "heart-handshake",
    output: "Estimated service value",
  },
  {
    slug: "employee-cost-calculator",
    title: "Employee Cost Calculator",
    shortTitle: "Employee cost",
    description:
      "Estimate salary, benefits, payroll taxes, other costs, and a loaded hourly cost using visible assumptions.",
    group: "calculators",
    icon: "users",
    output: "Total employment cost",
  },
  {
    slug: "sustainability-calculator",
    title: "Nonprofit Sustainability Calculator",
    shortTitle: "Sustainability",
    description:
      "Test revenue, expense, reserve, and funding assumptions to estimate operating runway and reserve coverage.",
    group: "calculators",
    icon: "activity",
    output: "Runway and coverage",
  },
  {
    slug: "board-meeting-planner",
    title: "Board Meeting Planner",
    shortTitle: "Board meeting planner",
    description:
      "Build a timed agenda, schedule each item, and record action items with owners and due dates.",
    group: "planning",
    icon: "calendar",
    output: "Agenda and action list",
  },
  {
    slug: "policy-generator",
    title: "Policy Generator",
    shortTitle: "Policy generator",
    description:
      "Turn structured answers into an editable draft policy with organization details, dates, and an approval section.",
    group: "planning",
    icon: "file-text",
    output: "Editable draft policy",
  },
  {
    slug: "startup-cost-estimator",
    title: "Nonprofit Startup Cost Estimator",
    shortTitle: "Startup costs",
    description:
      "Estimate formation and first-year costs for a corporation, fiscal sponsorship, or unincorporated group in your state.",
    group: "calculators",
    icon: "wallet",
    output: "First-year cost estimate",
  },
] as const;

export function getTool(slug: string): ToolDefinition | undefined {
  return TOOLS.find((tool) => tool.slug === slug);
}
