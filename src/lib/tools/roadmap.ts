import { assertOneOf } from "./inputs";

export type StartupQuestionKey =
  | "entityStatus"
  | "hasBoard"
  | "hasBylaws"
  | "hasEin"
  | "hasBankAccount"
  | "hasBudget"
  | "exemption"
  | "fundraising"
  | "staff"
  | "volunteers"
  | "space"
  | "data";

export type StartupAnswers = Record<StartupQuestionKey, string>;

type QuestionOption = { value: string; label: string };

export type StartupQuestion = {
  key: StartupQuestionKey;
  label: string;
  help: string;
  options: readonly QuestionOption[];
};

const yesNo: readonly QuestionOption[] = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

export const STARTUP_QUESTIONS: readonly StartupQuestion[] = [
  {
    key: "entityStatus",
    label: "Where are you in forming the organization?",
    help: "This changes which legal and filing tasks appear first.",
    options: [
      { value: "idea", label: "I have an idea and no legal entity" },
      { value: "forming", label: "I am forming a nonprofit corporation" },
      { value: "incorporated", label: "The nonprofit corporation is already filed" },
    ],
  },
  {
    key: "hasBoard",
    label: "Do you have an initial board of directors?",
    help: "Most nonprofit corporations need a board before or soon after filing.",
    options: yesNo,
  },
  {
    key: "hasBylaws",
    label: "Have you adopted bylaws?",
    help: "Bylaws set board structure, meetings, voting, and officer roles.",
    options: yesNo,
  },
  {
    key: "hasEin",
    label: "Do you have an employer identification number (EIN)?",
    help: "An EIN is the federal tax ID used for banking, payroll, and filings.",
    options: yesNo,
  },
  {
    key: "hasBankAccount",
    label: "Do you have a dedicated bank account?",
    help: "Separate finances are a basic control and a common funder requirement.",
    options: yesNo,
  },
  {
    key: "hasBudget",
    label: "Have you approved a first-year budget?",
    help: "A board-approved budget anchors spending and fundraising targets.",
    options: yesNo,
  },
  {
    key: "exemption",
    label: "Where are you with 501(c)(3) exemption?",
    help: "Choose the answer that best matches your current status.",
    options: [
      { value: "not-started", label: "Not started" },
      { value: "preparing", label: "Preparing an application" },
      { value: "approved", label: "Approved by the IRS" },
      { value: "not-seeking", label: "Not seeking federal exemption now" },
    ],
  },
  {
    key: "fundraising",
    label: "What is your fundraising status?",
    help: "Solicitation rules and registration duties depend on where and how you ask.",
    options: [
      { value: "none", label: "Not fundraising yet" },
      { value: "planning", label: "Planning a campaign or appeals" },
      { value: "active", label: "Actively fundraising" },
    ],
  },
  {
    key: "staff",
    label: "Will you have employees?",
    help: "Employees add payroll, withholding, insurance, and handbook duties.",
    options: [
      { value: "none", label: "No employees planned" },
      { value: "planned", label: "Planning to hire" },
      { value: "current", label: "Already employing staff" },
    ],
  },
  {
    key: "volunteers",
    label: "Will you involve volunteers?",
    help: "Volunteer roles need screening, boundaries, and supervision.",
    options: [
      { value: "none", label: "No volunteers planned" },
      { value: "planned", label: "Planning volunteer roles" },
      { value: "current", label: "Already working with volunteers" },
    ],
  },
  {
    key: "space",
    label: "What kind of space will you use?",
    help: "A lease or home office can add zoning, insurance, and access questions.",
    options: [
      { value: "none", label: "No dedicated space" },
      { value: "home", label: "Home office or remote" },
      { value: "leased", label: "Leased or borrowed space" },
    ],
  },
  {
    key: "data",
    label: "What kind of information will you handle?",
    help: "The answer sets the baseline for privacy, access, and backup steps.",
    options: [
      { value: "none", label: "Little or no personal data" },
      { value: "basic", label: "Contact and donor information" },
      { value: "sensitive", label: "Sensitive participant or health information" },
    ],
  },
];

