import { STATE_LINKS, type StateLinkRecord } from "@/content/state-links";

export const STATE_RESOURCE_REVIEWED = "2026-11-12";
export const PENNSYLVANIA_REVIEWED = "2026-11-12";

export type StateSource = {
  label: string;
  url: string;
};

export type StateSectionBasis =
  | "LEGAL_REQUIREMENT"
  | "RECOMMENDED_PRACTICE"
  | "LEGAL_AND_PRACTICE"
  | "INFORMATIONAL";

export type StateSection = {
  key:
    | "incorporation"
    | "secretary-of-state"
    | "charitable-solicitation"
    | "tax-exemption"
    | "annual-filings"
    | "employment"
    | "guidance";
  title: string;
  summary: string;
  whoItAppliesTo: string;
  details?: string[];
  links: StateSource[];
  basis: StateSectionBasis;
  verification: "VERIFIED" | "DIRECTORY_ONLY";
};

export type StateFee = {
  label: string;
  amount: string;
  sourceUrl: string;
  note: string;
};

export type StateResource = StateLinkRecord & {
  jurisdiction: string;
  lastReviewedAt: string;
  coverage: "DETAILED" | "OFFICIAL_LINKS";
  overview: string;
  sections: StateSection[];
  fees: StateFee[];
};

const irsStateLinks: StateSource = {
  label: "IRS State Links for Exempt Organizations",
  url: "https://www.irs.gov/charities-non-profits/state-links",
};

const stateCharityRequirements: StateSource = {
  label: "IRS: charitable solicitation state requirements",
  url: "https://www.irs.gov/charities-non-profits/charitable-organizations/charitable-solicitation-state-requirements",
};

function stateSpecificIrsLink(state: StateLinkRecord): StateSource {
  return {
    label: `IRS ${state.name} state resource page`,
    url: state.irsUrl,
  };
}

function fallbackLink(
  url: string | null,
  label: string,
  state: StateLinkRecord,
): StateSource {
  return url
    ? { label, url }
    : {
        label: `${state.name} official state resources via the IRS`,
        url: state.irsUrl,
      };
}

