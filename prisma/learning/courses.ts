export type LearningQuizOptionSeed = {
  text: string;
  correct?: boolean;
};

export type LearningQuizQuestionSeed = {
  prompt: string;
  explanation: string;
  options: LearningQuizOptionSeed[];
};

export type LearningQuizSeed = {
  title: string;
  instructions: string;
  passingScore: number;
  questions: LearningQuizQuestionSeed[];
};

export type LearningLessonSeed = {
  slug: string;
  title: string;
  summary: string;
  estimatedMinutes: number;
  content: string;
  readingMaterials?: string;
  relatedArticleSlugs?: string[];
  relatedTemplateSlugs?: string[];
  quiz?: LearningQuizSeed;
};

export type LearningModuleSeed = {
  title: string;
  description: string;
  lessons: LearningLessonSeed[];
};

export type LearningCourseSeed = {
  slug: string;
  title: string;
  description: string;
  category:
    | "STARTING_A_NONPROFIT"
    | "NONPROFIT_GOVERNANCE"
    | "FINANCIAL_MANAGEMENT"
    | "GRANT_WRITING"
    | "FUNDRAISING"
    | "VOLUNTEER_MANAGEMENT"
    | "HUMAN_RESOURCES"
    | "NONPROFIT_TECHNOLOGY"
    | "LEGAL_AND_COMPLIANCE"
    | "ORGANIZATIONAL_GROWTH";
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  targetAudience: string;
  learningObjectives: string[];
  estimatedMinutes: number;
  modules: LearningModuleSeed[];
};

const quiz = (
  title: string,
  questions: LearningQuizQuestionSeed[],
): LearningQuizSeed => ({
  title,
  instructions: "Choose the best answer. You can retake the knowledge check.",
  passingScore: 70,
  questions,
});

