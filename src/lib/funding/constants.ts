import type {
  GrantApplicationStatus,
  GrantCategory,
  GrantGeographicScope,
  GrantOrganizationType,
  GrantRecurrence,
  GrantStatus,
} from "@prisma/client";

export const GRANT_CATEGORIES = [
  "FEDERAL",
  "STATE",
  "FOUNDATION",
  "CORPORATE",
  "LOCAL_COMMUNITY",
  "SPONSORSHIP",
] as const satisfies readonly GrantCategory[];

export const GRANT_CATEGORY_LABELS: Record<GrantCategory, string> = {
  FEDERAL: "Federal funding",
  STATE: "State funding",
  FOUNDATION: "Foundation grants",
  CORPORATE: "Corporate grants",
  LOCAL_COMMUNITY: "Local community grants",
  SPONSORSHIP: "Sponsorship opportunities",
};

export const GRANT_CATEGORY_SHORT_LABELS: Record<GrantCategory, string> = {
  FEDERAL: "Federal",
  STATE: "State",
  FOUNDATION: "Foundation",
  CORPORATE: "Corporate",
  LOCAL_COMMUNITY: "Local",
  SPONSORSHIP: "Sponsorship",
};

export const GRANT_STATUS_LABELS: Record<GrantStatus, string> = {
  OPEN: "Open",
  UPCOMING: "Upcoming",
  CLOSED: "Closed",
  ARCHIVED: "Archived",
};

export const GRANT_RECURRENCES = [
  "ONE_TIME",
  "RECURRING",
  "ROLLING",
] as const satisfies readonly GrantRecurrence[];

export const GRANT_RECURRENCE_LABELS: Record<GrantRecurrence, string> = {
  ONE_TIME: "One-time opportunity",
  RECURRING: "Recurring opportunity",
  ROLLING: "Rolling or ongoing",
};

export const GRANT_SCOPE_LABELS: Record<GrantGeographicScope, string> = {
  NATIONAL: "National",
  MULTISTATE: "Multiple states",
  STATEWIDE: "Statewide",
  REGIONAL: "Regional",
  LOCAL: "Local",
};

export const GRANT_SCOPES = [
  "NATIONAL",
  "MULTISTATE",
  "STATEWIDE",
  "REGIONAL",
  "LOCAL",
] as const satisfies readonly GrantGeographicScope[];

export const GRANT_ORGANIZATION_TYPES = [
  "NONPROFIT_501C3",
  "NONPROFIT_OTHER",
  "FISCAL_SPONSORSHIP",
  "PUBLIC_ENTITY",
  "SCHOOL",
  "TRIBAL_ORGANIZATION",
  "FAITH_BASED",
  "SMALL_NONPROFIT",
] as const satisfies readonly GrantOrganizationType[];

export const GRANT_ORGANIZATION_TYPE_OPTIONS: Array<{
  value: GrantOrganizationType;
  label: string;
  description: string;
}> = [
  {
    value: "NONPROFIT_501C3",
    label: "501(c)(3) nonprofit",
    description: "An organization recognized as tax-exempt under section 501(c)(3).",
  },
  {
    value: "NONPROFIT_OTHER",
    label: "Other nonprofit",
    description: "A nonprofit that is not a 501(c)(3), or whose status is still developing.",
  },
  {
    value: "FISCAL_SPONSORSHIP",
    label: "Fiscally sponsored project",
    description: "A project applying through a qualifying fiscal sponsor.",
  },
  {
    value: "PUBLIC_ENTITY",
    label: "Public entity",
    description: "A local, state, or federal government body or public agency.",
  },
  {
    value: "SCHOOL",
    label: "School or education institution",
    description: "A public or private school, district, college, or university.",
  },
  {
    value: "TRIBAL_ORGANIZATION",
    label: "Tribal organization",
    description: "A federally recognized tribe or a tribal nonprofit or program.",
  },
  {
    value: "FAITH_BASED",
    label: "Faith-based organization",
    description: "A religious organization or a program operated by one.",
  },
  {
    value: "SMALL_NONPROFIT",
    label: "Small nonprofit",
    description: "A small-budget or volunteer-led nonprofit.",
  },
];

export const GRANT_ORGANIZATION_TYPE_LABELS = Object.fromEntries(
  GRANT_ORGANIZATION_TYPE_OPTIONS.map((option) => [option.value, option.label]),
) as Record<GrantOrganizationType, string>;

export const GRANT_COVERAGE_OPTIONS: Array<{
  value: GrantGeographicScope;
  label: string;
}> = [
  { value: "NATIONAL", label: "National" },
  { value: "MULTISTATE", label: "Multiple states" },
  { value: "STATEWIDE", label: "Statewide" },
  { value: "REGIONAL", label: "Regional" },
  { value: "LOCAL", label: "Local" },
];