function directorySections(state: StateLinkRecord): StateSection[] {
  const filing = fallbackLink(
    state.nonprofitFilingUrl,
    `${state.name} nonprofit corporation filing office`,
    state,
  );
  const charity = fallbackLink(
    state.charityUrl,
    `${state.name} state charity regulator`,
    state,
  );
  const tax = fallbackLink(
    state.taxUrl,
    `${state.name} state tax agency`,
    state,
  );
  const employment = {
    label: `${state.name} labor or workforce agency`,
    url: state.employmentUrl,
  };

  return [
    {
      key: "incorporation",
      title: "Nonprofit incorporation",
      summary: `Start with the state office that accepts nonprofit formation filings in ${state.name}. This directory links the official filing office but has not independently summarized ${state.name}'s incorporation rules, accepted entity types, or filing fees.`,
      whoItAppliesTo: `Organizations forming a new nonprofit corporation in ${state.name}, or a foreign nonprofit seeking authority to conduct activities there.`,
      links: [filing, stateSpecificIrsLink(state)],
      basis: "LEGAL_AND_PRACTICE",
      verification: "DIRECTORY_ONLY",
    },
    {
      key: "secretary-of-state",
      title: "Secretary of State and business filing resources",
      summary: `Use the official ${state.name} business filing portal for entity search, forms, and current filing instructions. The office responsible for nonprofit corporations may be the Secretary of State, a corporations commission, or another state agency.`,
      whoItAppliesTo: `Any ${state.name} nonprofit that needs to check its registration, file a report, change governors or officers, or obtain a certificate of good standing.`,
      links: [filing, stateSpecificIrsLink(state)],
      basis: "INFORMATIONAL",
      verification: "DIRECTORY_ONLY",
    },
    {
      key: "charitable-solicitation",
      title: "State charitable solicitation registration",
      summary: `Charitable solicitation is regulated separately from federal tax exemption. Start with the ${state.name} charity regulator to determine whether registration, renewal, or an exemption applies. This directory does not state ${state.name}'s thresholds, exemptions, or renewal dates.`,
      whoItAppliesTo: `Organizations that ask ${state.name} residents for contributions, and sometimes organizations holding charitable assets there, unless a state-law exclusion or exemption applies.`,
      links: [charity, stateCharityRequirements, stateSpecificIrsLink(state)],
      basis: "LEGAL_AND_PRACTICE",
      verification: "DIRECTORY_ONLY",
    },
    {
      key: "tax-exemption",
      title: "State tax exemption",
      summary: `Federal 501(c)(3) recognition and ${state.name} tax treatment are separate questions. Start with the ${state.name} tax agency for sales, use, income, property, withholding, and exemption requirements that may apply.`,
      whoItAppliesTo: `Nonprofits claiming or considering a ${state.name} tax exemption, or asking whether purchases, property, or activities are exempt.`,
      links: [tax, stateSpecificIrsLink(state)],
      basis: "LEGAL_AND_PRACTICE",
      verification: "DIRECTORY_ONLY",
    },
    {
      key: "annual-filings",
      title: "Annual filing obligations",
      summary: `Annual reports, charity renewals, and tax returns are separate filings with different offices and triggers. Use the official ${state.name} business and charity links to confirm what applies to the organization's entity type, registrations, fiscal year, and activities.`,
      whoItAppliesTo: `Active ${state.name} nonprofit corporations, registered charities, and organizations claiming state tax exemptions. Not every nonprofit has the same obligations.`,
      links: [filing, charity, stateSpecificIrsLink(state)],
      basis: "LEGAL_AND_PRACTICE",
      verification: "DIRECTORY_ONLY",
    },
    {
      key: "employment",
      title: "State employment resources",
      summary: `Employer registration, unemployment insurance, withholding, new-hire reporting, and workplace rules are separate from nonprofit formation. Start with the ${state.name} labor or workforce agency and confirm which requirements apply to the people the organization pays.`,
      whoItAppliesTo: `Nonprofits with employees, and organizations deciding whether a worker is an employee or an independent contractor. Volunteer relationships are generally different but still require care.`,
      links: [employment, stateSpecificIrsLink(state)],
      basis: "LEGAL_AND_PRACTICE",
      verification: "DIRECTORY_ONLY",
    },
    {
      key: "guidance",
      title: "State-specific nonprofit guidance",
      summary: `The IRS maintains a ${state.name} page that links the state charity, tax, and nonprofit corporation offices it has identified. This is a starting point, not a substitute for the current state statute, form instructions, or advice from a qualified professional.`,
      whoItAppliesTo: `Nonprofit leaders, boards, and advisors looking for the official ${state.name} agencies rather than a secondary summary.`,
      links: [stateSpecificIrsLink(state), charity, irsStateLinks],
      basis: "INFORMATIONAL",
      verification: "DIRECTORY_ONLY",
    },
  ];
}

