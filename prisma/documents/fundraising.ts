import type { DocumentSeed } from "./types";

export const fundraisingDocuments: DocumentSeed[] = [
  {
    slug: "fundraising-plan-template",
    title: "Fundraising Plan Template",
    description:
      "A practical annual fundraising plan covering revenue goals, audiences, channels, calendar, staffing, budget, stewardship, and measurement.",
    category: "fundraising",
    format: "docx",
    version: "1.0",
    usageInstructions:
      "Build the plan from the approved budget and realistic donor data. Assign an owner to every activity, include the cost of fundraising, and review results quarterly. Do not count speculative revenue as confirmed.",
    previewText:
      "• Revenue goal by source\n• Donor and prospect audiences\n• Channels, calendar, and owners\n• Fundraising budget and ROI\n• Stewardship and measurement",
    blocks: [
      {
        heading: "1. Revenue goal",
        table: {
          headers: ["Source", "Current year", "Next year goal", "Basis / confidence", "Owner"],
          rows: [
            ["Individual giving", "", "", "", ""],
            ["Major gifts", "", "", "", ""],
            ["Recurring gifts", "", "", "", ""],
            ["Foundation grants", "", "", "", ""],
            ["Corporate sponsorships", "", "", "", ""],
            ["Events", "", "", "", ""],
            ["Earned revenue / other", "", "", "", ""],
            ["Total", "", "", "", ""],
          ],
        },
      },
      {
        heading: "2. Audiences and case for support",
        table: {
          headers: ["Audience", "What they care about", "Current relationship", "Next action"],
          rows: [
            ["Current donors", "", "", ""],
            ["Lapsed donors", "", "", ""],
            ["Monthly donors", "", "", ""],
            ["Major prospects", "", "", ""],
            ["Foundations", "", "", ""],
            ["Local businesses", "", "", ""],
            ["Community supporters", "", "", ""],
          ],
        },
        paragraphs: [
          "Write a short case for support: the need, the program, the result, and why a gift now matters. Use the same core message across channels but adapt the length and call to action.",
        ],
      },
      {
        heading: "3. Channels and calendar",
        table: {
          headers: ["Month", "Activity", "Audience", "Channel", "Owner", "Target"],
          rows: [
            ["January", "Thank prior-year donors / tax receipts", "All donors", "Email / mail", "", ""],
            ["Spring", "Program update and appeal", "Current donors", "Email", "", ""],
            ["Summer", "Major gift visits", "Top prospects", "In person", "", ""],
            ["Fall", "Annual appeal", "All donors", "Mail / email / social", "", ""],
            ["November", "Giving Tuesday", "Community", "Digital", "", ""],
            ["December", "Year-end reminder", "Donors and prospects", "Email / phone", "", ""],
          ],
        },
      },
      {
        heading: "4. Budget and roles",
        table: {
          headers: ["Item", "Cost", "Who is responsible", "Notes"],
          rows: [
            ["Staff time allocation", "", "", ""],
            ["Direct mail and printing", "", "", ""],
            ["Digital tools and ads", "", "", ""],
            ["Event costs", "", "", ""],
            ["Donor research / consultants", "", "", ""],
            ["Stewardship and recognition", "", "", ""],
          ],
        },
        paragraphs: [
          "Estimate net revenue, not only gross. Track the cost of raising each dollar and avoid comparing a volunteer-led campaign to a staffed major-gifts program without adjusting for capacity.",
        ],
      },
      {
        heading: "5. Stewardship and measurement",
        checklist: [
          "Every gift is acknowledged promptly and accurately.",
          "Donors receive at least one meaningful update on impact.",
          "Restricted gifts are tracked and spent as promised.",
          "Major donors have a named relationship owner.",
          "Monthly metrics: gifts, donors, average gift, retention, and pipeline.",
          "Quarterly review compares actual revenue to plan and adjusts activities.",
        ],
      },
    ],
  },
  {
    slug: "sponsorship-proposal-template",
    title: "Sponsorship Proposal Template",
    description:
      "A corporate sponsorship proposal with audience, event or program details, sponsorship levels, benefits, deliverables, deadlines, and contact information.",
    category: "fundraising",
    format: "docx",
    version: "1.0",
    usageInstructions:
      "Customize the proposal for each company and confirm that promised benefits are deliverable. Distinguish charitable sponsorship from advertising or a commercial co-venture, and review tax and disclosure language with qualified advice.",
    previewText:
      "• Sponsor opportunity and audience\n• Program or event overview\n• Sponsorship levels and benefits\n• Deliverables and deadlines\n• Agreement, disclosure, and contact",
    blocks: [
      {
        heading: "Opportunity summary",
        table: {
          headers: ["Field", "Detail"],
          rows: [
            ["Event or program", ""],
            ["Date and location", ""],
            ["Expected attendance / reach", ""],
            ["Audience profile", ""],
            ["Sponsorship goal", ""],
            ["Proposal valid through", ""],
          ],
        },
        paragraphs: [
          "Explain in two or three sentences why this opportunity matters to the sponsor's community and business goals, and what the organization will deliver.",
        ],
      },
      {
        heading: "Audience and reach",
        bullets: [
          "Who participates, attends, or benefits.",
          "Estimated attendance and digital reach, labeled as estimates.",
          "Demographics or community relationships you can substantiate.",
          "Media, partner, and community channels.",
          "Past results or testimonials, with permission.",
        ],
      },
      {
        heading: "Sponsorship levels",
        table: {
          headers: ["Level", "Investment", "Recognition", "Program access", "Deadline"],
          rows: [
            ["Presenting", "$10,000", "Lead logo placement, stage recognition, and featured story", "10 tickets / site visit", ""],
            ["Supporting", "$5,000", "Logo placement and social recognition", "6 tickets", ""],
            ["Community", "$2,500", "Name listing and event recognition", "2 tickets", ""],
            ["In-kind", "Goods or services", "Recognition based on value", "To be agreed", ""],
          ],
        },
      },
      {
        heading: "Deliverables and timeline",
        table: {
          headers: ["Deliverable", "Who delivers", "Due date", "Sponsor input needed"],
          rows: [
            ["Logo and approved description", "Sponsor", "", "Yes"],
            ["Recognition on materials", "Organization", "", "No"],
            ["Social media posts", "Organization", "", "Approval of copy"],
            ["Event tickets", "Organization", "", "Guest names"],
            ["Post-event impact summary", "Organization", "", "No"],
          ],
        },
      },
      {
        heading: "Terms and contact",
        paragraphs: [
          "Sponsorship is subject to a signed agreement. Benefits are not guaranteed until payment or an agreed schedule is confirmed. The organization will use funds consistent with its charitable mission and will not endorse a sponsor's products or services.",
          "Contact: [NAME], [TITLE], [EMAIL], [PHONE].",
          "This template is educational. Confirm sponsorship disclosure, tax, and contract terms with qualified legal and financial advisors.",
        ],
      },
    ],
  },
];