export type RoadmapPriority = "now" | "next" | "later";

export const PRIORITY_LABELS: Record<RoadmapPriority, string> = {
  now: "Do now",
  next: "Next",
  later: "Later",
};

export type RoadmapItem = {
  id: string;
  title: string;
  detail: string;
  priority: RoadmapPriority;
  done: boolean;
};

export type RoadmapSection = {
  id: string;
  title: string;
  description: string;
  items: RoadmapItem[];
};

export type RoadmapResult = {
  sections: RoadmapSection[];
  total: number;
  completed: number;
  progressPercent: number;
};

function section(
  id: string,
  title: string,
  description: string,
  items: RoadmapItem[],
): RoadmapSection {
  return { id, title, description, items };
}

function item(
  id: string,
  title: string,
  detail: string,
  priority: RoadmapPriority,
  done = false,
): RoadmapItem {
  return { id, title, detail, priority, done };
}

export function emptyStartupAnswers(): StartupAnswers {
  return {
    entityStatus: "",
    hasBoard: "",
    hasBylaws: "",
    hasEin: "",
    hasBankAccount: "",
    hasBudget: "",
    exemption: "",
    fundraising: "",
    staff: "",
    volunteers: "",
    space: "",
    data: "",
  };
}

export function isStartupAnswersComplete(answers: StartupAnswers): boolean {
  return STARTUP_QUESTIONS.every((question) => answers[question.key] !== "");
}