const PENNSYLVANIA_SECTIONS: StateSection[] = [
  {
    key: "incorporation",
    title: "Pennsylvania nonprofit incorporation",
    summary:
      "File Articles of Incorporation — Nonprofit (DSCB:15-5306/7102) with a docketing statement (DSCB:15-134A) at the Department of State's Bureau of Corporations and Charitable Organizations. The official form lists a $125 nonrefundable filing fee. Pennsylvania also requires publication of the intent to file or the filing in two newspapers of general circulation, one a legal journal if possible; proofs are kept with the corporation's minutes, not sent to the bureau.",
    whoItAppliesTo:
      "Domestic nonprofit corporations forming in Pennsylvania. Foreign nonprofit corporations registering to do business in Pennsylvania use a different filing. Forming a nonprofit corporation is separate from obtaining IRS 501(c)(3) recognition.",
    details: [
      "The articles may be filed online at file.dos.pa.gov or by paper. The Department says articles do not have to be prepared by an attorney, but recommends legal counsel because formation has tax and governance consequences.",
      "A nonprofit corporation may be formed for charitable or other lawful nonprofit purposes. Nonprofit status is a state-law concept; it does not by itself establish federal tax exemption.",
      "Pennsylvania advises organizations that intend to apply for federal 501(c)(3) status to include the language the IRS requires in Publication 557.",
      "The required newspaper advertising is a legal step. Confirm the current rule and the applicable legal journal before publishing.",
    ],
    links: [
      {
        label: "PA Department of State: nonprofit corporations",
        url: "https://www.pa.gov/agencies/dos/programs/business/types-of-filings-and-registrations/pennsylvania-nonprofit-corporations",
      },
      {
        label: "Articles of Incorporation — Nonprofit (PDF, $125 fee)",
        url: "https://www.pa.gov/content/dam/copapwp-pagov/en/dos/programs/business/forms/offsite-forms/15-5306_7102-Art-of-Inc-Dom-Nonprofit.pdf",
      },
      {
        label: "IRS Publication 557: tax-exempt status",
        url: "https://www.irs.gov/pub/irs-pdf/p557.pdf",
      },
    ],
    basis: "LEGAL_AND_PRACTICE",
    verification: "VERIFIED",
  },
  {
    key: "secretary-of-state",
    title: "Pennsylvania Department of State",
    summary:
      "The Department of State's Bureau of Corporations and Charitable Organizations is the filing office for nonprofit corporations and charitable organizations. Use its business filing system for entity search, annual reports, and corporate filings, and its charities system for charitable registration and renewal.",
    whoItAppliesTo:
      "Pennsylvania nonprofit corporations, foreign nonprofits registered in Pennsylvania, and charitable organizations raising funds from Pennsylvania residents.",
    details: [
      "The public business search shows entity status and annual-report compliance.",
      "The Bureau's fees and forms page is the source for current filing amounts. Do not rely on an old paper form if the online system shows a different fee.",
      "Charitable registration is a separate filing from the corporation's annual report. A charity may need both.",
    ],
    links: [
      {
        label: "PA Department of State business filing portal",
        url: "https://file.dos.pa.gov/",
      },
      {
        label: "PA business entity search",
        url: "https://file.dos.pa.gov/search/business",
      },
      {
        label: "PA Department of State charities",
        url: "https://www.pa.gov/agencies/dos/programs/charities",
      },
    ],
    basis: "INFORMATIONAL",
    verification: "VERIFIED",
  },
  {
    key: "charitable-solicitation",
    title: "Pennsylvania charitable solicitation registration",
    summary:
      "The Solicitation of Funds for Charitable Purposes Act requires charitable organizations that solicit Pennsylvania residents to register with the Bureau of Corporations and Charitable Organizations using Form BCO-10, unless an exclusion or exemption applies. Registration is separate from IRS 501(c)(3) recognition and from the corporation's annual report.",
    whoItAppliesTo:
      "Charitable organizations that solicit contributions from Pennsylvania residents, including many out-of-state charities, unless the organization is excluded or exempt. A charity should confirm its status with the Bureau before soliciting.",
    details: [
      "Initial registration is required before a compensated person solicits on the charity's behalf, or within 30 days of receiving more than $25,000 in gross contributions when no one is compensated to solicit.",
      "Renewal is based on the organization's fiscal year end. The certificate of registration shows the expiration date and automatic extension. The BCO-10 instructions state that renewal must be postmarked no later than the 15th day of the eleventh month after the close of the fiscal year; confirm the date on the certificate.",
      "Registration fees: $15 for Section 162.7(a) organizations or gross annual contributions of $25,000 or less; $100 for $25,001 to less than $100,000; $150 for $100,000 to less than $500,000; $250 for more than $500,000.",
      "Financial-statement requirements scale with gross annual contributions, from internally prepared statements at the lower end to audited statements at $750,000 or more. A charity that does not file a full IRS Form 990 must also file Pennsylvania Form BCO-23.",
      "An organization claiming exemption or exclusion can request approval using Form BCO-9. Do not assume an exemption applies without checking the Bureau's list.",
    ],
    links: [
      {
        label: "PA charitable organizations: requirements and fee table",
        url: "https://www.pa.gov/agencies/dos/programs/charities/information-for-charities/-charitable-organizations.html",
      },
      {
        label: "Form BCO-10 registration statement (PDF)",
        url: "https://www.pa.gov/content/dam/copapwp-pagov/en/dos/programs/charities/Registration-Statement-BCO-10.pdf",
      },
      {
        label: "BCO-10 instructions: renewal timing and requirements (PDF)",
        url: "https://www.pa.gov/content/dam/copapwp-pagov/en/dos/programs/charities/BCO-10-instructions-REV-2024.pdf",
      },
      {
        label: "PA exclusions and exemptions",
        url: "https://www.pa.gov/agencies/dos/programs/charities/excluded-or-exempt-organizations.html",
      },
      {
        label: "PA charities online filing system",
        url: "https://www.charities.pa.gov/",
      },
    ],
    basis: "LEGAL_REQUIREMENT",
    verification: "VERIFIED",
  },
  {
    key: "tax-exemption",
    title: "Pennsylvania Department of Revenue and state tax exemption",
    summary:
      "The Pennsylvania Department of Revenue administers state taxes, including sales and use tax, employer withholding, and corporate taxes. Federal 501(c)(3) recognition does not automatically establish every Pennsylvania exemption. Sales-tax exemption requires a separate application, and state tax exemptions can have their own scope and eligibility rules.",
    whoItAppliesTo:
      "Pennsylvania nonprofits with sales and use tax, employer withholding, corporate tax, or property-tax questions. An organization should not treat its IRS determination letter as a Pennsylvania sales-tax exemption certificate.",
    details: [
      "For sales and use tax, an institution of purely public charity may apply using Form REV-72 online through myPATH or by paper. The application asks for organizing documents, financial information, and other supporting documents.",
      "The sales-tax exemption applies to qualifying purchases made for the institution's charitable purpose. It is not a blanket exemption from every Pennsylvania tax.",
      "The Department of Revenue's guidance and the PA Business One-Stop Shop are starting points. Confirm the current application, supporting documents, and renewal requirements before purchasing or claiming exemption.",
    ],
    links: [
      {
        label: "PA Department of Revenue",
        url: "https://www.pa.gov/agencies/revenue",
      },
      {
        label: "Apply for nonprofit sales tax exemption",
        url: "https://www.pa.gov/services/revenue/apply-for-non--profit-sales-tax-exemption",
      },
      {
        label: "Form REV-72 application (PDF)",
        url: "https://www.pa.gov/content/dam/copapwp-pagov/en/revenue/documents/formsandpublications/formsforbusinesses/sut/documents/rev-72.pdf",
      },
    ],
    basis: "LEGAL_AND_PRACTICE",
    verification: "VERIFIED",
  },
  {
    key: "annual-filings",
    title: "Pennsylvania annual reporting requirements",
    summary:
      "Pennsylvania nonprofit corporations must file an annual report with the Department of State for the calendar-year window January 1 through June 30. There is no fee for nonprofit corporations. A charity registered under the Solicitation Act has a separate renewal based on its fiscal year end, and an institution claiming a property or sales-tax exemption may owe a separate purely-public-charity registration.",
    whoItAppliesTo:
      "Active Pennsylvania nonprofit corporations, including foreign nonprofits registered in Pennsylvania. Additional filings depend on whether the organization is a registered charity or claims a state tax exemption. An organization that has dissolved or terminated its registration generally does not file the corporate annual report.",
    details: [
      "The corporate annual report is due June 30 each year for corporations. A newly formed corporation's first report is due the year after formation.",
      "The nonprofit annual report fee is $0. The report asks for entity and governance information, not financial information.",
      "Failure to file can lead to administrative dissolution or termination. The Department's transition period means the dissolution consequence begins with reports not filed in 2027.",
      "A registered charitable organization renews its BCO-10 registration on the schedule shown on its certificate; the Bureau describes an automatic extension and the BCO-10 instructions describe the fifteenth day of the eleventh month after fiscal year end.",
      "An institution of purely public charity that claims a Pennsylvania property or sales-tax exemption and is not already filing a BCO-10 generally files the Institution of Purely Public Charity Registration Statement within 135 days of its fiscal year end, with a $15 fee, subject to limited exemptions.",
    ],
    links: [
      {
        label: "PA Department of State: annual reports",
        url: "https://www.pa.gov/agencies/dos/programs/business/types-of-filings-and-registrations/annual-reports.html",
      },
      {
        label: "Annual report form DSCB:15-146 (PDF)",
        url: "https://www.pa.gov/content/dam/copapwp-pagov/en/dos/resources/business/forms/15-146%20annual%20report%20final%2012.4.2024%20with%20watermark.pdf",
      },
      {
        label: "PA purely public charities: annual registration",
        url: "https://www.pa.gov/agencies/dos/programs/charities/information-for-charities/purely-public-charities",
      },
      {
        label: "PA charitable organizations: renewal and financial statements",
        url: "https://www.pa.gov/agencies/dos/programs/charities/information-for-charities/-charitable-organizations.html",
      },
    ],
    basis: "LEGAL_REQUIREMENT",
    verification: "VERIFIED",
  },
  {
    key: "employment",
    title: "Pennsylvania employer requirements",
    summary:
      "Pennsylvania employers must register for unemployment compensation tax with the Department of Labor & Industry and report new hires. The Department says new Pennsylvania employers must register within 30 days after covered services are first performed, and the employer handbook says new hires must be reported within 20 days. Federal employment-tax and work-authorization requirements apply separately.",
    whoItAppliesTo:
      "Pennsylvania nonprofits with one or more employees. Worker classification matters: an organization should not assume a paid worker is an independent contractor merely because the arrangement is part-time or project-based.",
    details: [
      "Register for a Pennsylvania UC account and file quarterly UC tax and wage reports. Most employers must file electronically through UCMS.",
      "Report each new hire within 20 days. The requirement applies regardless of the number of hours worked and also covers rehires after a break of 30 days or more.",
      "Workers' compensation coverage is mandatory for most Pennsylvania employers. The Department of Labor & Industry states that nonprofit corporations, unincorporated businesses, and employers with only one employee must comply with the Workers' Compensation Act, subject to limited exclusions.",
      "Federal requirements include an EIN, employment-tax deposits and returns, Form W-2/1099 reporting, and employment-eligibility verification. Those are separate from the state UC account.",
      "Nonprofits may qualify for the UC reimbursable-employer option instead of the contributory method. That is an election with consequences; confirm eligibility and deadlines with L&I.",
    ],
    links: [
      {
        label: "PA UC tax registration and employer requirements",
        url: "https://www.pa.gov/agencies/dli/programs-services/unemployment/for-employers/uc-tax-payment",
      },
      {
        label: "PA unemployment compensation employer handbook (PDF)",
        url: "https://www.pa.gov/content/dam/copapwp-pagov/en/dli/documents/uc/employer/uc_employershandbook.pdf",
      },
      {
        label: "PA new-hire reporting",
        url: "https://www.pacareerlink.pa.gov/jponline/Common/LandingPage/ReportNewHires",
      },
      {
        label: "PA workers' compensation and the injured worker (LIBC-100)",
        url: "https://www.pa.gov/agencies/dli/resources/forms-and-documents/workers--compensation-forms/libc-100-wc---the-injured-worker-pamphlet",
      },
      {
        label: "PA Department of Labor & Industry",
        url: "https://www.pa.gov/agencies/dli",
      },
    ],
    basis: "LEGAL_REQUIREMENT",
    verification: "VERIFIED",
  },
  {
    key: "guidance",
    title: "Pennsylvania charitable organization resources",
    summary:
      "Use the Department of State's charity resources for registration guides, forms, exemption requests, enforcement notices, and consumer information. The PA Business One-Stop Shop and Department of Revenue provide the state tax and employer starting points. The IRS Pennsylvania page links the federal agency's view of state offices.",
    whoItAppliesTo:
      "Pennsylvania nonprofit boards, founders, staff, and advisors looking for official state forms and agency guidance rather than a secondary summary.",
    details: [
      "The Bureau publishes registration and renewal guides, forms, laws and regulations, and charity reports.",
      "The PA Business One-Stop Shop explains the difference between nonprofit incorporation, charitable registration, and state tax accounts.",
      "This platform is not the state regulator. Confirm a filing, fee, or deadline with the agency before relying on it.",
    ],
    links: [
      {
        label: "PA charities resources",
        url: "https://www.pa.gov/agencies/dos/resources/charities-resources.html",
      },
      {
        label: "PA guides on registering and renewing a charity",
        url: "https://www.pa.gov/agencies/dos/resources/charities-resources/guides-on-registering-and-renewing-your-charity.html",
      },
      {
        label: "PA Business One-Stop Shop: nonprofit organizations",
        url: "https://hub.business.pa.gov/Home/HelpCenterDetail/NonProfitOrganizations",
      },
      {
        label: "IRS Pennsylvania state resource page",
        url: "https://www.irs.gov/charities-non-profits/charitable-organizations/pennsylvania",
      },
    ],
    basis: "INFORMATIONAL",
    verification: "VERIFIED",
  },
];

