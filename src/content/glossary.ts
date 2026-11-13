export type GlossaryTerm = {
  slug: string;
  term: string;
  definition: string;
  category: string;
};

export const glossaryCategories = [
  "Formation and status",
  "Governance",
  "Finance",
  "Funding",
  "Operations",
] as const;

export const glossaryTerms: GlossaryTerm[] = [
  {
    slug: "501c3",
    term: "501(c)(3)",
    category: "Formation and status",
    definition:
      "A section of the Internal Revenue Code describing organizations operated exclusively for religious, charitable, scientific, literary, or educational purposes. Recognized 501(c)(3) organizations are exempt from federal income tax and may receive tax-deductible contributions, subject to the rules that apply to their activities.",
  },
  {
    slug: "articles-of-incorporation",
    term: "Articles of Incorporation",
    category: "Formation and status",
    definition:
      "The document filed with a state to create a nonprofit corporation. It typically states the organization's name, purpose, registered agent, and how assets will be distributed if the organization dissolves. Requirements vary by state.",
  },
  {
    slug: "bylaws",
    term: "Bylaws",
    category: "Governance",
    definition:
      "The internal rules that govern how a nonprofit operates: board size and terms, officers, meetings, quorum, voting, committees, and how the documents can be amended. Bylaws must be consistent with state law and the articles of incorporation.",
  },
  {
    slug: "board-of-directors",
    term: "Board of Directors",
    category: "Governance",
    definition:
      "The governing body of a nonprofit, responsible for setting strategy, approving the budget, overseeing finances and legal compliance, and hiring and evaluating the chief executive. Directors owe fiduciary duties to the organization.",
  },
  {
    slug: "fiduciary-duty",
    term: "Fiduciary Duty",
    category: "Governance",
    definition:
      "The legal obligation directors owe to act in the organization's interest. It is commonly described as the duty of care (informed decisions), the duty of loyalty (putting the organization before personal interests), and the duty of obedience (acting within the mission and governing documents).",
  },
  {
    slug: "quorum",
    term: "Quorum",
    category: "Governance",
    definition:
      "The minimum number of directors who must be present for a board or committee meeting to conduct official business. The requirement is usually set in the bylaws.",
  },
  {
    slug: "conflict-of-interest-policy",
    term: "Conflict of Interest Policy",
    category: "Governance",
    definition:
      "A written policy requiring directors, officers, and key staff to disclose personal or financial interests that could affect their judgment, and describing how the organization will manage those conflicts, including recusal from related decisions.",
  },
  {
    slug: "ein",
    term: "EIN (Employer Identification Number)",
    category: "Formation and status",
    definition:
      "The federal tax identification number issued by the IRS to an organization. Nonprofits use it for banking, payroll, tax filings, and grant applications. The IRS issues EINs at no charge.",
  },
  {
    slug: "form-1023",
    term: "Form 1023",
    category: "Formation and status",
    definition:
      "The IRS application used by most organizations seeking recognition of exemption under section 501(c)(3). A shorter Form 1023-EZ is available to organizations that meet specific eligibility criteria.",
  },
  {
    slug: "form-990",
    term: "Form 990",
    category: "Finance",
    definition:
      "The annual information return most tax-exempt organizations file with the IRS. Several versions exist, including Form 990, 990-EZ, 990-PF for private foundations, and 990-N for small organizations. The correct form depends on the organization's type and financial activity.",
  },
  {
    slug: "fund-accounting",
    term: "Fund Accounting",
    category: "Finance",
    definition:
      "An accounting approach that tracks resources by purpose and donor restriction rather than only by total balance. Modern nonprofit statements present net assets as without donor restrictions and with donor restrictions.",
  },
  {
    slug: "restricted-funds",
    term: "Restricted Funds",
    category: "Finance",
    definition:
      "Money a donor has designated for a specific purpose, program, or time period. Restricted funds must be used as specified and are reported separately from unrestricted net assets.",
  },
  {
    slug: "net-assets",
    term: "Net Assets",
    category: "Finance",
    definition:
      "The difference between an organization's total assets and total liabilities. Nonprofit financial statements classify net assets as without donor restrictions or with donor restrictions.",
  },
  {
    slug: "operating-reserve",
    term: "Operating Reserve",
    category: "Finance",
    definition:
      "Unrestricted funds set aside to cover operating expenses during a shortfall or transition. Many organizations set a target measured in months of operating expenses, though the right level depends on the funding mix.",
  },
  {
    slug: "unrelated-business-income",
    term: "Unrelated Business Income (UBIT)",
    category: "Finance",
    definition:
      "Income from a trade or business that is regularly carried on and not substantially related to the organization's exempt purpose. It may be subject to unrelated business income tax. The analysis is fact-specific.",
  },
  {
    slug: "grant",
    term: "Grant",
    category: "Funding",
    definition:
      "Funds awarded by a foundation, government agency, corporation, or other funder for a defined purpose, often with an application process, budget, reporting requirements, and restrictions on use.",
  },
  {
    slug: "fiscal-sponsorship",
    term: "Fiscal Sponsorship",
    category: "Funding",
    definition:
      "An arrangement in which an existing tax-exempt organization receives and administers funds for a project that may not yet have its own exemption. The sponsor provides financial and compliance oversight under a written agreement.",
  },
  {
    slug: "in-kind-donation",
    term: "In-Kind Donation",
    category: "Funding",
    definition:
      "A contribution of goods or services rather than cash, such as equipment, professional services, or space. In-kind gifts may need to be recorded and acknowledged, and valuation rules apply.",
  },
  {
    slug: "charitable-solicitation-registration",
    term: "Charitable Solicitation Registration",
    category: "Funding",
    definition:
      "A state-level registration that may be required before a nonprofit asks for donations from residents of that state. Requirements, exemptions, and renewal rules vary by state and are separate from federal tax exemption.",
  },
  {
    slug: "logic-model",
    term: "Logic Model",
    category: "Operations",
    definition:
      "A one-page description of how a program is expected to work, connecting inputs, activities, outputs, and outcomes. It is used for program design, evaluation planning, and funder communication.",
  },
  {
    slug: "outputs-and-outcomes",
    term: "Outputs and Outcomes",
    category: "Operations",
    definition:
      "Outputs are counts of what a program delivered, such as sessions or participants served. Outcomes are the changes experienced by participants, such as new skills or improved conditions.",
  },
  {
    slug: "mission-statement",
    term: "Mission Statement",
    category: "Governance",
    definition:
      "A concise statement of why the organization exists, who it serves, and what it does. It guides strategy, programs, and board decisions.",
  },
  {
    slug: "volunteer",
    term: "Volunteer",
    category: "Operations",
    definition:
      "A person who provides services to a nonprofit without compensation, typically for civic, charitable, or humanitarian reasons. Volunteers may still require screening, training, supervision, and insurance coverage depending on their role.",
  },
  {
    slug: "tax-exempt-status",
    term: "Tax-Exempt Status",
    category: "Formation and status",
    definition:
      "Recognition by the IRS that an organization qualifies for exemption from federal income tax under a specific section of the Internal Revenue Code. It carries ongoing reporting and operational requirements.",
  },
  {
    slug: "unrestricted-funds",
    term: "Unrestricted Funds",
    category: "Finance",
    definition:
      "Money that is not subject to donor-imposed purpose or time restrictions and can be used for the organization's mission within the board-approved budget.",
  },
];

export function glossaryByCategory(category: string): GlossaryTerm[] {
  return glossaryTerms.filter((term) => term.category === category);
}
