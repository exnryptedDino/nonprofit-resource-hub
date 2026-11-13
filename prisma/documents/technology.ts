import { GENERAL_DISCLAIMER, LEGAL_DISCLAIMER } from "./categories";
import type { DocumentSeed } from "./types";

export const technologyDocuments: DocumentSeed[] = [
  {
    slug: "it-asset-inventory",
    title: "IT Asset Inventory",
    description:
      "A device and account inventory workbook for asset tags, serials, operating systems, assignment, encryption, MFA, warranty, and status.",
    category: "technology-and-it",
    format: "xlsx",
    version: "1.0",
    disclaimer: GENERAL_DISCLAIMER,
    usageInstructions:
      "Inventory devices and the accounts that access organizational data. Do not record passwords or full authentication secrets in this workbook. Review at onboarding, offboarding, and at least twice a year.",
    previewText:
      "• Device type, make/model, serial, and tag\n• Assigned user, location, and status\n• OS, encryption, and MFA status\n• Purchase, warranty, and refresh date\n• Account access inventory",
    sheets: [
      {
        name: "Devices",
        columns: [
          { header: "Asset tag", width: 14 },
          { header: "Device type", width: 18 },
          { header: "Make / model", width: 24 },
          { header: "Serial number", width: 22 },
          { header: "Assigned to", width: 22 },
          { header: "Location", width: 20 },
          { header: "Operating system", width: 20 },
          { header: "Encrypted?", width: 12 },
          { header: "MFA / screen lock", width: 16 },
          { header: "Purchase date", width: 14 },
          { header: "Warranty end", width: 14 },
          { header: "Status", width: 16 },
          { header: "Notes", width: 30 },
        ],
        rows: [
          ["LT-001", "Laptop", "Dell Latitude", "[SERIAL]", "[STAFF]", "Main office", "Windows 11", "Yes", "Yes", "2026-01-15", "2029-01-15", "In use", "Replace sample rows"],
          ["PH-002", "Phone", "iPhone", "[SERIAL]", "[STAFF]", "Remote", "iOS", "Yes", "Yes", "2025-09-01", "2027-09-01", "In use", ""],
          ["", "", "", "", "", "", "", "", "", "", "", "", ""],
        ],
      },
      {
        name: "Accounts",
        columns: [
          { header: "System", width: 24 },
          { header: "Account / user", width: 26 },
          { header: "Role / access level", width: 24 },
          { header: "MFA enabled", width: 14 },
          { header: "Admin?", width: 10 },
          { header: "Owner", width: 20 },
          { header: "Last reviewed", width: 14 },
          { header: "Notes", width: 34 },
        ],
        rows: [
          ["Email / workspace", "[USER]", "Staff", "Yes", "No", "[ADMIN]", "2026-11-12", "Do not record passwords"],
          ["Accounting", "[USER]", "Finance", "Yes", "No", "[ADMIN]", "2026-11-12", ""],
          ["Donor CRM", "[USER]", "Development", "Yes", "No", "[ADMIN]", "2026-11-12", ""],
        ],
      },
    ],
  },
  {
    slug: "technology-acceptable-use-policy",
    title: "Technology Acceptable Use Policy",
    description:
      "A sample policy for authorized use of organizational devices, accounts, email, internet, AI tools, and data, including privacy, security, and reporting expectations.",
    category: "technology-and-it",
    format: "docx",
    version: "1.0",
    disclaimer: LEGAL_DISCLAIMER,
    usageInstructions:
      "Adapt this sample to your systems, collective bargaining agreements, and state privacy law. Explain monitoring practices accurately and have counsel review before adoption. Do not use it to authorize unlawful surveillance.",
    previewText:
      "• Purpose, scope, and authorized users\n• Account, device, and password rules\n• Data handling and AI tool use\n• Prohibited activities and monitoring\n• Incident reporting, discipline, and acknowledgment",
    blocks: [
      {
        heading: "1. Purpose and scope",
        paragraphs: [
          "This policy explains acceptable use of [ORGANIZATION] technology, including devices, email, internet, cloud accounts, databases, phones, and remote access. It applies to staff, board members, volunteers, contractors, and anyone who accesses organizational systems.",
        ],
      },
      {
        heading: "2. Authorized use",
        bullets: [
          "Use organizational systems primarily for organizational work.",
          "Limited personal use may be permitted if it does not interfere with work, security, or resources.",
          "Do not use organizational accounts for personal business, political campaign activity, or unlawful purposes.",
          "Follow license terms and do not install unapproved software.",
          "Use approved tools for organizational data; do not move sensitive data to personal accounts.",
        ],
      },
      {
        heading: "3. Accounts and devices",
        checklist: [
          "Use a unique account; do not share passwords or MFA codes.",
          "Enable multi-factor authentication where available.",
          "Lock screens when unattended and encrypt devices.",
          "Install updates promptly and report lost or stolen devices immediately.",
          "Return devices and remove access at offboarding.",
          "Use only approved removable media and transfer methods.",
        ],
      },
      {
        heading: "4. Data handling and AI tools",
        paragraphs: [
          "Classify data as public, internal, confidential, or restricted. Do not enter client, donor, personnel, health, or other sensitive information into an unapproved AI or consumer tool. Confirm that any approved tool's retention and training settings match the organization's obligations. Follow the document retention and privacy policies.",
        ],
      },
      {
        heading: "5. Prohibited activity",
        bullets: [
          "Harassment, threats, discrimination, or accessing unlawful material.",
          "Attempting to bypass security controls or access systems without authorization.",
          "Downloading malware, using unlicensed software, or disabling security tools.",
          "Sharing confidential information with unauthorized people.",
          "Using organizational systems to run a personal business or political campaign.",
        ],
      },
      {
        heading: "6. Privacy and monitoring",
        paragraphs: [
          "Organizational systems are provided for work and may be monitored or reviewed to protect the organization, consistent with applicable law and any applicable agreements. Users should not expect personal privacy on organizational devices or accounts. The organization will handle monitoring data confidentially and only for legitimate business purposes.",
        ],
      },
      {
        heading: "7. Reporting and acknowledgment",
        paragraphs: [
          "Report suspected phishing, lost devices, unauthorized access, or policy violations immediately to [CONTACT]. Do not attempt to investigate a security incident yourself. Violations may result in loss of access, discipline, or contract termination.",
          "I have read and agree to follow this policy. I understand that access may be monitored as described.",
          "Name: ______________________   Role: ______________________   Date: __________",
        ],
      },
    ],
  },
  {
    slug: "password-management-policy",
    title: "Password Management Policy",
    description:
      "A sample password and authentication policy covering unique credentials, password managers, MFA, administrator accounts, recovery, sharing prohibitions, and incident response.",
    category: "technology-and-it",
    format: "docx",
    version: "1.0",
    disclaimer: GENERAL_DISCLAIMER,
    usageInstructions:
      "Use an approved password manager and require MFA on email, banking, finance, donor, and administrator accounts. Adjust length and rotation rules to current guidance and your systems; do not require insecure composition or frequent arbitrary changes.",
    previewText:
      "• Unique passwords and approved manager\n• Minimum length and MFA requirements\n• Admin and shared-account rules\n• Recovery and offboarding\n• Suspected compromise response",
    blocks: [
      {
        heading: "Purpose and scope",
        paragraphs: [
          "This policy sets minimum authentication practices for staff, board members, volunteers, contractors, and anyone with access to organizational systems. It applies to email, finance, donor, program, cloud, and administrator accounts.",
        ],
      },
      {
        heading: "Password requirements",
        checklist: [
          "Use a unique password for every organizational account.",
          "Use a long passphrase or a manager-generated password; length is more important than forced complexity.",
          "Store credentials only in the approved password manager or an equivalent secure vault.",
          "Never share a password in email, chat, a document, or a ticket.",
          "Do not reuse a personal password for an organizational account.",
          "Change a password immediately if compromise is suspected or after a known breach.",
        ],
      },
      {
        heading: "Multi-factor authentication",
        table: {
          headers: ["System", "MFA required?", "Approved method", "Owner"],
          rows: [
            ["Email / workspace", "Yes", "Authenticator app or hardware key", ""],
            ["Banking and payments", "Yes", "App / hardware key; avoid SMS where possible", ""],
            ["Accounting and payroll", "Yes", "Authenticator app", ""],
            ["Donor CRM", "Yes", "Authenticator app", ""],
            ["Administrator accounts", "Yes", "Hardware key where available", ""],
          ],
        },
      },
      {
        heading: "Administrator and shared accounts",
        bullets: [
          "Use named administrator accounts rather than a shared generic account.",
          "Limit administrator access to people who need it and review quarterly.",
          "Use a separate account for routine work and administrator tasks.",
          "If a shared account is unavoidable, store it in the vault, limit users, and log access.",
          "Remove access within the offboarding timeframe and rotate shared secrets.",
        ],
      },
      {
        heading: "Recovery and suspected compromise",
        checklist: [
          "Recovery methods are documented and protected; avoid insecure security questions.",
          "Report a suspected compromise immediately to [CONTACT].",
          "Change the affected password from a trusted device and revoke active sessions.",
          "Check MFA methods, forwarding rules, and recovery addresses for unauthorized changes.",
          "Preserve relevant logs and follow the cybersecurity incident response plan.",
        ],
      },
      {
        heading: "Review and acknowledgment",
        paragraphs: [
          "The policy owner reviews these requirements at least annually and after a major system change. Staff and volunteers acknowledge the policy at onboarding.",
          "Name: ______________________   Role: ______________________   Date: __________",
        ],
      },
    ],
  },
  {
    slug: "data-backup-checklist",
    title: "Data Backup Checklist",
    description:
      "A backup review checklist for data inventory, schedule, encryption, access, offline copies, retention, restoration testing, and documentation.",
    category: "technology-and-it",
    format: "docx",
    version: "1.0",
    disclaimer: GENERAL_DISCLAIMER,
    usageInstructions:
      "Complete this with the person responsible for each system. A backup is not proven until a restore is tested. Record the date, scope, and result of every test, and fix failures before relying on the backup.",
    previewText:
      "• Systems and data in scope\n• Backup frequency and retention\n• Encryption, access, and offline copy\n• Restore test and verification\n• Documentation and review",
    blocks: [
      {
        heading: "1. Data and system inventory",
        table: {
          headers: ["System / data", "Owner", "Sensitive?", "Backup method", "Frequency"],
          rows: [
            ["Email / workspace", "", "Yes", "", ""],
            ["Accounting", "", "Yes", "", ""],
            ["Donor CRM", "", "Yes", "", ""],
            ["Program database", "", "Yes", "", ""],
            ["Shared files", "", "", "", ""],
            ["Website", "", "", "", ""],
            ["Devices", "", "", "", ""],
          ],
        },
      },
      {
        heading: "2. Backup configuration",
        checklist: [
          "Backups cover the systems identified above, not only files on one computer.",
          "Backups are encrypted in transit and at rest.",
          "Access is limited and MFA-protected.",
          "At least one copy is offline or immutable to resist ransomware.",
          "Retention matches the document retention policy and funder requirements.",
          "Backup failures generate an alert to a responsible person.",
          "Cloud vendors' backup responsibilities are documented and not assumed.",
        ],
      },
      {
        heading: "3. Restore testing",
        table: {
          headers: ["Test date", "System / file tested", "Restore point", "Result", "Time to restore", "Tester"],
          rows: [
            ["", "", "", "Pass / fail", "", ""],
            ["", "", "", "Pass / fail", "", ""],
          ],
        },
        paragraphs: [
          "A restore test should verify that the data opens, is complete, and is usable by the program or finance team. Record any gap and the corrective action. Test a full restore, not only a single file, at least annually.",
        ],
      },
      {
        heading: "4. Documentation and review",
        checklist: [
          "Backup schedule, vendor, and retention are written down.",
          "A second person knows how to restore if the primary owner is unavailable.",
          "Recovery time and recovery point expectations are documented.",
          "Backup costs and renewal dates are in the budget.",
          "The plan is reviewed after a system change, incident, or failed test.",
        ],
      },
    ],
  },
  {
    slug: "cybersecurity-incident-response-plan",
    title: "Cybersecurity Incident Response Plan",
    description:
      "A sample response plan with roles, detection, containment, eradication, recovery, notification, evidence preservation, communications, and post-incident review.",
    category: "technology-and-it",
    format: "docx",
    version: "1.0",
    disclaimer: LEGAL_DISCLAIMER,
    usageInstructions:
      "Adapt this sample to your systems, vendors, insurance, and legal obligations. Identify who can authorize disconnection, payment holds, and notifications. Test the plan with a tabletop exercise and keep a printed contact list.",
    previewText:
      "• Roles and contact tree\n• Detection and initial triage\n• Containment and evidence preservation\n• Recovery and notification decisions\n• Communications and post-incident review",
    blocks: [
      {
        heading: "1. Purpose and scope",
        paragraphs: [
          "This plan guides [ORGANIZATION] through a suspected or confirmed cybersecurity incident, including phishing, ransomware, account takeover, lost devices, data exposure, and vendor compromise. It covers organizational systems and data, whether managed internally or by a vendor.",
        ],
      },
      {
        heading: "2. Roles and contacts",
        table: {
          headers: ["Role", "Name", "Phone", "Responsibility"],
          rows: [
            ["Incident lead", "", "", "Coordinates response and decisions"],
            ["Technology lead", "", "", "Investigates and contains"],
            ["Executive director", "", "", "Authorizes major actions and communications"],
            ["Finance lead", "", "", "Reviews payment and banking exposure"],
            ["Legal / insurer", "", "", "Advises on notification and liability"],
            ["Communications", "", "", "Prepares approved messages"],
          ],
        },
        paragraphs: [
          "Keep a printed copy of this contact tree outside the network. If a person is unavailable, the incident lead assigns a backup.",
        ],
      },
      {
        heading: "3. Detect and triage",
        checklist: [
          "Record who detected the issue, when, and what was observed.",
          "Do not click further, forward suspicious messages, or delete evidence.",
          "Determine whether systems, money, client data, or safety are at immediate risk.",
          "Notify the incident lead using a channel that may be outside the affected system.",
          "Preserve logs, messages, screenshots, and affected devices where practical.",
        ],
      },
      {
        heading: "4. Contain and eradicate",
        checklist: [
          "Disconnect affected devices from the network only if directed; preserve evidence.",
          "Disable compromised accounts and revoke sessions and tokens.",
          "Change credentials from a trusted device and verify MFA and recovery settings.",
          "Place a hold on unusual payments and verify bank-detail changes by phone.",
          "Identify the entry point and remove malware or unauthorized access.",
          "Patch the vulnerability and check for other affected systems.",
        ],
      },
      {
        heading: "5. Recover and notify",
        paragraphs: [
          "Restore from a known-good backup and verify data integrity before returning to service. Monitor for recurrence. The incident lead, counsel, insurer, and leadership decide whether notifications are required to individuals, regulators, funders, or law enforcement. Do not notify affected people until the facts and legal obligations are understood, unless immediate safety requires it.",
        ],
      },
      {
        heading: "6. Communicate and learn",
        bullets: [
          "Use approved messages; do not speculate or admit liability.",
          "Tell staff what to say and where to route questions.",
          "Document the timeline, decisions, and people consulted.",
          "Hold a post-incident review within a defined period.",
          "Assign corrective actions with owners and deadlines.",
          "Update this plan, training, and controls based on what was learned.",
        ],
      },
    ],
  },
  {
    slug: "technology-purchasing-worksheet",
    title: "Technology Purchasing Worksheet",
    description:
      "A purchasing worksheet for defining the need, comparing options, total cost of ownership, security and privacy, accessibility, support, and approval.",
    category: "technology-and-it",
    format: "xlsx",
    version: "1.0",
    disclaimer: GENERAL_DISCLAIMER,
    usageInstructions:
      "Use this before committing to a new system or device. Include implementation, training, renewal, migration, and exit costs. Check data ownership, security, accessibility, and whether the vendor will sign a data-processing agreement.",
    previewText:
      "• Need and requirements\n• Option comparison and scoring\n• Total cost of ownership\n• Security, privacy, and accessibility review\n• Approval and renewal owner",
    sheets: [
      {
        name: "Requirements",
        columns: [
          { header: "Requirement", width: 34 },
          { header: "Must have / nice to have", width: 24 },
          { header: "Weight", width: 10 },
          { header: "Notes", width: 44 },
        ],
        rows: [
          ["Core function", "Must have", 5, ""],
          ["Data export and ownership", "Must have", 5, ""],
          ["MFA and role-based access", "Must have", 5, ""],
          ["Accessibility (WCAG 2.2 AA target)", "Must have", 4, ""],
          ["Integration with accounting / CRM", "Nice to have", 3, ""],
          ["Support and training", "Nice to have", 3, ""],
        ],
      },
      {
        name: "Options",
        columns: [
          { header: "Criterion", width: 30 },
          { header: "Option A", width: 24 },
          { header: "Option B", width: 24 },
          { header: "Option C", width: 24 },
          { header: "Notes", width: 36 },
        ],
        rows: [
          ["Vendor / product", "", "", "", ""],
          ["One-time cost", "", "", "", ""],
          ["Annual subscription", "", "", "", ""],
          ["Implementation / migration", "", "", "", ""],
          ["Training and support", "", "", "", ""],
          ["Three-year total cost", "", "", "", ""],
          ["Security / privacy review", "", "", "", ""],
          ["Accessibility review", "", "", "", ""],
          ["Contract / data terms", "", "", "", ""],
          ["Score (1–5)", "", "", "", ""],
        ],
      },
      {
        name: "Approval",
        columns: [
          { header: "Field", width: 30 },
          { header: "Detail", width: 60 },
        ],
        rows: [
          ["Requested by", ""],
          ["Budget line and amount", ""],
          ["Funding confirmed", ""],
          ["Security review completed", ""],
          ["Approved by", ""],
          ["Approval date", ""],
          ["Renewal / review date", ""],
          ["Exit plan and data export", ""],
        ],
      },
    ],
  },
];