const PENNSYLVANIA_FEES: StateFee[] = [
  {
    label: "Articles of Incorporation — Nonprofit",
    amount: "$125",
    sourceUrl:
      "https://www.pa.gov/content/dam/copapwp-pagov/en/dos/programs/business/forms/offsite-forms/15-5306_7102-Art-of-Inc-Dom-Nonprofit.pdf",
    note: "Nonrefundable filing fee stated on the official Department of State form.",
  },
  {
    label: "Nonprofit corporation annual report",
    amount: "$0",
    sourceUrl:
      "https://www.pa.gov/agencies/dos/programs/business/types-of-filings-and-registrations/annual-reports.html",
    note: "No fee for nonprofit corporations; filing window January 1–June 30.",
  },
  {
    label: "Charitable organization registration or renewal",
    amount: "$15–$250",
    sourceUrl:
      "https://www.pa.gov/agencies/dos/programs/charities/information-for-charities/-charitable-organizations.html",
    note: "Tiered by gross annual contributions and Section 162.7(a) status.",
  },
  {
    label: "Institution of Purely Public Charity annual registration",
    amount: "$15",
    sourceUrl:
      "https://www.pa.gov/content/dam/copapwp-pagov/en/dos/programs/charities/purely-public-form.pdf",
    note: "Subject to limited exemptions; due within 135 days of fiscal year end unless an extension applies.",
  },
];

