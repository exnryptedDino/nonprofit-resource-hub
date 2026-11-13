import { FINANCE_DISCLAIMER } from "./categories";
import type { DocumentSeed } from "./types";

export const financeDocuments: DocumentSeed[] = [
  {
    slug: "annual-nonprofit-budget-spreadsheet",
    title: "Annual Nonprofit Budget Spreadsheet",
    description:
      "An annual budget workbook with program and administrative line items, monthly allocation, actual-to-date tracking, variance, and a restricted-funds schedule.",
    category: "finance-and-accounting",
    format: "xlsx",
    version: "1.0",
    disclaimer: FINANCE_DISCLAIMER,
    usageInstructions:
      "Replace the sample line items with your chart of accounts, enter confirmed and probable revenue separately, and connect the totals to the board-approved budget. Do not treat a balanced spreadsheet as proof that cash flow will work.",
    previewText:
      "• Budget by revenue and expense line\n• Monthly allocation formula\n• Actual and variance columns\n• Restricted-funds schedule\n• Board approval and reforecast fields",
    sheets: [
      {
        name: "Budget",
        columns: [
          { header: "Category", width: 24 },
          { header: "Line item", width: 34 },
          { header: "Annual budget", width: 16, numFmt: '"$"#,##0' },
          { header: "Monthly budget", width: 16, numFmt: '"$"#,##0' },
          { header: "Actual YTD", width: 16, numFmt: '"$"#,##0' },
          { header: "Variance", width: 16, numFmt: '"$"#,##0;[Red]-"$"#,##0' },
          { header: "Notes / basis", width: 40 },
        ],
        rows: [
          ["Revenue", "Individual donations", 80000, "=C2/12", 0, "=C2-E2", "Annual appeal and recurring gifts"],
          ["Revenue", "Foundation grants", 60000, "=C3/12", 0, "=C3-E3", "Confirmed awards only; list pending separately"],
          ["Revenue", "Government grants/contracts", 0, "=C4/12", 0, "=C4-E4", "Check reimbursement timing"],
          ["Revenue", "Program fees", 15000, "=C5/12", 0, "=C5-E5", "Fee policy and scholarships"],
          ["Revenue", "Events and sponsorships", 20000, "=C6/12", 0, "=C6-E6", "Net of direct event costs"],
          ["Revenue", "Total revenue", "=SUM(C2:C6)", "=SUM(D2:D6)", "=SUM(E2:E6)", "=C7-E7", ""],
          ["Program", "Program staff", 120000, "=C8/12", 0, "=C8-E8", "Salary plus benefits"],
          ["Program", "Program supplies", 18000, "=C9/12", 0, "=C9-E9", ""],
          ["Program", "Participant support", 12000, "=C10/12", 0, "=C10-E10", "Transportation, translation, childcare"],
          ["Operations", "Rent and utilities", 36000, "=C11/12", 0, "=C11-E11", "Allocate shared space"],
          ["Operations", "Insurance", 8000, "=C12/12", 0, "=C12-E12", ""],
          ["Operations", "Accounting and audit", 12000, "=C13/12", 0, "=C13-E13", ""],
          ["Operations", "Technology and software", 9000, "=C14/12", 0, "=C14-E14", ""],
          ["Fundraising", "Fundraising staff/contractors", 35000, "=C15/12", 0, "=C15-E15", ""],
          ["Fundraising", "Donor communications", 6000, "=C16/12", 0, "=C16-E16", ""],
          ["Expense", "Total expenses", "=SUM(C8:C16)", "=SUM(D8:D16)", "=SUM(E8:E16)", "=C17-E17", ""],
          ["Result", "Net surplus / (deficit)", "=C7-C17", "=D7-D17", "=E7-E17", "=C18-E18", "Target reserve contribution"],
          ["Reserve", "Operating reserve target", 90000, "", "", "", "Months of operating cost"],
        ],
      },
      {
        name: "Restricted funds",
        columns: [
          { header: "Award", width: 28 },
          { header: "Funder", width: 26 },
          { header: "Restriction", width: 34 },
          { header: "Award amount", width: 16, numFmt: '"$"#,##0' },
          { header: "Spent to date", width: 16, numFmt: '"$"#,##0' },
          { header: "Remaining", width: 16, numFmt: '"$"#,##0' },
          { header: "Period end", width: 14 },
          { header: "Report due", width: 14 },
        ],
        rows: [
          ["[Award name]", "[Funder]", "Purpose and time restriction", 50000, 0, "=D2-E2", "", ""],
          ["[Award name]", "[Funder]", "Purpose and time restriction", 25000, 0, "=D3-E3", "", ""],
        ],
      },
    ],
  },
  {
    slug: "monthly-budget-tracker",
    title: "Monthly Budget Tracker",
    description:
      "A twelve-month summary workbook for planned and actual revenue and expenses, net results, and a simple cash-flow reminder.",
    category: "finance-and-accounting",
    format: "xlsx",
    version: "1.0",
    disclaimer: FINANCE_DISCLAIMER,
    usageInstructions:
      "Enter the approved monthly plan and update actuals after the monthly close. Investigate material variances rather than only watching the bottom line, and check restricted cash separately.",
    previewText:
      "• Twelve-month planned vs. actual summary\n• Net revenue and expense formulas\n• Variance and notes columns\n• Cash watch fields\n• Monthly close checklist",
    sheets: [
      {
        name: "Monthly summary",
        columns: [
          { header: "Month", width: 16 },
          { header: "Planned revenue", width: 16, numFmt: '"$"#,##0' },
          { header: "Actual revenue", width: 16, numFmt: '"$"#,##0' },
          { header: "Planned expense", width: 16, numFmt: '"$"#,##0' },
          { header: "Actual expense", width: 16, numFmt: '"$"#,##0' },
          { header: "Net actual", width: 16, numFmt: '"$"#,##0;[Red]-"$"#,##0' },
          { header: "Variance", width: 16, numFmt: '"$"#,##0;[Red]-"$"#,##0' },
          { header: "Notes", width: 42 },
        ],
        rows: [
          ["January", 18000, 0, 20000, 0, "=C2-E2", "=F2-(B2-D2)", ""],
          ["February", 18000, 0, 20000, 0, "=C3-E3", "=F3-(B3-D3)", ""],
          ["March", 22000, 0, 21000, 0, "=C4-E4", "=F4-(B4-D4)", ""],
          ["April", 18000, 0, 20000, 0, "=C5-E5", "=F5-(B5-D5)", ""],
          ["May", 18000, 0, 20000, 0, "=C6-E6", "=F6-(B6-D6)", ""],
          ["June", 25000, 0, 22000, 0, "=C7-E7", "=F7-(B7-D7)", ""],
          ["July", 18000, 0, 20000, 0, "=C8-E8", "=F8-(B8-D8)", ""],
          ["August", 18000, 0, 20000, 0, "=C9-E9", "=F9-(B9-D9)", ""],
          ["September", 22000, 0, 21000, 0, "=C10-E10", "=F10-(B10-D10)", ""],
          ["October", 18000, 0, 20000, 0, "=C11-E11", "=F11-(B11-D11)", ""],
          ["November", 22000, 0, 21000, 0, "=C12-E12", "=F12-(B12-D12)", ""],
          ["December", 30000, 0, 22000, 0, "=C13-E13", "=F13-(B13-D13)", ""],
          ["Total", "=SUM(B2:B13)", "=SUM(C2:C13)", "=SUM(D2:D13)", "=SUM(E2:E13)", "=SUM(F2:F13)", "=SUM(G2:G13)", ""],
        ],
      },
      {
        name: "Cash watch",
        columns: [
          { header: "Item", width: 36 },
          { header: "Current month", width: 18, numFmt: '"$"#,##0' },
          { header: "Next month forecast", width: 18, numFmt: '"$"#,##0' },
          { header: "Notes", width: 44 },
        ],
        rows: [
          ["Unrestricted operating cash", 0, 0, "Exclude restricted balances"],
          ["Restricted cash", 0, 0, "Committed to funder purposes"],
          ["Accounts receivable", 0, 0, "Grants and reimbursements"],
          ["Accounts payable", 0, 0, "Obligations due"],
          ["Payroll due before next receipt", 0, 0, ""],
          ["Months of operating reserve", 0, 0, "Target defined by board policy"],
        ],
      },
    ],
  },
  {
    slug: "income-and-expense-tracker",
    title: "Income and Expense Tracker",
    description:
      "A transaction-level workbook for recording date, type, category, amount, payment method, restriction status, documentation, and notes.",
    category: "finance-and-accounting",
    format: "xlsx",
    version: "1.0",
    disclaimer: FINANCE_DISCLAIMER,
    usageInstructions:
      "Use this as a temporary or supplemental record, not a substitute for double-entry accounting. Reconcile it to the bank and general ledger monthly. Keep receipts and approvals with the transaction.",
    previewText:
      "• Date, type, category, and description\n• Amount and payment method\n• Restricted-fund flag\n• Receipt and approval status\n• Monthly reconciliation reminder",
    sheets: [
      {
        name: "Transactions",
        columns: [
          { header: "Date", width: 13 },
          { header: "Type", width: 12 },
          { header: "Category", width: 24 },
          { header: "Description", width: 40 },
          { header: "Amount", width: 14, numFmt: '"$"#,##0.00' },
          { header: "Payment method", width: 18 },
          { header: "Restricted?", width: 12 },
          { header: "Receipt / approval", width: 20 },
          { header: "Notes", width: 34 },
        ],
        rows: [
          ["2026-11-01", "Income", "Individual donations", "Sample recurring gift", 250, "Bank transfer", "No", "Receipt issued", "Replace sample rows"],
          ["2026-11-02", "Expense", "Program supplies", "Sample classroom materials", 84.5, "Card", "No", "Receipt filed", ""],
          ["2026-11-05", "Expense", "Rent", "Sample monthly rent", 3000, "ACH", "No", "Invoice approved", ""],
          ["", "", "", "", "", "", "", "", ""],
          ["", "", "", "", "", "", "", "", ""],
          ["", "", "", "", "", "", "", "", ""],
        ],
      },
      {
        name: "Monthly totals",
        columns: [
          { header: "Month", width: 14 },
          { header: "Total income", width: 16, numFmt: '"$"#,##0' },
          { header: "Total expense", width: 16, numFmt: '"$"#,##0' },
          { header: "Net", width: 16, numFmt: '"$"#,##0;[Red]-"$"#,##0' },
          { header: "Bank reconciled?", width: 18 },
          { header: "Notes", width: 40 },
        ],
        rows: [
          ["January", 0, 0, "=B2-C2", "No", ""],
          ["February", 0, 0, "=B3-C3", "No", ""],
          ["March", 0, 0, "=B4-C4", "No", ""],
        ],
      },
    ],
  },
  {
    slug: "donation-tracking-spreadsheet",
    title: "Donation Tracking Spreadsheet",
    description:
      "A donor and gift log for amount, method, campaign, restriction, acknowledgment, and receipt status, with a simple annual summary.",
    category: "finance-and-accounting",
    format: "xlsx",
    version: "1.0",
    disclaimer: FINANCE_DISCLAIMER,
    usageInstructions:
      "Record gifts promptly, reconcile deposits to the accounting system, and send required acknowledgments. Protect donor data: restrict access, avoid unnecessary personal information, and follow the organization's privacy and retention policies.",
    previewText:
      "• Donor and gift entry fields\n• Campaign and restriction tracking\n• Acknowledgment and receipt status\n• Gift summary by campaign\n• Privacy and reconciliation reminder",
    sheets: [
      {
        name: "Gifts",
        columns: [
          { header: "Date", width: 13 },
          { header: "Donor name", width: 26 },
          { header: "Amount", width: 14, numFmt: '"$"#,##0.00' },
          { header: "Method", width: 16 },
          { header: "Campaign", width: 22 },
          { header: "Restricted purpose", width: 26 },
          { header: "Acknowledged", width: 14 },
          { header: "Receipt sent", width: 14 },
          { header: "Notes", width: 30 },
        ],
        rows: [
          ["2026-11-01", "Sample Donor", 250, "Online", "Annual fund", "", "Yes", "Yes", "Replace sample rows"],
          ["2026-11-03", "Sample Family Foundation", 5000, "Check", "Program expansion", "After-school program", "Yes", "Yes", "Grant agreement on file"],
          ["", "", "", "", "", "", "", "", ""],
          ["", "", "", "", "", "", "", "", ""],
        ],
      },
      {
        name: "Summary",
        columns: [
          { header: "Campaign", width: 28 },
          { header: "Gifts recorded", width: 16, numFmt: '"$"#,##0' },
          { header: "Restricted amount", width: 18, numFmt: '"$"#,##0' },
          { header: "Unrestricted amount", width: 18, numFmt: '"$"#,##0' },
          { header: "Notes", width: 34 },
        ],
        rows: [
          ["Annual fund", 0, 0, "=B2-C2", ""],
          ["Program expansion", 0, 0, "=B3-C3", ""],
          ["Events", 0, 0, "=B4-C4", ""],
        ],
      },
    ],
  },
  {
    slug: "reimbursement-form",
    title: "Reimbursement Form",
    description:
      "A reimbursement request form with business purpose, expense detail, receipt checklist, approval, and payment record for staff and authorized volunteers.",
    category: "finance-and-accounting",
    format: "docx",
    version: "1.0",
    usageInstructions:
      "Require a receipt and a clear business purpose for every expense. Follow the organization's reimbursement policy and approval limits. Do not use this form to pay compensation or to reimburse personal expenses without documentation.",
    previewText:
      "• Requester and payment details\n• Date, vendor, amount, and purpose\n• Receipt and mileage documentation\n• Manager and finance approval\n• Payment record and policy acknowledgment",
    blocks: [
      {
        heading: "Requester information",
        table: {
          headers: ["Field", "Response"],
          rows: [
            ["Name", ""],
            ["Role / department", ""],
            ["Date submitted", ""],
            ["Payment method requested", "Direct deposit / check"],
            ["Mailing address or deposit confirmation", ""],
          ],
        },
      },
      {
        heading: "Expense detail",
        table: {
          headers: ["Date", "Vendor / payee", "Description and business purpose", "Amount", "Receipt attached"],
          rows: [
            ["", "", "", "", "Yes / No"],
            ["", "", "", "", "Yes / No"],
            ["", "", "", "", "Yes / No"],
            ["", "", "Total", "", ""],
          ],
        },
      },
      {
        heading: "Mileage (if applicable)",
        table: {
          headers: ["Date", "From", "To", "Miles", "Rate", "Amount"],
          rows: [
            ["", "", "", "", "", ""],
            ["", "", "", "", "Total", ""],
          ],
        },
      },
      {
        heading: "Certification",
        paragraphs: [
          "I certify that these expenses were incurred for authorized organization business, that the amounts are accurate, and that the attached documentation is complete. I understand that personal or unsupported expenses will not be reimbursed.",
          "Requester signature: ______________________   Date: __________",
        ],
      },
      {
        heading: "Approval and payment",
        table: {
          headers: ["Step", "Name", "Decision", "Date"],
          rows: [
            ["Supervisor approval", "", "Approved / Denied", ""],
            ["Finance review", "", "Approved / Denied", ""],
            ["Payment recorded", "", "Amount / method", ""],
          ],
        },
        paragraphs: [
          "Approver notes: ____________________________________________________________",
        ],
      },
    ],
  },
  {
    slug: "financial-reporting-template",
    title: "Financial Reporting Template",
    description:
      "A board financial package outline covering the balance sheet, statement of activities, budget variance, restricted funds, cash flow, and key questions.",
    category: "finance-and-accounting",
    format: "docx",
    version: "1.0",
    usageInstructions:
      "Attach the actual accounting reports and use this document as the narrative cover. Explain material variances, liquidity risks, restricted balances, and decisions the board needs to make. Do not hide bad news in a footnote.",
    previewText:
      "• Period, basis, and summary\n• Balance sheet and liquidity\n• Revenue and expense variance\n• Restricted funds and reserves\n• Board questions and decisions",
    blocks: [
      {
        heading: "Report header",
        table: {
          headers: ["Field", "Entry"],
          rows: [
            ["Organization", ""],
            ["Period", ""],
            ["Prepared by", ""],
            ["Date prepared", ""],
            ["Board meeting date", ""],
            ["Basis of accounting", "Accrual / cash / other"],
          ],
        },
      },
      {
        heading: "Executive financial summary",
        paragraphs: [
          "Summarize the financial position in plain language: cash available, revenue and expense results, major variances, restricted balances, and the most significant risk or decision. Write this section last, after reviewing the statements.",
        ],
      },
      {
        heading: "Statement of financial position",
        table: {
          headers: ["Item", "Current period", "Prior period", "Change", "Explanation"],
          rows: [
            ["Cash and equivalents", "", "", "", ""],
            ["Receivables", "", "", "", ""],
            ["Other assets", "", "", "", ""],
            ["Total assets", "", "", "", ""],
            ["Accounts payable", "", "", "", ""],
            ["Debt and leases", "", "", "", ""],
            ["Net assets without donor restrictions", "", "", "", ""],
            ["Net assets with donor restrictions", "", "", "", ""],
          ],
        },
      },
      {
        heading: "Statement of activities and variance",
        table: {
          headers: ["Line", "Actual", "Budget", "Variance", "Explanation"],
          rows: [
            ["Total revenue", "", "", "", ""],
            ["Program expenses", "", "", "", ""],
            ["Management and general", "", "", "", ""],
            ["Fundraising", "", "", "", ""],
            ["Net result", "", "", "", ""],
          ],
        },
      },
      {
        heading: "Restricted funds and reserves",
        table: {
          headers: ["Fund", "Balance", "Spent this period", "Remaining", "Report due"],
          rows: [
            ["", "", "", "", ""],
            ["", "", "", "", ""],
          ],
        },
        paragraphs: [
          "Explain any underspending, overspending, or unspent award balances. Confirm whether unused funds must be returned or require written approval to carry forward.",
        ],
      },
      {
        heading: "Questions for the board",
        checklist: [
          "Is cash sufficient for the next [NUMBER] months, including restricted commitments?",
          "Are material variances understood and corrected or reforecast?",
          "Are restricted funds being spent on time and for allowed purposes?",
          "Is the reserve within the board's policy target?",
          "Does the board need to approve a budget modification, financing, or cost reduction?",
        ],
      },
    ],
  },
  {
    slug: "internal-financial-controls-checklist",
    title: "Internal Financial Controls Checklist",
    description:
      "A practical review checklist for cash, payments, payroll, reconciliations, credit cards, vendors, board oversight, and fraud reporting.",
    category: "finance-and-accounting",
    format: "docx",
    version: "1.0",
    usageInstructions:
      "Use this with the finance committee or treasurer at least annually. Mark each control as in place, partial, or missing; document compensating controls where duties cannot be fully separated in a small team.",
    previewText:
      "• Bank access, approvals, and dual control\n• Reconciliations and cash handling\n• Payroll, credit cards, and vendors\n• Board review and whistleblowing\n• Exception and remediation log",
    blocks: [
      {
        heading: "Banking and cash",
        checklist: [
          "Online banking users are limited and reviewed.",
          "MFA is enabled for banking and payment accounts.",
          "Bank reconciliations are prepared monthly.",
          "A person independent of disbursement reviews the reconciliation.",
          "Deposits are logged, dual-controlled where practical, and made promptly.",
          "Unused checks, stamps, and cash are secured.",
          "Former staff and volunteers lose bank access immediately.",
        ],
      },
      {
        heading: "Payments and purchasing",
        checklist: [
          "Every payment has an invoice or contract and a documented business purpose.",
          "Approval limits are written and followed.",
          "Large or unusual payments require a second approver.",
          "New vendors and bank-detail changes are independently verified.",
          "Duplicate payments and stale checks are reviewed.",
          "Payments to directors or related parties follow the conflict policy.",
        ],
      },
      {
        heading: "Payroll and contractors",
        checklist: [
          "Worker classification is reviewed before the first payment.",
          "Time records support wages and overtime.",
          "Payroll reports reconcile to the general ledger.",
          "Payroll tax deposits and filings are calendared.",
          "Contractors provide a W-9 and receive the correct form.",
          "Reimbursements require receipts and approval.",
        ],
      },
      {
        heading: "Credit cards and expense claims",
        checklist: [
          "Each cardholder has a written limit and acceptable-use policy.",
          "Statements are reviewed by someone other than the cardholder.",
          "Receipts are required for every charge.",
          "Personal charges are prohibited and corrected promptly.",
          "Subscriptions and recurring charges are reviewed for duplicates.",
        ],
      },
      {
        heading: "Board oversight and reporting",
        checklist: [
          "The board approves the annual budget.",
          "The board receives financial statements at least quarterly, preferably monthly.",
          "The finance committee reviews reconciliations and significant variances.",
          "The board reviews audit or review findings and management responses.",
          "A confidential concern-reporting path exists and is communicated.",
          "The organization has a documented response when a control fails.",
        ],
      },
      {
        heading: "Review log",
        table: {
          headers: ["Control area", "Status", "Gap / exception", "Owner", "Remediation date"],
          rows: [
            ["", "", "", "", ""],
            ["", "", "", "", ""],
            ["", "", "", "", ""],
          ],
        },
      },
    ],
  },
];