export const PHASE10_COURSES: LearningCourseSeed[] = [
  {
    slug: "starting-a-nonprofit-first-steps",
    title: "Starting a Nonprofit: From Idea to First Steps",
    description:
      "A practical foundation for testing a nonprofit idea, choosing a legal structure, and sequencing incorporation and federal tax-exemption work.",
    category: "STARTING_A_NONPROFIT",
    level: "BEGINNER",
    targetAudience:
      "Founders, founding board members, and community leaders exploring a new nonprofit.",
    learningObjectives: [
      "Test whether a nonprofit is the right structure for the work.",
      "Write a clear problem statement and mission statement.",
      "Identify the major state and federal formation steps.",
      "Recognize when to get professional advice before filing.",
    ],
    estimatedMinutes: 40,
    modules: [
      {
        title: "Formation foundations",
        description:
          "Start with the need and the structure before spending money on filings.",
        lessons: [
          {
            slug: "test-the-idea-and-define-the-need",
            title: "Test the idea and define the need",
            summary:
              "Separate a good intention from a documented community need, then turn that need into a focused mission.",
            estimatedMinutes: 18,
            content: `## Start with evidence, not a form

A nonprofit is a legal structure, not a business plan. Before incorporating, describe the problem you intend to address, who experiences it, and what already exists in the community. Talk with the people you hope to serve. Look for existing organizations that may already do adjacent work. A thoughtful partnership or fiscal sponsorship can be a better first step than creating a new entity.

## Write a problem statement you can test

A useful problem statement names a specific population, a specific need, and a measurable gap. “People need help” is too broad to guide programs or fundraising. “Families in our county who lack reliable transportation miss medical appointments” identifies who, what, and where.

Then ask:

- What evidence already exists?
- What would change if the work succeeded?
- Who is already working on this, and how would we complement them?
- What can we realistically deliver in the first year?

## Turn the need into a mission

A mission statement should say what the organization does, for whom, and why. Keep it short enough that a volunteer can repeat it. Avoid promising outcomes the organization cannot measure or deliver.

The mission is not a slogan and it is not a grant proposal. It is the decision filter for programs, partnerships, and spending. Write a draft, test it with people who know the community, and revise it before filing formation documents.

## Decide what you are not

A focused organization is easier to govern, fund, and evaluate. List services that are out of scope for the first year. This protects the founding team from saying yes to every opportunity and helps partners understand where you fit.

> Educational guidance only. State filing requirements and IRS rules vary. Verify current requirements with the relevant agency and qualified professionals before acting.`,
            readingMaterials:
              "Revisit the resource library guides on assessing whether a nonprofit is the right structure and conducting a community needs assessment. Bring a one-page draft problem statement to your next founding-team conversation.",
            relatedArticleSlugs: [
              "is-starting-a-nonprofit-right-for-you",
              "choosing-a-nonprofit-mission",
              "conducting-a-community-needs-assessment",
            ],
            relatedTemplateSlugs: [
              "nonprofit-startup-checklist",
              "mission-and-vision-worksheet",
            ],
            quiz: quiz("Check your formation assumptions", [
              {
                prompt:
                  "What is the strongest first step when a group has an idea for a new nonprofit?",
                explanation:
                  "Documenting the need and checking what already exists reduces duplication and clarifies whether a new entity is appropriate.",
                options: [
                  { text: "File articles of incorporation immediately" },
                  {
                    text: "Talk with the community, gather evidence, and review existing services",
                    correct: true,
                  },
                  { text: "Apply for every available grant" },
                ],
              },
              {
                prompt: "A useful mission statement should identify:",
                explanation:
                  "A mission explains what the organization does, for whom, and why, in terms that guide decisions.",
                options: [
                  { text: "Only the organization's legal name and address" },
                  { text: "A list of every service the organization might offer" },
                  {
                    text: "The work, the people served, and the intended purpose",
                    correct: true,
                  },
                ],
              },
            ]),
          },
          {
            slug: "choose-a-structure-and-map-the-filings",
            title: "Choose a structure and map the filings",
            summary:
              "Understand the difference between incorporation, state charitable registration, an EIN, and federal tax exemption.",
            estimatedMinutes: 22,
            content: `## Four different steps, not one

New founders often say they are “getting nonprofit status” as if it were a single application. In practice, several separate steps may apply:

1. **Choose a legal structure.** A nonprofit corporation is created under state law. An unincorporated association or fiscal sponsorship may fit some early projects.
2. **Incorporate with the state.** Articles of incorporation are filed with the designated state office, and the organization adopts bylaws and appoints a board.
3. **Obtain an Employer Identification Number (EIN).** The EIN is the federal tax identification number used on filings and bank accounts.
4. **Apply for federal tax exemption.** A 501(c)(3) application is made to the IRS using the form that fits the organization. State tax and charitable-solicitation registrations may be separate.

Do not assume that incorporation itself creates tax exemption. Those are distinct legal concepts.

## Choose the state deliberately

The state of incorporation affects filing fees, governance rules, registered-agent requirements, and annual reports. Most small organizations incorporate in the state where they actually operate. A different state can add administrative burden. Get advice before choosing Delaware or another jurisdiction for perceived prestige.

## Build the governance basics

Before filing, decide who will serve on the founding board, how directors are appointed, what officers exist, and how decisions are recorded. Bylaws should match the state's requirements and the organization's real size. A board that exists only on paper creates risk.

## Map the sequence and owners

Create a simple table with each step, the responsible person, the official source, the fee, and the expected timing. Verify requirements on the agency's current website rather than relying on old checklists.

Keep copies of every filing. Do not put an EIN or private financial information on a public website.

> Educational guidance only. This lesson does not create an attorney-client relationship and is not legal or tax advice. Confirm the current process with your state filing office, the IRS, and qualified counsel.`,
            readingMaterials:
              "Use the startup checklist and articles-of-incorporation worksheet as preparation tools, not as substitutes for your state's official forms. Record the official source and date for every requirement you rely on.",
            relatedArticleSlugs: [
              "incorporating-a-nonprofit",
              "getting-an-ein",
              "applying-for-federal-501c3-recognition",
            ],
            relatedTemplateSlugs: [
              "nonprofit-startup-checklist",
              "articles-of-incorporation-planning-worksheet",
              "501c3-application-preparation-checklist",
            ],
            quiz: quiz("Formation sequence", [
              {
                prompt: "Does incorporating a nonprofit automatically grant 501(c)(3) tax exemption?",
                explanation:
                  "Incorporation is a state-law step. Federal tax exemption is a separate IRS determination process.",
                options: [
                  { text: "Yes, incorporation and tax exemption are the same filing" },
                  {
                    text: "No, incorporation and federal tax exemption are separate processes",
                    correct: true,
                  },
                  { text: "Only if the organization has no employees" },
                ],
              },
              {
                prompt: "Which document most directly establishes the organization as a state-law entity?",
                explanation:
                  "Articles of incorporation are filed with the state to create the corporation. Bylaws govern internal operations.",
                options: [
                  { text: "Articles of incorporation", correct: true },
                  { text: "A grant agreement" },
                  { text: "A donor receipt" },
                ],
              },
            ]),
          },
        ],
      },
    ],
  },
  {
    slug: "nonprofit-governance-decisions",
    title: "Board Governance That Makes Decisions",
    description:
      "Learn how nonprofit boards divide responsibilities, exercise fiduciary oversight, record decisions, and handle conflicts of interest.",
    category: "NONPROFIT_GOVERNANCE",
    level: "BEGINNER",
    targetAudience:
      "New and experienced board members, board chairs, and executive directors.",
    learningObjectives: [
      "Distinguish board governance from day-to-day management.",
      "Explain the duties of care, loyalty, and obedience in practical terms.",
      "Prepare an agenda and minutes that record real decisions.",
      "Identify and document conflicts of interest.",
    ],
    estimatedMinutes: 35,
    modules: [
      {
        title: "Roles, duties, and decisions",
        description:
          "A board adds value when its role is clear and its decisions are documented.",
        lessons: [
          {
            slug: "understand-board-roles-and-fiduciary-duties",
            title: "Understand board roles and fiduciary duties",
            summary:
              "Clarify what the board owns, what the executive director owns, and how fiduciary duty shows up in ordinary decisions.",
            estimatedMinutes: 17,
            content: `## Governance is not management

The board protects the mission and the organization's long-term health. It approves the strategic direction, budget, major policies, and significant transactions. The executive director or chief executive manages staff, programs, and daily operations within that framework.

When those lines blur, boards either micromanage or disengage. A useful test is to ask who is accountable for the decision, what authority the bylaws and policies grant, and what information the board needs to oversee the result.

## Three fiduciary duties in practice

- **Care:** Ask questions, read the materials, attend meetings, and make decisions with the information reasonably available.
- **Loyalty:** Put the organization's interests ahead of personal interests. Disclose conflicts and recuse when appropriate.
- **Obedience:** Stay within the organization's mission, bylaws, and applicable law.

These are general concepts, not a substitute for legal advice. State law defines director duties and liability protections. Board members should understand their organization's indemnification and insurance arrangements.

## Build the information the board needs

A board cannot oversee what it cannot see. Provide a concise packet before meetings: financial statements with actual-versus-budget results, program updates, major risks, and decisions requiring action. Dashboards should distinguish facts from management recommendations.

## Keep authority written down

Review bylaws, board resolutions, and delegation policies together. Clarify who may sign contracts, open accounts, approve spending, hire staff, and speak publicly. Revisit delegated authority as the organization grows.

> General governance education, not legal advice. Confirm director duties, indemnification, and meeting requirements under your state's law and your governing documents.`,
            readingMaterials:
              "Read the board-member responsibilities and conflict-of-interest policy guides. Bring your organization's bylaws and most recent board packet to the next meeting.",
            relatedArticleSlugs: [
              "board-member-responsibilities",
              "board-president-responsibilities",
              "executive-director-responsibilities",
            ],
            relatedTemplateSlugs: [
              "board-member-agreement",
              "sample-nonprofit-bylaws",
            ],
            quiz: quiz("Board authority and duties", [
              {
                prompt: "Which decision most clearly belongs to the board's governance role?",
                explanation:
                  "Approving the annual budget and major policies is core board oversight. Daily scheduling belongs to management.",
                options: [
                  { text: "Approving the annual budget and major policies", correct: true },
                  { text: "Scheduling every staff shift" },
                  { text: "Choosing the color of a program flyer" },
                ],
              },
              {
                prompt: "What does the duty of loyalty require when a director has a personal interest in a transaction?",
                explanation:
                  "The director should disclose the conflict and follow the organization's recusal and approval process.",
                options: [
                  { text: "Vote quietly without telling anyone" },
                  {
                    text: "Disclose the interest and follow the conflict-of-interest process",
                    correct: true,
                  },
                  { text: "Resign immediately in every case" },
                ],
              },
            ]),
          },
          {
            slug: "record-decisions-and-handle-conflicts",
            title: "Record decisions and handle conflicts",
            summary:
              "Run a meeting that produces clear motions, votes, follow-up owners, and a defensible record.",
            estimatedMinutes: 18,
            content: `## An agenda is a decision plan

A board agenda should identify the questions the board must answer, not just the topics it will hear. Separate information items from action items. For each action item, state the requested decision and include the materials needed to evaluate it.

Consent agendas can handle routine approvals efficiently, but board members must be able to read the materials and pull an item for discussion. Do not bury a major transaction in a block of routine approvals.

## Minutes record decisions, not transcripts

Minutes should capture:

- the date, time, and location or remote format;
- who attended and whether quorum was met;
- motions, who made and seconded them, and the vote;
- required disclosures and recusals;
- follow-up assignments and deadlines; and
- the time of adjournment.

They do not need every comment. Avoid editorializing or recording speculation. If the board relied on a written report, attach or reference it. Keep draft minutes with the meeting packet.

## Conflicts are a process, not an insult

A conflict policy should define what must be disclosed, who decides whether a conflict exists, and how the interested person participates. Common steps include written disclosure, recusal from discussion and voting, and documentation in the minutes.

Conflicts can be financial or relational. The policy should cover directors, officers, key staff, and close family relationships. Review it annually and ask for updated disclosures.

## Close the loop

End each meeting with owners and dates. At the next meeting, review open actions before adding new ones. A board that follows through on a few decisions builds more trust than one that discusses many topics without resolution.

> Educational guidance only. Follow your bylaws, state law, and adopted policies. Seek qualified advice for specific conflicts or transactions.`,
            readingMaterials:
              "Use the board meeting agenda and minutes templates as formats, not as legal requirements. Compare the conflict policy to your organization's actual practice and disclosure form.",
            relatedArticleSlugs: [
              "board-meeting-procedures",
              "conflict-of-interest-policies",
              "nonprofit-decision-making",
            ],
            relatedTemplateSlugs: [
              "board-meeting-agenda",
              "board-meeting-minutes",
              "conflict-of-interest-policy",
            ],
            quiz: quiz("Meeting records", [
              {
                prompt: "What belongs in board minutes?",
                explanation:
                  "Minutes should record motions, votes, disclosures, quorum, and follow-up actions rather than a transcript of discussion.",
                options: [
                  { text: "Every comment made in the meeting" },
                  {
                    text: "Motions, votes, disclosures, quorum, and follow-up actions",
                    correct: true,
                  },
                  { text: "Only the meeting date" },
                ],
              },
              {
                prompt: "A director with a conflict on a contract should generally:",
                explanation:
                  "The director should disclose the conflict and follow the policy's recusal and documentation process.",
                options: [
                  { text: "Participate in the vote and disclose it later" },
                  {
                    text: "Disclose it and follow the recusal process in the policy",
                    correct: true,
                  },
                  { text: "Ask another director to vote on their behalf" },
                ],
              },
            ]),
          },
        ],
      },
    ],
  },
  {
    slug: "financial-management-small-nonprofits",
    title: "Financial Management for Small Nonprofits",
    description:
      "Build a mission-driven budget, separate restricted funds, and read monthly financial statements well enough to ask the right questions.",
    category: "FINANCIAL_MANAGEMENT",
    level: "BEGINNER",
    targetAudience:
      "Executive directors, treasurers, finance staff, and board members with budget oversight.",
    learningObjectives: [
      "Translate program plans into a realistic annual budget.",
      "Distinguish restricted and unrestricted revenue.",
      "Read an income statement, balance sheet, and cash report.",
      "Identify internal controls appropriate for a small team.",
    ],
    estimatedMinutes: 45,
    modules: [
      {
        title: "Plan the money, then monitor it",
        description:
          "A budget is a decision tool and a monitoring baseline, not a one-time form.",
        lessons: [
          {
            slug: "turn-the-mission-into-a-budget",
            title: "Turn the mission into a budget",
            summary:
              "Build a budget that reflects programs, personnel, fundraising, and the cash timing behind the plan.",
            estimatedMinutes: 22,
            content: `## Budget from the program outward

Start with what the organization intends to deliver. For each program, estimate the direct costs: staff time, supplies, travel, contracted services, and participant support. Then add shared costs such as insurance, software, accounting, rent, and fundraising.

Do not treat overhead as an afterthought. An organization needs reliable administration and fundraising capacity to deliver programs. Allocate shared costs using a documented method rather than hiding them.

## Revenue needs a realistic plan

List each revenue source separately: individual giving, grants, earned revenue, government contracts, events, and reserves. For each, note the amount, timing, restrictions, and confidence level. A budget that assumes every grant will be awarded is a wish list, not a plan.

Build more than one scenario. At minimum, model a base case and a downside case with lower revenue or delayed payments. Identify which costs are fixed and which can be adjusted.

## Cash is not the same as surplus

An organization can show a positive annual result and still run out of cash if grants arrive late or receivables are slow. Build a monthly cash forecast for the next twelve months. Include payroll dates, insurance premiums, grant payments, and any loan or line-of-credit activity.

## Use restricted funds correctly

Restricted funds may be used only for the purpose or period specified by the donor or funder. Track them separately in the accounting system. A restricted grant should not be used to cover an unrelated shortfall without written permission when required.

## Review the budget with the board

Present the assumptions behind the numbers, not only the totals. Show the funding gap, the reserve target, and the decisions that would change if revenue falls short. Record board approval in the minutes.

> General financial education, not accounting, tax, or legal advice. Use a qualified accountant for your organization's reporting and restricted-fund treatment.`,
            readingMaterials:
              "Open the annual budget spreadsheet and map each program to its direct and shared costs. Then list every revenue source with its restriction and expected timing.",
            relatedArticleSlugs: [
              "creating-a-nonprofit-budget",
              "understanding-restricted-funding",
              "understanding-unrestricted-funding",
            ],
            relatedTemplateSlugs: [
              "annual-nonprofit-budget-spreadsheet",
              "monthly-budget-tracker",
            ],
            quiz: quiz("Budget basics", [
              {
                prompt: "Why should a nonprofit build a monthly cash forecast in addition to an annual budget?",
                explanation:
                  "Cash timing can differ from the annual surplus or deficit; late grants or payroll cycles can create a shortfall.",
                options: [
                  { text: "Because the board only reviews cash" },
                  {
                    text: "Because timing of receipts and payments can cause cash shortfalls even in a balanced budget",
                    correct: true,
                  },
                  { text: "Because restricted funds never appear in a budget" },
                ],
              },
              {
                prompt: "A donor restricts a gift to a specific program. The organization should:",
                explanation:
                  "Restricted funds must be tracked and used according to the donor's stated purpose and applicable rules.",
                options: [
                  { text: "Use it for any operating cost" },
                  {
                    text: "Track it separately and use it for the restricted purpose",
                    correct: true,
                  },
                  { text: "Treat it as an unrestricted reserve" },
                ],
              },
            ]),
          },
          {
            slug: "read-the-monthly-financial-story",
            title: "Read the monthly financial story",
            summary:
              "Use statements, budget-versus-actual reports, and reconciliations to spot problems while there is still time to act.",
            estimatedMinutes: 23,
            content: `## Three questions every board should ask

1. **Are we on budget?** Compare actual revenue and expenses to the approved budget, year to date. Explain large variances rather than only reporting the bottom line.
2. **What do we own and owe?** Review cash, receivables, payables, debt, and net assets. A healthy bank balance can hide unpaid obligations.
3. **Can we meet our obligations?** Review the cash forecast and the next several months of payroll, rent, and program commitments.

## Read the income statement with context

An income statement shows revenue and expenses over a period. Look for concentration risk, unusual timing, and whether restricted revenue is being released appropriately. Ask whether a large grant was recognized in the current period and when the related spending will occur.

Do not evaluate a single month in isolation. Compare year-to-date actuals to the budget and prior year, and look at trends across several months.

## Reconcile the bank account every month

The bank statement should be reconciled to the accounting records by someone who does not also make deposits or control the checkbook when possible. Investigate differences rather than plugging an amount. Keep the reconciliation with the monthly close packet.

## Separate duties in a small team

Perfect segregation of duties may not be possible in a small organization. Compensating controls can include board review of bank statements, dual approvals above a threshold, restricted access to accounting software, and a second person reviewing payroll changes. Document who can approve, pay, and reconcile.

## Prepare for the audit or review conversation

Keep a monthly close checklist, a grant reporting calendar, and a folder for significant contracts and approvals. If an audit or financial review is required, ask the accountant early what documents and schedules they need.

> General financial education only. Accounting standards, audit requirements, and tax rules depend on your organization and jurisdiction. Consult a qualified professional.`,
            readingMaterials:
              "Review a recent statement alongside the approved budget. Highlight three variances and write the question you would ask management about each one.",
            relatedArticleSlugs: [
              "financial-statements",
              "internal-financial-controls",
              "nonprofit-bookkeeping",
            ],
            relatedTemplateSlugs: [
              "financial-reporting-template",
              "internal-financial-controls-checklist",
              "monthly-budget-tracker",
            ],
            quiz: quiz("Reading the numbers", [
              {
                prompt: "A strong bank balance by itself proves the organization is financially healthy.",
                explanation:
                  "A bank balance does not show unpaid bills, restricted funds, debt, or future commitments.",
                options: [
                  { text: "True, the bank balance is the only measure needed" },
                  {
                    text: "False, you also need to review obligations, restrictions, and cash timing",
                    correct: true,
                  },
                  { text: "True, unless the organization has grants" },
                ],
              },
              {
                prompt: "What is a useful compensating control for a small finance team?",
                explanation:
                  "When full segregation of duties is not possible, board review of statements, dual approvals, and restricted system access can reduce risk.",
                options: [
                  { text: "Let the same person approve, pay, and reconcile without review" },
                  {
                    text: "Use dual approvals and independent review of bank statements",
                    correct: true,
                  },
                  { text: "Stop reconciling the bank account" },
                ],
              },
            ]),
          },
        ],
      },
    ],
  },
  {
    slug: "grant-writing-fundable-case",
    title: "Grant Writing: A Fundable Case and Budget",
    description:
      "Research funder fit, build an evidence-based case, and create a proposal budget that matches the narrative and the funder's instructions.",
    category: "GRANT_WRITING",
    level: "INTERMEDIATE",
    targetAudience:
      "Development staff, executive directors, program managers, and board members who support grant applications.",
    learningObjectives: [
      "Evaluate whether an opportunity is a real fit before writing.",
      "Structure a clear need, approach, outcomes, and capacity narrative.",
      "Build a proposal budget that follows funder instructions.",
      "Create a submission and follow-up checklist.",
    ],
    estimatedMinutes: 45,
    modules: [
      {
        title: "Fit, case, and budget",
        description:
          "Strong proposals begin with a funder's actual priorities and a program that can deliver.",
        lessons: [
          {
            slug: "assess-funder-fit-before-you-write",
            title: "Assess funder fit before you write",
            summary:
              "Use eligibility, priorities, geography, grant size, and reporting requirements to decide whether to apply.",
            estimatedMinutes: 20,
            content: `## Read the guidelines twice

Start with the funder's official guidelines, not a summary from a database. Confirm:

- who is eligible;
- the geographic area served;
- the program areas or outcomes the funder prioritizes;
- the grant range and typical award size;
- whether the funder accepts unsolicited proposals;
- the deadline and submission method; and
- reporting and acknowledgment requirements.

If the organization is not eligible, stop. A persuasive proposal cannot fix a threshold requirement.

## Compare the ask to the work

A funder offering a small planning grant may not be the right source for a multi-year service expansion. A funder requiring a randomized evaluation may not fit a new pilot. Match the request to a real program budget and to the evidence the organization can actually produce.

## Look for mission alignment, not just keywords

Read the funder's recent priorities and published guidelines. A program may use the word “youth” while the funder focuses on workforce outcomes. Explain the connection explicitly, but do not contort the program to sound like the funder's language.

## Decide with a go/no-go note

Write a short internal note with the opportunity, deadline, eligibility, estimated request, program lead, and the reason to apply or decline. This prevents last-minute applications that consume staff time without a realistic chance.

## Contact the program officer when appropriate

A brief, specific question about fit or an allowable cost can save hours. Do not ask the program officer to write the proposal for you. Record any guidance you receive and confirm material answers in writing when possible.

> Educational guidance only. Funder requirements control each application. Verify every deadline, eligibility rule, and budget instruction in the official guidelines.`,
            readingMaterials:
              "Choose one current opportunity and complete a one-page fit memo. Identify at least two requirements that would affect the program design or budget.",
            relatedArticleSlugs: [
              "finding-nonprofit-grants",
              "writing-grant-applications",
              "corporate-sponsorships",
            ],
            relatedTemplateSlugs: [
              "grant-application-checklist",
              "grant-tracking-spreadsheet",
            ],
            quiz: quiz("Funder fit", [
              {
                prompt: "What should happen first when evaluating a grant opportunity?",
                explanation:
                  "Eligibility and fit come before writing; an ineligible or misaligned application wastes time.",
                options: [
                  { text: "Write the full narrative immediately" },
                  {
                    text: "Read the official guidelines and confirm eligibility and fit",
                    correct: true,
                  },
                  { text: "Ask a board member to call the funder" },
                ],
              },
              {
                prompt: "A funder's guidance conflicts with a template you found online. Which controls?",
                explanation:
                  "The funder's official guidelines and application instructions control the submission.",
                options: [
                  { text: "The online template" },
                  { text: "The funder's official guidelines", correct: true },
                  { text: "Whichever is shorter" },
                ],
              },
            ]),
          },
          {
            slug: "build-a-credible-proposal-and-budget",
            title: "Build a credible proposal and budget",
            summary:
              "Connect the need, activities, outcomes, capacity, and budget into one consistent argument.",
            estimatedMinutes: 25,
            content: `## Make the logic visible

A proposal should let a reviewer follow the chain from need to activities to outcomes. State the need with specific evidence. Describe who will do what. Explain how the organization will know whether the work is on track.

Avoid claiming impact you cannot measure. If the program is a pilot, say so and explain what the pilot will test. Distinguish outputs (workshops delivered, people served) from outcomes (changes in knowledge, behavior, or conditions).

## Show organizational capacity

Funders want evidence that the organization can manage the money and deliver the work. Describe relevant experience, governance, financial controls, staffing, and partnerships. Do not inflate capacity. If a partner will fill a gap, define the partner's role and document the relationship.

## Build the budget from the program

Use the funder's budget categories and instructions. Every major cost should connect to an activity in the narrative. Explain the basis for estimates, such as staff time percentage, units, or quotes. Separate direct program costs from administrative costs according to the funder's rules.

If the funder does not allow a cost, do not hide it in another line. Adjust the program or find another funding source. Check whether the budget requires matching funds, in-kind contributions, or a specific indirect-cost rate.

## Write once, edit for the reviewer

Draft the narrative in plain language. Then review for:

- unanswered evaluation criteria;
- internal inconsistencies between goals and budget;
- unexplained acronyms;
- unsupported claims; and
- word or page limits.

Have someone who did not write the proposal review it against the rubric. Submit early enough to resolve portal problems.

## Plan the follow-up before submission

Record the submission confirmation, contacts, deadline for questions, expected decision date, and reporting obligations. If awarded, confirm the scope and budget before spending. If declined, request feedback when the funder offers it.

> Educational guidance only. Follow the funder's official application and budget rules. Grant agreements create legal obligations; review them with qualified advisors.`,
            readingMaterials:
              "Map each proposal activity to a cost and to an outcome indicator. Then compare the draft to the funder's review criteria and remove claims you cannot support.",
            relatedArticleSlugs: [
              "writing-grant-applications",
              "developing-grant-budgets",
              "grant-reporting",
            ],
            relatedTemplateSlugs: [
              "grant-proposal-template",
              "grant-budget-spreadsheet",
              "grant-reporting-template",
            ],
            quiz: quiz("Proposal logic", [
              {
                prompt: "Which sentence describes an outcome rather than an output?",
                explanation:
                  "An outcome describes a change or result; an output counts what was delivered.",
                options: [
                  { text: "We will hold twelve workshops." },
                  { text: "Participants will report increased confidence in budgeting.", correct: true },
                  { text: "We will print 500 handouts." },
                ],
              },
              {
                prompt: "If a proposal narrative says a staff member will lead a program, the budget should:",
                explanation:
                  "The budget and narrative should match; include the relevant personnel cost in the funder's required format.",
                options: [
                  { text: "Leave out the staff cost to keep the request low" },
                  {
                    text: "Reflect the staff time consistently with the narrative and funder rules",
                    correct: true,
                  },
                  { text: "Use an unrelated cost category" },
                ],
              },
            ]),
          },
        ],
      },
    ],
  },
  {
    slug: "fundraising-strategy-stewardship",
    title: "Fundraising Strategy and Donor Stewardship",
    description:
      "Build a realistic funding mix and a stewardship rhythm that helps donors understand their impact and stay connected.",
    category: "FUNDRAISING",
    level: "INTERMEDIATE",
    targetAudience:
      "Executive directors, development staff, board members, and volunteer fundraisers.",
    learningObjectives: [
      "Map current revenue and identify concentration risk.",
      "Choose fundraising activities that fit the organization's capacity.",
      "Create a donor stewardship plan with clear owners.",
      "Measure fundraising results without overstating impact.",
    ],
    estimatedMinutes: 35,
    modules: [
      {
        title: "Build the plan and keep the relationship",
        description:
          "Fundraising is a system of trust, follow-through, and realistic expectations.",
        lessons: [
          {
            slug: "build-a-diversified-funding-mix",
            title: "Build a diversified funding mix",
            summary:
              "Assess revenue concentration, fundraising capacity, and the time and cost required for each channel.",
            estimatedMinutes: 17,
            content: `## Know where the money comes from

List revenue by source and by restriction. Calculate what percentage comes from the largest donor, grant, contract, or event. High concentration is not automatically wrong, but it is a risk that should be understood and discussed by leadership.

A useful funding plan states:

- current sources and amounts;
- which sources are restricted;
- renewal or application dates;
- the owner for each relationship; and
- the realistic cost to raise and administer each source.

## Match channels to capacity

Major gifts, foundations, government contracts, events, recurring giving, and corporate partnerships require different skills and timelines. A small team should not launch every channel at once. Choose a few that fit the mission and the available staff and board support.

Board members can open doors, host conversations, and make their own gifts, but they should not be assigned fundraising tasks without clear expectations and support.

## Build a calendar, not a slogan

Create a twelve-month calendar with grant deadlines, appeals, events, stewardship moments, and reporting obligations. Include preparation time. A campaign that begins two weeks before launch is a crisis, not a plan.

## Set targets with assumptions

Explain the assumptions behind each target: number of donors, average gift, retention rate, grant win rate, or event attendance. Track actual results and adjust. Do not present projected revenue as confirmed.

> General fundraising education. Follow applicable charitable-solicitation, tax, and privacy rules. Consult qualified professionals for specific campaigns and gift agreements.`,
            readingMaterials:
              "Create a revenue concentration snapshot and a twelve-month fundraising calendar. Mark the three relationships that most need staff or board attention.",
            relatedArticleSlugs: [
              "creating-a-fundraising-strategy",
              "building-community-partnerships",
              "corporate-sponsorships",
            ],
            relatedTemplateSlugs: [
              "fundraising-plan-template",
              "donation-tracking-spreadsheet",
            ],
            quiz: quiz("Funding mix", [
              {
                prompt: "Why does revenue concentration matter?",
                explanation:
                  "A large share from one source can create significant risk if that source changes or ends.",
                options: [
                  { text: "It always violates nonprofit rules" },
                  {
                    text: "It can create financial risk if a major source changes or ends",
                    correct: true,
                  },
                  { text: "It guarantees lower fundraising costs" },
                ],
              },
              {
                prompt: "A realistic fundraising target should be based on:",
                explanation:
                  "Targets should rest on documented assumptions and capacity, not optimism alone.",
                options: [
                  { text: "The amount the organization wishes to raise" },
                  {
                    text: "Assumptions about donors, retention, grants, and staff capacity",
                    correct: true,
                  },
                  { text: "The largest grant the organization has ever seen" },
                ],
              },
            ]),
          },
          {
            slug: "steward-support-after-the-ask",
            title: "Steward support after the ask",
            summary:
              "Thank donors promptly, report on use of funds honestly, and build a repeatable relationship plan.",
            estimatedMinutes: 18,
            content: `## Stewardship begins at the gift

Acknowledge gifts promptly and accurately. Confirm the amount, date, restriction, and tax receipt information your organization is responsible for providing. Follow the donor's communication preferences and applicable privacy rules.

Do not wait until the annual report to tell a donor what happened. A short update tied to the program they supported is more meaningful than a generic newsletter.

## Report the real story

Share what was delivered and what changed. Include both successes and limitations. If a program did not meet its target, explain what was learned and what happens next. Donors and funders lose trust when every update sounds identical and perfect.

Use consistent program data. Do not invent a statistic or round up a result for a fundraising appeal.

## Create a stewardship rhythm

For each major donor or funder, record:

- the relationship owner;
- the last contact;
- the next meaningful update;
- reporting deadlines;
- recognition preferences; and
- any restrictions or confidentiality requests.

A simple quarterly review can prevent important relationships from going silent.

## Retain before you chase

Retention is often cheaper than acquisition. Thank current donors, invite them into the work, and ask what would make their giving more meaningful. A lapsed-donor conversation can reveal a communication problem or a changed priority.

## Keep the board informed

Give the board a clear fundraising dashboard: commitments, pipeline, renewals at risk, and stewardship tasks. Avoid reporting only the total raised; the quality and durability of the revenue matter.

> General fundraising education. Gift agreements, charitable registration, receipting, and privacy obligations vary. Use qualified advisors and official guidance.`,
            readingMaterials:
              "Write a one-page stewardship plan for your three most important funders. Include the next update, the owner, and the evidence you will share.",
            relatedArticleSlugs: [
              "creating-a-fundraising-strategy",
              "measuring-nonprofit-impact",
            ],
            relatedTemplateSlugs: [
              "fundraising-plan-template",
              "grant-reporting-template",
            ],
            quiz: quiz("Stewardship", [
              {
                prompt: "What is a strong stewardship practice after a restricted gift?",
                explanation:
                  "Donors should receive accurate, timely information about how their restricted support was used.",
                options: [
                  { text: "Wait until the next annual report" },
                  {
                    text: "Send a timely update tied to the supported program",
                    correct: true,
                  },
                  { text: "Use the gift for any expense without telling the donor" },
                ],
              },
              {
                prompt: "When a program misses a target, a funder update should:",
                explanation:
                  "Honest reporting explains what happened, what was learned, and what comes next.",
                options: [
                  { text: "Hide the shortfall" },
                  { text: "Explain the result and the corrective plan", correct: true },
                  { text: "Invent a better outcome" },
                ],
              },
            ]),
          },
        ],
      },
    ],
  },
  {
    slug: "volunteer-management-essentials",
    title: "Volunteer Management Essentials",
    description:
      "Design volunteer roles, screen appropriately, set expectations, and build a support system that keeps volunteers and clients safe.",
    category: "VOLUNTEER_MANAGEMENT",
    level: "BEGINNER",
    targetAudience:
      "Volunteer coordinators, program managers, small nonprofit teams, and board members who oversee volunteers.",
    learningObjectives: [
      "Write volunteer role descriptions with clear boundaries.",
      "Match screening to risk and program requirements.",
      "Prepare orientation, supervision, and recognition.",
      "Handle concerns and exits consistently.",
    ],
    estimatedMinutes: 30,
    modules: [
      {
        title: "Design the role, support the person",
        description:
          "Volunteers need clarity and support, not just a list of tasks.",
        lessons: [
          {
            slug: "design-volunteer-roles-that-work",
            title: "Design roles volunteers can succeed in",
            summary:
              "Define purpose, tasks, time, supervision, boundaries, and the difference between volunteer and employee work.",
            estimatedMinutes: 15,
            content: `## Start with a real role

A volunteer role description should explain why the role exists, what the volunteer will do, when and where, who supervises them, and what training is provided. Include physical or access requirements and any age or background-check requirements that genuinely apply.

Limit the role to what one person can reasonably do. “Help with everything” is not a role. Clear tasks make recruitment easier and reduce frustration.

## Keep boundaries clear

Volunteers should not be used to avoid paying employees for work that legally requires an employment relationship. Role design, scheduling, supervision, and reimbursement practices should be reviewed with qualified counsel when the organization is unsure.

Define what volunteers may not do, such as handling certain confidential records or making clinical decisions. Make escalation paths explicit.

## Match the role to risk

A one-day park cleanup has different screening needs from a role that works alone with children or handles money. Assess the risk of the role, the population served, and applicable legal requirements. Do not collect sensitive information without a purpose and a retention plan.

## Recruit with a clear ask

Describe the impact, time commitment, location, and next step. Be honest about the less glamorous parts. Ask about skills and availability, but do not promise a role before screening and placement are complete.

> Educational guidance only. Screening, background-check, employment, and privacy requirements vary by role and jurisdiction. Confirm obligations with qualified counsel and official sources.`,
            readingMaterials:
              "Review the volunteer application and handbook outline. Draft one role description and identify the screening steps justified by its risk.",
            relatedArticleSlugs: [
              "volunteer-management",
              "creating-operating-procedures",
            ],
            relatedTemplateSlugs: [
              "volunteer-application",
              "volunteer-handbook",
            ],
            quiz: quiz("Role design", [
              {
                prompt: "A strong volunteer role description should include:",
                explanation:
                  "Purpose, tasks, schedule, supervision, training, and boundaries make the role workable.",
                options: [
                  { text: "Only a list of tasks" },
                  {
                    text: "Purpose, tasks, time, supervision, training, and boundaries",
                    correct: true,
                  },
                  { text: "A promise of future employment" },
                ],
              },
              {
                prompt: "Screening requirements should be:",
                explanation:
                  "Screening should match the role's actual risk and applicable requirements, not be copied blindly.",
                options: [
                  { text: "Identical for every volunteer role" },
                  {
                    text: "Based on the role, population served, and applicable legal requirements",
                    correct: true,
                  },
                  { text: "Skipped for all small organizations" },
                ],
              },
            ]),
          },
          {
            slug: "support-and-retain-volunteers",
            title: "Screen, support, and retain volunteers",
            summary:
              "Use orientation, supervision, feedback, recognition, and a fair exit process.",
            estimatedMinutes: 15,
            content: `## Orientation sets expectations

Before the first shift, explain the mission, the role, confidentiality, safety, reporting, and who to call when something goes wrong. Provide the policies that apply. Confirm that the volunteer understands the commitment and any required training.

Keep orientation proportionate. A volunteer sorting donations may not need the same training as a volunteer handling client intake.

## Supervise without hovering

Assign a named supervisor and a simple check-in rhythm. Ask what is working and what is getting in the way. Give specific feedback when expectations are not met. Document serious performance or conduct concerns.

## Recognize the contribution honestly

Recognition should fit the volunteer's preferences and the organization's culture. A personal thank-you, a reference, a learning opportunity, or a public acknowledgment may matter more than a generic event. Do not use recognition as a substitute for support or clear expectations.

## Measure what matters

Track retention, hours, role outcomes, and volunteer feedback. High hours do not necessarily mean a healthy program. Look at no-show rates, complaints, and whether volunteers feel prepared.

## Handle exits fairly

Use the same process for a volunteer who is not a fit as for one who leaves voluntarily. Explain the concern, give the volunteer a chance to respond where appropriate, document the decision, and protect confidentiality. If a volunteer is removed for safety or conduct reasons, follow the organization's policy and applicable reporting obligations.

## Protect the program

Check insurance and risk-management requirements. Review driving, money handling, social media, and client-contact practices. A clear volunteer handbook prevents many problems and makes expectations consistent.

> General educational guidance. Follow your organization's policies, insurance requirements, and applicable law. Seek qualified advice for adverse actions or safety incidents.`,
            readingMaterials:
              "Build a first-90-days volunteer support plan: orientation, check-ins, feedback, recognition, and exit. Include the named supervisor for each step.",
            relatedArticleSlugs: [
              "volunteer-management",
              "creating-an-employee-handbook",
            ],
            relatedTemplateSlugs: [
              "volunteer-handbook",
              "volunteer-hours-tracker",
              "volunteer-application",
            ],
            quiz: quiz("Volunteer support", [
              {
                prompt: "What should happen before a volunteer's first shift?",
                explanation:
                  "Orientation should cover mission, role, safety, confidentiality, reporting, and training.",
                options: [
                  { text: "Nothing; training can wait until a problem occurs" },
                  {
                    text: "A clear orientation to the role, policies, safety, and reporting",
                    correct: true,
                  },
                  { text: "A promise of paid employment" },
                ],
              },
              {
                prompt: "A volunteer's actions are unsafe. The organization should:",
                explanation:
                  "Follow policy, address the concern promptly, document it, and protect confidentiality and required reporting.",
                options: [
                  { text: "Ignore it if the volunteer has volunteered for years" },
                  {
                    text: "Address it promptly through the documented process and applicable reporting rules",
                    correct: true,
                  },
                  { text: "Discuss it publicly with other volunteers" },
                ],
              },
            ]),
          },
        ],
      },
    ],
  },
  {
    slug: "human-resources-nonprofit-teams",
    title: "Human Resources for Nonprofit Teams",
    description:
      "Plan work, classify workers carefully, document performance, and build fair hiring and feedback practices for a small nonprofit.",
    category: "HUMAN_RESOURCES",
    level: "INTERMEDIATE",
    targetAudience:
      "Executive directors, managers, and operations staff who hire or supervise people.",
    learningObjectives: [
      "Distinguish common worker relationships and when to seek advice.",
      "Write a job description tied to real work.",
      "Create a consistent hiring and onboarding process.",
      "Document feedback and performance concerns fairly.",
    ],
    estimatedMinutes: 40,
    modules: [
      {
        title: "Plan the work and document the relationship",
        description:
          "Human-resources decisions are fact-specific; good documentation and advice reduce risk.",
        lessons: [
          {
            slug: "plan-work-and-classify-workers-carefully",
            title: "Plan work and classify workers carefully",
            summary:
              "Understand why employee, contractor, intern, and volunteer labels are not interchangeable.",
            estimatedMinutes: 20,
            content: `## Start with the work

Write down what needs to be done, who supervises it, how success is measured, and what tools and training are required. That analysis should precede hiring. A job description is not a wish list; it is a working document that supports recruitment, supervision, and fair evaluation.

## Worker classification is fact-specific

Calling someone a contractor does not make them one. Classification depends on factors such as control, supervision, schedule, tools, integration into the organization, and opportunity for profit or loss. The tests and consequences vary by jurisdiction and area of law, including tax, wage-and-hour, and benefits.

Do not use a volunteer role to avoid paying an employee for work that should be compensated. If the relationship is unclear, pause and get qualified advice before making commitments.

## Know the difference between policies and law

An employee handbook communicates expectations, but it does not replace legal requirements or a collective bargaining agreement. Some policies must be applied consistently; others may create contractual obligations. Have counsel review handbook language and required notices for your jurisdiction.

## Budget the whole employee

The cost of a role includes salary or wages, payroll taxes, benefits, insurance, equipment, training, and management time. A grant that covers salary alone may not cover the true cost. Build the full cost into the budget and be transparent about gaps.

## Protect personnel information

Keep medical, payroll, immigration, and disciplinary records confidential and access-controlled. Define who can see what and how long records are retained. Do not place personnel files in shared drives open to all staff or volunteers.

> General educational guidance only. Employment, classification, wage, privacy, and benefits law are fact-specific and vary. Consult qualified employment counsel and official agencies before acting.`,
            readingMaterials:
              "Use the job description template to define one role, then list the full cost of employing or contracting for it. Flag any classification question for professional review.",
            relatedArticleSlugs: [
              "creating-an-employee-handbook",
              "payroll-and-employee-expenses",
              "creating-operating-procedures",
            ],
            relatedTemplateSlugs: [
              "job-description-template",
              "employee-handbook-outline",
            ],
            quiz: quiz("Worker planning", [
              {
                prompt: "Does calling a worker an independent contractor determine their legal classification?",
                explanation:
                  "Classification depends on the actual relationship and applicable tests, not only the label used.",
                options: [
                  { text: "Yes, the label is conclusive" },
                  {
                    text: "No, the actual working relationship and applicable rules matter",
                    correct: true,
                  },
                  { text: "Only for organizations with more than ten employees" },
                ],
              },
              {
                prompt: "A complete employee cost estimate should include:",
                explanation:
                  "Payroll taxes, benefits, equipment, training, and management time are part of the real cost.",
                options: [
                  { text: "Salary only" },
                  {
                    text: "Salary plus payroll taxes, benefits, equipment, training, and related costs",
                    correct: true,
                  },
                  { text: "Only the amount a grant will reimburse" },
                ],
              },
            ]),
          },
          {
            slug: "hire-support-and-document-fairly",
            title: "Create fair hiring and feedback practices",
            summary:
              "Use consistent criteria, structured interviews, onboarding, and documented feedback.",
            estimatedMinutes: 20,
            content: `## Define criteria before recruiting

Use the job description to separate essential functions from preferred qualifications. Ask the same core questions of comparable candidates and record responses against the criteria. Avoid questions about protected characteristics or unrelated personal information.

## Make the process predictable

Tell candidates what to expect, who will interview them, and when they will hear back. Keep interview panels consistent where practical. If a work sample is required, make it relevant to the role and avoid asking candidates to do unpaid work that produces real value for the organization.

## Onboard with a plan

A first-week plan should cover the mission, role expectations, key people, tools, safety, confidentiality, payroll and benefits information, and the first 30/60/90-day priorities. Check in at the end of the first week and first month. Ask what is unclear.

## Give feedback early and specifically

Do not wait for an annual review to address a performance problem. Describe the observation, its impact, and the expected change. Listen to the employee's perspective. Document the conversation and the agreed next steps. Follow the organization's policy and applicable law.

## Separate performance from personality

Use observable behavior and job-related results. Avoid labels such as “not a team player” without examples. Set a reasonable follow-up period and offer support or training when appropriate.

## Keep records consistent

Store hiring, onboarding, feedback, and separation records in a controlled system. Limit access to those who need it. Keep retention decisions consistent with policy and legal requirements.

## When in doubt, get advice

Adverse employment actions, accommodation requests, complaints, and separations can have legal consequences. Involve qualified counsel and follow your policies before acting.

> General educational guidance only. This is not employment law advice. Requirements vary by jurisdiction and by organization. Consult qualified employment counsel.`,
            readingMaterials:
              "Draft a structured interview guide and a 30/60/90-day onboarding checklist for one role. Identify who will review personnel records and how access is limited.",
            relatedArticleSlugs: [
              "creating-an-employee-handbook",
              "creating-operating-procedures",
            ],
            relatedTemplateSlugs: [
              "job-description-template",
              "employee-onboarding-checklist",
              "employee-evaluation-form",
            ],
            quiz: quiz("Fair people practices", [
              {
                prompt: "When should a performance concern be discussed with an employee?",
                explanation:
                  "Early, specific feedback gives the employee a chance to improve and creates a fair record.",
                options: [
                  { text: "Only at the annual review" },
                  { text: "Early, with specific observations and next steps", correct: true },
                  { text: "After the employee has already been dismissed" },
                ],
              },
              {
                prompt: "Which is a stronger interview practice?",
                explanation:
                  "Consistent, job-related questions and documented criteria reduce bias and improve comparison.",
                options: [
                  { text: "Asking each candidate different personal questions" },
                  {
                    text: "Using consistent job-related questions and recorded criteria",
                    correct: true,
                  },
                  { text: "Deciding before the interview and skipping notes" },
                ],
              },
            ]),
          },
        ],
      },
    ],
  },
  {
    slug: "nonprofit-technology-essentials",
    title: "Practical Nonprofit Technology",
    description:
      "Choose software around real workflows, reduce risky access, and build backups and incident habits that fit a small organization.",
    category: "NONPROFIT_TECHNOLOGY",
    level: "BEGINNER",
    targetAudience:
      "Small nonprofit leaders, operations staff, and anyone responsible for software or data.",
    learningObjectives: [
      "Map a workflow before selecting a tool.",
      "Evaluate cost, accessibility, privacy, and support.",
      "Reduce account and data-access risk.",
      "Create a backup and incident-response plan.",
    ],
    estimatedMinutes: 35,
    modules: [
      {
        title: "Choose tools and protect the work",
        description:
          "Technology should support a documented workflow and protect sensitive information.",
        lessons: [
          {
            slug: "choose-tools-around-workflows",
            title: "Choose tools around workflows",
            summary:
              "Avoid buying software before understanding the process, users, data, and true cost.",
            estimatedMinutes: 17,
            content: `## Describe the workflow first

Write the current process from start to finish: who enters data, what happens next, where the record lives, and how the work is reported. Identify the bottleneck and the risk. Only then evaluate tools.

A tool that solves the wrong process adds cost and confusion. A spreadsheet may be sufficient for a small, stable workflow; a shared database may be necessary when multiple people need permissions and history.

## Compare the whole cost

Consider subscription fees, implementation time, training, migration, integrations, support, and the staff time required to maintain the system. Ask about nonprofit discounts but do not choose a product only because it is discounted.

## Ask hard questions

- What data will the tool hold, and where is it stored?
- Who can export the data, and in what format?
- What happens if the organization stops paying?
- Does it meet accessibility needs?
- What is the support model and uptime history?
- Can permissions be limited by role?
- How are backups handled?

## Pilot before committing

Run a small pilot with the people who will use the tool. Test the actual workflow, including a mistake and a report. Document the decision and the owner. Avoid importing sensitive data until privacy, access, and retention are clear.

## Train and document

A short internal guide should explain how to log in, who approves access, how to get help, and how to export data. Training reduces shadow systems and inconsistent records.

> General technology guidance. Review vendor terms, privacy obligations, and accessibility requirements for your organization's data and programs.`,
            readingMaterials:
              "Map one workflow and list the data it touches. Use the technology purchasing worksheet to compare at least two options on total cost and risk.",
            relatedArticleSlugs: [
              "choosing-nonprofit-software",
              "nonprofit-technology-discounts",
              "website-security",
            ],
            relatedTemplateSlugs: [
              "technology-purchasing-worksheet",
              "technology-acceptable-use-policy",
            ],
            quiz: quiz("Choosing software", [
              {
                prompt: "What should come before selecting a new software tool?",
                explanation:
                  "Understanding the workflow, users, data, and true cost prevents tool-driven process problems.",
                options: [
                  { text: "A vendor demo" },
                  {
                    text: "A clear map of the current workflow and its risks",
                    correct: true,
                  },
                  { text: "The largest available nonprofit discount" },
                ],
              },
              {
                prompt: "Which question is important when evaluating a vendor?",
                explanation:
                  "Data export, access controls, backups, and exit terms affect long-term control and risk.",
                options: [
                  { text: "Only whether the logo looks modern" },
                  {
                    text: "How data can be exported and who can access it",
                    correct: true,
                  },
                  { text: "Whether the sales representative is friendly" },
                ],
              },
            ]),
          },
          {
            slug: "protect-access-data-and-backups",
            title: "Protect access, data, and backups",
            summary:
              "Use role-based access, strong authentication, least privilege, tested backups, and a simple incident plan.",
            estimatedMinutes: 18,
            content: `## Give the least access needed

Create accounts for named people, not shared logins. Assign the minimum permissions required for the role. Remove access promptly when someone leaves or changes roles. Review administrator accounts regularly.

Use multi-factor authentication for email, finance, donor, client, and administrative systems. A password manager can help staff use unique passwords without writing them on shared notes.

## Know what data you hold

Inventory client, donor, volunteer, payroll, and program records. Identify which systems contain sensitive information and who is responsible for each. Do not collect data without a use and a retention plan. Avoid sending sensitive records through personal email or unapproved messaging tools.

## Back up and test restoration

A backup is not useful if it cannot be restored. Define what is backed up, how often, where the backup is stored, who can restore it, and how restoration is tested. Keep at least one copy separate from the primary system and protect it from ransomware or accidental deletion.

## Prepare for an incident

Write a one-page response plan: who leads, how to contain the issue, who to notify internally, how to preserve evidence, and where to get legal or insurance advice. Do not promise that an incident will never happen; practice the first hour.

## Secure the website and public forms

Keep software updated, remove unused plugins, use HTTPS, and limit administrative access. Test forms with fake data before collecting real information. Tell users what data you collect and why.

> General technology guidance. Security and privacy obligations depend on the data, jurisdiction, and contracts. Consult qualified advisors for incidents and regulated data.`,
            readingMaterials:
              "Complete a data inventory for your three most important systems. Then schedule a restore test and identify the person who will lead a security incident.",
            relatedArticleSlugs: [
              "cybersecurity-for-small-nonprofits",
              "protecting-donor-and-client-information",
              "data-backup-strategies",
            ],
            relatedTemplateSlugs: [
              "password-management-policy",
              "data-backup-checklist",
              "cybersecurity-incident-response-plan",
            ],
            quiz: quiz("Data protection", [
              {
                prompt: "What is the safest approach to system access?",
                explanation:
                  "Named accounts with least-privilege permissions and prompt removal reduce risk.",
                options: [
                  { text: "One shared administrator login for the whole team" },
                  {
                    text: "Named accounts with the minimum permissions needed",
                    correct: true,
                  },
                  { text: "Giving every volunteer administrator access" },
                ],
              },
              {
                prompt: "A backup is only reliable when:",
                explanation:
                  "Restoration must be tested; an untested backup may fail when needed.",
                options: [
                  { text: "It is created once a year" },
                  { text: "Someone has tested restoring it", correct: true },
                  { text: "It is stored on the same computer as the original" },
                ],
              },
            ]),
          },
        ],
      },
    ],
  },
  {
    slug: "legal-compliance-foundations",
    title: "Legal and Compliance Foundations",
    description:
      "Learn the recurring federal and state obligations that nonprofit leaders must verify, assign, and place on a compliance calendar.",
    category: "LEGAL_AND_COMPLIANCE",
    level: "BEGINNER",
    targetAudience:
      "Founders, executive directors, board treasurers, and operations staff responsible for filings.",
    learningObjectives: [
      "Distinguish federal tax obligations from state filings.",
      "Identify records needed to support recurring filings.",
      "Build a compliance calendar with official sources and owners.",
      "Recognize when to escalate a question to counsel or a tax professional.",
    ],
    estimatedMinutes: 40,
    modules: [
      {
        title: "Know the recurring obligations",
        description:
          "Compliance is an ongoing operating system, not a one-time filing.",
        lessons: [
          {
            slug: "know-recurring-federal-and-state-obligations",
            title: "Know recurring federal and state obligations",
            summary:
              "Map the annual information return and separate state registration, tax, and employment obligations.",
            estimatedMinutes: 20,
            content: `## Federal and state are separate

A 501(c)(3) organization may have federal reporting obligations, such as the annual information return (Form 990 series), employment-tax filings if it has employees, and other filings depending on activities. State obligations may include annual reports, charitable-solicitation registration and renewals, state tax filings, and employment registrations.

Do not assume that a federal determination covers state registration or state tax. Confirm the requirements that apply to your organization's activities and locations.

## The annual information return

The IRS requires most exempt organizations to file an annual information return, with exceptions and different forms based on size and activity. The due date and extensions depend on the organization's tax year and filing status. Penalties can apply for late filing, and repeated failures can affect exempt status.

Gather the records before the deadline: financial statements, governance information, program descriptions, compensation data, grants, and significant transactions. The form asks about governance and policies, not just numbers. Review draft answers with the board or finance committee where appropriate.

## State charitable registration

States may require registration before soliciting charitable contributions. Requirements, exemptions, fees, and renewal dates vary. Maintain a calendar by state and keep the official source for each requirement. Registration is generally not the same as incorporation or federal tax exemption.

## Employment and other registrations

Payroll, workers' compensation, unemployment insurance, sales-tax exemptions, and local licenses may apply. Assign an owner and verify the current requirement with the relevant agency. Do not rely on a generic checklist without confirming the source date.

> Educational guidance only, not legal or tax advice. Requirements vary by organization, activity, state, and year. Verify with the IRS, your state charity and tax agencies, and qualified professionals.`,
            readingMaterials:
              "Open the compliance center and identify the federal and state sources that apply to your organization. Record the source URL and last-reviewed date for each obligation.",
            relatedArticleSlugs: [
              "form-990-reporting",
              "understanding-form-1023-and-1023-ez",
              "document-retention",
            ],
            relatedTemplateSlugs: [
              "charitable-solicitation-compliance-checklist",
              "financial-reporting-template",
              "document-retention-policy",
            ],
            quiz: quiz("Federal and state obligations", [
              {
                prompt: "Does federal 501(c)(3) recognition automatically satisfy state charitable registration?",
                explanation:
                  "Federal tax exemption and state charitable registration are separate requirements; state rules vary.",
                options: [
                  { text: "Yes, federal recognition covers every state filing" },
                  {
                    text: "No, state registration and tax obligations are separate",
                    correct: true,
                  },
                  { text: "Only for organizations without employees" },
                ],
              },
              {
                prompt: "What should a compliance calendar include?",
                explanation:
                  "Each obligation should have an owner, due date, official source, and status.",
                options: [
                  { text: "Only the organization's anniversary date" },
                  {
                    text: "Due dates, owners, official sources, and filing status",
                    correct: true,
                  },
                  { text: "Unverified deadlines copied from a blog" },
                ],
              },
            ]),
          },
          {
            slug: "build-a-verifiable-compliance-calendar",
            title: "Build a verifiable compliance calendar",
            summary:
              "Turn obligations into an owned calendar with source links, evidence, and escalation points.",
            estimatedMinutes: 20,
            content: `## One row per obligation

For each filing or recurring requirement, record:

- the obligation and jurisdiction;
- whether it is a legal requirement or recommended practice;
- the due date or triggering event;
- the owner and backup owner;
- the official source URL;
- the current status;
- evidence of submission or completion; and
- the next review date.

Avoid assigning a deadline without a source. If the requirement is unclear, mark it for review rather than guessing.

## Build backward from the deadline

Set internal preparation dates before the official due date. For an annual return, that may mean a close meeting, a draft review, board approval, and a final quality check. For a charitable renewal, gather financials and program updates early.

## Keep evidence

Save confirmations, acknowledgments, filed forms, and payment receipts in a controlled location. Record who submitted the filing and when. If a portal changes or a confirmation is missing, follow up with the agency.

## Review and escalate

Schedule a quarterly review of the calendar. Investigate changes in law or agency guidance and update the source and due date. Escalate uncertain legal, tax, or employment questions to qualified counsel or a tax professional. Do not let an unverified assumption become an organizational deadline.

## Separate compliance from mission

Compliance protects the organization's ability to pursue the mission, but it is not a measure of program quality. Give the board a concise risk report: upcoming filings, overdue items, and unresolved questions.

> Educational guidance only. This course does not provide legal or tax advice. Official agency guidance and qualified professional advice control specific decisions.`,
            readingMaterials:
              "Create a calendar with at least three recurring obligations. For each, include the official source, owner, internal preparation date, and evidence location.",
            relatedArticleSlugs: [
              "document-retention",
              "form-990-reporting",
              "internal-financial-controls",
            ],
            relatedTemplateSlugs: [
              "charitable-solicitation-compliance-checklist",
              "document-retention-policy",
            ],
            quiz: quiz("Compliance calendar", [
              {
                prompt: "A compliance deadline without an official source should be:",
                explanation:
                  "Unverified deadlines should be reviewed and sourced rather than treated as settled.",
                options: [
                  { text: "Added as a firm deadline anyway" },
                  {
                    text: "Marked for review and verified with the official agency",
                    correct: true,
                  },
                  { text: "Deleted without follow-up" },
                ],
              },
              {
                prompt: "Why keep filing confirmations?",
                explanation:
                  "Evidence of submission helps resolve disputes and supports board oversight.",
                options: [
                  { text: "They replace the need to file" },
                  {
                    text: "They provide evidence of timely submission and support oversight",
                    correct: true,
                  },
                  { text: "They are public marketing materials" },
                ],
              },
            ]),
          },
        ],
      },
    ],
  },
  {
    slug: "organizational-growth-capacity",
    title: "Growing Capacity Without Breaking the Mission",
    description:
      "Decide what to scale, what to protect, and what capacity—people, systems, and measurement—must exist before growth.",
    category: "ORGANIZATIONAL_GROWTH",
    level: "ADVANCED",
    targetAudience:
      "Executive directors, senior program leaders, and board members considering expansion.",
    learningObjectives: [
      "Test whether a program is ready to scale.",
      "Identify operational capacity that growth will require.",
      "Use outcome and cost data to make a growth decision.",
      "Protect mission and quality during expansion.",
    ],
    estimatedMinutes: 35,
    modules: [
      {
        title: "Scale deliberately",
        description:
          "Growth is a set of capacity decisions, not a goal by itself.",
        lessons: [
          {
            slug: "decide-what-to-scale-and-what-to-protect",
            title: "Decide what to scale and what to protect",
            summary:
              "Evaluate demand, evidence, cost, quality, and mission fit before expanding a program.",
            estimatedMinutes: 17,
            content: `## Growth is not automatically success

An organization can grow revenue, staff, and programs while weakening the quality that made it effective. Before scaling, define what “better” means and what must remain true.

Ask:

- Is there demonstrated demand from the people served?
- Does the program have evidence or strong learning that supports expansion?
- What quality standard must be protected?
- What will the organization stop or slow down to make room?
- What is the full cost per participant at higher volume?
- What could fail at scale?

## Separate replication from expansion

Adding more participants in the same location is different from replicating a model in a new community or through a partner. Replication requires training, fidelity guidance, local relationships, and governance. Do not assume a successful local program will transfer unchanged.

## Protect the mission

Write down the non-negotiables: who the organization serves, how it treats people, what it will not do for money, and how it makes decisions when growth creates pressure. Revisit the mission and theory of change with the board.

## Make a deliberate stop list

Growth consumes management attention. Decide which existing activities will be reduced, redesigned, or paused. A plan that adds without subtracting is likely to strain staff and quality.

> General organizational guidance. Growth decisions should reflect your mission, legal obligations, financial capacity, and community context.`,
            readingMaterials:
              "Use the strategic-planning guide to write a one-page scale test for one program. Include demand, evidence, quality, cost, and the stop list.",
            relatedArticleSlugs: [
              "developing-a-nonprofit-strategic-plan",
              "measuring-nonprofit-impact",
              "building-community-partnerships",
            ],
            relatedTemplateSlugs: [
              "nonprofit-business-planning-worksheet",
              "mission-and-vision-worksheet",
            ],
            quiz: quiz("Scale readiness", [
              {
                prompt: "What is a key question before scaling a successful local program?",
                explanation:
                  "Growth requires evidence, demand, full cost, and capacity—not only past success.",
                options: [
                  { text: "Can we add it without changing anything else?" },
                  {
                    text: "What quality standard must be protected and what capacity will growth require?",
                    correct: true,
                  },
                  { text: "Will it make the annual report look larger?" },
                ],
              },
              {
                prompt: "A growth plan should include:",
                explanation:
                  "Capacity is finite; a credible plan identifies what will be reduced or paused.",
                options: [
                  { text: "Only new activities" },
                  {
                    text: "What the organization will stop, slow, or redesign",
                    correct: true,
                  },
                  { text: "A promise to double every program" },
                ],
              },
            ]),
          },
          {
            slug: "plan-capacity-roles-and-measurement",
            title: "Plan capacity, roles, and measurement",
            summary:
              "Build the staffing, systems, financial, and learning infrastructure that growth will require.",
            estimatedMinutes: 18,
            content: `## Name the capacity gaps

Growth may require new management layers, training, technology, finance capacity, data systems, or partnerships. Build a capacity map with current state, required state, owner, cost, and timeline.

Do not assume existing staff can absorb unlimited additional work. If a grant funds a new program but not the management and administrative support it creates, the organization may still be underfunded.

## Design roles before hiring

Write the work, decision rights, and supervision for each new role. Clarify what the role owns and what it does not. A new program director without authority to make program decisions will struggle.

## Measure quality and equity

Track participation, completion, outcomes, cost per outcome, and any unintended effects. Disaggregate data where appropriate and lawful to see who is served and who is left out. Do not use a single aggregate number to claim success.

## Use decision gates

Define what evidence would cause the organization to continue, adjust, or stop. Set review dates before the expansion begins. A pilot with clear gates is easier to learn from and easier to end responsibly.

## Communicate honestly

Tell staff, partners, and funders what is changing, what is not yet known, and how decisions will be made. Growth creates uncertainty; clear communication reduces rumor and burnout.

## Protect financial resilience

Model the cash flow of expansion, including hiring and training before revenue arrives. Maintain reserves appropriate to the risk. Do not let a growth plan depend on a single unconfirmed grant.

> General organizational guidance. Financial, employment, and legal decisions require qualified advice and current official sources.`,
            readingMaterials:
              "Create a capacity map for one growth scenario. Include the roles, systems, costs, evidence gates, and the decision that would stop the expansion.",
            relatedArticleSlugs: [
              "developing-a-nonprofit-strategic-plan",
              "measuring-nonprofit-impact",
              "creating-a-fundraising-strategy",
            ],
            relatedTemplateSlugs: [
              "nonprofit-business-planning-worksheet",
              "annual-nonprofit-budget-spreadsheet",
            ],
            quiz: quiz("Capacity planning", [
              {
                prompt: "What is a decision gate in a growth plan?",
                explanation:
                  "A decision gate is a pre-defined review point with evidence for continuing, adjusting, or stopping.",
                options: [
                  { text: "A marketing slogan" },
                  {
                    text: "A review point with defined evidence for continuing, adjusting, or stopping",
                    correct: true,
                  },
                  { text: "A guarantee that growth will continue" },
                ],
              },
              {
                prompt: "Why can a grant that covers only direct program costs create risk?",
                explanation:
                  "Growth creates management, administrative, and systems costs that may remain unfunded.",
                options: [
                  { text: "Because grants cannot pay for programs" },
                  {
                    text: "Because the program may need unfunded management and administrative capacity",
                    correct: true,
                  },
                  { text: "Because all grants require matching funds" },
                ],
              },
            ]),
          },
        ],
      },
    ],
  },
];