function pennsylvaniaResource(state: StateLinkRecord): StateResource {
  return {
    ...state,
    jurisdiction: "Pennsylvania",
    lastReviewedAt: PENNSYLVANIA_REVIEWED,
    coverage: "DETAILED",
    overview:
      "Pennsylvania is the first fully reviewed state profile in this directory. It separates nonprofit incorporation, charitable solicitation, state tax, annual reporting, and employer requirements, and links each statement to an official Pennsylvania or federal source. It still is not a legal opinion, and the organization's entity type, registrations, fiscal year, activities, and funding determine what applies.",
    sections: PENNSYLVANIA_SECTIONS,
    fees: PENNSYLVANIA_FEES,
  };
}

function directoryResource(state: StateLinkRecord): StateResource {
  return {
    ...state,
    jurisdiction: state.name,
    lastReviewedAt: STATE_RESOURCE_REVIEWED,
    coverage: "OFFICIAL_LINKS",
    overview: `${state.name} is presented as an official-link directory, not a summarized legal guide. The links below were compiled from the IRS State Links directory and official state destinations. This platform has not verified ${state.name}'s current incorporation rules, charity thresholds, tax exemptions, annual deadlines, or fees. Confirm every requirement with the official state office before acting.`,
    sections: directorySections(state),
    fees:
      state.code === "DC"
        ? [
            {
              label: "DC charitable solicitation license",
              amount: "$99 for 2 years / $198 for 4 years",
              sourceUrl: "https://dlcp.dc.gov/node/1618416",
              note: "Fee schedule published by the DC Department of Licensing and Consumer Protection. Corporate filing fees are separate; confirm on the DLCP fee schedule.",
            },
          ]
        : [],
  };
}

export const STATE_RESOURCES: StateResource[] = STATE_LINKS.map((state) =>
  state.code === "PA" ? pennsylvaniaResource(state) : directoryResource(state),
);

export function getStateResource(slug: string): StateResource | undefined {
  return STATE_RESOURCES.find((state) => state.slug === slug);
}

export function getStateResourceByCode(
  code: string,
): StateResource | undefined {
  return STATE_RESOURCES.find(
    (state) => state.code === code.toUpperCase(),
  );
}

export function stateSourceList(state: StateResource): StateSource[] {
  const seen = new Set<string>();
  const links: StateSource[] = [];
  for (const section of state.sections) {
    for (const source of section.links) {
      if (seen.has(source.url)) continue;
      seen.add(source.url);
      links.push(source);
    }
  }
  return links;
}