export function generateStartupRoadmap(answers: StartupAnswers): RoadmapResult {
  for (const question of STARTUP_QUESTIONS) {
    assertOneOf(
      answers[question.key],
      question.options.map((option) => option.value),
      question.label,
    );
  }

  const legal: RoadmapItem[] = [];
  if (answers.entityStatus === "idea") {
    legal.push(
      item(
        "legal-structure",
        "Choose and validate a legal structure",
        "Compare a nonprofit corporation, fiscal sponsorship, and a less formal structure. Confirm the choice with a lawyer or an experienced advisor before filing.",
        "now",
      ),
    );
  } else if (answers.entityStatus === "forming") {
    legal.push(
      item(
        "legal-formation",
        "Finish the formation filing",
        "File the articles of incorporation with the correct state office, pay the current fee, and save a stamped copy with the organizing minutes.",
        "now",
      ),
    );
  } else {
    legal.push(
      item(
        "legal-records",
        "Keep formation records together",
        "Store the filed articles, approved bylaws, initial board minutes, and state confirmation in one secure location.",
        "now",
      ),
    );
  }

  legal.push(
    item(
      "legal-bylaws",
      "Adopt and follow bylaws",
      "Confirm quorum, voting, officer roles, meeting notice, conflict rules, and how bylaws can be amended.",
      answers.hasBylaws === "yes" ? "next" : "now",
      answers.hasBylaws === "yes",
    ),
    item(
      "legal-ein",
      "Obtain an employer identification number",
      "Apply directly with the IRS and keep the confirmation notice with the formation records. Never use a Social Security number as the organization's tax ID.",
      answers.hasEin === "yes" ? "next" : "now",
      answers.hasEin === "yes",
    ),
  );

  if (answers.exemption === "approved") {
    legal.push(
      item(
        "legal-exemption-maintain",
        "Put exemption maintenance on the calendar",
        "Track the annual Form 990-series return, state registration renewals, and any conditions in the IRS determination letter.",
        "now",
        true,
      ),
    );
  } else if (answers.exemption === "not-seeking") {
    legal.push(
      item(
        "legal-exemption-decision",
        "Document the exemption decision",
        "Record why the organization is not seeking federal exemption now, and revisit the decision before accepting tax-deductible gifts or applying for nonprofit-only funding.",
        "next",
      ),
    );
  } else {
    legal.push(
      item(
        "legal-exemption",
        answers.exemption === "preparing"
          ? "Finish the exemption application"
          : "Review the exemption path",
        "Check current Form 1023 or 1023-EZ eligibility, assemble the required governing documents and financial information, and keep a copy of everything submitted.",
        answers.exemption === "preparing" ? "now" : "next",
      ),
    );
  }

  if (answers.entityStatus !== "idea" || answers.fundraising !== "none") {
    legal.push(
      item(
        "legal-solicitation",
        "Check state charitable solicitation rules",
        "Before asking for donations in a state, confirm registration or exemption requirements with that state's charity regulator. Rules differ by state and by activity.",
        answers.fundraising === "active" ? "now" : "next",
      ),
    );
  }

  const governance: RoadmapItem[] = [
    item(
      "governance-board",
      "Seat an active board",
      "Recruit directors with the skills and independence the organization needs. Record appointments and terms in the board minutes.",
      answers.hasBoard === "yes" ? "next" : "now",
      answers.hasBoard === "yes",
    ),
    item(
      "governance-conflict",
      "Adopt a conflict-of-interest policy",
      "Require annual disclosures, recusal from conflicted decisions, and written minutes that document the recusal.",
      "now",
    ),
    item(
      "governance-calendar",
      "Set a board meeting and minutes routine",
      "Schedule meetings for the year, send materials in advance, and record decisions, votes, and follow-up owners.",
      "next",
    ),
  ];

  const money: RoadmapItem[] = [
    item(
      "money-bank",
      "Open a dedicated bank account",
      "Use the organization's legal name and EIN. Require two approvals for payments and keep personal money out of the account.",
      answers.hasBankAccount === "yes" ? "next" : "now",
      answers.hasBankAccount === "yes",
    ),
    item(
      "money-budget",
      "Approve a first-year budget",
      "Build the budget from program plans, not last year's guess. Include personnel, space, insurance, fundraising, and a contingency line.",
      answers.hasBudget === "yes" ? "next" : "now",
      answers.hasBudget === "yes",
    ),
    item(
      "money-bookkeeping",
      "Set up bookkeeping and receipt files",
      "Choose a bookkeeping system, separate restricted funds, file receipts by month, and decide who reviews reconciliations.",
      "now",
    ),
  ];

  if (answers.fundraising === "none") {
    money.push(
      item(
        "money-fundraising-plan",
        "Write a simple fundraising plan",
        "Name the first sources of support, who will ask, the timeline, and the cost of raising the money.",
        "later",
      ),
    );
  } else if (answers.fundraising === "planning") {
    money.push(
      item(
        "money-fundraising-plan",
        "Finalize the fundraising calendar",
        "Turn the plan into dated appeals, events, grant deadlines, and stewardship follow-ups with an owner for each.",
        "now",
      ),
    );
  } else {
    money.push(
      item(
        "money-fundraising-controls",
        "Review fundraising and gift controls",
        "Confirm gift acceptance, receipting, restricted-gift tracking, donor privacy, and state solicitation compliance.",
        "now",
      ),
    );
  }

  const people: RoadmapItem[] = [];
  if (answers.staff === "none" && answers.volunteers === "none") {
    people.push(
      item(
        "people-model",
        "Decide how the work will be staffed",
        "Choose whether the first year will use volunteers, contractors, employees, or a mix. Document the decision before recruiting.",
        "next",
      ),
    );
  }
  if (answers.staff !== "none") {
    people.push(
      item(
        "people-classification",
        "Confirm worker classification and payroll",
        "Decide whether each role is an employee or independent contractor, then set up withholding, payroll, workers' compensation, and required notices.",
        answers.staff === "current" ? "now" : "next",
      ),
      item(
        "people-handbook",
        "Prepare core people policies",
        "Cover pay, leave, conduct, harassment reporting, expense reimbursement, and how staff raise concerns.",
        "next",
      ),
    );
  }
  if (answers.volunteers !== "none") {
    people.push(
      item(
        "people-volunteers",
        "Prepare volunteer roles and screening",
        "Write role descriptions, decide which roles need background checks, and set supervision, confidentiality, and expense rules.",
        answers.volunteers === "current" ? "now" : "next",
      ),
    );
  }

  const operations: RoadmapItem[] = [
    item(
      "operations-insurance",
      "Review insurance before operations begin",
      "Ask a broker about general liability, property, auto, workers' compensation, and any program-specific coverage.",
      "now",
    ),
    item(
      "operations-program",
      "Document the program model",
      "Describe who is served, what changes, how you will know, and what the first 90 days of delivery look like.",
      "next",
    ),
  ];

  if (answers.space === "none") {
    operations.push(
      item(
        "operations-space",
        "Confirm space and access needs",
        "Decide whether meetings, storage, or participant access require a dedicated location before committing to a lease.",
        "later",
      ),
    );
  } else if (answers.space === "home") {
    operations.push(
      item(
        "operations-home-space",
        "Check home-office and remote-work rules",
        "Confirm zoning, landlord or homeowners insurance, equipment, privacy, and reimbursement rules for remote work.",
        "next",
      ),
    );
  } else {
    operations.push(
      item(
        "operations-lease",
        "Review the lease and occupancy requirements",
        "Check permitted use, insurance certificates, maintenance, termination, accessibility, and who can sign for the organization.",
        "now",
      ),
    );
  }

  if (answers.data === "none") {
    operations.push(
      item(
        "operations-data-basics",
        "Set a simple data and access baseline",
        "Use organization-owned accounts, unique passwords, multi-factor authentication, and a documented backup location.",
        "next",
      ),
    );
  } else if (answers.data === "basic") {
    operations.push(
      item(
        "operations-data-basic",
        "Protect donor and contact information",
        "Limit access, use multi-factor authentication, define retention, and tell people how their information is used.",
        "now",
      ),
    );
  } else {
    operations.push(
      item(
        "operations-data-sensitive",
        "Adopt privacy, retention, and incident procedures",
        "Identify sensitive data, restrict access, document retention and destruction, and prepare a response plan for a suspected breach.",
        "now",
      ),
    );
  }

  const launch: RoadmapItem[] = [
    item(
      "launch-plan",
      "Write a 90-day launch plan",
      "Choose three outcomes, name an owner and date for each, and review progress at the first board meeting.",
      "now",
    ),
    item(
      "launch-compliance",
      "Create a compliance calendar",
      "List federal, state, and local filings with due dates, owners, and links to the official source. Recheck the list each quarter.",
      "now",
    ),
  ];

  const sections = [
    section(
      "legal",
      "Legal foundation",
      "Entity, governing documents, tax status, and state-specific questions.",
      legal,
    ),
    section(
      "governance",
      "Governance",
      "Board structure, decision records, and conflicts.",
      governance,
    ),
    section("money", "Money and fundraising", "Banking, budget, bookkeeping, and fundraising operations.", money),
    section("people", "People", "Staff, volunteers, and the policies that support them.", people),
    section(
      "operations",
      "Operations",
      "Space, insurance, programs, and information handling.",
      operations,
    ),
    section("launch", "Launch readiness", "The short list that turns planning into a working organization.", launch),
  ].filter((entry) => entry.items.length > 0);

  const allItems = sections.flatMap((entry) => entry.items);
  const completed = allItems.filter((entry) => entry.done).length;

  return {
    sections,
    total: allItems.length,
    completed,
    progressPercent: allItems.length === 0 ? 0 : Math.round((completed / allItems.length) * 100),
  };
}

export function initialCompletedIds(result: RoadmapResult): Set<string> {
  return new Set(
    result.sections.flatMap((section) => section.items.filter((item) => item.done).map((item) => item.id)),
  );
}

export function roadmapToText(result: RoadmapResult, completedIds: Set<string>): string {
  const lines = [
    "NONPROFIT STARTUP ROADMAP",
    `Progress: ${completedIds.size} of ${result.total} tasks marked complete`,
    "This checklist is a planning aid, not legal or tax advice.",
    "",
  ];

  for (const section of result.sections) {
    lines.push(section.title.toUpperCase());
    for (const task of section.items) {
      const checked = completedIds.has(task.id) ? "x" : " ";
      lines.push(`[${checked}] ${task.title} (${PRIORITY_LABELS[task.priority]})`);
      lines.push(`    ${task.detail}`);
    }
    lines.push("");
  }

  return `${lines.join("\n").trim()}\n`;
}
