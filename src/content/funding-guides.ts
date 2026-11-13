export type FundingGuideSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type FundingGuide = {
  slug: string;
  title: string;
  summary: string;
  readingTime: string;
  sections: FundingGuideSection[];
  sources: Array<{ label: string; href: string }>;
};

export const FUNDING_GUIDES: FundingGuide[] = [
  {
    slug: "how-to-find-funding",
    title: "How to find funding that fits your organization",
    summary:
      "Build a focused funding search around your mission, geography, budget, and readiness instead of chasing every open application.",
    readingTime: "8 min read",
    sections: [
      {
        heading: "Start with a funding profile",
        paragraphs: [
          "Before opening a search portal, write down what you actually need money for and what you can credibly deliver. Include the program or operating cost, the geography you serve, the population you reach, your annual budget, your tax-exempt status, and the documents you already have.",
          "A clear funding profile prevents wasted applications. It also helps you explain your request consistently when you contact a program officer or submit a letter of inquiry.",
        ],
        bullets: [
          "Name the specific expense: staff, equipment, a program expansion, or general operations.",
          "State the amount you need and the time period it must cover.",
          "List the places you work and the communities you serve.",
          "Record your legal name, tax-exempt status, Unique Entity ID if you have one, and latest audited or reviewed financial statements.",
        ],
      },
      {
        heading: "Search official sources first",
        paragraphs: [
          "For federal funding, Grants.gov is the official notice system. SAM.gov is the official registration system for entities doing business with the federal government. For private funding, begin with the funder's own guidelines and recent grant history rather than a third-party list that may be out of date.",
          "State agencies, community foundations, and corporate giving pages publish their own eligibility rules and timelines. A directory can help you discover a funder, but the official program page controls the facts.",
        ],
      },
      {
        heading: "Qualify before you write",
        paragraphs: [
          "Score each opportunity against a short checklist. If the funder does not serve your geography, does not accept your organization type, or requires a certification you do not have, stop there. A smaller list of strong fits is better than a large list of weak ones.",
        ],
        bullets: [
          "Does the funder support your issue area and approach?",
          "Are you legally eligible, including any fiscal sponsorship or registration requirement?",
          "Can you meet the deadline and required documents without rushing?",
          "Is the award size realistic for your budget and the work you described?",
          "Will the reporting requirements be manageable after the grant ends?",
        ],
      },
      {
        heading: "Keep a living pipeline",
        paragraphs: [
          "Track each opportunity with its official link, deadline, contact, requirements, and your decision. Record why you did or did not apply. That record becomes useful when the next cycle opens and when your board asks how fundraising is progressing.",
        ],
      },
    ],
    sources: [
      { label: "Grants.gov", href: "https://www.grants.gov/" },
      { label: "SAM.gov", href: "https://sam.gov/" },
      { label: "Candid", href: "https://candid.org/" },
    ],
  },
  {
    slug: "approaching-foundations",
    title: "How to approach a foundation",
    summary:
      "Research the funder, follow its process, and make a respectful first contact that shows fit without wasting anyone's time.",
    readingTime: "7 min read",
    sections: [
      {
        heading: "Read the guidelines before you introduce yourself",
        paragraphs: [
          "Foundation websites usually explain priorities, geography, average grant size, application process, and whether unsolicited requests are welcome. Read the current guidelines and the most recent available grant list. If the foundation says it does not accept unsolicited proposals, respect that instruction.",
          "Look for evidence of fit: similar organizations, similar communities, or a stated priority that connects directly to your work. Do not treat a foundation's broad mission statement as proof that it will fund any program.",
        ],
      },
      {
        heading: "Make a specific, brief first contact",
        paragraphs: [
          "When the foundation invites inquiries, keep the first message short. Explain who you are, the need, the requested amount, and why this funder is relevant. Link to your official website and attach only the materials the guidelines request.",
          "Avoid mass emails. A program officer can tell when a letter was written for many funders at once. Name the foundation's actual priority and connect it to a concrete result you can deliver.",
        ],
        bullets: [
          "Use the funder's preferred channel and contact person.",
          "State the request and the geography in the first paragraph.",
          "Keep the first email or letter to one page unless the guidelines say otherwise.",
          "Do not send a full proposal when the funder asks for a letter of inquiry.",
        ],
      },
      {
        heading: "Prepare for a real conversation",
        paragraphs: [
          "If a program officer invites a call, be ready to discuss the problem, your approach, the people you serve, your capacity to deliver, and how you will measure progress. Ask what the foundation considers a strong fit and what its reporting expectations are.",
          "Do not promise outcomes you cannot measure or describe partnerships you have not confirmed. A candid conversation about what you can deliver is more useful than an oversized proposal.",
        ],
      },
      {
        heading: "Follow up without pressure",
        paragraphs: [
          "If the guidelines give a decision timeline, wait for it. If they do not, one polite follow-up after a reasonable interval is enough. Record the contact and the outcome so your organization does not duplicate outreach.",
        ],
      },
    ],
    sources: [
      { label: "Candid", href: "https://candid.org/" },
      {
        label: "Council on Foundations",
        href: "https://cof.org/",
      },
    ],
  },
  {
    slug: "write-a-grant-proposal",
    title: "How to write a grant proposal",
    summary:
      "Turn a funder's questions into a clear argument: the need, your approach, your capacity, the budget, and the result.",
    readingTime: "10 min read",
    sections: [
      {
        heading: "Answer the funder's question, not a generic prompt",
        paragraphs: [
          "Use the funder's review criteria as an outline. If the application asks for a statement of need, do not spend that section describing your organization's history. If it asks for organizational capacity, give evidence of governance, staff, financial management, and past results.",
          "Follow the word limits and required attachments exactly. Reviewers often screen for eligibility and completeness before they evaluate the quality of the idea.",
        ],
      },
      {
        heading: "Build the argument in a logical order",
        paragraphs: [
          "A strong proposal connects a documented need to a specific intervention, then shows why your organization can carry it out and how you will know whether it worked. Every claim should be supportable.",
        ],
        bullets: [
          "Need: who is affected, how you know, and why the current response is insufficient.",
          "Approach: what you will do, who will do it, and why this method is appropriate.",
          "Capacity: governance, staff, partnerships, financial controls, and relevant experience.",
          "Evaluation: the measures you will use and how you will use the findings.",
          "Sustainability: what happens after this funding, without promising revenue you do not have.",
        ],
      },
      {
        heading: "Use evidence without overclaiming",
        paragraphs: [
          "Cite local data, program records, or credible public sources. Explain the limits of the evidence. If you are piloting a new approach, say so and describe how you will learn from it. Reviewers generally trust a careful plan more than a guarantee of transformational results.",
          "Do not invent statistics, partners, or outcomes. If a number is an estimate, label it as an estimate and explain the method.",
        ],
      },
      {
        heading: "Edit for clarity and consistency",
        paragraphs: [
          "Ask someone who does not know the program to read the draft. If they cannot explain the problem, the request, and the expected result after one reading, revise it. Check that the title, amount, dates, and participant numbers match the budget and every attachment.",
        ],
        bullets: [
          "Use plain language and short paragraphs.",
          "Define acronyms on first use.",
          "Make the budget add up and explain every major line.",
          "Confirm the final document opens correctly and is within the file-size limit.",
        ],
      },
    ],
    sources: [
      { label: "Grants.gov", href: "https://www.grants.gov/" },
      {
        label: "IRS: Applying for exemption",
        href: "https://www.irs.gov/charities-non-profits/applying-for-tax-exempt-status",
      },
    ],
  },
  {
    slug: "build-a-grant-budget",
    title: "How to build a grant budget",
    summary:
      "Create a budget that matches the proposal, covers the real cost of the work, and can survive an audit or a reporting review.",
    readingTime: "8 min read",
    sections: [
      {
        heading: "Start from the program plan",
        paragraphs: [
          "List every activity the proposal promises, then assign the people, materials, travel, technology, and contracted services needed to deliver it. A budget built from the work plan is easier to defend than a set of round numbers created after the narrative.",
          "Separate direct program costs from administrative or indirect costs. Read the funder's rules on what it will and will not pay for, including equipment thresholds, fringe benefits, and indirect-cost rates.",
        ],
      },
      {
        heading: "Show the calculation",
        paragraphs: [
          "Every line should have a quantity, unit cost, and basis. For example, show the number of staff hours, the hourly rate, and the total. For a contracted service, show the scope and the agreed fee. Reviewers should be able to reproduce your arithmetic.",
        ],
        bullets: [
          "Personnel: role, time commitment, rate, and total.",
          "Fringe: the actual rate and which positions it covers.",
          "Program costs: supplies, materials, participant support, and travel.",
          "Contracts: scope, vendor, and fee.",
          "Administrative costs: only what the funder allows, with the basis stated.",
        ],
      },
      {
        heading: "Check the cash flow",
        paragraphs: [
          "A grant award is not the same as cash in the bank. Some funders reimburse expenses after they are incurred. Others pay in installments or require matching funds. Map the timing of expenses against the timing of payments so the program does not run out of cash.",
          "If cost sharing or matching is required, document the source and value. Do not count the same contribution twice or count volunteer time unless the funder's rules permit it.",
        ],
      },
      {
        heading: "Review before submission",
        paragraphs: [
          "Compare the budget total with the request in the narrative. Check that every proposed activity is funded and every funded line appears in the narrative. Have a finance or board reviewer check the math and the treatment of restricted funds.",
        ],
      },
    ],
    sources: [
      {
        label: "Grants.gov: Budget information",
        href: "https://www.grants.gov/learn-grants/grant-policies.html",
      },
      {
        label: "IRS: Tax-exempt organization financial information",
        href: "https://www.irs.gov/charities-non-profits/charitable-organizations",
      },
    ],
  },
  {
    slug: "write-a-letter-of-inquiry",
    title: "How to write a letter of inquiry",
    summary:
      "Use a short letter to test fit before investing in a full proposal. Lead with the need, the request, and the connection to the funder.",
    readingTime: "5 min read",
    sections: [
      {
        heading: "Keep it to one page",
        paragraphs: [
          "A letter of inquiry is a screening document, not a mini proposal. State who you are, the community or issue you address, the amount you are requesting, and the result you expect. Then explain why this funder is a credible partner.",
          "Use the funder's required format if one exists. If not, a one-page letter with a clear subject line and a short closing is usually enough.",
        ],
      },
      {
        heading: "Use a simple structure",
        paragraphs: [
          "Open with the request and the connection. Spend the middle on the need and your approach. Close with the specific ask, the timeframe, and an invitation to continue the conversation.",
        ],
        bullets: [
          "Paragraph 1: who you are, what you are requesting, and why this funder.",
          "Paragraph 2: the need, with one or two credible data points.",
          "Paragraph 3: what you will do and who benefits.",
          "Paragraph 4: the amount, period, and next step.",
          "Attachment: only what the guidelines request.",
        ],
      },
      {
        heading: "Avoid the common mistakes",
        paragraphs: [
          "Do not bury the request at the end, send a generic letter to dozens of funders, or include unsupported claims about impact. Do not ask the funder to define your program for you. Bring a clear proposal and be open to feedback.",
        ],
      },
      {
        heading: "Track the response",
        paragraphs: [
          "Record the date, contact, and outcome. If the funder declines or does not respond, note the reason if one is given. That information should shape the next cycle and the next version of the letter.",
        ],
      },
    ],
    sources: [
      { label: "Candid", href: "https://candid.org/" },
      {
        label: "Council on Foundations",
        href: "https://cof.org/",
      },
    ],
  },
  {
    slug: "manage-awarded-funding",
    title: "How to manage awarded funding",
    summary:
      "Set up the award correctly, spend only what is allowed, document decisions, and keep the funder informed before a problem becomes a finding.",
    readingTime: "9 min read",
    sections: [
      {
        heading: "Read the award agreement before spending",
        paragraphs: [
          "The award letter, grant agreement, and program guidelines create the rules for the money. Identify the allowed costs, the grant period, reporting dates, matching requirements, procurement rules, and any prior-approval requirements. Put the key dates on the finance and program calendars.",
          "Confirm who can sign, who can approve spending, and who is responsible for the final report. A grant is an organizational obligation, not only a program-team task.",
        ],
      },
      {
        heading: "Separate restricted funds",
        paragraphs: [
          "Record the award in a way that lets you show how much has been received, spent, and committed at any time. Keep the grant's expenses distinct from general operating expenses, even when the same staff member works on several programs.",
          "Use a consistent allocation method for shared costs such as rent or administration. Document the method and apply it consistently.",
        ],
      },
      {
        heading: "Document the work as it happens",
        paragraphs: [
          "Collect attendance records, invoices, contracts, payroll allocations, photos with permission, and other evidence while the work is underway. Reconstructing a year of activity at report time is slow and error-prone.",
        ],
        bullets: [
          "Match every charge to the approved budget line and grant period.",
          "Keep procurement quotes and contracts for purchased services.",
          "Record any change in scope or budget before making it, and request approval when required.",
          "Store records securely and retain them for the period the funder and your own policy require.",
        ],
      },
      {
        heading: "Raise problems early",
        paragraphs: [
          "If a deliverable will be late, a budget line is insufficient, or a key staff member leaves, contact the program officer early. Most funders prefer a timely conversation and a written plan over discovering the problem in a final report.",
        ],
      },
      {
        heading: "Close the award cleanly",
        paragraphs: [
          "Reconcile the grant account, confirm that all obligations are paid, submit the final report on time, and record the funder's response. Ask whether unspent funds must be returned. Update your internal record so future budgets reflect what actually happened.",
        ],
      },
    ],
    sources: [
      {
        label: "Grants.gov: Grant policies",
        href: "https://www.grants.gov/learn-grants/grant-policies.html",
      },
      {
        label: "2 CFR Part 200",
        href: "https://www.ecfr.gov/current/title-2/subtitle-A/chapter-II/part-200",
      },
    ],
  },
  {
    slug: "report-grant-outcomes",
    title: "How to report grant outcomes",
    summary:
      "Report what happened, not only what you hoped would happen. Connect spending to activity, reach, and learning.",
    readingTime: "7 min read",
    sections: [
      {
        heading: "Return to the approved measures",
        paragraphs: [
          "Use the outcomes, indicators, and reporting format the funder approved. If the program changed, explain the change and how it affected the measures. Do not substitute a more favorable metric after the fact without explaining why.",
          "Separate outputs from outcomes. Outputs describe what you delivered, such as sessions or people served. Outcomes describe what changed for participants, organizations, or the community.",
        ],
      },
      {
        heading: "Tell a complete story",
        paragraphs: [
          "A useful report explains the need, the activities, the results, the challenges, and the next step. It includes both numbers and a short example that shows how the work affected a participant or community, with appropriate consent.",
          "If the results are mixed, say so. Explain what you learned and what you will change. Funders need honest information to decide what to support next.",
        ],
        bullets: [
          "Report the grant period and the amount received.",
          "Show spending against the approved budget and explain major variances.",
          "Report each required measure with its definition and data source.",
          "Describe what did not go as planned and how you responded.",
          "Include lessons learned and the plan for the next period.",
        ],
      },
      {
        heading: "Check the numbers before you send",
        paragraphs: [
          "Reconcile participant counts, financial totals, and dates across the narrative, budget, and attachments. Have a second person review the report. Make sure the file opens, the pages are in order, and the submission meets the funder's deadline and format.",
        ],
      },
      {
        heading: "Use the report internally",
        paragraphs: [
          "Share the final report with program staff, finance, and the board. Record the funder's questions and feedback. The next proposal and budget should reflect what this award actually taught you.",
        ],
      },
    ],
    sources: [
      {
        label: "Grants.gov: Grant policies",
        href: "https://www.grants.gov/learn-grants/grant-policies.html",
      },
      {
        label: "USAspending.gov",
        href: "https://www.usaspending.gov/",
      },
    ],
  },
];

export function getFundingGuide(slug: string): FundingGuide | undefined {
  return FUNDING_GUIDES.find((guide) => guide.slug === slug);
}
