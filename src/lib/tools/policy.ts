import {
  assertDate,
  assertOneOf,
  assertText,
  ToolInputError,
} from "./inputs";

export type PolicyType =
  | "conflict-of-interest"
  | "document-retention"
  | "technology"
  | "volunteer"
  | "financial-controls";

export type PolicySection = {
  heading: string;
  paragraphs: string[];
};

export type PolicyDefinition = {
  value: PolicyType;
  label: string;
  title: string;
  description: string;
  purpose: string;
  sections: PolicySection[];
};

export const POLICY_TYPES: readonly PolicyDefinition[] = [
  {
    value: "conflict-of-interest",
    label: "Conflict of interest",
    title: "Conflict-of-Interest Policy",
    description: "Disclosure, recusal, gifts, and documentation for board and staff decisions.",
    purpose:
      "Set expectations for identifying, disclosing, and managing conflicts of interest so that decisions are made in the organization's best interest.",
    sections: [
      {
        heading: "Disclosure",
        paragraphs: [
          "Directors, officers, staff, and key volunteers must disclose actual or potential conflicts in writing when they join the organization, annually, and whenever a new conflict arises.",
          "A conflict includes a financial interest, family or close personal relationship, outside employment, or another interest that could reasonably affect judgment on an organizational decision.",
        ],
      },
      {
        heading: "Recusal and decision records",
        paragraphs: [
          "A person with a conflict must not participate in deliberation or vote on the conflicted matter, unless the board determines that participation is appropriate and documents the reason.",
          "The minutes should identify the conflict, the recusal, the alternatives considered, and the basis for the decision. The conflicted person should leave the room for the vote when required by the organization's bylaws or this policy.",
        ],
      },
      {
        heading: "Gifts and outside interests",
        paragraphs: [
          "Staff and board members may not accept gifts, favors, or hospitality that could improperly influence organizational decisions. Modest promotional items and ordinary hospitality may be accepted when permitted by the approval process.",
          "Business relationships with board members, staff, or their relatives require written disclosure and a documented review of price, alternatives, and fairness before approval.",
        ],
      },
      {
        heading: "Records and annual review",
        paragraphs: [
          "The organization will keep disclosure forms and conflict records for the period required by its records schedule and applicable law.",
          "The board will review this policy at least on the schedule stated below and update it when the organization's activities or legal obligations change.",
        ],
      },
    ],
  },
  {
    value: "document-retention",
    label: "Document retention",
    title: "Document Retention and Destruction Policy",
    description: "What to keep, where to keep it, legal holds, and secure destruction.",
    purpose:
      "Establish a consistent schedule for keeping organizational records, protecting records that may be needed for legal or tax purposes, and destroying records that are no longer required.",
    sections: [
      {
        heading: "Records covered",
        paragraphs: [
          "This policy covers governing documents, financial records, tax filings, grant files, personnel records, volunteer records, contracts, correspondence, program data, and electronic records in any system the organization uses.",
          "Records may be paper or electronic. Electronic records must be stored in an organization-controlled location with access limited to authorized people.",
        ],
      },
      {
        heading: "Retention schedule",
        paragraphs: [
          "The organization will maintain a written retention schedule that identifies each record type, the minimum retention period, the responsible owner, and the destruction method.",
          "Permanent records include articles of incorporation, bylaws, board minutes, conflict disclosures, IRS determination letters, and audited financial statements. Financial and employment records must be kept for at least the period required by applicable tax and employment rules.",
        ],
      },
      {
        heading: "Legal holds",
        paragraphs: [
          "If litigation, an investigation, an audit, or a government request is reasonably anticipated, the organization must suspend destruction of potentially relevant records and notify everyone who holds them.",
          "A legal hold overrides the normal retention schedule until the matter is resolved and the hold is released in writing by counsel or the responsible officer.",
        ],
      },
      {
        heading: "Secure destruction",
        paragraphs: [
          "Paper records containing personal, financial, or confidential information must be shredded or destroyed by a reputable vendor. Electronic records must be deleted from all systems and backups in accordance with the retention schedule.",
          "The organization will keep a destruction log showing the record type, date range, method, and person who approved the destruction.",
        ],
      },
    ],
  },
  {
    value: "technology",
    label: "Technology and acceptable use",
    title: "Technology Acceptable Use and Security Policy",
    description: "Accounts, devices, data handling, prohibited use, and incident reporting.",
    purpose:
      "Protect organizational systems, information, and the people who rely on them by setting clear expectations for acceptable technology use and security.",
    sections: [
      {
        heading: "Authorized access",
        paragraphs: [
          "Use organization-approved accounts and devices for organizational work. Do not share passwords, authentication codes, or administrative access with another person.",
          "Multi-factor authentication is required for email, financial systems, donor databases, and any system containing personal or sensitive information.",
        ],
      },
      {
        heading: "Acceptable use",
        paragraphs: [
          "Technology resources may be used for incidental personal activity that does not interfere with work, violate law, create a conflict, or expose the organization to harm.",
          "Prohibited activity includes unauthorized access, installing unapproved software, disabling security controls, using another person's account, and storing confidential information in personal accounts.",
        ],
      },
      {
        heading: "Data handling and devices",
        paragraphs: [
          "Store confidential information only in approved locations. Encrypt laptops and mobile devices, install updates promptly, and report lost or stolen devices immediately.",
          "Do not send sensitive information by unapproved channels. Verify the identity and authority of anyone who requests a change to payment or account information.",
        ],
      },
      {
        heading: "Incident reporting",
        paragraphs: [
          "Report suspected phishing, malware, unauthorized access, lost devices, or accidental disclosure immediately to the responsible role named below.",
          "The organization will document the incident, limit further harm, preserve evidence, and determine whether notification to affected people, funders, insurers, or regulators is required.",
        ],
      },
    ],
  },
  {
    value: "volunteer",
    label: "Volunteer management",
    title: "Volunteer Management Policy",
    description: "Screening, boundaries, supervision, expenses, and ending service.",
    purpose:
      "Provide a consistent, safe, and respectful framework for recruiting, supporting, supervising, and concluding volunteer service.",
    sections: [
      {
        heading: "Recruitment and screening",
        paragraphs: [
          "Volunteer roles will have a written description, expected time commitment, supervisor, and any qualifications. Screening will be proportionate to the role and applicable law.",
          "Roles involving minors, vulnerable adults, financial authority, driving, or access to sensitive information may require references, background checks, driving checks, or additional training.",
        ],
      },
      {
        heading: "Boundaries and conduct",
        paragraphs: [
          "Volunteers must follow the organization's conduct, confidentiality, safety, and nondiscrimination expectations. Volunteers may not present themselves as authorized to speak for the organization unless expressly assigned.",
          "Volunteers should not provide professional legal, medical, financial, or mental-health advice outside their qualifications and assigned role. Concerns about a participant's safety should be escalated to the designated supervisor.",
        ],
      },
      {
        heading: "Time, expenses, and supervision",
        paragraphs: [
          "Record volunteer hours using the organization's approved method. Volunteers are not employees and do not receive wages or employee benefits.",
          "Pre-approved expenses may be reimbursed with receipts under the organization's expense policy. Volunteers should receive a clear supervisor, check-in routine, and a way to raise concerns.",
        ],
      },
      {
        heading: "Ending service",
        paragraphs: [
          "Either the volunteer or the organization may end the volunteer relationship. The organization should document the reason, return or disable access, and follow any required notice or conversation process.",
          "Records of volunteer service will be retained according to the organization's records schedule and applicable law.",
        ],
      },
    ],
  },
  {
    value: "financial-controls",
    label: "Financial controls",
    title: "Financial Controls Policy",
    description: "Cash handling, approvals, reconciliation, restricted funds, and reporting.",
    purpose:
      "Establish internal controls that protect assets, produce reliable records, and support informed board oversight.",
    sections: [
      {
        heading: "Authority and approvals",
        paragraphs: [
          "The board approves the annual budget and delegates spending authority in writing. Payments above the approved threshold require a second authorized approver who did not initiate the payment.",
          "No person should be able to initiate, approve, record, and reconcile the same transaction without an independent review.",
        ],
      },
      {
        heading: "Cash and banking",
        paragraphs: [
          "All receipts must be deposited promptly in an organization account. Cash handling must be documented with a count sheet, receipt, and two-person verification where practical.",
          "Checks, transfers, and card payments require supporting documentation. Blank checks and signature stamps must be secured and never pre-signed.",
        ],
      },
      {
        heading: "Reconciliation and reporting",
        paragraphs: [
          "Bank and investment accounts must be reconciled monthly. A person who does not prepare the reconciliation should review and sign it.",
          "The board or finance committee should receive a budget-to-actual report, cash position, restricted-fund summary, and material exceptions at least quarterly.",
        ],
      },
      {
        heading: "Restricted funds and conflicts",
        paragraphs: [
          "Restricted gifts and grants must be tracked separately and used only for the purpose accepted by the organization. A proposed change in use requires the funder's written approval or a lawful process documented by counsel.",
          "Staff and board members with a financial interest in a transaction must follow the conflict-of-interest policy and recuse themselves from the decision.",
        ],
      },
    ],
  },
];