export function validateLearningCatalog(): string[] {
  const errors: string[] = [];
  const courseSlugs = new Set<string>();
  const lessonSlugs = new Set<string>();

  for (const course of PHASE10_COURSES) {
    if (courseSlugs.has(course.slug)) errors.push(`Duplicate course slug: ${course.slug}`);
    courseSlugs.add(course.slug);
    if (course.modules.length === 0) errors.push(`${course.slug}: no modules`);
    if (course.learningObjectives.length < 2) {
      errors.push(`${course.slug}: add at least two learning objectives`);
    }
    for (const courseModule of course.modules) {
      if (courseModule.lessons.length === 0) {
        errors.push(`${course.slug}: module “${courseModule.title}” has no lessons`);
      }
      for (const lesson of courseModule.lessons) {
        if (lessonSlugs.has(lesson.slug)) {
          errors.push(`Duplicate lesson slug: ${lesson.slug}`);
        }
        lessonSlugs.add(lesson.slug);
        if (lesson.content.trim().length < 200) {
          errors.push(`${lesson.slug}: lesson content is too short`);
        }
        if (lesson.quiz) {
          if (lesson.quiz.questions.length === 0) {
            errors.push(`${lesson.slug}: quiz has no questions`);
          }
          for (const question of lesson.quiz.questions) {
            const correct = question.options.filter((option) => option.correct).length;
            if (correct !== 1) {
              errors.push(`${lesson.slug}: quiz question must have exactly one correct option`);
            }
          }
        }
      }
    }
  }
  return errors;
}
