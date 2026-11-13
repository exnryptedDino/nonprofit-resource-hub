import { LEGAL_DISCLAIMER } from "./categories";
import type { DocumentSeed } from "./types";

export const legalDocuments: DocumentSeed[] = [
  {
    slug: "charitable-solicitation-compliance-checklist",
    title: "Charitable Solicitation Compliance Checklist",
    description:
      "An educational checklist for identifying where the organization solicits donations, checking state registration and exemptions, maintaining disclosures, and calendaring renewals.",
    category: "legal-and-compliance",
    format: "docx",
    version: "1.0",
    disclaimer: LEGAL_DISCLAIMER,
    usageInstructions:
      "Use this with the current instructions from each state charity regulator and advice from counsel. Registration triggers, exemptions, thresholds, and renewal dates vary and change. Do not assume that federal 501(c)(3) status satisfies state fundraising rules.",
    previewText:
      "• Where and how the organization solicits\n• State registration and exemption review\n• Required disclosures and receipts\n• Paid solicitors and online platforms\n• Renewal calendar and records",
    blocks: [
      {
        heading: "1. Map solicitation activity",
        table: {
          headers: ["State", "How we solicit", "Residents / donors", "Registration status", "Next renewal"],
          rows: [
            ["", "Website, email, events, mail, grants", "", "Registered / exempt / review", ""],
            ["", "", "", "", ""],
            ["", "", "", "", ""],
          ],
        },
        paragraphs: [
          "Consider every channel: website donation pages, social media, email appeals, events, direct mail, phone, grant applications, and solicitations by board members or volunteers. A single online donation page may reach multiple states.",
        ],
      },
      {
        heading: "2. Registration and exemption review",
        checklist: [
          "Current state charity registration requirements reviewed.",
          "Any claimed exemption documented with the state's form or written confirmation.",
          "Registration renewals and fees calendared.",
          "Registered agent and principal address current.",
          "State tax and unemployment accounts reviewed separately.",
          "Foreign-state registration considered if the organization operates or solicits there.",
        ],
      },
      {
        heading: "3. Disclosures and receipts",
        checklist: [
          "Donation page identifies the organization and its registration where required.",
          "Required state disclosure language is current and visible.",
          "Written acknowledgment states the amount and whether goods or services were provided.",
          "Quid pro quo contributions are described accurately.",
          "Event and auction materials explain the tax treatment without giving personal tax advice.",
          "Privacy and data practices are posted and followed.",
        ],
      },
      {
        heading: "4. Paid solicitors and platforms",
        checklist: [
          "Contracts with professional fundraisers identify responsibilities and compensation.",
          "Required registrations, bonds, or disclosures are checked.",
          "Online platform fees and donor-data practices are understood.",
          "Platforms are authorized to use the organization's name and materials.",
          "Complaints and refund requests have an owner and process.",
        ],
      },
      {
        heading: "5. Records and annual review",
        table: {
          headers: ["Record", "Location", "Owner", "Review date"],
          rows: [
            ["State registrations and approvals", "", "", ""],
            ["Exemption confirmations", "", "", ""],
            ["Solicitation materials and disclosures", "", "", ""],
            ["Paid solicitor contracts", "", "", ""],
            ["Donor receipts and complaints", "", "", ""],
            ["Renewal calendar", "", "", ""],
          ],
        },
        paragraphs: [
          "This checklist is an educational tool, not legal advice and not an official state form. Confirm every requirement with the relevant regulator and qualified counsel.",
        ],
      },
    ],
  },
  {
    slug: "privacy-policy-template",
    title: "Privacy Policy Template",
    description:
      "A sample website and program privacy policy covering collected information, purposes, cookies, sharing, retention, security, rights, children, and contact.",
    category: "legal-and-compliance",
    format: "pdf",
    version: "1.0",
    disclaimer: LEGAL_DISCLAIMER,
    usageInstructions:
      "Replace every placeholder with your actual practices. Do not claim compliance with a law or framework you have not implemented. Have counsel review the final policy against the data you collect, the vendors you use, and the states or countries where you operate.",
    previewText:
      "• Information collected and sources\n• Purposes and legal bases\n• Cookies, analytics, and vendors\n• Retention, security, and rights\n• Children, changes, and contact",
    blocks: [
      {
        heading: "1. Scope and organization",
        paragraphs: [
          "This Privacy Policy describes how [ORGANIZATION] (\"we,\" \"us,\" or \"our\") collects, uses, shares, and protects information when you visit [WEBSITE], contact us, donate, apply for services, volunteer, or interact with our programs. It applies to our website and offline activities described here. It does not cover a third-party site or service that has its own privacy policy.",
          "Contact: [ORGANIZATION], [MAILING ADDRESS], [EMAIL], [PHONE].",
        ],
      },
      {
        heading: "2. Information we collect",
        bullets: [
          "Information you provide: name, contact details, donation information, volunteer application, program intake, messages, and consent preferences.",
          "Payment information: processed by our payment provider; we do not store full card numbers unless explicitly stated.",
          "Automatically collected information: IP address, device and browser type, pages visited, and referral source, subject to your cookie choices.",
          "Information from partners or public sources, such as referral agencies or publicly available professional details, where permitted.",
          "Sensitive information only when necessary for a program, with appropriate consent and safeguards.",
        ],
      },
      {
        heading: "3. How we use information",
        bullets: [
          "Provide programs, process donations, send receipts, and communicate about requests.",
          "Recruit, train, and support volunteers and staff.",
          "Operate, secure, and improve our website and services.",
          "Meet legal, tax, grant, and accounting obligations.",
          "Send updates or appeals consistent with your choices and applicable law.",
          "Prevent fraud, protect safety, and enforce our rights.",
        ],
      },
      {
        heading: "4. Cookies, analytics, and third parties",
        paragraphs: [
          "We use [ESSENTIAL / ANALYTICS / MARKETING] cookies and similar technologies as described in our cookie settings. We may use service providers for hosting, payments, email, donor management, analytics, and program tools. They may access information only to perform services for us and are expected to protect it. We may disclose information when required by law, to protect safety, or in connection with a merger or asset transfer consistent with applicable law. We do not sell personal information unless this policy specifically says so and the law permits it.",
        ],
      },
      {
        heading: "5. Retention and security",
        paragraphs: [
          "We retain information for as long as needed for the purposes described, including legal, audit, grant, and recordkeeping requirements, and then delete or de-identify it according to our retention policy. We use administrative, technical, and physical safeguards, but no system is completely secure. Contact us immediately if you believe your information has been compromised.",
        ],
      },
      {
        heading: "6. Your choices and rights",
        paragraphs: [
          "You may ask to access, correct, or delete information, object to certain uses, or withdraw consent where applicable. Some rights depend on your location and may have exceptions. You may opt out of marketing messages using the unsubscribe link or by contacting us. We will not discriminate against you for exercising a privacy right. To make a request, contact [EMAIL]; we may need to verify your identity.",
        ],
      },
      {
        heading: "7. Children and changes",
        paragraphs: [
          "Our website is not directed to children under [AGE], and we do not knowingly collect their information online except through a program with appropriate consent and safeguards. If we learn that we collected information improperly, we will take reasonable steps to delete it.",
          "We may update this policy and will post the effective date. Material changes will be communicated as required by law. Effective date: [DATE].",
        ],
      },
    ],
  },
  {
    slug: "contract-review-checklist",
    title: "Contract Review Checklist",
    description:
      "A checklist for reviewing parties, authority, scope, deliverables, payment, term, termination, indemnity, insurance, confidentiality, intellectual property, data, and disputes.",
    category: "legal-and-compliance",
    format: "docx",
    version: "1.0",
    disclaimer: LEGAL_DISCLAIMER,
    usageInstructions:
      "Use this to organize a contract review, not to replace counsel. Route high-value, unusual, or high-risk agreements to a qualified attorney. Confirm who has authority to sign and record the board or officer approval.",
    previewText:
      "• Parties, authority, and signatures\n• Scope, deliverables, and acceptance\n• Payment, expenses, and taxes\n• Term, termination, and renewal\n• Risk allocation, data, IP, and disputes",
    blocks: [
      {
        heading: "1. Parties and authority",
        checklist: [
          "Legal names and addresses match the entities that will perform.",
          "Signer has authority under the bylaws or a board resolution.",
          "The contract is with the correct entity, not an individual acting informally.",
          "Any parent, affiliate, or subcontractor is identified.",
          "The board approved the agreement if required by policy or conflict rules.",
        ],
      },
      {
        heading: "2. Scope and deliverables",
        table: {
          headers: ["Question", "Review note"],
          rows: [
            ["What exactly is being purchased or provided?", ""],
            ["What is excluded?", ""],
            ["What are the deadlines and acceptance criteria?", ""],
            ["Who owns the work product?", ""],
            ["What happens if a deliverable is late or defective?", ""],
          ],
        },
      },
      {
        heading: "3. Payment and taxes",
        checklist: [
          "Amount, schedule, invoice requirements, and payment terms are clear.",
          "Expenses require prior written approval and receipts.",
          "Late fees, interest, and disputed invoices are addressed.",
          "Taxes, withholdings, and independent-contractor status are clear.",
          "The total cost fits the approved budget and funding restrictions.",
          "No automatic renewal without a review date.",
        ],
      },
      {
        heading: "4. Term, termination, and risk",
        checklist: [
          "Start date, end date, renewal, and notice periods are clear.",
          "Termination for convenience and for cause is defined.",
          "Payment and transition obligations on termination are clear.",
          "Indemnification, limitation of liability, and insurance are reviewed.",
          "Confidentiality survives termination as intended.",
          "Dispute resolution, governing law, and venue are acceptable.",
        ],
      },
      {
        heading: "5. Data, intellectual property, and compliance",
        checklist: [
          "The organization retains ownership of its data and can export it.",
          "Data protection, breach notification, and subcontractor terms are adequate.",
          "The vendor will comply with applicable privacy and security requirements.",
          "Intellectual property licenses are broad enough for the intended use.",
          "The Vendor represents compliance with laws relevant to the service.",
          "Publicity, logo use, and references require consent.",
          "Accessibility requirements are stated where relevant.",
        ],
      },
      {
        heading: "6. Final review",
        table: {
          headers: ["Step", "Owner", "Complete", "Notes"],
          rows: [
            ["Business terms confirmed", "", "", ""],
            ["Financial review", "", "", ""],
            ["Legal review", "", "", ""],
            ["Insurance review", "", "", ""],
            ["Board approval, if required", "", "", ""],
            ["Signed copy filed", "", "", ""],
            ["Renewal / termination calendar created", "", "", ""],
          ],
        },
      },
    ],
  },
];
