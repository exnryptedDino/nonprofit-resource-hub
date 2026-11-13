import { categories } from "@/content/categories";
import { glossaryTerms } from "@/content/glossary";
import { templates } from "@/content/library";

export type SearchDocument = {
  title: string;
  description: string;
  href: string;
  type: "Guide" | "Glossary" | "Template" | "Page";
  keywords: string;
};

const staticPages: SearchDocument[] = [
  {
    title: "Resource Library",
    description:
      "Every guide, template, worksheet, and glossary entry the platform publishes, organized by category.",
    href: "/resources",
    type: "Page",
    keywords: "library resources templates worksheets downloads",
  },
  {
    title: "Nonprofit Glossary",
    description:
      "Plain-language definitions of the terms used in nonprofit formation, governance, finance, and funding.",
    href: "/glossary",
    type: "Page",
    keywords: "glossary definitions terms dictionary acronyms",
  },
  {
    title: "Learning Center",
    description:
      "Structured learning paths for founders, administrators, and fundraisers, built from reviewed guidance.",
    href: "/learning-center",
    type: "Page",
    keywords: "learning courses training modules paths education",
  },
  {
    title: "About Us",
    description:
      "Why Nonprofit Resource Hub exists, how content is researched and reviewed, and what is being built next.",
    href: "/about",
    type: "Page",
    keywords: "about mission editorial standards sources review",
  },
  {
    title: "Contact Us",
    description:
      "Send a question, report a correction, or suggest a resource. Contact details and what to include.",
    href: "/contact",
    type: "Page",
    keywords: "contact email support correction feedback help",
  },
];

export const searchDocuments: SearchDocument[] = [
  ...categories.map((category) => ({
    title: category.title,
    description: category.cardDescription,
    href: `/resources/${category.slug}`,
    type: "Guide" as const,
    keywords: `${category.keywords.join(" ")} ${category.sections.map((section) => section.heading).join(" ")}`,
  })),
  ...glossaryTerms.map((term) => ({
    title: term.term,
    description: term.definition,
    href: `/glossary#${term.slug}`,
    type: "Glossary" as const,
    keywords: `${term.category} glossary definition ${term.term}`,
  })),
  ...templates.map((template) => ({
    title: template.name,
    description: `${template.description} Status: ${template.status}.`,
    href: "/resources",
    type: "Template" as const,
    keywords: `${template.category} ${template.format} template worksheet ${template.name}`,
  })),
  ...[
    {
      title: "Starting a Nonprofit: From Idea to First Steps",
      description:
        "Test a nonprofit idea, choose a legal structure, and sequence incorporation and federal tax-exemption work.",
      href: "/learning-center/starting-a-nonprofit-first-steps",
      keywords: "starting nonprofit formation incorporate 501c3 founder",
    },
    {
      title: "Board Governance That Makes Decisions",
      description:
        "Board roles, fiduciary duties, meeting records, and conflict-of-interest practices for nonprofit directors.",
      href: "/learning-center/nonprofit-governance-decisions",
      keywords: "governance board directors fiduciary minutes conflict",
    },
    {
      title: "Financial Management for Small Nonprofits",
      description:
        "Build a mission-driven budget, track restricted funds, and read monthly financial statements.",
      href: "/learning-center/financial-management-small-nonprofits",
      keywords: "finance budget cash restricted accounting treasurer",
    },
    {
      title: "Grant Writing: A Fundable Case and Budget",
      description:
        "Assess funder fit, structure a clear proposal, and build a budget that follows the funder's instructions.",
      href: "/learning-center/grant-writing-fundable-case",
      keywords: "grants grant writing proposal funder budget",
    },
    {
      title: "Fundraising Strategy and Donor Stewardship",
      description:
        "Build a realistic funding mix and a stewardship rhythm that keeps donors connected to the work.",
      href: "/learning-center/fundraising-strategy-stewardship",
      keywords: "fundraising donors stewardship revenue campaign",
    },
    {
      title: "Volunteer Management Essentials",
      description:
        "Design volunteer roles, screen for risk, set expectations, and support volunteers through their service.",
      href: "/learning-center/volunteer-management-essentials",
      keywords: "volunteers management roles screening orientation retention",
    },
    {
      title: "Human Resources for Nonprofit Teams",
      description:
        "Plan work, classify workers carefully, and build fair hiring, onboarding, and feedback practices.",
      href: "/learning-center/human-resources-nonprofit-teams",
      keywords: "human resources hiring employees classification handbook",
    },
    {
      title: "Practical Nonprofit Technology",
      description:
        "Choose tools around real workflows, reduce access risk, and build tested backup and incident habits.",
      href: "/learning-center/nonprofit-technology-essentials",
      keywords: "technology software data security backup privacy",
    },
    {
      title: "Legal and Compliance Foundations",
      description:
        "Understand recurring federal and state obligations and build a verifiable compliance calendar.",
      href: "/learning-center/legal-compliance-foundations",
      keywords: "legal compliance 990 state registration annual filing",
    },
    {
      title: "Growing Capacity Without Breaking the Mission",
      description:
        "Test whether a program is ready to scale and plan the people, systems, and measurement capacity growth requires.",
      href: "/learning-center/organizational-growth-capacity",
      keywords: "growth scale capacity strategy measurement expansion",
    },
  ].map((course) => ({
    ...course,
    type: "Page" as const,
  })),
  ...staticPages,
];