export const GRANT_AMOUNT_OPTIONS = [
  { value: "", label: "Any funding amount" },
  { value: "UNDER_10K", label: "Under $10,000" },
  { value: "10K_50K", label: "$10,000–$50,000" },
  { value: "50K_100K", label: "$50,000–$100,000" },
  { value: "100K_PLUS", label: "$100,000 and above" },
] as const;

export const GRANT_DEADLINE_OPTIONS = [
  { value: "", label: "Any deadline" },
  { value: "next-30", label: "Next 30 days" },
  { value: "next-90", label: "Next 90 days" },
  { value: "rolling", label: "Rolling or no deadline" },
] as const;

export const GRANT_STATUS_FILTER_OPTIONS = [
  { value: "", label: "Any application status" },
  { value: "OPEN", label: "Open now" },
  { value: "UPCOMING", label: "Opening soon" },
  { value: "CLOSED", label: "Closed" },
] as const;

export const GRANT_APPLICATION_STATUSES = [
  "RESEARCHING",
  "PREPARING",
  "SUBMITTED",
  "UNDER_REVIEW",
  "AWARDED",
  "DECLINED",
  "WITHDRAWN",
] as const satisfies readonly GrantApplicationStatus[];

export const GRANT_APPLICATION_STATUS_LABELS: Record<
  GrantApplicationStatus,
  string
> = {
  RESEARCHING: "Researching",
  PREPARING: "Preparing",
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under review",
  AWARDED: "Awarded",
  DECLINED: "Declined",
  WITHDRAWN: "Withdrawn",
};

export const GRANT_APPLICATION_STATUS_OPTIONS = GRANT_APPLICATION_STATUSES.map(
  (value) => ({ value, label: GRANT_APPLICATION_STATUS_LABELS[value] }),
);

export type GrantCategoryPageConfig = {
  slug: string;
  category: GrantCategory;
  navLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  guidance: string[];
  resources: Array<{ label: string; href: string; description: string }>;
};

