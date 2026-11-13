export type TemplateItem = {
  name: string;
  category: string;
  format: string;
  description: string;
  status: "In development";
};

export const templates: TemplateItem[] = [
  {
    name: "Articles of Incorporation worksheet",
    category: "Formation",
    format: "PDF + editable document",
    description:
      "A preparation worksheet for the information most states ask for, with space to record your state's specific requirements.",
    status: "In development",
  },
  {
    name: "Bylaws outline",
    category: "Governance",
    format: "Editable document",
    description:
      "A structured outline covering board size, officers, terms, meetings, quorum, committees, and amendment procedures.",
    status: "In development",
  },
  {
    name: "Conflict-of-interest policy",
    category: "Governance",
    format: "Editable document",
    description:
      "A disclosure and recusal policy template designed to be adapted with counsel to your organization's size and activities.",
    status: "In development",
  },
  {
    name: "Board meeting minutes template",
    category: "Governance",
    format: "Editable document",
    description:
      "A minutes format that records motions, votes, conflicts, and executive sessions without unnecessary detail.",
    status: "In development",
  },
  {
    name: "Annual budget template",
    category: "Finance",
    format: "Spreadsheet",
    description:
      "A program-by-fund budget workbook with budget-versus-actual tracking and space for indirect cost allocation.",
    status: "In development",
  },
  {
    name: "Chart of accounts starter",
    category: "Finance",
    format: "Spreadsheet",
    description:
      "A nonprofit chart of accounts organized by revenue source, program, and function, ready to adapt to your accounting system.",
    status: "In development",
  },
  {
    name: "Internal controls checklist",
    category: "Finance",
    format: "Checklist",
    description:
      "A practical review of approvals, reconciliations, banking controls, and board oversight for small teams.",
    status: "In development",
  },
  {
    name: "Form 990 preparation checklist",
    category: "Compliance",
    format: "Checklist",
    description:
      "A document and data checklist to assemble before working with your accountant on the annual information return.",
    status: "In development",
  },
  {
    name: "Grant proposal outline",
    category: "Funding",
    format: "Editable document",
    description:
      "A structure for need, approach, outcomes, capacity, budget, and sustainability that maps to common funder questions.",
    status: "In development",
  },
  {
    name: "Grant reporting tracker",
    category: "Funding",
    format: "Spreadsheet",
    description:
      "Track award terms, reporting dates, spending restrictions, and submission status across all active grants.",
    status: "In development",
  },
  {
    name: "Volunteer handbook outline",
    category: "People",
    format: "Editable document",
    description:
      "Sections for expectations, screening, safety, scheduling, confidentiality, and recognition.",
    status: "In development",
  },
  {
    name: "Program logic model",
    category: "Programs",
    format: "Editable document",
    description:
      "A one-page template connecting inputs, activities, outputs, and outcomes with space for indicators.",
    status: "In development",
  },
];

export type LearningPath = {
  title: string;
  level: string;
  description: string;
  modules: string[];
};

export const learningPaths: LearningPath[] = [
  {
    title: "Nonprofit Foundations",
    level: "Beginner",
    description:
      "For people exploring a nonprofit idea or in the first year of formation. Covers mission, structure, board basics, and the formation sequence.",
    modules: [
      "Is a nonprofit the right structure?",
      "Building a founding board",
      "Incorporation and federal tax exemption",
      "Your first ninety days",
    ],
  },
  {
    title: "Compliance Essentials",
    level: "Beginner to intermediate",
    description:
      "For founders and administrators who need to understand recurring federal and state obligations and the policies that reduce risk.",
    modules: [
      "Reading the annual information return",
      "State charitable registration",
      "Governance policies that matter",
      "Preparing for a compliance review",
    ],
  },
  {
    title: "Fundraising Fundamentals",
    level: "Intermediate",
    description:
      "For staff and board members responsible for revenue. Covers the funding mix, grant readiness, stewardship, and campaign planning.",
    modules: [
      "Building a diversified funding base",
      "Becoming grant-ready",
      "Donor stewardship that retains support",
      "Planning a campaign with real numbers",
    ],
  },
];
