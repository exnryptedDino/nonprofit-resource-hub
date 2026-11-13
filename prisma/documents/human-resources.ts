import { GENERAL_DISCLAIMER } from "./categories";
import type { DocumentSeed } from "./types";

export const humanResourcesDocuments: DocumentSeed[] = [
  {
    slug: "employee-handbook-outline",
    title: "Employee Handbook Outline",
    description:
      "An outline of the policies a small nonprofit should consider, from employment status and pay through leave, conduct, safety, technology, harassment, and acknowledgment.",
    category: "human-resources",
    format: "docx",
    version: "1.0",
    disclaimer:
      "EDUCATIONAL OUTLINE — This is not a complete employee handbook and is not legal advice. Employment law varies by state and locality and changes frequently. Have qualified employment counsel review the final handbook and confirm that it matches actual practices.",
    usageInstructions:
      "Use this as a drafting agenda with counsel and leadership. Delete policies that do not apply, add state-specific requirements, and make sure supervisors can explain and follow every policy before it is issued.",
    previewText:
      "• Employment status and equal opportunity\n• Pay, hours, timekeeping, and leave\n• Conduct, harassment, and safety\n• Technology, privacy, and records\n• Discipline, complaints, and acknowledgment",
    blocks: [
      {
        heading: "1. Welcome and employment status",
        bullets: [
          "Mission, history, and how the handbook fits into onboarding.",
          "At-will employment statement where lawful; avoid promises of continued employment.",
          "Introductory period, if any, and what it does and does not mean.",
          "Equal employment opportunity and nondiscrimination statement.",
          "Reasonable accommodation process and contact.",
          "Definitions of full-time, part-time, temporary, and exempt/non-exempt status.",
        ],
      },
      {
        heading: "2. Pay, hours, and attendance",
        bullets: [
          "Pay periods, payday, direct deposit, and how errors are corrected.",
          "Timekeeping, overtime authorization, and meal/rest breaks.",
          "Attendance expectations, call-out procedure, and inclement weather.",
          "Expense reimbursement and travel approval.",
          "Payroll deductions and required notices.",
          "Final pay practices, coordinated with state law.",
        ],
      },
      {
        heading: "3. Benefits and leave",
        bullets: [
          "Health, retirement, and other benefits; summary plan descriptions control.",
          "Paid time off, holidays, sick leave, and carryover rules.",
          "Family, medical, military, jury, voting, bereavement, and other leave.",
          "State and local paid-leave programs and required notices.",
          "Leave request, documentation, and return-to-work process.",
        ],
      },
      {
        heading: "4. Conduct and a respectful workplace",
        bullets: [
          "Professional standards, attendance, and stewardship of resources.",
          "Harassment, discrimination, and retaliation policy with reporting paths.",
          "Conflict-of-interest, gifts, and outside employment.",
          "Substance use, workplace violence, weapons, and visitor rules.",
          "Dress, remote work, and scheduling expectations.",
          "Progressive discipline and immediate-termination examples, reviewed by counsel.",
        ],
      },
      {
        heading: "5. Safety and emergencies",
        bullets: [
          "Injury reporting and workers' compensation process.",
          "Emergency evacuation, shelter, and communication procedures.",
          "Building access, keys, and after-hours work.",
          "Program-specific safety and mandated-reporting obligations.",
          "Travel safety and incident reporting.",
        ],
      },
      {
        heading: "6. Technology, data, and privacy",
        bullets: [
          "Acceptable use, passwords, MFA, devices, and personal accounts.",
          "Confidentiality of client, donor, personnel, and board information.",
          "Monitoring and privacy expectations, consistent with law.",
          "Records retention and litigation holds.",
          "Social media and media communications.",
        ],
      },
      {
        heading: "7. Complaints, acknowledgments, and revisions",
        bullets: [
          "How to raise a concern without fear of retaliation.",
          "Contact alternatives if the supervisor is involved.",
          "Investigation and confidentiality expectations.",
          "Receipt acknowledgment; the handbook is not a contract.",
          "Version control, effective date, and annual review owner.",
        ],
      },
    ],
  },
  {
    slug: "job-description-template",
    title: "Job Description Template",
    description:
      "A job description template covering purpose, essential duties, qualifications, supervision, classification, physical requirements, and approval.",
    category: "human-resources",
    format: "docx",
    version: "1.0",
    usageInstructions:
      "Write duties around actual work, distinguish essential functions from occasional tasks, and confirm exempt/non-exempt classification with counsel or a qualified HR professional. Keep the description current when the role changes.",
    previewText:
      "• Position and reporting information\n• Role summary and essential duties\n• Required and preferred qualifications\n• Physical demands and work environment\n• Classification, compensation, and approvals",
    blocks: [
      {
        heading: "Position information",
        table: {
          headers: ["Field", "Detail"],
          rows: [
            ["Job title", ""],
            ["Department / program", ""],
            ["Reports to", ""],
            ["Supervises", ""],
            ["Location / remote status", ""],
            ["Employment type", "Full-time / part-time / temporary"],
            ["FLSA status", "Exempt / non-exempt (confirm with counsel)"],
            ["Salary range", ""],
            ["Effective date", ""],
          ],
        },
      },
      {
        heading: "Role summary",
        paragraphs: [
          "Describe in two or three sentences why the role exists, what it is accountable for, and how it supports the mission. Avoid listing every task here.",
        ],
      },
      {
        heading: "Essential duties",
        table: {
          headers: ["Duty", "Approximate time", "Key result"],
          rows: [
            ["", "", ""],
            ["", "", ""],
            ["", "", ""],
            ["", "", ""],
          ],
        },
        paragraphs: [
          "List the functions that are fundamental to the role. Identify duties that require regular travel, evening hours, lifting, or other physical demands. Reasonable accommodations may be available.",
        ],
      },
      {
        heading: "Qualifications",
        table: {
          headers: ["Requirement", "Required / preferred", "How it will be assessed"],
          rows: [
            ["Education or equivalent experience", "", ""],
            ["Subject-matter knowledge", "", ""],
            ["Project or people management", "", ""],
            ["Communication and collaboration", "", ""],
            ["Technology and data skills", "", ""],
            ["Language or community knowledge", "", ""],
          ],
        },
      },
      {
        heading: "Work environment and physical demands",
        paragraphs: [
          "Describe the setting, schedule, travel, equipment, and physical requirements accurately. Do not include unnecessary requirements that could exclude qualified candidates. State whether the role is remote, hybrid, or on-site and whether vaccination or background checks apply.",
        ],
      },
      {
        heading: "Approval",
        table: {
          headers: ["Role", "Name", "Signature", "Date"],
          rows: [
            ["Hiring manager", "", "", ""],
            ["Executive director", "", "", ""],
            ["HR / finance review", "", "", ""],
          ],
        },
      },
    ],
  },
  {
    slug: "employee-evaluation-form",
    title: "Employee Evaluation Form",
    description:
      "A performance review form with goal results, competencies, strengths, development areas, employee comments, and a forward-looking development plan.",
    category: "human-resources",
    format: "docx",
    version: "1.0",
    usageInstructions:
      "Base ratings on documented examples, not impressions. Give the employee advance notice, a copy of the form, and a chance to respond. Separate performance coaching from compensation decisions unless your process explicitly links them.",
    previewText:
      "• Review period and role expectations\n• Goal results and competency ratings\n• Evidence-based strengths and gaps\n• Employee comments\n• Development plan and signatures",
    blocks: [
      {
        heading: "Review information",
        table: {
          headers: ["Field", "Detail"],
          rows: [
            ["Employee", ""],
            ["Job title", ""],
            ["Reviewer", ""],
            ["Review period", ""],
            ["Review date", ""],
            ["Prior review date", ""],
          ],
        },
      },
      {
        heading: "Goal results",
        table: {
          headers: ["Goal", "Result", "Rating", "Evidence"],
          rows: [
            ["", "", "Exceeded / Met / Partly met / Not met", ""],
            ["", "", "Exceeded / Met / Partly met / Not met", ""],
            ["", "", "Exceeded / Met / Partly met / Not met", ""],
          ],
        },
      },
      {
        heading: "Competencies",
        table: {
          headers: ["Competency", "Rating (1–5)", "Examples"],
          rows: [
            ["Job knowledge and quality", "", ""],
            ["Reliability and time management", "", ""],
            ["Communication and collaboration", "", ""],
            ["Problem solving and initiative", "", ""],
            ["Stewardship and mission alignment", "", ""],
            ["Supervision or leadership, if applicable", "", ""],
          ],
        },
      },
      {
        heading: "Summary and development plan",
        paragraphs: [
          "Strengths: ____________________________________________________________",
          "Areas for growth: ______________________________________________________",
          "Support or training requested: __________________________________________",
          "Goals for the next review period: _______________________________________",
          "Check-in dates: ________________________________________________________",
        ],
      },
      {
        heading: "Employee comments and acknowledgment",
        paragraphs: [
          "Employee comments (optional): ___________________________________________",
          "Employee signature: ______________________   Date: __________",
          "Reviewer signature: ______________________   Date: __________",
          "A signature acknowledges that the review was discussed, not necessarily agreement with every rating.",
        ],
      },
    ],
  },
  {
    slug: "employee-onboarding-checklist",
    title: "Employee Onboarding Checklist",
    description:
      "A pre-start, day-one, first-week, and 30/60/90-day onboarding checklist covering paperwork, access, training, supervision, and early feedback.",
    category: "human-resources",
    format: "docx",
    version: "1.0",
    usageInstructions:
      "Assign an owner and due date for every item. Complete payroll and eligibility paperwork before or on the first day as required, and avoid giving the new employee access before approvals are complete.",
    previewText:
      "• Offer, background checks, and payroll setup\n• Day-one welcome, tour, and access\n• First-week policies and role training\n• 30/60/90-day check-ins\n• Onboarding feedback and file closeout",
    blocks: [
      {
        heading: "Before the start date",
        checklist: [
          "Signed offer letter and required acknowledgments received.",
          "Background check or eligibility verification completed as applicable.",
          "Payroll, tax, benefits, and emergency-contact forms collected.",
          "Workspace, equipment, accounts, and phone prepared.",
          "Manager, buddy, and first-week schedule assigned.",
          "Team notified of start date and preferred introduction.",
          "Handbook and policy documents ready for review.",
        ],
      },
      {
        heading: "Day one",
        checklist: [
          "Welcome, tour, restrooms, exits, and emergency procedures.",
          "Mission, programs, and community introduction.",
          "Review schedule, pay, timekeeping, and expense process.",
          "Confirm equipment, accounts, and MFA setup.",
          "Review confidentiality, conflict, safety, and reporting policies.",
          "Introduce supervisor, buddy, and key colleagues.",
          "Set the first-week and 30-day goals.",
        ],
      },
      {
        heading: "First week",
        checklist: [
          "Complete required policy acknowledgments.",
          "Walk through the role's core systems and records.",
          "Observe a program, meeting, or service interaction where appropriate.",
          "Review confidentiality and data-handling rules with real examples.",
          "Confirm the employee knows how to ask for help and report a concern.",
          "Schedule a short end-of-week check-in.",
        ],
      },
      {
        heading: "30 / 60 / 90 days",
        table: {
          headers: ["Milestone", "Conversation focus", "Owner", "Date"],
          rows: [
            ["30 days", "Role clarity, training gaps, early questions", "Supervisor", ""],
            ["60 days", "Independence, relationships, first improvements", "Supervisor", ""],
            ["90 days", "Goal progress, development plan, retention risk", "Supervisor + HR", ""],
          ],
        },
      },
      {
        heading: "Closeout",
        checklist: [
          "Onboarding file complete and stored securely.",
          "Access and equipment confirmed.",
          "Development plan and next check-in scheduled.",
          "New employee feedback captured for improving onboarding.",
        ],
        paragraphs: [
          "This checklist is an educational template. Add legally required notices and state-specific requirements with qualified HR or legal review.",
        ],
      },
    ],
  },
];

export const humanResourcesDisclaimer = GENERAL_DISCLAIMER;
