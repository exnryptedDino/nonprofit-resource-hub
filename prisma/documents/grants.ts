import { GENERAL_DISCLAIMER } from "./categories";
import type { DocumentSeed } from "./types";

export const grantDocuments: DocumentSeed[] = [
  {
    slug: "grant-application-checklist",
    title: "Grant Application Checklist",
    description:
      "A checklist for confirming eligibility, gathering organizational documents, building the narrative and budget, obtaining approvals, and submitting a complete application.",
    category: "grant-applications",
    format: "docx",
    version: "1.0",
    usageInstructions:
      "Start with the funder's current guidelines and portal instructions. Assign one owner, track every attachment, and submit early enough to resolve technical problems. Do not reuse a narrative without checking fit and word limits.",
    previewText:
      "• Eligibility and fit screening\n• Organizational documents and registrations\n• Narrative, outcomes, and evaluation\n• Budget, match, and indirect costs\n• Approvals, submission, and follow-up",
    blocks: [
      {
        heading: "1. Eligibility and fit",
        checklist: [
          "Funder's current guidelines and deadline confirmed.",
          "Organization type, geography, and program eligibility confirmed.",
          "Required registrations, audits, or financial statements identified.",
          "Grant size and project period fit the funder's priorities.",
          "The work can be delivered without assuming an award.",
          "A decision owner and go/no-go date assigned.",
        ],
      },
      {
        heading: "2. Organizational documents",
        table: {
          headers: ["Document", "Status", "Owner", "Notes"],
          rows: [
            ["IRS determination letter", "", "", ""],
            ["EIN confirmation", "", "", ""],
            ["State registration / good standing", "", "", ""],
            ["Board roster and bios", "", "", ""],
            ["Audited or reviewed financials", "", "", ""],
            ["Current operating budget", "", "", ""],
            ["Insurance certificates", "", "", ""],
            ["Letters of support / MOUs", "", "", ""],
          ],
        },
      },
      {
        heading: "3. Narrative package",
        checklist: [
          "Need is supported by local data and community voice.",
          "Target population and eligibility are specific.",
          "Activities, dosage, staffing, and timeline are realistic.",
          "Outcomes are measurable and tied to the program.",
          "Evaluation method is proportionate and feasible.",
          "Organizational capacity and relevant experience are demonstrated.",
          "Sustainability is honest and does not promise unconfirmed funding.",
        ],
      },
      {
        heading: "4. Budget package",
        checklist: [
          "Every line maps to a narrative activity.",
          "Personnel costs include salary basis, fringe, and time allocation.",
          "Indirect costs follow the funder's rule and the organization's policy.",
          "Match or cost share is documented and allowable.",
          "Restricted and unrestricted funds are not double-counted.",
          "Budget totals match the application form and narrative.",
          "Finance or executive approval obtained.",
        ],
      },
      {
        heading: "5. Submission",
        checklist: [
          "All attachments named and uploaded per instructions.",
          "Word, page, and file-size limits checked.",
          "Required signatures and assurances completed.",
          "Portal confirmation and a full copy of the submission saved.",
          "Internal calendar created for decision date, reporting, and stewardship.",
        ],
      },
    ],
  },
  {
    slug: "grant-proposal-template",
    title: "Grant Proposal Template",
    description:
      "A proposal outline for the need, target population, program design, outcomes, evaluation, organizational capacity, sustainability, and budget narrative.",
    category: "grant-applications",
    format: "docx",
    version: "1.0",
    usageInstructions:
      "Use the funder's required headings and order. Replace every prompt with specific, verifiable information. Keep the narrative consistent with the budget and do not claim outcomes the program has not measured or cannot reasonably track.",
    previewText:
      "• Summary and funding request\n• Need and community evidence\n• Program design and timeline\n• Outcomes and evaluation\n• Capacity, sustainability, and budget narrative",
    blocks: [
      {
        heading: "Proposal summary",
        table: {
          headers: ["Field", "Response"],
          rows: [
            ["Organization legal name", ""],
            ["EIN", ""],
            ["Contact and title", ""],
            ["Program name", ""],
            ["Amount requested", ""],
            ["Project period", ""],
            ["Geographic area served", ""],
            ["Total program budget", ""],
          ],
        },
        paragraphs: [
          "In two or three sentences, state the problem, the intervention, who will benefit, the amount requested, and the change the funder is supporting.",
        ],
      },
      {
        heading: "Statement of need",
        paragraphs: [
          "Describe the need with local data, participant voice, and a clear explanation of the gap. Explain why this organization and this approach are well positioned to respond. Distinguish documented facts from assumptions and cite sources.",
        ],
      },
      {
        heading: "Program design",
        table: {
          headers: ["Component", "Description", "Who delivers it", "Frequency / duration"],
          rows: [
            ["Recruitment and intake", "", "", ""],
            ["Core services", "", "", ""],
            ["Supports and referrals", "", "", ""],
            ["Follow-up", "", "", ""],
          ],
        },
        paragraphs: [
          "Include a realistic timeline, staffing plan, partner roles, and the specific activities the grant will fund. Explain how the program is accessible to the people it is intended to serve.",
        ],
      },
      {
        heading: "Outcomes and evaluation",
        table: {
          headers: ["Outcome", "Indicator", "Data source", "Target", "Timing"],
          rows: [
            ["", "", "", "", ""],
            ["", "", "", "", ""],
            ["", "", "", "", ""],
          ],
        },
        paragraphs: [
          "Describe who collects data, how participants consent, how data are stored, and how results will be used. Do not promise a rigorous design the organization cannot staff.",
        ],
      },
      {
        heading: "Organizational capacity",
        bullets: [
          "Mission and relevant history.",
          "Governance and leadership experience.",
          "Financial management and compliance record.",
          "Cultural competence and community relationships.",
          "Relevant partnerships and referral pathways.",
          "Current programs and evidence of results.",
        ],
      },
      {
        heading: "Sustainability",
        paragraphs: [
          "Explain how the work will continue after the grant, without overstating future funding. Describe diversified revenue, earned income, public contracts, volunteer and in-kind support, and the plan if the requested funds are not renewed.",
        ],
      },
      {
        heading: "Budget narrative",
        table: {
          headers: ["Line item", "Calculation", "Request", "Other / match", "Total"],
          rows: [
            ["", "", "", "", ""],
            ["", "", "", "", ""],
            ["", "", "", "", ""],
            ["Total", "", "", "", ""],
          ],
        },
        paragraphs: [
          "Explain each line and how it supports the program. Follow the funder's rules for indirect costs, equipment, and unallowable expenses. This template is educational and does not replace the funder's forms.",
        ],
      },
    ],
  },
  {
    slug: "grant-budget-spreadsheet",
    title: "Grant Budget Spreadsheet",
    description:
      "A grant budget workbook with personnel, fringe, contractors, supplies, travel, equipment, indirect costs, match, and a budget narrative sheet.",
    category: "grant-applications",
    format: "xlsx",
    version: "1.0",
    disclaimer: GENERAL_DISCLAIMER,
    usageInstructions:
      "Follow the funder's budget categories and allowability rules. Enter rates and calculations transparently, confirm totals against the application, and document any match or in-kind contribution.",
    previewText:
      "• Personnel and fringe calculations\n• Contractors, supplies, travel, equipment\n• Indirect cost line\n• Match / cost share\n• Budget narrative and approvals",
    sheets: [
      {
        name: "Budget",
        columns: [
          { header: "Category", width: 22 },
          { header: "Line item", width: 32 },
          { header: "Basis / rate", width: 30 },
          { header: "Quantity", width: 10, numFmt: '0.00' },
          { header: "Unit cost", width: 14, numFmt: '"$"#,##0.00' },
          { header: "Request", width: 14, numFmt: '"$"#,##0' },
          { header: "Match / other", width: 14, numFmt: '"$"#,##0' },
          { header: "Total", width: 14, numFmt: '"$"#,##0' },
          { header: "Notes", width: 36 },
        ],
        rows: [
          ["Personnel", "Program coordinator", "0.50 FTE x $55,000", 0.5, 55000, "=D2*E2", 0, "=F2+G2", "Time and effort records required"],
          ["Personnel", "Program assistant", "0.75 FTE x $42,000", 0.75, 42000, "=D3*E3", 0, "=F3+G3", ""],
          ["Fringe", "Health and payroll benefits", "22% of personnel", 1, "=F2*0.22", "=D4*E4", 0, "=F4+G4", "Confirm actual fringe rate"],
          ["Contractors", "Evaluation consultant", "80 hours x $75", 80, 75, "=D5*E5", 0, "=F5+G5", "Scope and deliverables attached"],
          ["Supplies", "Program materials", "Per participant", 100, 25, "=D6*E6", 0, "=F6+G6", ""],
          ["Travel", "Local mileage", "Miles x rate", 1200, 0.67, "=D7*E7", 0, "=F7+G7", "Use current allowable rate"],
          ["Equipment", "Laptops", "Units x cost", 4, 1200, "=D8*E8", 0, "=F8+G8", "Check capitalization threshold"],
          ["Other", "Background checks", "Per volunteer", 25, 45, "=D9*E9", 0, "=F9+G9", ""],
          ["Indirect", "Administrative allocation", "10% of direct costs", 1, "=SUM(F2:F9)*0.1", "=D10*E10", 0, "=F10+G10", "Confirm funder policy"],
          ["Total", "Total budget", "", "", "", "=SUM(F2:F10)", "=SUM(G2:G10)", "=SUM(H2:H10)", ""],
        ],
      },
      {
        name: "Narrative",
        columns: [
          { header: "Budget line", width: 32 },
          { header: "What it pays for", width: 44 },
          { header: "How the amount was calculated", width: 40 },
          { header: "Why it is necessary", width: 40 },
        ],
        rows: [
          ["Program coordinator", "", "", ""],
          ["Program assistant", "", "", ""],
          ["Evaluation consultant", "", "", ""],
          ["Supplies", "", "", ""],
          ["Indirect", "", "", ""],
        ],
      },
    ],
  },
  {
    slug: "grant-tracking-spreadsheet",
    title: "Grant Tracking Spreadsheet",
    description:
      "A pipeline and award tracker for funder, program, request, decision date, status, award amount, restrictions, reports, and owner.",
    category: "grant-applications",
    format: "xlsx",
    version: "1.0",
    disclaimer: GENERAL_DISCLAIMER,
    usageInstructions:
      "Use one row per opportunity and update the status after every contact. Record report deadlines and restrictions at award, not after the first reminder. Restrict access to sensitive funder and financial information.",
    previewText:
      "• Prospect and application pipeline\n• Amount requested and awarded\n• Decision and report dates\n• Restrictions and owner\n• Status summary",
    sheets: [
      {
        name: "Pipeline",
        columns: [
          { header: "Opportunity", width: 30 },
          { header: "Funder", width: 26 },
          { header: "Program", width: 24 },
          { header: "Amount requested", width: 16, numFmt: '"$"#,##0' },
          { header: "Amount awarded", width: 16, numFmt: '"$"#,##0' },
          { header: "Deadline", width: 14 },
          { header: "Decision date", width: 14 },
          { header: "Status", width: 18 },
          { header: "Report due", width: 14 },
          { header: "Owner", width: 18 },
          { header: "Restrictions / notes", width: 40 },
        ],
        rows: [
          ["[Foundation program grant]", "[Foundation]", "After-school", 25000, 0, "", "", "Researching", "", "", "Confirm eligibility"],
          ["[County contract]", "[County]", "Family support", 60000, 0, "", "", "Preparing", "", "", "Reimbursement-based"],
          ["", "", "", "", "", "", "", "", "", "", ""],
          ["", "", "", "", "", "", "", "", "", "", ""],
        ],
      },
      {
        name: "Summary",
        columns: [
          { header: "Status", width: 22 },
          { header: "Count", width: 10 },
          { header: "Requested", width: 16, numFmt: '"$"#,##0' },
          { header: "Awarded", width: 16, numFmt: '"$"#,##0' },
        ],
        rows: [
          ["Researching", 0, 0, 0],
          ["Preparing", 0, 0, 0],
          ["Submitted", 0, 0, 0],
          ["Awarded", 0, 0, 0],
          ["Declined", 0, 0, 0],
        ],
      },
    ],
  },
  {
    slug: "grant-reporting-template",
    title: "Grant Reporting Template",
    description:
      "A grant report template for progress, outcomes, spending, challenges, participant stories, and required attachments.",
    category: "grant-applications",
    format: "docx",
    version: "1.0",
    usageInstructions:
      "Follow the funder's report form and period. Reconcile spending to the accounting records before writing the financial section, and use only consented, de-identified stories. Submit on time even if results are behind.",
    previewText:
      "• Grant and reporting period\n• Progress against activities and timeline\n• Outcomes and indicators\n• Spending against budget\n• Challenges, learning, and attachments",
    blocks: [
      {
        heading: "Report information",
        table: {
          headers: ["Field", "Detail"],
          rows: [
            ["Organization", ""],
            ["Grant / award name", ""],
            ["Award number", ""],
            ["Reporting period", ""],
            ["Report due date", ""],
            ["Prepared by", ""],
            ["Funder contact", ""],
          ],
        },
      },
      {
        heading: "Executive summary",
        paragraphs: [
          "Summarize what was funded, what was delivered, the most important result, and any material deviation from the plan. Keep this section short and consistent with the detail that follows.",
        ],
      },
      {
        heading: "Progress against activities",
        table: {
          headers: ["Planned activity", "Status", "Delivered this period", "Explanation of variance"],
          rows: [
            ["", "Completed / On track / Delayed / Not started", "", ""],
            ["", "Completed / On track / Delayed / Not started", "", ""],
            ["", "Completed / On track / Delayed / Not started", "", ""],
          ],
        },
      },
      {
        heading: "Outcomes",
        table: {
          headers: ["Outcome", "Indicator", "Target", "Actual", "Data source / notes"],
          rows: [
            ["", "", "", "", ""],
            ["", "", "", "", ""],
            ["", "", "", "", ""],
          ],
        },
        paragraphs: [
          "Explain any target that was not met. Do not substitute anecdotes for outcome data, and do not report participants as successes without evidence.",
        ],
      },
      {
        heading: "Financial report",
        table: {
          headers: ["Budget line", "Approved budget", "Spent this period", "Spent to date", "Remaining", "Explanation"],
          rows: [
            ["", "", "", "", "", ""],
            ["", "", "", "", "", ""],
            ["", "", "", "", "", ""],
            ["Total", "", "", "", "", ""],
          ],
        },
        paragraphs: [
          "Explain underspending, overspending, reallocations, and unspent funds. Confirm whether the funder requires a refund or written approval to carry funds forward.",
        ],
      },
      {
        heading: "Challenges, learning, and attachments",
        bullets: [
          "What did not go as planned, and what changed?",
          "What did the organization learn about delivery or reach?",
          "What support or flexibility would help the next period?",
          "Attachments: financial statement, receipts, participant data summary, photos with consent, evaluation report, and other required items.",
        ],
      },
    ],
  },
  {
    slug: "letter-of-inquiry-template",
    title: "Letter of Inquiry Template",
    description:
      "A concise letter of inquiry template introducing the organization, need, program, requested amount, outcomes, and fit with a funder's priorities.",
    category: "grant-applications",
    format: "docx",
    version: "1.0",
    usageInstructions:
      "Keep the letter to the funder's page limit, usually one or two pages. Personalize the fit paragraph, confirm the funder accepts unsolicited inquiries, and do not attach a full proposal unless invited.",
    previewText:
      "• Funder salutation and introduction\n• Community need and organizational fit\n• Program and requested support\n• Outcomes and evaluation\n• Contact and next step",
    blocks: [
      {
        heading: "Letter format",
        paragraphs: [
          "[DATE]",
          "[FUNDER CONTACT NAME AND TITLE]",
          "[FUNDER NAME AND ADDRESS]",
          "Dear [NAME]:",
          "[ORGANIZATION] respectfully requests [AMOUNT] to support [PROGRAM] for [PERIOD]. We are writing to inquire whether this request aligns with [FUNDER]'s [SPECIFIC PRIORITY].",
        ],
      },
      {
        heading: "The need",
        paragraphs: [
          "State the local need in one or two specific paragraphs. Include a current data point and a brief example of what the need looks like for the people you serve. Cite the source and avoid broad national statistics that do not describe your community.",
        ],
      },
      {
        heading: "The program and organizational fit",
        paragraphs: [
          "Describe the program, who it serves, how often, and what participants receive. Explain why [ORGANIZATION] is positioned to deliver it: relevant experience, community relationships, staff capacity, and partners. Connect the work directly to the funder's stated priorities.",
        ],
      },
      {
        heading: "Outcomes and use of funds",
        table: {
          headers: ["Outcome", "Indicator", "Target"],
          rows: [
            ["", "", ""],
            ["", "", ""],
          ],
        },
        paragraphs: [
          "Explain how the requested funds would be used at a high level: staff, program delivery, evaluation, or another allowable category. A detailed budget can follow if invited.",
        ],
      },
      {
        heading: "Closing",
        paragraphs: [
          "Thank the funder for its consideration. Offer to provide a full proposal, financial information, or a site visit. Include a named contact, email, phone, and organization website.",
          "Sincerely,",
          "[NAME], [TITLE], [ORGANIZATION]",
        ],
      },
    ],
  },
];