export type PolicyInput = {
  policyType: PolicyType;
  organizationName: string;
  title: string;
  effectiveDate: string;
  revisionDate: string;
  approvedBy: string;
  responsibleRole: string;
  reviewFrequency: string;
  scope: string;
  localDetails: string;
};

export const REVIEW_FREQUENCIES = [
  { value: "Annual", label: "Annual" },
  { value: "Every two years", label: "Every two years" },
  { value: "Every three years", label: "Every three years" },
] as const;

export function policyTitle(type: PolicyType): string {
  return POLICY_TYPES.find((entry) => entry.value === type)?.title ?? "Policy";
}

export function policyDefinition(type: PolicyType): PolicyDefinition {
  const definition = POLICY_TYPES.find((entry) => entry.value === type);
  if (!definition) throw new ToolInputError("Choose a policy type.");
  return definition;
}

function longDate(value: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00.000Z`));
}

export function generatePolicy(input: PolicyInput): string {
  const definition = policyDefinition(input.policyType);
  const organizationName = assertText(input.organizationName, "Organization name", 160);
  const title = assertText(input.title, "Document title", 160);
  const effectiveDate = assertDate(input.effectiveDate, "Effective date");
  const revisionDate = assertDate(input.revisionDate, "Revision date");
  const approvedBy = assertText(input.approvedBy, "Approval body", 160);
  const responsibleRole = assertText(input.responsibleRole, "Responsible role", 160);
  const reviewFrequency = assertOneOf(
    input.reviewFrequency,
    REVIEW_FREQUENCIES.map((entry) => entry.value),
    "Review frequency",
  );
  const reviewClause =
    reviewFrequency === "Annual" ? "at least annually" : reviewFrequency.toLowerCase();
  const scope = assertText(input.scope, "Scope", 2000);
  const localDetails = input.localDetails.trim();

  if (revisionDate < effectiveDate) {
    throw new ToolInputError("Revision date cannot be earlier than the effective date.");
  }

  const lines = [
    title.toUpperCase(),
    organizationName,
    "DRAFT — REQUIRES ORGANIZATIONAL REVIEW",
    "",
    `Effective date: ${longDate(effectiveDate)}`,
    `Revision date: ${longDate(revisionDate)}`,
    `Policy owner: ${responsibleRole}`,
    `Review cycle: ${reviewFrequency}`,
    `Approval body: ${approvedBy}`,
    "",
    "1. PURPOSE",
    definition.purpose,
    "",
    "2. SCOPE",
    scope,
    "",
    "3. POLICY STATEMENTS",
  ];

  definition.sections.forEach((section, index) => {
    lines.push("", `3.${index + 1} ${section.heading}`, ...section.paragraphs);
  });

  lines.push(
    "",
    "4. ORGANIZATION-SPECIFIC PRACTICES",
    localDetails ||
      "No additional local practices were entered. Add the organization's own procedures, approval thresholds, forms, or reporting lines before adoption.",
    "",
    "5. ROLES AND RESPONSIBILITIES",
    `${responsibleRole} is responsible for maintaining this policy, answering questions, and keeping related records.`,
    `${approvedBy} is responsible for reviewing and approving changes.`,
    "Directors, staff, volunteers, and contractors must follow this policy and raise suspected violations promptly.",
    "",
    "6. REVIEW AND APPROVAL",
    `This policy will be reviewed ${reviewClause} and whenever laws, funder requirements, or organizational activities change.`,
    "Changes should be documented with a new revision date. This draft is not effective until the organization adopts it through its approval process.",
    "",
    "APPROVAL",
    `Approved by: ${approvedBy}`,
    "Signature: ______________________________________",
    "Date: __________________",
    "",
    "Draft template prepared for organizational review. This is not legal advice, does not create an attorney-client relationship, and does not guarantee legal or regulatory compliance. Have qualified counsel review the policy before adoption.",
  );

  return `${lines.join("\n").trim()}\n`;
}
