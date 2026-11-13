import type { ComponentType, SVGProps } from "react";
import {
  BookOpen,
  Calculator,
  HeartHandshake,
  Landmark,
  Library,
  Megaphone,
  Monitor,
  Scale,
  Settings,
  Sprout,
  TrendingUp,
  Users,
} from "lucide-react";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

export type CategoryGroup = "start" | "operate" | "grow";

export const categoryGroups: Record<
  CategoryGroup,
  { title: string; description: string }
> = {
  start: {
    title: "Start and govern",
    description: "Formation, board leadership, and the legal foundations of an exempt organization.",
  },
  operate: {
    title: "Run the organization",
    description: "Finance, people, programs, and the systems that keep work moving.",
  },
  grow: {
    title: "Fund and grow",
    description: "Raise money, demonstrate impact, and expand without losing what works.",
  },
};

export const categoryGroupOrder: CategoryGroup[] = ["start", "operate", "grow"];

export type CategorySection = {
  heading: string;
  body: string[];
  bullets?: string[];
};

export type Category = {
  slug: string;
  title: string;
  navLabel: string;
  cardDescription: string;
  heroDescription: string;
  group: CategoryGroup;
  icon: IconComponent;
  intro: string[];
  sections: CategorySection[];
  checklist: string[];
  related: string[];
  keywords: string[];
  reviewed: string;
};

