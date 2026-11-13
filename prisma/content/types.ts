import type { SourceKey } from "./sources";

export type GuideSeed = {
  /** Stable public slug. Used by related-guide links, so do not change casually. */
  slug: string;
  title: string;
  /** Card description and metadata fallback. 10–400 characters. */
  summary: string;
  /** Must be 70 characters or fewer. */
  seoTitle: string;
  /** Must be 180 characters or fewer. */
  seoDescription: string;
  category: CategorySlug;
  tags: string[];
  sources: SourceKey[];
  /** Markdown. Related-guide links, the educational note, and review date are appended by the importer. */
  body: string;
  /** Optional explicit related slugs; otherwise related guides are chosen from the same category. */
  related?: string[];
};

export type CategorySlug =
  | "starting-a-nonprofit"
  | "governance-and-leadership"
  | "finance-and-accounting"
  | "daily-operations"
  | "grants-and-funding"
  | "technology-and-security"
  | "growth-and-fundraising";

export type CategorySeed = {
  slug: CategorySlug;
  name: string;
  description: string;
  sortOrder: number;
};

export const PHASE3_CATEGORIES: CategorySeed[] = [
  {
    slug: "starting-a-nonprofit",
    name: "Starting a Nonprofit",
    description:
      "Research, incorporation, federal tax exemption, and the founding board decisions that shape a new charitable organization.",
    sortOrder: 1,
  },
  {
    slug: "governance-and-leadership",
    name: "Governance and Leadership",
    description:
      "Board duties, officer roles, meetings, decision-making, recruitment, and the policies that keep governance accountable.",
    sortOrder: 2,
  },
  {
    slug: "finance-and-accounting",
    name: "Finance and Accounting",
    description:
      "Budgets, restricted funds, bookkeeping, financial statements, internal controls, payroll, and annual Form 990 reporting.",
    sortOrder: 3,
  },
  {
    slug: "daily-operations",
    name: "Daily Operations",
    description:
      "Procedures, records, inventory, facilities, volunteers, and employee policies for running reliable day-to-day programs.",
    sortOrder: 4,
  },
  {
    slug: "grants-and-funding",
    name: "Grants and Funding",
    description:
      "Finding funders, writing proposals and budgets, managing restrictions, reporting on awards, and structuring sponsorships.",
    sortOrder: 5,
  },
  {
    slug: "technology-and-security",
    name: "Technology and Security",
    description:
      "Software selection, nonprofit discounts, cybersecurity, donor and client data protection, website security, and backups.",
    sortOrder: 6,
  },
  {
    slug: "growth-and-fundraising",
    name: "Growth and Fundraising",
    description:
      "Fundraising plans, community partnerships, impact measurement, and strategic planning for the next stage of the mission.",
    sortOrder: 7,
  },
];
