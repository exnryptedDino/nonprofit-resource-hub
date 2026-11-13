import { GENERAL_DISCLAIMER, LEGAL_DISCLAIMER } from "./categories";
import type { DocumentSeed } from "./types";

export const operationsDocuments: DocumentSeed[] = [
  {
    slug: "standard-operating-procedure-template",
    title: "Standard Operating Procedure Template",
    description:
      "A repeatable SOP format with purpose, scope, roles, materials, step-by-step procedure, records, exceptions, safety notes, and revision history.",
    category: "operations",
    format: "docx",
    version: "1.0",
    usageInstructions:
      "Write the procedure with the people who do the work, then test it with someone unfamiliar with the task. Keep steps observable and specific. Review the SOP after an incident, a system change, or a staffing change.",
    previewText:
      "• Purpose, scope, and definitions\n• Roles and responsibilities\n• Materials and prerequisites\n• Numbered procedure and quality checks\n• Records, exceptions, safety, and revisions",
    blocks: [
      {
        heading: "Document control",
        table: {
          headers: ["Field", "Detail"],
          rows: [
            ["SOP number", ""],
            ["Title", ""],
            ["Owner", ""],
            ["Approved by", ""],
            ["Effective date", ""],
            ["Next review date", ""],
            ["Version", "1.0"],
          ],
        },
      },
      {
        heading: "1. Purpose and scope",
        paragraphs: [
          "State what this procedure ensures and where it applies. Identify the start and end of the process and any related procedures. Note what is explicitly out of scope.",
        ],
      },
      {
        heading: "2. Roles and responsibilities",
        table: {
          headers: ["Role", "Responsibility in this procedure"],
          rows: [
            ["", ""],
            ["", ""],
            ["", ""],
          ],
        },
      },
      {
        heading: "3. Materials and prerequisites",
        bullets: [
          "Systems, forms, keys, or equipment needed.",
          "Training or authorization required before starting.",
          "Safety equipment or privacy controls.",
          "Inputs that must be complete before step one.",
        ],
      },
      {
        heading: "4. Procedure",
        table: {
          headers: ["Step", "Action", "Who", "Quality check / record"],
          rows: [
            ["1", "", "", ""],
            ["2", "", "", ""],
            ["3", "", "", ""],
            ["4", "", "", ""],
            ["5", "", "", ""],
          ],
        },
      },
      {
        heading: "5. Records and exceptions",
        paragraphs: [
          "List the records created by this procedure, where they are stored, who can access them, and how long they are kept. Describe what to do when a step cannot be followed, who can approve an exception, and how the exception is documented.",
        ],
      },
      {
        heading: "6. Safety and revision history",
        table: {
          headers: ["Version", "Date", "Change", "Approved by"],
          rows: [
            ["1.0", "", "Initial procedure", ""],
            ["", "", "", ""],
          ],
        },
        paragraphs: [
          "Add any safety, privacy, or mandated-reporting requirements specific to this activity. This template is educational; adapt it to your operations and qualified advice.",
        ],
      },
    ],
  },
  {
    slug: "document-retention-policy",
    title: "Document Retention Policy",
    description:
      "A sample policy framework for retaining governance, financial, employment, program, grant, and technology records, with legal-hold and secure-destruction guidance.",
    category: "operations",
    format: "docx",
    version: "1.0",
    disclaimer: LEGAL_DISCLAIMER,
    usageInstructions:
      "Use this as a starting framework, not a definitive legal schedule. Retention periods depend on federal, state, funder, and accreditation requirements. Have counsel review the final policy and suspend destruction when litigation or an investigation is reasonably anticipated.",
    previewText:
      "• Purpose, scope, and responsibilities\n• Suggested retention categories\n• Grant and funder records\n• Legal holds and secure destruction\n• Annual review and acknowledgment",
    blocks: [
      {
        heading: "1. Purpose and scope",
        paragraphs: [
          "This policy establishes how [ORGANIZATION] identifies, stores, retains, and destroys records. It applies to paper and electronic records, including email, shared drives, databases, and third-party systems. It does not override a legal hold, subpoena, funder requirement, or applicable law.",
        ],
      },
      {
        heading: "2. Responsibilities",
        bullets: [
          "The board approves the policy and reviews it periodically.",
          "The executive director ensures staff and volunteers receive guidance.",
          "Records owners maintain the schedule for their areas.",
          "The finance lead coordinates financial and grant records.",
          "The technology lead ensures backups and access controls support retention.",
        ],
      },
      {
        heading: "3. Suggested retention framework",
        paragraphs: [
          "The periods below are examples for discussion. They are not universal legal requirements. Confirm each category against applicable federal and state law, funder agreements, insurance, and audit needs.",
        ],
        table: {
          headers: ["Record category", "Examples", "Suggested minimum", "Notes"],
          rows: [
            ["Governance", "Articles, bylaws, board minutes, resolutions", "Permanent", "Keep final versions and adoption records"],
            ["Federal tax", "Determination letter, Form 990-series returns, supporting records", "Permanent for returns; supporting records at least 3 years after filing", "Confirm current IRS guidance"],
            ["Finance", "General ledger, financial statements, audit reports", "7 years", "Coordinate with accountant and auditor"],
            ["Payments", "Invoices, receipts, reimbursement forms", "7 years", "Keep with the accounting period"],
            ["Payroll", "Payroll registers, tax filings, time records", "At least 7 years", "State and federal rules may differ"],
            ["Employment", "Personnel files, evaluations, leave records", "Duration of employment plus 7 years", "Restrict access; separate medical records"],
            ["Grants", "Applications, awards, reports, budgets, correspondence", "7 years after final report or closeout", "Follow funder requirement if longer"],
            ["Programs", "Intake, consent, case notes, incident reports", "Per program and legal requirement", "Keep only what is needed; protect sensitive data"],
            ["Insurance", "Policies, claims, certificates", "7 years after expiration", "Keep occurrence-based policies longer"],
            ["Technology", "Access logs, backup records, incident reports", "1–7 years depending on type", "Follow security and legal requirements"],
          ],
        },
      },
      {
        heading: "4. Legal holds",
        paragraphs: [
          "If litigation, an investigation, a subpoena, or a government inquiry is reasonably anticipated, suspend destruction of all potentially relevant records and notify the people who control them. Do not delete email, cloud files, or devices. Consult counsel before resuming destruction.",
        ],
      },
      {
        heading: "5. Storage, access, and destruction",
        checklist: [
          "Records are stored in approved systems with access limited by role.",
          "Sensitive records are encrypted or physically secured.",
          "Backups are included in the retention plan and tested.",
          "Paper records are shredded or securely destroyed when due.",
          "Electronic records are deleted from all systems, including shared drives and devices.",
          "Destruction is logged with date, record type, method, and approver.",
        ],
      },
      {
        heading: "6. Annual review and acknowledgment",
        paragraphs: [
          "The policy owner reviews the schedule annually and after a major legal, funder, or technology change. Staff and board members acknowledge the policy at onboarding and after material revisions.",
          "Name: ______________________   Role: ______________________   Date: __________",
        ],
      },
    ],
  },
  {
    slug: "incident-report-form",
    title: "Incident Report Form",
    description:
      "A form for recording who, what, when, where, immediate response, injuries, witnesses, notifications, and follow-up actions after a program or facility incident.",
    category: "operations",
    format: "docx",
    version: "1.0",
    disclaimer:
      "EDUCATIONAL FORM — Incident reporting, mandated reporting, privacy, and insurance obligations vary by state and program. Follow your organization's approved procedures and consult counsel or your insurer. Do not include unnecessary sensitive information.",
    usageInstructions:
      "Complete the form as soon as it is safe to do so. Record facts, not opinions or blame. Notify the designated supervisor and follow required reporting timelines. Store the form securely and share only with people who need it.",
    previewText:
      "• Date, time, location, and people involved\n• Factual description and immediate response\n• Injuries and medical care\n• Witnesses and notifications\n• Follow-up, corrective action, and signatures",
    blocks: [
      {
        heading: "Incident information",
        table: {
          headers: ["Field", "Detail"],
          rows: [
            ["Report number", ""],
            ["Date and time", ""],
            ["Location / program", ""],
            ["Reported by", ""],
            ["Role / contact", ""],
            ["Date report completed", ""],
          ],
        },
      },
      {
        heading: "People involved",
        table: {
          headers: ["Name", "Role (participant, staff, volunteer, visitor)", "Contact", "Injury?"],
          rows: [
            ["", "", "", "Yes / No"],
            ["", "", "", "Yes / No"],
            ["", "", "", "Yes / No"],
          ],
        },
      },
      {
        heading: "What happened",
        paragraphs: [
          "Describe the facts in chronological order: what happened, who was present, what was said or done, and how the incident ended. Avoid speculation about fault or intent. Continue on a separate page if needed.",
        ],
      },
      {
        heading: "Immediate response and medical care",
        table: {
          headers: ["Action taken", "By whom", "Time", "Notes"],
          rows: [
            ["First aid / emergency response", "", "", ""],
            ["Medical care or transport", "", "", ""],
            ["Area secured or equipment removed", "", "", ""],
            ["Family / guardian contacted", "", "", ""],
          ],
        },
      },
      {
        heading: "Witnesses and notifications",
        table: {
          headers: ["Name", "Contact", "Notified party", "Time / method"],
          rows: [
            ["", "", "Supervisor", ""],
            ["", "", "Executive director", ""],
            ["", "", "Insurer / counsel", ""],
            ["", "", "Regulator / mandated reporter", ""],
          ],
        },
      },
      {
        heading: "Follow-up and corrective action",
        paragraphs: [
          "Immediate corrective action: ______________________________________________",
          "Investigation owner and deadline: ________________________________________",
          "Policy, training, or facility change needed: ______________________________",
          "Prevention plan and completion date: _____________________________________",
        ],
      },
      {
        heading: "Signatures",
        paragraphs: [
          "Reporter: ______________________   Supervisor: ______________________   Date: __________",
          "This form is an internal record. Do not admit liability or promise payment. Follow the organization's insurance and legal notification requirements.",
        ],
      },
    ],
  },
  {
    slug: "inventory-tracking-spreadsheet",
    title: "Inventory Tracking Spreadsheet",
    description:
      "An inventory workbook for item, category, location, quantity, reorder point, unit value, condition, last count, and notes, with a summary sheet.",
    category: "operations",
    format: "xlsx",
    version: "1.0",
    disclaimer: GENERAL_DISCLAIMER,
    usageInstructions:
      "Count high-value or theft-sensitive items regularly and reconcile the sheet to physical stock. Do not store personal or sensitive data in the inventory file. Adjust the categories and reorder points to your programs.",
    previewText:
      "• Item, category, location, and quantity\n• Reorder point and unit value\n• Condition and last-count date\n• Total value formula\n• Category summary",
    sheets: [
      {
        name: "Inventory",
        columns: [
          { header: "Item", width: 30 },
          { header: "Category", width: 20 },
          { header: "Location", width: 22 },
          { header: "Quantity", width: 10, numFmt: '0' },
          { header: "Reorder point", width: 14, numFmt: '0' },
          { header: "Unit value", width: 14, numFmt: '"$"#,##0.00' },
          { header: "Total value", width: 14, numFmt: '"$"#,##0.00' },
          { header: "Condition", width: 16 },
          { header: "Last counted", width: 14 },
          { header: "Notes", width: 34 },
        ],
        rows: [
          ["Copy paper", "Office supplies", "Main closet", 12, 5, 6.5, "=D2*F2", "Good", "2026-11-12", "Replace sample rows"],
          ["First-aid kits", "Safety", "Front desk / van", 3, 2, 35, "=D3*F3", "Good", "2026-11-12", ""],
          ["Chromebooks", "Technology", "Lab cart", 15, 0, 250, "=D4*F4", "Good", "2026-11-12", "See IT asset inventory for serials"],
          ["", "", "", "", "", "", "", "", "", ""],
        ],
      },
      {
        name: "Summary",
        columns: [
          { header: "Category", width: 24 },
          { header: "Items", width: 12 },
          { header: "Quantity", width: 12 },
          { header: "Value", width: 16, numFmt: '"$"#,##0.00' },
          { header: "Needs reorder", width: 16 },
        ],
        rows: [
          ["Office supplies", 0, 0, 0, 0],
          ["Safety", 0, 0, 0, 0],
          ["Technology", 0, 0, 0, 0],
        ],
      },
    ],
  },
  {
    slug: "equipment-management-sheet",
    title: "Equipment Management Sheet",
    description:
      "An equipment register for asset ID, description, serial number, purchase and funding details, assignment, condition, maintenance, and disposal.",
    category: "operations",
    format: "xlsx",
    version: "1.0",
    disclaimer: GENERAL_DISCLAIMER,
    usageInstructions:
      "Tag equipment at purchase and record the funding source, especially for grants. Update assignment and condition at check-in and check-out. Follow the organization's capitalization and disposal policies.",
    previewText:
      "• Asset ID, description, and serial\n• Purchase cost, date, and funding source\n• Assignment and location\n• Maintenance and condition\n• Disposal and approval",
    sheets: [
      {
        name: "Equipment",
        columns: [
          { header: "Asset ID", width: 14 },
          { header: "Description", width: 30 },
          { header: "Make / model", width: 22 },
          { header: "Serial number", width: 22 },
          { header: "Purchase date", width: 14 },
          { header: "Cost", width: 14, numFmt: '"$"#,##0.00' },
          { header: "Funding source", width: 22 },
          { header: "Assigned to", width: 22 },
          { header: "Location", width: 22 },
          { header: "Condition", width: 14 },
          { header: "Last maintenance", width: 16 },
          { header: "Disposal / notes", width: 34 },
        ],
        rows: [
          ["EQ-001", "Laptop", "Dell Latitude", "[SERIAL]", "2026-01-15", 1200, "General operating", "[STAFF]", "Main office", "Good", "", "Replace sample rows"],
          ["EQ-002", "Projector", "Epson", "[SERIAL]", "2025-08-01", 650, "Program grant", "Program team", "Storage", "Good", "", ""],
          ["", "", "", "", "", "", "", "", "", "", "", ""],
        ],
      },
      {
        name: "Maintenance",
        columns: [
          { header: "Asset ID", width: 14 },
          { header: "Date", width: 14 },
          { header: "Service / repair", width: 34 },
          { header: "Vendor", width: 22 },
          { header: "Cost", width: 14, numFmt: '"$"#,##0.00' },
          { header: "Next due", width: 14 },
          { header: "Notes", width: 34 },
        ],
        rows: [
          ["", "", "", "", "", "", ""],
          ["", "", "", "", "", "", ""],
        ],
      },
    ],
  },
  {
    slug: "facility-inspection-checklist",
    title: "Facility Inspection Checklist",
    description:
      "A recurring inspection checklist for exits, fire safety, first aid, electrical hazards, accessibility, security, water, and program spaces.",
    category: "operations",
    format: "docx",
    version: "1.0",
    disclaimer:
      "EDUCATIONAL CHECKLIST — Building, fire, health, accessibility, and occupancy requirements vary by location and use. This checklist does not replace an inspection by a qualified professional or the authority having jurisdiction.",
    usageInstructions:
      "Inspect on a consistent schedule, record defects immediately, and assign a correction date. Do not block exits or use damaged equipment. Report serious hazards to the appropriate authority and insurer.",
    previewText:
      "• Exits, signage, and emergency lighting\n• Fire extinguishers and alarms\n• First aid and emergency supplies\n• Electrical, water, and fall hazards\n• Accessibility, security, and follow-up",
    blocks: [
      {
        heading: "Inspection information",
        table: {
          headers: ["Field", "Detail"],
          rows: [
            ["Building / site", ""],
            ["Date and time", ""],
            ["Inspector", ""],
            ["Inspection type", "Weekly / monthly / quarterly"],
            ["Weather / conditions", ""],
            ["Next inspection due", ""],
          ],
        },
      },
      {
        heading: "Exits and emergency egress",
        checklist: [
          "Exit doors open freely and are not blocked, locked, or chained.",
          "Exit signs are illuminated and visible.",
          "Emergency lighting works when tested.",
          "Stairs, handrails, and landings are clear and in good repair.",
          "Evacuation map is posted and current.",
          "Assembly area is known and accessible.",
        ],
      },
      {
        heading: "Fire safety",
        checklist: [
          "Fire extinguishers are present, charged, mounted, and inspected.",
          "Smoke and carbon-monoxide alarms are present and tested.",
          "Sprinkler heads and valves are unobstructed.",
          "Flammable materials are stored away from heat sources.",
          "Kitchen and electrical equipment are clean and undamaged.",
          "Fire department access is clear.",
        ],
      },
      {
        heading: "Health, first aid, and accessibility",
        checklist: [
          "First-aid kit is stocked and accessible to trained staff.",
          "AED, epinephrine, or other required supplies are available and current.",
          "Restrooms are clean, supplied, and accessible.",
          "Drinking water is available.",
          "Accessible parking, entrance, route, and restroom are unobstructed.",
          "Program spaces are free of obvious tripping, choking, or drowning hazards.",
        ],
      },
      {
        heading: "Electrical, water, and security",
        checklist: [
          "Cords are undamaged and not daisy-chained across walkways.",
          "Outlets and panels are accessible and not overloaded.",
          "No leaks, mold, or standing water are visible.",
          "Heating and cooling equipment is vented and clear.",
          "Doors, windows, and storage areas lock appropriately.",
          "Keys, access codes, and alarm users are current.",
          "Security cameras or exterior lighting work where installed.",
        ],
      },
      {
        heading: "Findings and corrective actions",
        table: {
          headers: ["Location", "Finding", "Severity", "Action / owner", "Due date", "Closed"],
          rows: [
            ["", "", "Low / medium / high", "", "", ""],
            ["", "", "Low / medium / high", "", "", ""],
            ["", "", "Low / medium / high", "", "", ""],
          ],
        },
        paragraphs: [
          "Inspector signature: ______________________   Date: __________",
          "Facilities owner: ________________________   Date: __________",
        ],
      },
    ],
  },
];
