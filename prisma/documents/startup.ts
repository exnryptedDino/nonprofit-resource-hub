import type { DocumentSeed } from "./types";

export const startupDocuments: DocumentSeed[] = [
  {
    slug: "nonprofit-startup-checklist",
    title: "Nonprofit Startup Checklist",
    description:
      "A sequenced checklist for testing the idea, incorporating, obtaining an EIN, preparing for federal exemption, and building the first governance and finance routines.",
    category: "startup-documents",
    format: "docx",
    version: "1.0",
    usageInstructions:
      "Work through the sections in order, but do not treat every item as a legal requirement. Check the state filing instructions, IRS guidance, and local rules that apply to your activities. Record the date and owner for each completed item.",
    previewText:
      "• Decide whether a new entity is necessary\n• Confirm name, mission, and state\n• Incorporate and adopt bylaws\n• Obtain an EIN and bank account\n• Prepare the 501(c)(3) application\n• Build the first budget and compliance calendar",
    blocks: [
      {
        heading: "1. Test the idea before filing",
        checklist: [
          "Describe the problem, the people affected, and the change you expect.",
          "Talk with people served, nearby organizations, and potential partners.",
          "Compare a new nonprofit with a fiscal sponsor, existing partner, or for-profit structure.",
          "Estimate three years of operating costs, including finance, insurance, and fundraising.",
          "Identify at least three realistic revenue sources.",
          "Recruit a working board with financial and community knowledge.",
        ],
      },
      {
        heading: "2. Prepare the legal foundation",
        checklist: [
          "Confirm the legal name is available in the state business registry.",
          "Search the USPTO trademark database and secure a matching domain.",
          "Choose the state of incorporation based on where you operate.",
          "Appoint a registered agent with a physical in-state address.",
          "Draft and file articles of incorporation with the state.",
          "Adopt bylaws, elect officers, and record the organizational meeting.",
          "Obtain an EIN from the IRS using the legal name.",
          "Open a bank account and require dual approval for large payments.",
        ],
      },
      {
        heading: "3. Build governance and financial controls",
        checklist: [
          "Adopt a conflict-of-interest policy and collect annual disclosures.",
          "Set the fiscal year and approve a startup budget.",
          "Create a chart of accounts that separates restricted funds.",
          "Define who can approve payments, sign contracts, and access banking.",
          "Set a board meeting calendar and keep minutes.",
          "Confirm directors-and-officers and general liability insurance needs.",
        ],
      },
      {
        heading: "4. Prepare federal recognition",
        checklist: [
          "Complete the Form 1023-EZ eligibility worksheet before choosing a form.",
          "Assemble articles, bylaws, EIN confirmation, board roster, and financial projections.",
          "Describe programs, beneficiaries, fundraising, and related activities accurately.",
          "File within the 27-month window if retroactive recognition matters.",
          "Save the determination letter and calendar annual Form 990-series filing.",
        ],
      },
      {
        heading: "5. Register and disclose where required",
        paragraphs: [
          "Registration is fact-specific. Review state charitable solicitation rules, state tax requirements, local licenses, and any professional or program-specific permits. Do not assume that a federal determination letter satisfies state filing or fundraising registration.",
        ],
        checklist: [
          "Check charitable solicitation registration in states where you solicit gifts.",
          "Check state income, sales, and property tax treatment.",
          "Confirm zoning, occupancy, and fire requirements for program space.",
          "Register for payroll taxes before the first employee is paid.",
          "Adopt a document retention schedule and a privacy practice for client data.",
        ],
      },
      {
        heading: "6. First 90 days after launch",
        table: {
          headers: ["Area", "First action", "Owner", "Due date"],
          rows: [
            ["Board", "Schedule orientation and first quarterly meeting", "", ""],
            ["Finance", "Produce the first budget-to-actual report", "Treasurer", ""],
            ["Compliance", "Build the annual filing calendar", "", ""],
            ["Programs", "Confirm intake, consent, and incident procedures", "", ""],
            ["Fundraising", "Thank every donor within the stated timeframe", "", ""],
            ["Technology", "Enable MFA and test a backup restore", "", ""],
          ],
        },
      },
    ],
  },
  {
    slug: "nonprofit-business-planning-worksheet",
    title: "Nonprofit Business Planning Worksheet",
    description:
      "A structured worksheet for describing the problem, operating model, beneficiaries, revenue assumptions, costs, risks, and first-year milestones of a new nonprofit.",
    category: "startup-documents",
    format: "docx",
    version: "1.0",
    usageInstructions:
      "Complete this worksheet with the founding board before building a detailed budget or grant application. Use evidence where possible, mark assumptions clearly, and revisit the plan after a pilot or major funding change.",
    previewText:
      "• Problem and community evidence\n• Participants and program model\n• Staffing, partners, and facilities\n• Revenue assumptions and full costs\n• Risks, milestones, and decision points",
    blocks: [
      {
        heading: "1. The problem and the people",
        paragraphs: [
          "Describe the problem in concrete terms. Avoid broad claims that cannot be supported. Explain who experiences the problem, how often, and what happens if it is not addressed.",
        ],
        table: {
          headers: ["Question", "Your answer", "Evidence or source"],
          rows: [
            ["What problem are we addressing?", "", ""],
            ["Who experiences it, and where?", "", ""],
            ["What are they currently doing about it?", "", ""],
            ["What would a successful change look like?", "", ""],
            ["What community assets already exist?", "", ""],
          ],
        },
      },
      {
        heading: "2. Program model",
        paragraphs: [
          "Describe the service, who delivers it, how often, where, and what participants receive. Include the pathway from first contact to completion.",
        ],
        table: {
          headers: ["Program element", "Description", "Who is responsible"],
          rows: [
            ["Eligibility and intake", "", ""],
            ["Core activity and dosage", "", ""],
            ["Staffing and volunteer roles", "", ""],
            ["Partners and referrals", "", ""],
            ["Outcomes and how we will measure them", "", ""],
          ],
        },
      },
      {
        heading: "3. Operating requirements",
        bullets: [
          "Space, utilities, insurance, and accessibility needs.",
          "Technology, equipment, licenses, and data protection.",
          "Recruitment, screening, training, and supervision.",
          "Transportation, translation, childcare, or other access supports.",
          "Legal, accounting, payroll, and fundraising capacity.",
        ],
      },
      {
        heading: "4. Revenue and cost assumptions",
        paragraphs: [
          "List each revenue source separately and label it confirmed, likely, or speculative. Do not count a pending grant as confirmed revenue. Show the full cost of the program, including shared administrative costs.",
        ],
        table: {
          headers: ["Item", "Year 1", "Year 2", "Basis / confidence"],
          rows: [
            ["Individual donations", "", "", ""],
            ["Grants and contracts", "", "", ""],
            ["Earned revenue", "", "", ""],
            ["Events and sponsorships", "", "", ""],
            ["Total revenue", "", "", ""],
            ["Program costs", "", "", ""],
            ["Administration and fundraising", "", "", ""],
            ["Total costs", "", "", ""],
          ],
        },
      },
      {
        heading: "5. Risks and decision points",
        table: {
          headers: ["Risk", "Early warning sign", "Mitigation", "Owner"],
          rows: [
            ["A major grant is delayed or declined", "", "", ""],
            ["Demand exceeds staff capacity", "", "", ""],
            ["A key volunteer or founder leaves", "", "", ""],
            ["Referral or partner commitment weakens", "", "", ""],
          ],
        },
      },
      {
        heading: "6. First-year milestones",
        checklist: [
          "Complete a pilot or small launch with a defined participant group.",
          "Collect baseline feedback and at least one outcome measure.",
          "Produce monthly financial reports the board can understand.",
          "Document at least one repeatable operating procedure.",
          "Decide whether to continue, change, or stop the program based on evidence.",
        ],
      },
    ],
  },
  {
    slug: "mission-and-vision-worksheet",
    title: "Mission and Vision Worksheet",
    description:
      "A facilitated worksheet for drafting a specific mission, a future-oriented vision, and decision criteria the board can use when choosing programs and partners.",
    category: "startup-documents",
    format: "docx",
    version: "1.0",
    usageInstructions:
      "Use this with the board and people served, not as a solo writing exercise. Draft several versions, test them against real decisions, and adopt the final language through a recorded board vote.",
    previewText:
      "• Mission versus vision versus legal purpose\n• Who is served and what changes\n• Plain-language drafting prompts\n• Decision test for programs and partners\n• Board adoption and review",
    blocks: [
      {
        heading: "Definitions",
        table: {
          headers: ["Term", "What it answers", "Example"],
          rows: [
            ["Mission", "What we do, for whom, and why now", "Improve third-grade reading for students in the Eastside neighborhood through trained tutors and family support."],
            ["Vision", "The future we want to help create", "Every child in the neighborhood reads at grade level and has a family and school community that supports them."],
            ["Legal purpose", "The broad exempt purpose in the articles and IRS filing", "To advance education by providing literacy instruction, family learning, and related charitable activities."],
            ["Values", "How we work and what we will not compromise", "Respect, transparency, community leadership, and evidence-informed practice."],
          ],
        },
      },
      {
        heading: "Drafting prompts",
        paragraphs: [
          "Answer each question in plain language. Then combine the answers into two or three candidate mission statements. Avoid jargon, acronyms, and claims that cannot be explained to a participant.",
        ],
        table: {
          headers: ["Prompt", "Your draft"],
          rows: [
            ["Who exactly do we serve?", ""],
            ["What change do we exist to produce?", ""],
            ["What do we do to contribute to that change?", ""],
            ["Why is this work needed now?", ""],
            ["What will we not do, even if funding is available?", ""],
          ],
        },
      },
      {
        heading: "Test the mission",
        checklist: [
          "Can a new board member explain it without reading a script?",
          "Does it name a population and a result rather than only an activity?",
          "Does it allow the board to say no to a poor-fit grant or partnership?",
          "Is it consistent with the articles and the IRS exempt purpose?",
          "Is it broad enough to survive a change in program method?",
          "Have people served confirmed that the language reflects their experience?",
        ],
      },
      {
        heading: "Decision rule",
        paragraphs: [
          "Write a short test the board will use for major opportunities: Does this advance our mission for the named population, and can we deliver it without undermining current commitments? Record the board's answer in the minutes when the rule is applied.",
        ],
      },
    ],
  },
  {
    slug: "articles-of-incorporation-planning-worksheet",
    title: "Articles of Incorporation Planning Worksheet",
    description:
      "A preparation worksheet for the legal name, registered agent, purpose, initial directors, dissolution language, and state-specific filing details needed before incorporation.",
    category: "startup-documents",
    format: "docx",
    version: "1.0",
    usageInstructions:
      "Use the current filing instructions from the state where you will incorporate. This worksheet organizes decisions; it is not a substitute for the state form or legal review.",
    previewText:
      "• Legal name and name availability\n• Registered agent and office\n• Charitable purpose and dissolution clause\n• Initial directors and incorporators\n• State filing checklist",
    blocks: [
      {
        heading: "1. Entity and name",
        table: {
          headers: ["Item", "Your answer", "Notes"],
          rows: [
            ["State of incorporation", "", "Usually where the organization operates"],
            ["Exact legal name", "", "Must match the state's availability rules"],
            ["Name reservation", "", "Check whether the state allows a hold"],
            ["Public/DBA name", "", "Separate registration may be required"],
            ["Domain and trademark checks", "", "A state filing does not grant trademark rights"],
          ],
        },
      },
      {
        heading: "2. Registered agent and office",
        table: {
          headers: ["Item", "Your answer", "Confirmation"],
          rows: [
            ["Registered agent name", "", "Must consent to serve"],
            ["Physical address in the state", "", "No P.O. box if prohibited"],
            ["Agent service or individual", "", "Confirm availability and fees"],
            ["Address for state mail", "", ""],
          ],
        },
      },
      {
        heading: "3. Purpose and dissolution",
        paragraphs: [
          "Write a purpose broad enough to permit the mission to grow but specific enough to show a lawful charitable purpose. Confirm the state and IRS instructions for the dissolution clause and any required federal tax language.",
        ],
        table: {
          headers: ["Provision", "Draft language", "Reviewed by"],
          rows: [
            ["Charitable purpose", "", ""],
            ["Prohibition on private inurement", "", ""],
            ["Dissolution / asset distribution", "", ""],
            ["Any state-required language", "", ""],
          ],
        },
      },
      {
        heading: "4. Initial directors",
        table: {
          headers: ["Name", "Role", "Address or contact", "Consent confirmed"],
          rows: [
            ["", "Director", "", ""],
            ["", "Director", "", ""],
            ["", "Director", "", ""],
          ],
        },
      },
      {
        heading: "5. Filing checklist",
        checklist: [
          "Current state form and instructions downloaded.",
          "Name availability confirmed and name reserved if needed.",
          "Registered agent consent obtained.",
          "Purpose and dissolution language reviewed.",
          "Initial directors or incorporators listed as required.",
          "Filing fee and expedited option budgeted.",
          "Board resolution authorizing the filing recorded.",
          "Stamped copy and file number saved.",
          "Organizational meeting scheduled.",
          "EIN application and bank account steps assigned.",
        ],
      },
    ],
  },
  {
    slug: "ein-application-preparation-checklist",
    title: "EIN Application Preparation Checklist",
    description:
      "A checklist of the legal name, responsible party, address, entity details, and records needed to apply directly for a free federal employer identification number.",
    category: "startup-documents",
    format: "docx",
    version: "1.0",
    usageInstructions:
      "Gather the state formation document first. Apply through the official IRS channel; this checklist is not Form SS-4 and does not establish tax-exempt status.",
    previewText:
      "• Confirm the legal name and formation date\n• Identify the responsible party\n• Gather address and entity details\n• Apply free through the IRS\n• Save the confirmation and update records",
    blocks: [
      {
        heading: "Before applying",
        checklist: [
          "Stamped articles or formation document received from the state.",
          "Legal name matches the state filing exactly.",
          "Responsible party identified; this must be a real person with authority.",
          "Organization's physical and mailing addresses confirmed.",
          "Entity type, formation state, and formation date available.",
          "Reason for applying selected (for example, banking, payroll, or exemption application).",
          "A secure place to save the confirmation identified.",
        ],
      },
      {
        heading: "Information worksheet",
        table: {
          headers: ["Field", "Your answer"],
          rows: [
            ["Legal name", ""],
            ["Trade or DBA name, if any", ""],
            ["Responsible party name and title", ""],
            ["Responsible party taxpayer ID (kept private)", ""],
            ["Mailing address", ""],
            ["Physical address", ""],
            ["State of formation", ""],
            ["Date of formation", ""],
            ["Entity type", ""],
            ["Reason for applying", ""],
          ],
        },
      },
      {
        heading: "After the EIN is issued",
        checklist: [
          "Save the CP 575 notice or online confirmation in the permanent records.",
          "Give the EIN to the bank and payroll provider only when required.",
          "Use the same legal name and EIN on the exemption application and annual returns.",
          "Update the IRS if the responsible party or address changes.",
          "Do not describe the organization as tax-exempt until the IRS recognizes it.",
          "Calendar annual filing obligations even in low-activity years.",
        ],
      },
      {
        heading: "Common errors to avoid",
        bullets: [
          "Paying a third-party website for a free IRS application.",
          "Applying before the state formation document is final.",
          "Using a Social Security number when an EIN is available.",
          "Treating an EIN as proof of 501(c)(3) status.",
          "Losing the only copy of the confirmation notice.",
        ],
      },
    ],
  },
  {
    slug: "501c3-application-preparation-checklist",
    title: "501(c)(3) Application Preparation Checklist",
    description:
      "A preparation checklist for the governance documents, program narrative, financial projections, filing choice, fee, and post-determination obligations involved in federal exemption.",
    category: "startup-documents",
    format: "docx",
    version: "1.0",
    usageInstructions:
      "Use the current IRS Form 1023 or 1023-EZ instructions. This is an educational preparation checklist, not an official application, and it does not guarantee exemption.",
    previewText:
      "• Confirm organizing documents and exempt purpose\n• Choose Form 1023 or 1023-EZ\n• Prepare program and financial narratives\n• File within the 27-month window\n• Calendar annual returns and state filings",
    blocks: [
      {
        heading: "1. Eligibility and structure",
        checklist: [
          "Articles and bylaws dedicate the organization to exempt purposes.",
          "Dissolution clause directs assets to another exempt purpose.",
          "Board governs the organization and can document its decisions.",
          "No part of net earnings benefits a private individual.",
          "Lobbying and political campaign activity will remain within legal limits.",
          "Form 1023-EZ eligibility worksheet completed if considering the EZ.",
        ],
      },
      {
        heading: "2. Governance documents",
        table: {
          headers: ["Document", "Ready?", "Notes"],
          rows: [
            ["Articles of incorporation", "", ""],
            ["Bylaws", "", ""],
            ["EIN confirmation", "", ""],
            ["Board roster and bios", "", ""],
            ["Conflict-of-interest policy", "", ""],
            ["Financial controls or delegation policy", "", ""],
            ["Program descriptions and budgets", "", ""],
          ],
        },
      },
      {
        heading: "3. Narrative and financial preparation",
        bullets: [
          "Explain what the organization does, who it serves, and how activities further the exempt purpose.",
          "Describe fundraising, fees, contracts, related entities, and any unusual activities.",
          "Show three years of realistic revenue and expense projections.",
          "Identify grants as pending or confirmed; do not overstate commitments.",
          "Explain any compensation, related-party transactions, or private benefit risk.",
        ],
      },
      {
        heading: "4. Filing and follow-up",
        checklist: [
          "Form selected and current instructions read.",
          "User fee confirmed on the IRS page.",
          "Application and attachments copied before submission.",
          "27-month retroactive filing window checked.",
          "IRS questions answered completely and promptly.",
          "Determination letter saved and Tax Exempt Organization Search checked.",
          "Annual Form 990-series obligation added to the compliance calendar.",
          "State charitable solicitation and tax registrations reviewed separately.",
        ],
      },
      {
        heading: "5. After recognition",
        paragraphs: [
          "Recognition is the start of an ongoing compliance routine. File the required annual return or notice, maintain records that support the return, report changes as required, and avoid activities that could jeopardize status.",
        ],
      },
    ],
  },
];
