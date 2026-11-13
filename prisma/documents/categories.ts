import type { DocumentCategorySeed } from "./types";

export const PHASE4_CATEGORIES: DocumentCategorySeed[] = [
  {
    slug: "startup-documents",
    name: "Startup Documents",
    description:
      "Planning checklists and worksheets for testing the idea, incorporating, and preparing federal recognition.",
    sortOrder: 1,
  },
  {
    slug: "board-and-governance",
    name: "Board and Governance",
    description:
      "Sample governance documents, board agreements, agendas, minutes, resolutions, and director recruitment forms.",
    sortOrder: 2,
  },
  {
    slug: "finance-and-accounting",
    name: "Finance and Accounting",
    description:
      "Budget workbooks, transaction trackers, reimbursement forms, reporting templates, and internal-control checklists.",
    sortOrder: 3,
  },
  {
    slug: "human-resources",
    name: "Human Resources",
    description:
      "Hiring, onboarding, evaluation, handbook, and employee-administration templates for small nonprofits.",
    sortOrder: 4,
  },
  {
    slug: "volunteer-management",
    name: "Volunteer Management",
    description:
      "Applications, handbooks, and hour trackers for recruiting, supporting, and supervising volunteers.",
    sortOrder: 5,
  },
  {
    slug: "grant-applications",
    name: "Grant Applications",
    description:
      "Proposal, budget, tracking, reporting, and letter-of-inquiry templates for foundation and government grants.",
    sortOrder: 6,
  },
  {
    slug: "fundraising",
    name: "Fundraising",
    description:
      "Planning and sponsor-proposal templates for individual giving, campaigns, and corporate relationships.",
    sortOrder: 7,
  },
  {
    slug: "operations",
    name: "Operations",
    description:
      "Procedure, retention, incident, inventory, equipment, and facility forms for reliable day-to-day work.",
    sortOrder: 8,
  },
  {
    slug: "technology-and-it",
    name: "Technology and IT",
    description:
      "Asset inventories, acceptable-use and password policies, backup checklists, incident plans, and purchasing worksheets.",
    sortOrder: 9,
  },
  {
    slug: "legal-and-compliance",
    name: "Legal and Compliance",
    description:
      "Educational checklists and policy examples. These are not official forms or a substitute for legal advice.",
    sortOrder: 10,
  },
];

export const LEGAL_DISCLAIMER =
  "SAMPLE ONLY — This is an educational example, not a universally valid legal form. It is not an official IRS, state, or other government form. Laws vary by state and change over time. Have a qualified attorney review and adapt it before use; do not sign or adopt it without professional advice.";

export const FINANCE_DISCLAIMER =
  "EDUCATIONAL TEMPLATE — This workbook is a planning and recordkeeping aid, not accounting, tax, or audit advice. Confirm account classifications, formulas, payroll treatment, and reporting with a qualified accountant. It does not replace official financial statements or required filings.";

export const GENERAL_DISCLAIMER =
  "EDUCATIONAL TEMPLATE — This is an original Nonprofit Resource Hub document, not an official IRS or government form. It is not legal, tax, financial, or accounting advice. Adapt it to your organization, state, funder, and actual practices, and consult a qualified professional before adopting it.";
