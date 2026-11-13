export const FEDERAL_COMPLIANCE_REVIEWED = "2026-11-12";

export type FederalSource = {
  label: string;
  url: string;
};

export type FederalSection = {
  slug: string;
  title: string;
  summary: string;
  whoItAppliesTo: string;
  requirements: string[];
  practices: string[];
  feeNote?: string;
  sources: FederalSource[];
};

export const FEDERAL_COMPLIANCE_SECTIONS: FederalSection[] = [
  {
    slug: "irs-tax-exempt-status",
    title: "IRS tax-exempt status",
    summary:
      "Federal tax exemption is a status under a specific section of the Internal Revenue Code. It is not the same as state nonprofit incorporation, a state charity registration, or a state tax exemption. Most organizations seeking 501(c)(3) recognition must apply to the IRS, and every exempt organization must check whether an annual return or notice is required.",
    whoItAppliesTo:
      "Organizations that are forming, applying for, or already holding federal tax-exempt status. Organizations that believe they are automatically recognized should still confirm their filing obligations and state registrations.",
    requirements: [
      "Meet the requirements of the exemption section the organization claims. For 501(c)(3), that includes the organizational and operational tests.",
      "Apply for recognition using Form 1023 or Form 1023-EZ unless the organization is within an exception described by the IRS.",
      "File the required annual information return or notice. Exemption does not eliminate annual reporting.",
      "Keep the organizing document, bylaws, financial records, and IRS correspondence consistent with the exemption the organization claims.",
    ],
    practices: [
      "Read IRS Publication 557 and the instructions for the form the organization will file before drafting formation documents.",
      "Use the IRS Tax Exempt Organization Search to confirm what the IRS has on record and to find filed returns.",
      "Review the organization's activities and revenue each year; a change in operations can affect exemption or filing obligations.",
    ],
    sources: [
      {
        label: "IRS: application for recognition of exemption",
        url: "https://www.irs.gov/charities-non-profits/application-for-recognition-of-exemption",
      },
      {
        label: "IRS Publication 557: tax-exempt status",
        url: "https://www.irs.gov/pub/irs-pdf/p557.pdf",
      },
      {
        label: "IRS Tax Exempt Organization Search",
        url: "https://www.irs.gov/charities-non-profits/tax-exempt-organization-search",
      },
    ],
  },
  {
    slug: "section-501c3",
    title: "501(c)(3) organizations",
    summary:
      "Section 501(c)(3) describes organizations organized and operated exclusively for religious, charitable, scientific, testing for public safety, literary, or educational purposes, or to foster national or international amateur sports competition, or for the prevention of cruelty to children or animals. The IRS applies both an organizational test and an operational test.",
    whoItAppliesTo:
      "Public charities and private foundations seeking or holding 501(c)(3) recognition, and their boards and officers. Other nonprofit organizations may be exempt under a different Code section and should not assume 501(c)(3) rules apply.",
    requirements: [
      "The organizing document must limit purposes to exempt purposes and dedicate assets to an exempt purpose on dissolution.",
      "The organization must operate exclusively for exempt purposes. Net earnings may not inure to the benefit of a private shareholder or individual.",
      "Private benefit to non-insiders must be no more than incidental.",
      "No substantial part of the organization's activities may be lobbying, and the organization may not participate or intervene in a political campaign for or against any candidate.",
      "The organization must file the required annual return or notice and make certain returns available for public inspection.",
    ],
    practices: [
      "Adopt conflict-of-interest, document-retention, and whistleblower policies appropriate to the organization's size and activities.",
      "Document board decisions, related-party transactions, and the public purpose served by programs.",
      "Review fundraising, lobbying, and political activity before it happens; the rules are fact-specific.",
    ],
    sources: [
      {
        label: "IRS: exemption requirements for 501(c)(3) organizations",
        url: "https://www.irs.gov/charities-non-profits/charitable-organizations/exemption-requirements-section-501c3-organizations",
      },
      {
        label: "IRS: organizational test under section 501(c)(3)",
        url: "https://www.irs.gov/charities-non-profits/charitable-organizations/organizational-test-internal-revenue-code-section-501c3",
      },
      {
        label: "IRS Publication 4221-PC: compliance guide for 501(c)(3) public charities",
        url: "https://www.irs.gov/pub/irs-pdf/p4221pc.pdf",
      },
    ],
  },
  {
    slug: "ein-requirements",
    title: "EIN requirements",
    summary:
      "An Employer Identification Number (EIN) is the federal taxpayer identification number for a business or organization. A nonprofit generally needs an EIN to apply for tax-exempt status, open a bank account, hire employees, file certain federal returns, or receive federal grants. Applying for an EIN is free through the IRS.",
    whoItAppliesTo:
      "New and existing nonprofits that do not have an EIN, and organizations whose responsible party or legal structure has changed. An EIN belongs to the entity, not to an individual owner.",
    requirements: [
      "Apply using the IRS online application, Form SS-4 by mail or fax, or another IRS-approved method.",
      "Use the organization's legal name and correct entity type. The EIN application is not a tax-exempt application.",
      "Use the EIN on federal returns, employment-tax filings, information returns, and grant registrations.",
      "Keep the IRS notice that assigns the EIN with the organization's permanent records.",
    ],
    practices: [
      "Apply only after the legal name and formation documents are settled; a later name change may require updates.",
      "Give the EIN to the organization's bank, payroll provider, and grant contacts only as needed. Do not publish banking information with it.",
      "Do not use a Social Security number as a substitute for an organization's EIN when a grant or employment filing requires the entity's number.",
    ],
    sources: [
      {
        label: "IRS: employer identification number",
        url: "https://www.irs.gov/businesses/small-businesses-self-employed/employer-id-numbers",
      },
      {
        label: "IRS: apply for an EIN online",
        url: "https://www.irs.gov/businesses/small-businesses-self-employed/apply-for-an-employer-identification-number-ein-online",
      },
      {
        label: "IRS Form SS-4",
        url: "https://www.irs.gov/forms-pubs/about-form-ss-4",
      },
    ],
  },
  {
    slug: "form-1023",
    title: "Form 1023",
    summary:
      "Form 1023 is the full application for recognition of exemption under section 501(c)(3). It asks for detailed information about the organization's purposes, activities, governance, finances, and organizing documents. An organization that is not eligible for Form 1023-EZ generally uses Form 1023 unless an exception applies.",
    whoItAppliesTo:
      "Most organizations seeking 501(c)(3) recognition that do not qualify for the streamlined Form 1023-EZ, including organizations with larger projected finances, certain affiliated or supporting organizations, and organizations that need to describe complex activities.",
    requirements: [
      "File Form 1023 or Form 1023-EZ unless the organization is within an IRS exception from the application requirement.",
      "Complete the form and required schedules truthfully, and include the organizing document, bylaws, and financial information requested.",
      "Pay the current IRS user fee. The amount is set by the IRS and can change; check the current fee before filing.",
      "Respond completely to IRS requests for additional information.",
    ],
    practices: [
      "Draft the organizing document to include the required exempt-purpose, inurement, political-activity, and dissolution language before filing.",
      "Prepare a plain-language description of actual and planned activities, including who benefits and how the activity furthers the exempt purpose.",
      "Keep a complete copy of the application and all correspondence. The IRS may make the application available for public inspection.",
    ],
    feeNote:
      "The IRS sets and changes user fees. Confirm the current amount on the official Form 1023 page before submitting payment.",
    sources: [
      {
        label: "IRS: Form 1023, application for 501(c)(3) recognition",
        url: "https://www.irs.gov/forms-pubs/about-form-1023",
      },
      {
        label: "IRS: instructions for Form 1023",
        url: "https://www.irs.gov/instructions/i1023",
      },
      {
        label: "IRS Publication 557",
        url: "https://www.irs.gov/pub/irs-pdf/p557.pdf",
      },
    ],
  },
  {
    slug: "form-1023-ez",
    title: "Form 1023-EZ",
    summary:
      "Form 1023-EZ is a streamlined online application for certain small organizations seeking 501(c)(3) recognition. Eligibility is not based on the organization's hopes or mission statement alone: the organization must complete the eligibility worksheet and meet the financial and structural conditions.",
    whoItAppliesTo:
      "Small organizations that meet the Form 1023-EZ eligibility requirements. Organizations that do not meet every condition must use Form 1023 or determine whether an exception applies.",
    requirements: [
      "Complete the Form 1023-EZ Eligibility Worksheet before filing.",
      "The organization's annual gross receipts must not have exceeded $50,000 in any of the past three years and/or must be projected not to exceed $50,000 in any of the next three years.",
      "Total assets must not exceed $250,000 at fair market value.",
      "The organization must not fall into a category that is ineligible for Form 1023-EZ, and it must complete the required attestations.",
      "Pay the current IRS user fee and file the application electronically as required.",
    ],
    practices: [
      "Keep the completed eligibility worksheet with the organization's records even though it is not filed.",
      "Do not use Form 1023-EZ to avoid describing activities that need the full application; choose the form that matches the facts.",
      "After recognition, file the Form 990 series return or notice that applies as the organization grows or its finances change.",
    ],
    feeNote:
      "The IRS user fee is separate from state filing fees and can change. Check the official Form 1023-EZ page before filing.",
    sources: [
      {
        label: "IRS: Form 1023-EZ, streamlined application",
        url: "https://www.irs.gov/forms-pubs/about-form-1023-ez",
      },
      {
        label: "IRS: instructions for Form 1023-EZ",
        url: "https://www.irs.gov/instructions/i1023ez",
      },
      {
        label: "IRS: financial information required for Form 1023-EZ",
        url: "https://www.irs.gov/charities-non-profits/do-you-have-the-required-financial-information",
      },
    ],
  },
  {
    slug: "form-990",
    title: "Form 990",
    summary:
      "Form 990 is the full annual information return for many tax-exempt organizations. It reports mission, governance, finances, compensation, and program information. The form is public information, and the organization must make certain returns available for inspection.",
    whoItAppliesTo:
      "Tax-exempt organizations required to file Form 990, generally organizations with gross receipts of $200,000 or more or total assets of $500,000 or more at the end of the tax year, subject to the IRS exceptions and special rules. Private foundations file Form 990-PF instead.",
    requirements: [
      "File Form 990 by the 15th day of the fifth month after the end of the organization's accounting period. A calendar-year organization's return is generally due May 15 of the following year.",
      "Use Form 8868 to request the automatic six-month extension before the original due date.",
      "Report governance, compensation, related-party transactions, program service accomplishments, and financial statements accurately.",
      "Respond to IRS notices and correct errors through the appropriate amended return or process.",
    ],
    practices: [
      "Start early enough for the board or finance committee to review a draft before filing.",
      "Reconcile the return to audited or reviewed financial statements and the organization's books.",
      "Use the return as a public transparency document; donors and grantmakers may read it.",
    ],
    sources: [
      {
        label: "IRS: Form 990 series, which forms to file",
        url: "https://www.irs.gov/charities-non-profits/form-990-series-which-forms-do-exempt-organizations-file",
      },
      {
        label: "IRS: annual exempt organization return due date",
        url: "https://www.irs.gov/charities-non-profits/annual-exempt-organization-return-due-date",
      },
      {
        label: "IRS: instructions for Form 990",
        url: "https://www.irs.gov/instructions/i990",
      },
    ],
  },
  {
    slug: "form-990-ez",
    title: "Form 990-EZ",
    summary:
      "Form 990-EZ is the short annual information return for smaller tax-exempt organizations. It is available only when the organization's gross receipts and total assets are below the IRS thresholds and the organization is not required to file the full Form 990.",
    whoItAppliesTo:
      "Tax-exempt organizations with gross receipts of less than $200,000 and total assets of less than $500,000 at the end of the tax year, unless another rule requires Form 990 or the organization is eligible to file Form 990-N instead. Private foundations and certain other organizations cannot use Form 990-EZ.",
    requirements: [
      "Confirm the organization is eligible for Form 990-EZ; some organizations must file Form 990 regardless of size.",
      "File the return by the 15th day of the fifth month after the end of the tax year, unless a valid extension applies.",
      "Report the organization's finances and activities completely; the short form is still an information return.",
      "File Form 990-N instead only if the organization qualifies for the e-Postcard and chooses to use it.",
    ],
    practices: [
      "Check the gross-receipts and asset tests each year; a single unusually large year can change the required form.",
      "Keep the worksheets and supporting records used to prepare the return.",
      "Review the return with the board or finance committee before filing.",
    ],
    sources: [
      {
        label: "IRS: Form 990 series, which forms to file",
        url: "https://www.irs.gov/charities-non-profits/form-990-series-which-forms-do-exempt-organizations-file",
      },
      {
        label: "IRS: instructions for Form 990-EZ",
        url: "https://www.irs.gov/instructions/i990ez",
      },
      {
        label: "IRS: annual exempt organization return due date",
        url: "https://www.irs.gov/charities-non-profits/annual-exempt-organization-return-due-date",
      },
    ],
  },
  {
    slug: "form-990-n",
    title: "Form 990-N (e-Postcard)",
    summary:
      "Form 990-N is an annual electronic notice for small tax-exempt organizations. It is not a full financial return. An organization eligible to file Form 990-N may instead choose to file Form 990 or Form 990-EZ.",
    whoItAppliesTo:
      "Small tax-exempt organizations whose annual gross receipts are normally $50,000 or less, unless the organization is in a category the IRS does not permit to file Form 990-N. Private foundations, supporting organizations, and certain political organizations are examples of organizations that cannot use it.",
    requirements: [
      "Submit Form 990-N electronically; there is no paper form.",
      "File by the 15th day of the fifth month after the end of the tax year. The due date cannot be extended.",
      "Provide the organization's legal name, EIN, address, tax year, and other required information.",
      "File for each required year. Failure to file a required return or notice for three consecutive years can result in automatic revocation of exemption.",
    ],
    practices: [
      "Keep the confirmation of each annual filing with the organization's permanent records.",
      "Check the IRS eligibility rules before using Form 990-N; growth or a change in organization type can make the organization ineligible.",
      "Put the annual filing on the board's calendar even though the form is short.",
    ],
    sources: [
      {
        label: "IRS: Form 990-N annual electronic notice",
        url: "https://www.irs.gov/charities-non-profits/annual-electronic-filing-requirement-for-small-exempt-organizations-form-990-n-e-postcard",
      },
      {
        label: "IRS: organizations not permitted to file Form 990-N",
        url: "https://www.irs.gov/charities-non-profits/form-990-n-e-postcard-organizations-not-permitted-to-file",
      },
      {
        label: "IRS: Form 990 series filing chart",
        url: "https://www.irs.gov/charities-non-profits/form-990-series-which-forms-do-exempt-organizations-file",
      },
    ],
  },
  {
    slug: "unrelated-business-income",
    title: "Unrelated business income",
    summary:
      "An exempt organization may earn income from a trade or business that is regularly carried on and not substantially related to its exempt purpose. That unrelated business income can be subject to federal income tax even though the organization remains tax-exempt. The analysis is fact-specific and separate from the annual information return.",
    whoItAppliesTo:
      "Tax-exempt organizations with business or commercial revenue, including sales, services, advertising, rental arrangements, or other activity that may not be substantially related to the exempt mission. Passive investment income and certain other receipts may be excluded or treated differently.",
    requirements: [
      "Determine whether the activity is a trade or business, regularly carried on, and not substantially related to the exempt purpose.",
      "An exempt organization with $1,000 or more of gross income from an unrelated business must file Form 990-T.",
      "Pay estimated tax if the organization expects its unrelated business income tax for the year to be $500 or more.",
      "File Form 990-T separately from Form 990, 990-EZ, or 990-PF.",
    ],
    practices: [
      "Keep revenue streams separately identified in the accounting system so the organization can test each activity.",
      "Allocate expenses to the unrelated activity using a reasonable, documented method.",
      "Review advertising, space rental, and sponsorship arrangements before signing an agreement; the labels alone do not determine tax treatment.",
    ],
    sources: [
      {
        label: "IRS: unrelated business income tax",
        url: "https://www.irs.gov/charities-non-profits/unrelated-business-income-tax",
      },
      {
        label: "IRS: instructions for Form 990-T",
        url: "https://www.irs.gov/instructions/i990t",
      },
      {
        label: "IRS Publication 598: tax on unrelated business income",
        url: "https://www.irs.gov/publications/p598",
      },
    ],
  },
  {
    slug: "federal-employment-requirements",
    title: "Federal employment requirements",
    summary:
      "A nonprofit that hires employees takes on federal employment-tax and labor-law obligations. Federal tax exemption does not exempt the organization from withholding, Social Security and Medicare taxes, federal unemployment tax, wage reporting, or workplace rules. State employer obligations apply in addition.",
    whoItAppliesTo:
      "Nonprofits with employees, and organizations deciding whether a worker is an employee or an independent contractor. Boards and officers should understand that payroll compliance is an operating obligation, not a one-time filing.",
    requirements: [
      "Obtain an EIN and register for the applicable federal employment taxes.",
      "Withhold and deposit federal income tax, Social Security, and Medicare taxes, and file the required employment-tax returns.",
      "Pay federal unemployment tax where required and file the annual return.",
      "Report wages on Form W-2 and file information returns such as Form 1099-NEC when the payment and relationship require it.",
      "Complete Form I-9 for each employee and follow federal minimum-wage, overtime, safety, and anti-discrimination requirements that apply.",
    ],
    practices: [
      "Document worker-classification decisions and review them when the relationship changes.",
      "Use a payroll calendar that covers deposits, quarterly returns, annual returns, and W-2/1099 deadlines.",
      "Coordinate federal payroll with state unemployment, withholding, new-hire reporting, and workers' compensation requirements.",
    ],
    sources: [
      {
        label: "IRS: employment taxes for exempt organizations",
        url: "https://www.irs.gov/charities-non-profits/employment-taxes-for-exempt-organizations",
      },
      {
        label: "U.S. Department of Labor: Fair Labor Standards Act",
        url: "https://www.dol.gov/agencies/whd/flsa",
      },
      {
        label: "USCIS: Form I-9 and employment eligibility",
        url: "https://www.uscis.gov/i-9",
      },
      {
        label: "OSHA: employer responsibilities",
        url: "https://www.osha.gov/workers/employer-responsibilities",
      },
    ],
  },
  {
    slug: "federal-grant-compliance",
    title: "Federal grant compliance",
    summary:
      "Federal grants carry requirements beyond the application. Recipients and subrecipients must follow the Uniform Guidance at 2 CFR Part 200, the award's terms and conditions, and program-specific rules. Registration, financial management, procurement, reporting, record retention, and audit requirements can all apply.",
    whoItAppliesTo:
      "Nonprofits applying for or receiving federal awards, and organizations receiving federal funds through a state, local government, or another pass-through entity. Subrecipients have compliance obligations even when they did not apply directly to the federal agency.",
    requirements: [
      "Maintain an active SAM.gov registration and use Grants.gov or the funder's required system to apply.",
      "Follow the award terms, approved budget, cost principles, procurement rules, and reporting schedule.",
      "Keep records that support costs, time, outcomes, and compliance for the period required by the award and 2 CFR Part 200.",
      "A non-federal entity that expends $1,000,000 or more in federal awards in its fiscal year must have a single or program-specific audit and submit the reporting package to the Federal Audit Clearinghouse.",
      "Monitor subrecipients when the organization passes federal funds through to another entity.",
    ],
    practices: [
      "Read the notice of funding opportunity and the award terms before building the budget.",
      "Assign a grant owner and a calendar for financial and programmatic reports.",
      "Reconcile grant revenue and expenses monthly and keep documentation for payroll allocations, procurement decisions, and match.",
      "Check SAM.gov, Grants.gov, and the funder's page for changes; deadlines and forms can be updated.",
    ],
    sources: [
      {
        label: "eCFR: 2 CFR Part 200, Uniform Guidance",
        url: "https://www.ecfr.gov/current/title-2/subtitle-A/chapter-II/part-200",
      },
      {
        label: "eCFR: 2 CFR 200.501, audit requirements",
        url: "https://www.ecfr.gov/current/title-2/subtitle-A/chapter-II/part-200/subpart-F/subject-group-ECFRfd0932e473d10ba/section-200.501",
      },
      {
        label: "Grants.gov",
        url: "https://www.grants.gov/",
      },
      {
        label: "SAM.gov",
        url: "https://sam.gov/",
      },
      {
        label: "Federal Audit Clearinghouse",
        url: "https://www.fac.gov/",
      },
    ],
  },
];

export function getFederalSection(slug: string) {
  return FEDERAL_COMPLIANCE_SECTIONS.find((section) => section.slug === slug);
}