export const categories: Category[] = [
  {
    slug: "starting-a-nonprofit",
    title: "Starting a Nonprofit",
    navLabel: "Starting a nonprofit",
    cardDescription:
      "Turn a community need into a properly formed, tax-exempt organization — in the right order.",
    heroDescription:
      "A practical sequence for forming a mission-driven organization: the decisions to make before you file, the documents you need, and what happens after tax exemption is approved.",
    group: "start",
    icon: Sprout,
    intro: [
      "A nonprofit is a mission-driven organization that puts its resources back into public benefit rather than distributing profit to owners. That structure is a legal and practical commitment, not just a label. It brings governance duties, public reporting, and limits on how the organization may operate.",
      "Formation is a sequence: clarify the mission, build a founding board, incorporate under state law, obtain federal recognition of tax exemption, and register where required. Each step unlocks the next. Skipping ahead usually creates cleanup work later.",
    ],
    sections: [
      {
        heading: "Decide whether a nonprofit is the right structure",
        body: [
          "Start with the problem you intend to solve and who benefits. If the work serves a public purpose and any surplus must stay with the mission, a nonprofit may be appropriate. If the people doing the work need to share profits, a for-profit entity is a better fit.",
          "Consider whether a fiscal sponsor can host the work first. Fiscal sponsorship lets a project operate under an existing organization's tax-exempt status while it tests its model. It is often faster and less expensive than forming a new entity, and it can later transition to independence.",
        ],
        bullets: [
          "A mission you can explain in one or two sentences.",
          "The programs you expect to run in the first two years.",
          "Who you serve, and the evidence that they need it.",
          "How startup costs will be covered before donations arrive.",
          "People willing to serve as directors and carry legal duties.",
        ],
      },
      {
        heading: "Build the founding board and governing documents",
        body: [
          "Most states require a board of directors, and the minimum number varies by state. Recruit people who understand the mission, can raise or manage resources, and accept fiduciary responsibility. Recruit for the work ahead rather than for titles.",
          "Bylaws define how the board operates: size, terms, officers, meetings, quorum, voting, and how directors are appointed or removed. Adopt a conflict-of-interest policy at the same time, along with a document retention policy and a clear financial approval process.",
        ],
      },
      {
        heading: "Incorporate under state law",
        body: [
          "Incorporation usually means filing articles of incorporation with the state office that handles business entities, naming a registered agent, and paying a filing fee that varies by state. Articles establish the organization's name and purpose and, in many states, must include specific language about tax exemption and asset distribution on dissolution.",
          "Check name availability with your state and search for existing trademarks before printing anything. A name that conflicts with an established organization creates confusion and may force a change later.",
        ],
      },
      {
        heading: "Obtain an EIN and apply for federal tax exemption",
        body: [
          "An employer identification number is the organization's federal tax identifier. The IRS issues EINs at no cost, so be cautious of third parties charging for something the organization can do directly.",
          "Recognition as tax-exempt under section 501(c)(3) generally requires an application to the IRS using Form 1023, or the shorter Form 1023-EZ when the organization qualifies. User fees and processing times change, so confirm current requirements with the IRS. Approval is not the finish line: most exempt organizations must file an annual information return, and many states require separate charitable registration before soliciting donations.",
        ],
      },
      {
        heading: "After formation: the first ninety days",
        body: [
          "Open a bank account in the organization's legal name, adopt a starter budget, and set up bookkeeping before the first dollar arrives. Confirm the fiscal year, adopt a records policy, and schedule board meetings for the year.",
          "Document decisions as you make them. Minutes, resolutions, and signed policies are the evidence that the board is doing its job, and they matter to funders, banks, and regulators.",
        ],
      },
    ],
    checklist: [
      "Write a one-sentence mission and a short program description.",
      "Recruit at least the minimum number of directors your state requires.",
      "Check name availability with the state and for existing trademarks.",
      "Adopt bylaws and a conflict-of-interest policy.",
      "Apply for an EIN before opening a bank account.",
      "Confirm the current 501(c)(3) filing path and fee with the IRS.",
      "Check whether your state requires charitable solicitation registration.",
    ],
    related: ["governance-and-leadership", "legal-and-compliance", "finance-and-accounting"],
    keywords: ["form a nonprofit", "501c3", "incorporate", "articles of incorporation", "EIN", "form 1023", "fiscal sponsorship", "startup"],
    reviewed: "November 2026",
  },
  {
    slug: "governance-and-leadership",
    title: "Governance and Leadership",
    navLabel: "Governance and leadership",
    cardDescription:
      "Board structure, fiduciary duties, and meeting habits that keep an organization accountable.",
    heroDescription:
      "How a board sets direction, oversees finances, hires and evaluates leadership, and documents its decisions — without drifting into day-to-day management.",
    group: "start",
    icon: Landmark,
    intro: [
      "Governance is the structure that keeps an organization accountable to its mission, its beneficiaries, and the law. The board holds that responsibility collectively, even when individual directors bring different skills.",
      "Good governance is not paperwork for its own sake. Clear roles, honest financial reporting, and reliable minutes make it easier to raise money, hire well, and recover from mistakes.",
    ],
    sections: [
      {
        heading: "What the board is responsible for",
        body: [
          "The board sets strategy and approves the annual budget. It hires, supports, and evaluates the executive director or chief executive. It oversees financial health and legal compliance, approves major commitments, and ensures the organization stays true to its mission.",
          "Staff run programs. Directors do not manage staff or direct daily operations. When boards blur that line, accountability becomes unclear and executive leadership cannot function.",
        ],
        bullets: [
          "Approve mission, strategy, and annual priorities.",
          "Approve the budget and review financial statements regularly.",
          "Hire, compensate, and evaluate the chief executive.",
          "Adopt and monitor key policies.",
          "Ensure legal filings and charitable registrations are complete.",
          "Raise or contribute resources and open doors.",
        ],
      },
      {
        heading: "The fiduciary duties",
        body: [
          "Directors owe the organization three core duties. The duty of care requires informed, deliberate decisions. The duty of loyalty requires putting the organization's interests ahead of personal interests and disclosing conflicts. The duty of obedience requires acting within the organization's mission and governing documents and following applicable law.",
          "These duties are general principles that courts apply to specific facts. When a decision is significant, document the information reviewed, the alternatives considered, and the reasoning. That record demonstrates care even when the outcome is imperfect.",
        ],
      },
      {
        heading: "Run meetings that produce a record",
        body: [
          "Circulate an agenda and financial packet in advance. Focus meeting time on decisions rather than reports that could have been read. Record motions, votes, and the basis for important decisions in the minutes.",
          "Keep confidential personnel and legal matters in executive session, and note in the minutes only that the board met in executive session. Minutes are records that may be requested by funders, auditors, or regulators, so write them as if they will be read by someone outside the room.",
        ],
      },
      {
        heading: "Build a board that lasts",
        body: [
          "Recruit for specific gaps — finance, fundraising, legal, programs, and the community you serve. Use term limits to bring in new perspectives, and maintain a written onboarding process so new directors understand the mission, finances, and obligations before their first vote.",
          "Evaluate the board's own performance annually. A short self-assessment on attendance, giving, committee work, and meeting quality is more useful than a long questionnaire nobody discusses.",
        ],
      },
    ],
    checklist: [
      "Confirm your bylaws match how the board actually operates.",
      "Adopt a written conflict-of-interest policy and collect annual disclosures.",
      "Set a meeting calendar and a standard financial packet.",
      "Create a board roster with terms, officers, and committee assignments.",
      "Adopt a chief executive evaluation process.",
      "Review director and officer insurance coverage with your broker.",
    ],
    related: ["starting-a-nonprofit", "legal-and-compliance", "finance-and-accounting"],
    keywords: ["board of directors", "fiduciary", "bylaws", "minutes", "quorum", "conflict of interest", "executive director", "committees"],
    reviewed: "November 2026",
  },
  {
    slug: "daily-operations",
    title: "Daily Operations",
    navLabel: "Daily operations",
    cardDescription:
      "The policies, records, and routines that let programs run consistently as you grow.",
    heroDescription:
      "Operational foundations for a nonprofit: how work gets done, which policies are worth writing first, and how to keep records that answer questions years later.",
    group: "operate",
    icon: Settings,
    intro: [
      "Operations are the systems behind the mission: how decisions are made, how money is spent, how programs are delivered, and how records are kept. Informal habits work for a very small team and then quietly fail as the organization grows.",
      "You do not need a large operations manual on day one. Start with the handful of processes that carry the most risk, write them down, and improve them as you learn.",
    ],
    sections: [
      {
        heading: "Define how work gets done",
        body: [
          "Write a short operating calendar: board meetings, financial close, payroll, grant reports, insurance renewals, and required filings. One shared calendar prevents the most common compliance failures, which are missed dates rather than missing knowledge.",
          "For recurring programs, document the steps, the person responsible, and the quality check. A two-page standard operating procedure is enough to survive staff turnover.",
        ],
      },
      {
        heading: "Write the policies you will actually use",
        body: [
          "Start with policies that prevent harm and resolve recurring questions: expense reimbursement, travel, procurement and approval thresholds, records retention, workplace conduct, and information security. Add program safety and incident reporting if you work directly with vulnerable people.",
          "Policies should name who approves exceptions. A policy nobody can apply is worse than no policy, because it creates the appearance of controls without the substance.",
        ],
        bullets: [
          "Expense reimbursement and spending approval limits.",
          "Records retention and destruction.",
          "Conflict of interest and whistleblower protection.",
          "Program safety, incident reporting, and mandated reporting.",
          "Acceptable use of organizational technology.",
        ],
      },
      {
        heading: "Keep records that answer questions later",
        body: [
          "Maintain separate, consistent files for governance, finance, programs, personnel, and contracts. Name files so someone who is not the author can find them, and keep the final signed version rather than a chain of drafts.",
          "Retention periods vary by document type and jurisdiction, and some funders impose their own requirements. Confirm the current rules that apply to you and document your schedule rather than guessing.",
        ],
      },
      {
        heading: "Deliver programs consistently",
        body: [
          "Track who was served, what was delivered, and what changed. Collect only the information you will actually use, store it securely, and tell people how their information will be handled.",
          "Review delivery against the plan at least quarterly. Small corrections during the year are easier than explaining a shortfall after a grant ends.",
        ],
      },
    ],
    checklist: [
      "Build a single operating calendar with every recurring obligation.",
      "Set spending approval thresholds and document who can approve exceptions.",
      "Adopt a records retention schedule.",
      "Document your two most important program processes.",
      "Confirm insurance coverage matches current activities.",
      "Create an incident reporting process before you need one.",
    ],
    related: ["volunteers-and-staffing", "technology-and-it", "finance-and-accounting"],
    keywords: ["operations", "policies", "procedures", "records", "risk management", "insurance", "operating calendar"],
    reviewed: "November 2026",
  },
  {
    slug: "finance-and-accounting",
    title: "Finance and Accounting",
    navLabel: "Finance and accounting",
    cardDescription:
      "Fund accounting, internal controls, budgeting, and reporting the board can actually use.",
    heroDescription:
      "How nonprofit finances differ from business finances, the controls that prevent problems, and the reporting rhythm that keeps a board informed.",
    group: "operate",
    icon: Calculator,
    intro: [
      "Nonprofit accounting tracks money by purpose and by restriction, not only by total balance. A grant restricted to one program is not available to cover rent, even if it sits in the same bank account.",
      "The goal is not complexity. It is knowing what money is available, what it is committed to, and whether the organization is financially healthy enough to keep its promises.",
    ],
    sections: [
      {
        heading: "Fund accounting in plain language",
        body: [
          "Modern nonprofit financial statements present net assets in two groups: without donor restrictions and with donor restrictions. Unrestricted money can be used for the mission within the board-approved budget. Restricted money must be used for the purpose or time period the donor specified.",
          "Track restrictions at the fund or grant level in your accounting system so program staff and the board can see what remains. When a restriction is met, release it deliberately and document the basis.",
        ],
      },
      {
        heading: "Internal controls that prevent problems",
        body: [
          "Separate duties wherever practical: the person who approves a payment should not be the person who makes it, and someone other than the bookkeeper should reconcile the bank account monthly. When the team is too small for full separation, add compensating reviews such as a board treasurer examining statements and selected transactions.",
          "Require dual authorization for large payments and wire transfers, keep blank checks secured, and review vendor changes out of band. Most losses come from routine processes, not sophisticated schemes.",
        ],
        bullets: [
          "Monthly bank and credit card reconciliation by a second person.",
          "Written approval thresholds and documented exceptions.",
          "Board review of financial statements at every meeting.",
          "Annual review of the chart of accounts and grant coding.",
          "Background checks and dual approval for banking changes.",
        ],
      },
      {
        heading: "Budget, monitor, report",
        body: [
          "Build the budget by program and by fund, and include realistic indirect costs — the finance, HR, and leadership work that supports every program. Underfunding overhead does not make an organization leaner; it makes it fragile.",
          "Report budget versus actual to the board monthly or quarterly, with a clear explanation of significant variances and a forecast for the year. A short narrative is more useful than a spreadsheet alone.",
        ],
      },
      {
        heading: "Filing and oversight",
        body: [
          "Most tax-exempt organizations file an annual information return with the IRS; the applicable form depends on the organization's type and financial activity. Many states also require annual reports or charitable registrations.",
          "Funders may require an audit, review, or compilation of the financial statements, and federal awards above the threshold in the Uniform Guidance require a single audit. Requirements vary, so confirm what applies before you promise a funder a specific report.",
        ],
      },
    ],
    checklist: [
      "Separate restricted and unrestricted funds in the chart of accounts.",
      "Adopt written approval thresholds and dual authorization for payments.",
      "Assign monthly bank reconciliation to someone independent of bookkeeping.",
      "Produce a budget-to-actual report for every board meeting.",
      "Confirm which IRS information return and state filings apply.",
      "Set an operating reserve target and track progress toward it.",
    ],
    related: ["grants-and-funding", "governance-and-leadership", "legal-and-compliance"],
    keywords: ["accounting", "fund accounting", "budget", "internal controls", "990", "audit", "restricted funds", "reserves"],
    reviewed: "November 2026",
  },
  {
    slug: "grants-and-funding",
    title: "Grants and Funding",
    navLabel: "Grants and funding",
    cardDescription:
      "Build a funding base, become grant-ready, and manage awards without losing track.",
    heroDescription:
      "Where nonprofit money comes from, what funders look for before they will consider a proposal, and how to manage an award after it is made.",
    group: "grow",
    icon: Library,
    intro: [
      "Funding is not a single activity. A healthy organization usually combines individual giving, earned revenue, grants, sponsorships, and sometimes government contracts. Each source has different timelines, restrictions, and reporting expectations.",
      "Grants reward preparation more than persuasive writing. Funders want to see a clear need, a credible plan, a realistic budget, and evidence that the organization can deliver and account for the money.",
    ],
    sections: [
      {
        heading: "Build a funding base before you need it",
        body: [
          "Map current revenue by source and by restriction. A single funder providing most of the budget is a risk even when the relationship is strong, because priorities and budgets change.",
          "Start relationships before a proposal is due. Program officers can clarify fit, introduce you to other funders, and tell you when a proposal would be a waste of everyone's time.",
        ],
      },
      {
        heading: "What grant readiness means",
        body: [
          "Most funders ask for the same core materials: governing documents, tax-exempt determination, board list, financial statements, an organizational budget, and program outcomes. Keep a current grant-ready folder so you are not rebuilding it for every deadline.",
          "Federal grants usually require additional registrations, including an active SAM.gov registration and a Unique Entity ID, and applications are generally submitted through Grants.gov. Those registrations take time, so start early and keep them current.",
        ],
        bullets: [
          "Articles of incorporation, bylaws, and IRS determination letter.",
          "Current board roster and organizational chart.",
          "Audited, reviewed, or internally prepared financial statements.",
          "Current and prior-year budgets.",
          "Program descriptions with outcomes and evaluation methods.",
          "Proof of insurance and required state registrations.",
        ],
      },
      {
        heading: "Write a proposal that answers the question",
        body: [
          "Follow the funder's instructions exactly, including page limits and required attachments. Reviewers score against published criteria; a beautiful narrative that ignores them scores poorly.",
          "Describe the need with evidence, explain what you will do and who will do it, state what will change for participants, and show how the budget follows from the activities. Be explicit about what the grant will and will not fund.",
        ],
      },
      {
        heading: "Manage the award",
        body: [
          "Read the award letter before accepting. Note reporting dates, spending restrictions, acknowledgment requirements, and whether prior approval is needed to change the budget or scope.",
          "Track restricted spending separately, keep documentation for every charge, and start each report before its deadline. When a grant ends, reconcile the account and document how the funds were used.",
        ],
      },
    ],
    checklist: [
      "Build and keep current a grant-ready document folder.",
      "Create a calendar of funder deadlines and reporting dates.",
      "Confirm whether you need SAM.gov registration for federal funding.",
      "Adopt an indirect cost rate or a documented cost allocation method.",
      "Review each award letter before signing.",
      "Reconcile restricted grant balances monthly.",
    ],
    related: ["fundraising-and-outreach", "finance-and-accounting", "programs-and-community-impact"],
    keywords: ["grants", "funding", "proposal", "grant writing", "SAM.gov", "Grants.gov", "foundation", "award management"],
    reviewed: "November 2026",
  },
  {
    slug: "volunteers-and-staffing",
    title: "Volunteers and Staffing",
    navLabel: "Volunteers and staffing",
    cardDescription:
      "Recruit, screen, support, and retain the people who deliver the mission.",
    heroDescription:
      "Building a volunteer program and a staff team that are clear about roles, properly classified, and set up to stay.",
    group: "operate",
    icon: Users,
    intro: [
      "People are the largest investment most nonprofits make, whether they are paid staff, volunteers, or contractors. Clarity about roles and expectations prevents most of the problems that surface later.",
      "Volunteers are not free labor. A volunteer program needs recruitment, screening, training, supervision, and recognition to be safe and effective.",
    ],
    sections: [
      {
        heading: "Design volunteer roles before recruiting",
        body: [
          "Write a short description for each volunteer role: purpose, tasks, time commitment, location, supervision, and required skills. Specific roles attract more applicants than a general request for help.",
          "Consider what the role requires. Roles working with children, vulnerable adults, finances, or sensitive data may need background checks, references, or additional training. Apply requirements consistently and in line with applicable law.",
        ],
      },
      {
        heading: "Screen, onboard, and support",
        body: [
          "Use an application, a short conversation, and references appropriate to the role. If you use a third-party background check, comply with the Fair Credit Reporting Act and applicable state rules, including disclosure, authorization, and an opportunity to respond to adverse information.",
          "Onboard with the mission, safety expectations, confidentiality, and who to ask for help. Assign a named supervisor. Volunteers who know what success looks like and who has their back stay longer.",
        ],
      },
      {
        heading: "Hiring and worker classification",
        body: [
          "Whether a worker is an employee or an independent contractor depends on the facts of the relationship, including behavioral control, financial arrangements, and how the parties work together. Misclassification can create tax and penalty exposure, so treat borderline cases as a question for an employment attorney or tax professional rather than a paperwork choice.",
          "For employees, use written offer letters, job descriptions, and a handbook that reflects actual practice. Confirm payroll, workers' compensation, and required postings for your state.",
        ],
      },
      {
        heading: "Retention and culture",
        body: [
          "Pay attention to workload, recognition, and growth. Exit conversations — even short ones — reveal patterns that surveys miss.",
          "Document performance concerns as they happen, and apply the same process consistently. Fairness protects the organization and the people in it.",
        ],
      },
    ],
    checklist: [
      "Write role descriptions for your most important volunteer positions.",
      "Adopt screening standards by role and apply them consistently.",
      "Create a volunteer onboarding checklist.",
      "Review worker classification with a qualified professional.",
      "Confirm payroll, workers' compensation, and required postings.",
      "Set a regular performance and check-in rhythm.",
    ],
    related: ["daily-operations", "legal-and-compliance", "governance-and-leadership"],
    keywords: ["volunteers", "staffing", "hiring", "HR", "employee", "contractor", "background check", "retention", "payroll"],
    reviewed: "November 2026",
  },
  {
    slug: "technology-and-it",
    title: "Technology and IT",
    navLabel: "Technology and IT",
    cardDescription:
      "A dependable, secure technology stack that fits a nonprofit budget.",
    heroDescription:
      "The tools most nonprofits actually need, the security basics that protect donor and client data, and how to choose software you can leave later.",
    group: "operate",
    icon: Monitor,
    intro: [
      "Technology should reduce administrative work and protect the people you serve. For most organizations, that means a small, well-run stack rather than a large collection of disconnected tools.",
      "Security is not only an IT problem. Most incidents start with a phishing message, a reused password, or an unpatched device.",
    ],
    sections: [
      {
        heading: "Start with the essentials",
        body: [
          "Most organizations need a domain and professional email, file storage with sharing controls, accounting software, a donor or CRM system, a password manager, and a way to manage projects and documents.",
          "Prefer tools that export your data in a usable format. A system you cannot leave is a long-term cost, even when the subscription is cheap.",
        ],
        bullets: [
          "Domain, business email, and DNS you control.",
          "Accounting that supports fund and grant tracking.",
          "Donor or CRM records with clean export.",
          "Document storage with access controls and version history.",
          "Password manager and multi-factor authentication.",
          "Backup that is tested, not just configured.",
        ],
      },
      {
        heading: "Security baseline",
        body: [
          "Turn on multi-factor authentication for email, banking, accounting, and any system holding personal data. Use a password manager so nobody reuses credentials, and remove access promptly when someone leaves.",
          "Apply updates, encrypt laptops and phones, and require a screen lock. Write a one-page incident response plan that says who to call and what to preserve if a device is lost or an account is compromised.",
        ],
      },
      {
        heading: "Data, privacy, and retention",
        body: [
          "Collect only the personal information you need, know where it lives, and limit who can see it. Donor records, volunteer files, and client data should not sit in personal email accounts or unmanaged spreadsheets.",
          "Confirm which privacy laws apply to your programs and donors, and publish a privacy notice that describes what you actually do. Retain records only as long as required or useful, then dispose of them securely.",
        ],
      },
      {
        heading: "Choosing tools",
        body: [
          "Compare total cost, including implementation time, training, and staff hours. Ask vendors about accessibility, data export, uptime, and how they handle security incidents.",
          "Pilot with a small group before rolling out. A tool that staff will not use is more expensive than the one it replaced.",
        ],
      },
    ],
    checklist: [
      "Enable multi-factor authentication on every critical account.",
      "Adopt a password manager and remove shared logins.",
      "Document where sensitive data is stored and who can access it.",
      "Test a restore from backup, not just the backup job.",
      "Write a one-page incident response plan.",
      "Review software costs and unused subscriptions annually.",
    ],
    related: ["daily-operations", "legal-and-compliance", "finance-and-accounting"],
    keywords: ["technology", "IT", "security", "MFA", "backup", "software", "CRM", "privacy", "data"],
    reviewed: "November 2026",
  },
  {
    slug: "fundraising-and-outreach",
    title: "Fundraising and Outreach",
    navLabel: "Fundraising and outreach",
    cardDescription:
      "Individual giving, campaigns, sponsorships, and communication that earns trust.",
    heroDescription:
      "How to build a fundraising program around relationships, run campaigns that are worth the effort, and communicate in a way that respects the people you serve.",
    group: "grow",
    icon: Megaphone,
    intro: [
      "Fundraising is the work of inviting people into a mission and then treating them well. Donors give to organizations they trust, and trust is built through consistent communication and visible follow-through.",
      "Different sources require different approaches. Individual giving is relational, grants are programmatic, sponsorships are mutually beneficial, and events are expensive to run well.",
    ],
    sections: [
      {
        heading: "The fundraising mix",
        body: [
          "An annual fund asks donors for recurring, unrestricted support. Major gifts focus on a smaller number of donors with larger capacity. Planned giving asks supporters to include the organization in their estate plans. Each requires its own stewardship.",
          "Set realistic targets by source and track cost to raise a dollar. A campaign that raises money but consumes staff time and event costs may still be a poor use of capacity.",
        ],
      },
      {
        heading: "Stewardship is the strategy",
        body: [
          "Acknowledge gifts promptly and accurately. In the United States, IRS rules generally require a written acknowledgment for contributions of $250 or more, and quid pro quo contributions require specific disclosure — confirm current requirements with your accountant.",
          "Tell donors what their money made possible, not only what you need next. Segment communications so a first-time donor and a ten-year supporter receive different asks.",
        ],
      },
      {
        heading: "Campaigns and events",
        body: [
          "Define the goal, the audience, the budget, and the net revenue before you launch. Include staff time in the budget; it is the cost most often omitted.",
          "For events, check whether state charitable solicitation or gaming rules apply, and confirm insurance and venue requirements. A successful event is one that advances relationships, not only one that sells tickets.",
        ],
      },
      {
        heading: "Communicate with integrity",
        body: [
          "Get consent before using a participant's story or image, and let people review how they will be portrayed. Avoid framing that reduces people to their circumstances.",
          "Do not imply that a donation is tax-deductible unless it is, and do not overstate program results. Accurate, specific stories build more trust than dramatic ones.",
        ],
      },
    ],
    checklist: [
      "Document your fundraising mix and current revenue by source.",
      "Build a donor acknowledgment process with a turnaround target.",
      "Confirm receipting and disclosure rules with your accountant.",
      "Set a stewardship calendar for major donors.",
      "Adopt a gift acceptance policy for unusual or restricted gifts.",
      "Review solicitation registration before campaigns launch.",
    ],
    related: ["grants-and-funding", "legal-and-compliance", "programs-and-community-impact"],
    keywords: ["fundraising", "donors", "annual fund", "major gifts", "sponsorship", "events", "communications", "stewardship"],
    reviewed: "November 2026",
  },
  {
    slug: "legal-and-compliance",
    title: "Legal and Compliance",
    navLabel: "Legal and compliance",
    cardDescription:
      "Federal and state obligations, the policies to adopt, and the risk areas to watch.",
    heroDescription:
      "What 501(c)(3) status requires after approval, how state registration differs from federal exemption, and which governance policies reduce risk.",
    group: "start",
    icon: Scale,
    intro: [
      "Tax exemption is a status you maintain, not a one-time achievement. It brings annual reporting, limits on political activity, restrictions on private benefit, and, in many states, separate charitable registration.",
      "This page explains the categories of obligation so you know what to ask about. It does not replace advice from counsel licensed in your jurisdiction.",
    ],
    sections: [
      {
        heading: "Federal obligations",
        body: [
          "Exempt organizations generally must file an annual information return with the IRS. The applicable form — Form 990, 990-EZ, 990-PF, or 990-N — depends on the organization's type and financial activity, so confirm the current rules and deadlines rather than relying on a general guide.",
          "A 501(c)(3) organization may not participate in a political campaign on behalf of or in opposition to a candidate. Lobbying is permitted only within limits that depend on the organization's size and chosen test, and it must remain an insubstantial part of activities for organizations using the default test.",
          "Income from a trade or business that is regularly carried on and not substantially related to the exempt purpose may be subject to unrelated business income tax. Royalties, certain fundraising income, and volunteer labor are commonly discussed exceptions, but the analysis is fact-specific.",
        ],
      },
      {
        heading: "State obligations",
        body: [
          "Many states require charitable organizations to register before soliciting donations, and some require annual renewals and financial reports. Exemptions and thresholds vary, and a state registration is separate from federal tax exemption.",
          "Also confirm state tax registrations, annual corporate reports, sales tax treatment for events or merchandise, and any professional fundraiser registration requirements that apply to your activities.",
        ],
      },
      {
        heading: "Policies that reduce risk",
        body: [
          "Adopt a conflict-of-interest policy with annual disclosure, a whistleblower policy, a document retention and destruction policy, a gift acceptance policy, and written financial controls. These are also factors regulators and funders commonly review.",
          "For executive compensation, use a process that documents independent review, comparable data, and contemporaneous approval. That approach is designed to support the reasonableness of compensation and should involve counsel and qualified data.",
        ],
        bullets: [
          "Conflict of interest with annual disclosures.",
          "Whistleblower protection and reporting channels.",
          "Document retention and secure destruction.",
          "Gift acceptance, including restricted and unusual gifts.",
          "Financial controls with approval thresholds.",
          "Executive compensation review and documentation.",
        ],
      },
      {
        heading: "Risk areas to watch",
        body: [
          "Private benefit and inurement: the organization's resources may not improperly benefit insiders. Excess benefit transactions can trigger excise taxes and correction requirements, so board members and executives should not receive more than reasonable value.",
          "Fundraising compliance, data privacy, employment classification, and program safety are the other areas most likely to create exposure. Each deserves a named owner and a periodic review.",
        ],
      },
    ],
    checklist: [
      "Confirm your annual IRS information return and due date.",
      "Check charitable solicitation registration in every state where you ask for money.",
      "Adopt conflict-of-interest, whistleblower, and records policies.",
      "Document executive compensation review.",
      "Review political and lobbying activity against the rules.",
      "Schedule an annual compliance review with counsel.",
    ],
    related: ["governance-and-leadership", "finance-and-accounting", "fundraising-and-outreach"],
    keywords: ["compliance", "legal", "501c3", "990", "charitable registration", "UBIT", "lobbying", "policies", "governance"],
    reviewed: "November 2026",
  },
  {
    slug: "programs-and-community-impact",
    title: "Programs and Community Impact",
    navLabel: "Programs and impact",
    cardDescription:
      "Design programs around real needs, then measure what actually changed.",
    heroDescription:
      "Program design, the difference between outputs and outcomes, evaluation you can sustain, and how to keep the community you serve at the center.",
    group: "grow",
    icon: HeartHandshake,
    intro: [
      "A program is a theory about how change happens: if we do these activities with these people, then this will improve. Making that theory explicit lets you test it, improve it, and explain it to funders.",
      "Impact measurement has a cost. The goal is not the most data — it is the smallest amount of reliable information that helps you make better decisions and be accountable.",
    ],
    sections: [
      {
        heading: "Start with the need",
        body: [
          "Define the specific problem, the population affected, and the evidence that the need exists. Sources include public data, local agencies, provider interviews, and conversations with the people you intend to serve.",
          "Avoid assuming need from a single anecdote. A short needs assessment can prevent a program that nobody actually wants.",
        ],
      },
      {
        heading: "Outputs and outcomes",
        body: [
          "Outputs count what you did: sessions delivered, people served, meals distributed. Outcomes describe change: participants gained skills, secured housing, or improved a measurable condition. Impact is the broader, longer-term change to which the program contributes.",
          "A logic model connects inputs, activities, outputs, and outcomes in one page. It is useful even when no funder asks for it, because it exposes gaps in the theory.",
        ],
      },
      {
        heading: "Evaluation you can sustain",
        body: [
          "Choose a small set of indicators with a baseline and a realistic target. Use the simplest collection method that produces trustworthy data, and decide in advance how results will be used.",
          "Collect only necessary personal information, obtain consent where appropriate, store data securely, and be clear with participants about how it will be used. Evaluation should never create more risk than the program reduces.",
        ],
      },
      {
        heading: "Community voice and partnerships",
        body: [
          "Ask participants what would help before finalizing a design, and compensate them for their time when you can. Advisory groups are most useful when they have real influence over decisions.",
          "Partners can extend reach and credibility. Define roles, data sharing, and who owns what in writing before the work begins.",
        ],
      },
    ],
    checklist: [
      "Write a one-page logic model for your largest program.",
      "Choose three to five outcome indicators with a baseline.",
      "Review consent and data handling for participant information.",
      "Create a simple quarterly program review.",
      "Ask participants for feedback on design and delivery.",
      "Document partner roles and data-sharing agreements.",
    ],
    related: ["grants-and-funding", "daily-operations", "growth-and-expansion"],
    keywords: ["programs", "impact", "outcomes", "logic model", "evaluation", "data", "community", "partnerships"],
    reviewed: "November 2026",
  },
  {
    slug: "growth-and-expansion",
    title: "Growth and Expansion",
    navLabel: "Growth and expansion",
    cardDescription:
      "Scale programs, partnerships, and capacity without breaking what already works.",
    heroDescription:
      "How to tell whether you are ready to grow, the different paths expansion can take, and the risks that catch organizations in the middle of it.",
    group: "grow",
    icon: TrendingUp,
    intro: [
      "Growth is not automatically good. Expanding too early can strain cash flow, dilute quality, and exhaust the team that made the work successful.",
      "The safer question is not how to get bigger, but what would need to be true — operationally and financially — for a larger version of this work to succeed.",
    ],
    sections: [
      {
        heading: "Test readiness",
        body: [
          "Look at demand, cost per outcome, staff capacity, financial reserves, and leadership depth. If you cannot describe the cost of delivering one unit of your program, you are not ready to predict the cost of ten.",
          "Talk to peer organizations that have already expanded. Their failures are cheaper to learn from than your own.",
        ],
        bullets: [
          "Documented demand beyond current capacity.",
          "A reliable cost per participant or outcome.",
          "Cash reserves and committed funding for the transition.",
          "A second layer of leadership, not only a founder.",
          "Systems that do not depend on one person's memory.",
        ],
      },
      {
        heading: "Paths to growth",
        body: [
          "You can deepen existing programs, replicate a model in a new place, partner with an organization that already has reach, or pursue a merger or fiscal sponsorship arrangement. Each path trades control for speed or capability.",
          "Replication requires a model documented well enough for someone else to run it. Expansion into a new state may also trigger charitable registration, employment, and tax obligations before any program launches.",
        ],
      },
      {
        heading: "Build capacity before volume",
        body: [
          "Hire and train before the workload arrives, and document processes before they depend on a single expert. Invest in finance, HR, and IT at the same time as programs; those functions are what make volume survivable.",
          "Set explicit quality thresholds and measure them during the transition. Growth that lowers quality can damage the reputation that made growth possible.",
        ],
      },
      {
        heading: "Manage the risks",
        body: [
          "Watch mission drift, cash flow timing, staff burnout, and compliance in new jurisdictions. Model a downside case in which expected funding arrives late or not at all.",
          "For mergers, partnerships, or fiscal sponsorship, use counsel and due diligence. Mission alignment, liabilities, restricted funds, and employee obligations all need to be examined before signing.",
        ],
      },
    ],
    checklist: [
      "Calculate cost per participant or outcome for your main program.",
      "Model three growth scenarios, including a downside case.",
      "Confirm compliance requirements in any new state.",
      "Document the program model well enough to replicate.",
      "Identify the leadership gap that growth would create.",
      "Get legal and financial review before any merger or partnership.",
    ],
    related: ["programs-and-community-impact", "finance-and-accounting", "governance-and-leadership"],
    keywords: ["growth", "expansion", "scaling", "strategic plan", "merger", "partnership", "capacity", "sustainability"],
    reviewed: "November 2026",
  },
];

export function getCategory(slug: string): Category | undefined {
  return categories.find((category) => category.slug === slug);
}

export function getCategoryTitle(slug: string): string {
  return getCategory(slug)?.title ?? slug;
}

export function categoriesByGroup(group: CategoryGroup): Category[] {
  return categories.filter((category) => category.group === group);
}

export const libraryCategoryCard = {
  title: "Resource Library",
  cardDescription:
    "Templates, worksheets, and tools that turn guidance into work you can reuse.",
  href: "/resources",
  icon: BookOpen,
};