export const GRANT_CATEGORY_PAGES: GrantCategoryPageConfig[] = [
  {
    slug: "federal",
    category: "FEDERAL",
    navLabel: "Federal funding",
    eyebrow: "Federal funding",
    title: "Federal grant opportunities, with the official source attached",
    description:
      "Federal programs often have detailed eligibility rules, registration requirements, and reporting obligations. Use this section to find reviewed listings, then confirm every requirement in the official notice before applying.",
    guidance: [
      "Register in SAM.gov and obtain a Unique Entity ID before applying. Registration can take time, so start early.",
      "Read the full notice of funding opportunity, including the cost-sharing, indirect-cost, and reporting requirements.",
      "Check whether the program funds your organization type directly or expects applications through a state or regional pass-through agency.",
    ],
    resources: [
      {
        label: "Grants.gov",
        href: "https://www.grants.gov/",
        description: "Official federal grants portal for notices and applications.",
      },
      {
        label: "SAM.gov",
        href: "https://sam.gov/",
        description: "Official registration and Unique Entity ID system for federal awards.",
      },
      {
        label: "USAspending.gov",
        href: "https://www.usaspending.gov/",
        description: "Official record of federal awards and recipient history.",
      },
    ],
  },
  {
    slug: "state",
    category: "STATE",
    navLabel: "State funding",
    eyebrow: "State funding",
    title: "State grant programs and public funding pathways",
    description:
      "State programs vary widely by agency, budget cycle, and eligible applicant. Listings here point to the state agency or official program page, so you can confirm the current application window and requirements.",
    guidance: [
      "Identify the state agency that administers the program and check its current funding cycle.",
      "Confirm whether the program is a grant, a contract, a reimbursement, or a pass-through award; each has different cash-flow implications.",
      "Check state registration, lobbying, and procurement requirements before submitting.",
    ],
    resources: [
      {
        label: "State grant programs",
        href: "https://www.grants.gov/learn-grants/grant-programs.html",
        description: "Federal directory that can help you identify state-administered programs.",
      },
      {
        label: "National Association of State Budget Officers",
        href: "https://nasbo.org/",
        description: "Context on state budgets and fiscal priorities.",
      },
    ],
  },
  {
    slug: "foundations",
    category: "FOUNDATION",
    navLabel: "Foundation grants",
    eyebrow: "Foundation grants",
    title: "Foundation grants and relationship-based funding",
    description:
      "Private foundations and community foundations set their own priorities, timelines, and application processes. A listing is a starting point for research, not an invitation to apply.",
    guidance: [
      "Read the foundation's current guidelines and recent grant history before preparing a proposal.",
      "Start with a short letter of inquiry when the funder prefers one; do not send a full proposal uninvited.",
      "Confirm whether the foundation accepts unsolicited requests and whether it funds general operating support or only specific programs.",
    ],
    resources: [
      {
        label: "Candid",
        href: "https://candid.org/",
        description: "Research tools and nonprofit profiles; some datasets require a subscription.",
      },
      {
        label: "Council on Foundations",
        href: "https://cof.org/",
        description: "Information on foundation practice and the philanthropic sector.",
      },
      {
        label: "Community foundations",
        href: "https://www.cof.org/community-foundations",
        description: "Find community foundations that fund in a specific place.",
      },
    ],
  },
  {
    slug: "corporate",
    category: "CORPORATE",
    navLabel: "Corporate grants",
    eyebrow: "Corporate grants",
    title: "Corporate giving programs and grant opportunities",
    description:
      "Corporate funders may support nonprofits through foundations, community giving programs, employee matching, or sponsorships. Each route has its own process and public-benefit rules.",
    guidance: [
      "Check whether the company accepts unsolicited proposals and whether its giving is handled by a separate corporate foundation.",
      "Align the request with the company's published focus areas and geographic presence.",
      "Keep sponsorship and charitable gift records separate, and understand the tax and recognition rules that apply.",
    ],
    resources: [
      {
        label: "IRS Publication 1828",
        href: "https://www.irs.gov/pub/irs-pdf/p1828.pdf",
        description: "IRS guidance on tax-exempt organizations and sponsorship arrangements.",
      },
      {
        label: "Candid corporate giving resources",
        href: "https://candid.org/",
        description: "Research tools for identifying corporate funders and their priorities.",
      },
    ],
  },
  {
    slug: "local-community",
    category: "LOCAL_COMMUNITY",
    navLabel: "Local community grants",
    eyebrow: "Local community grants",
    title: "Local grants for community-based organizations",
    description:
      "Local funders often prioritize organizations with deep neighborhood relationships. Use these listings to find official local programs and confirm their current process.",
    guidance: [
      "Start with your community foundation, city or county agency, united way, and local corporate giving programs.",
      "Ask whether local documentation, a fiscal sponsor, or a neighborhood reference is expected.",
      "Attend funder information sessions when offered; they often clarify priorities that are not obvious in the application.",
    ],
    resources: [
      {
        label: "Community foundations",
        href: "https://www.cof.org/community-foundations",
        description: "Find community foundations by location.",
      },
      {
        label: "National League of Cities",
        href: "https://www.nlc.org/",
        description: "Context on local government priorities and programs.",
      },
    ],
  },
  {
    slug: "sponsorships",
    category: "SPONSORSHIP",
    navLabel: "Sponsorship opportunities",
    eyebrow: "Sponsorship opportunities",
    title: "Sponsorship opportunities and business partnerships",
    description:
      "A sponsorship is a business arrangement, not a charitable grant. Use this section to track opportunities where a company receives recognition or marketing benefits in exchange for support.",
    guidance: [
      "Define what the sponsor receives, including logo placement, event access, or audience reach, and price it fairly.",
      "Use a written sponsorship agreement that describes deliverables, payment timing, and cancellation terms.",
      "Consult your tax adviser about unrelated business income and substantiation rules before treating a sponsorship as a charitable contribution.",
    ],
    resources: [
      {
        label: "IRS Publication 1828",
        href: "https://www.irs.gov/pub/irs-pdf/p1828.pdf",
        description: "IRS guidance on sponsorship and tax-exempt organization rules.",
      },
      {
        label: "Sponsorship agreement guidance",
        href: "https://www.irs.gov/charities-non-profits/charitable-organizations/sponsorship",
        description: "IRS overview of qualified sponsorship payments.",
      },
    ],
  },
];

export function getGrantCategoryPage(slug: string): GrantCategoryPageConfig | undefined {
  return GRANT_CATEGORY_PAGES.find((page) => page.slug === slug);
}

export function getGrantCategoryPageByCategory(
  category: GrantCategory,
): GrantCategoryPageConfig {
  return (
    GRANT_CATEGORY_PAGES.find((page) => page.category === category) ??
    GRANT_CATEGORY_PAGES[0]
  );
}

export function formatFundingRange(
  amountMin: number | null | undefined,
  amountMax: number | null | undefined,
): string {
  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
  if (amountMin != null && amountMax != null) {
    return amountMin === amountMax
      ? formatter.format(amountMin)
      : `${formatter.format(amountMin)}–${formatter.format(amountMax)}`;
  }
  if (amountMin != null) return `From ${formatter.format(amountMin)}`;
  if (amountMax != null) return `Up to ${formatter.format(amountMax)}`;
  return "Amount not listed";
}

export function formatFundingAmount(value: number | null | undefined): string {
  if (value == null) return "Not recorded";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}
