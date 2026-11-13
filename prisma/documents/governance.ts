import { LEGAL_DISCLAIMER } from "./categories";
import type { DocumentSeed } from "./types";

export const governanceDocuments: DocumentSeed[] = [
  {
    slug: "sample-nonprofit-bylaws",
    title: "Sample Nonprofit Bylaws",
    description:
      "A sample set of bylaws illustrating board composition, terms, officers, meetings, quorum, committees, conflicts, finances, amendments, and dissolution.",
    category: "board-and-governance",
    format: "pdf",
    version: "1.0",
    disclaimer: LEGAL_DISCLAIMER,
    usageInstructions:
      "Read this as an example of structure and issues to discuss. Compare every provision with your state nonprofit corporation law, your articles of incorporation, and the way your board actually works. Have counsel prepare or review the version you adopt.",
    previewText:
      "• Articles I–III: name, purpose, offices\n• Board size, terms, vacancies, removal\n• Officers, meetings, notice, quorum, voting\n• Committees, conflicts, finances, indemnification\n• Amendments, dissolution, adoption record",
    blocks: [
      {
        heading: "Article I — Name and Offices",
        paragraphs: [
          "The name of the corporation is [LEGAL NAME]. The principal office is located at [ADDRESS]. The corporation may maintain other offices and may change its registered agent or office as permitted by state law.",
        ],
      },
      {
        heading: "Article II — Purpose",
        paragraphs: [
          "The corporation is organized exclusively for charitable, educational, and scientific purposes within the meaning of Section 501(c)(3) of the Internal Revenue Code, including [DESCRIBE PROGRAMS]. No part of the net earnings shall inure to the benefit of, or be distributable to, any director, officer, member, or private person, except that reasonable compensation may be paid for services rendered.",
        ],
      },
      {
        heading: "Article III — Board of Directors",
        paragraphs: [
          "The affairs of the corporation shall be managed by a board of [NUMBER] directors. Directors shall serve terms of [NUMBER] years and may serve [NUMBER] consecutive terms. The board may fill vacancies by majority vote of the directors then in office. A director may be removed for cause by a two-thirds vote of the board after notice and an opportunity to be heard.",
          "Directors shall not be compensated for board service but may be reimbursed for reasonable, documented expenses. A director who is also a service provider must follow the conflict-of-interest policy.",
        ],
      },
      {
        heading: "Article IV — Officers",
        paragraphs: [
          "The officers shall be a president, vice president, secretary, and treasurer, elected annually by the board. The president shall preside at meetings and perform duties assigned by the board. The secretary shall keep minutes and corporate records. The treasurer shall oversee financial records and reports. The board may create additional officer positions by resolution.",
        ],
      },
      {
        heading: "Article V — Meetings, Notice, and Quorum",
        paragraphs: [
          "The board shall hold at least [NUMBER] regular meetings each year and an annual meeting. Special meetings may be called by the president or by [NUMBER] directors. Notice shall be given at least [NUMBER] days before a regular meeting and [NUMBER] days before a special meeting, unless the bylaws or state law require otherwise.",
          "A quorum shall consist of [NUMBER] directors. A majority of directors present at a meeting with a quorum may act, except where a greater vote is required. Directors may participate remotely if permitted by state law and if all participants can hear one another.",
        ],
      },
      {
        heading: "Article VI — Committees",
        paragraphs: [
          "The board may establish standing or ad hoc committees by resolution. Each committee shall have a written charter stating its purpose, authority, membership, and reporting requirements. Committees may recommend actions, but only the board may take actions reserved to the board by law or these bylaws.",
        ],
      },
      {
        heading: "Article VII — Conflicts of Interest",
        paragraphs: [
          "Directors, officers, and key employees shall disclose actual or potential conflicts before discussion of a transaction or arrangement. An interested person shall not participate in deliberation or vote on the matter. The minutes shall record the disclosure, the recusal, the alternatives considered, and the board's determination that the transaction is fair and in the corporation's best interest.",
        ],
      },
      {
        heading: "Article VIII — Finances and Records",
        paragraphs: [
          "The fiscal year shall begin on [DATE]. The board shall approve an annual budget and receive periodic financial reports. The corporation shall maintain complete books and records, keep minutes of board and committee actions, and retain records according to its document retention policy. The board may authorize an audit, review, or compilation as appropriate.",
        ],
      },
      {
        heading: "Article IX — Indemnification and Insurance",
        paragraphs: [
          "To the fullest extent permitted by state law, the corporation may indemnify directors, officers, employees, and agents against liability incurred in connection with their service. The corporation may purchase directors-and-officers and other insurance. Any indemnification shall be consistent with the corporation's exempt purposes and applicable law.",
        ],
      },
      {
        heading: "Article X — Amendments and Dissolution",
        paragraphs: [
          "These bylaws may be amended by a [TWO-THIRDS] vote of directors present at a meeting with a quorum, provided the proposed amendment was described in the notice. On dissolution, assets shall be distributed to one or more organizations qualified under Section 501(c)(3) or to a federal, state, or local government for a public purpose, consistent with the articles and state law.",
        ],
      },
      {
        heading: "Adoption",
        paragraphs: [
          "Adopted by the board of directors on [DATE] by the following vote: [RECORD VOTE]. Secretary: [NAME]. This sample must be adapted and reviewed by counsel; it is not a universally valid form.",
        ],
      },
    ],
  },
  {
    slug: "board-member-agreement",
    title: "Board Member Agreement",
    description:
      "A sample agreement outlining a director's fiduciary duties, meeting and committee commitments, confidentiality, conflict disclosure, fundraising support, and resignation process.",
    category: "board-and-governance",
    format: "pdf",
    version: "1.0",
    disclaimer: LEGAL_DISCLAIMER,
    usageInstructions:
      "Use this as a discussion tool during recruitment and orientation. It does not replace the bylaws, state law, or advice from counsel. Adapt the commitments to the actual time and fundraising expectations of your board.",
    previewText:
      "• Mission and fiduciary duties\n• Meeting, committee, and preparation expectations\n• Confidentiality and conflict disclosure\n• Fundraising, advocacy, and community role\n• Term, resignation, and acknowledgment",
    blocks: [
      {
        heading: "Purpose",
        paragraphs: [
          "This agreement confirms the expectations discussed with [DIRECTOR NAME] for service on the board of [ORGANIZATION] beginning [DATE]. Board service is voluntary. This document is not an employment contract and does not create a right to continued appointment.",
        ],
      },
      {
        heading: "Fiduciary commitments",
        paragraphs: [
          "I understand that directors owe duties of care, loyalty, and obedience under state law. I will act in good faith, in the best interest of the organization, and consistent with its charitable purpose. I will attend meetings prepared, review financial and program materials, ask questions, and participate in decisions.",
        ],
      },
      {
        heading: "Time and participation",
        table: {
          headers: ["Commitment", "Expected"],
          rows: [
            ["Board meetings", "[NUMBER] per year, approximately [HOURS] each"],
            ["Committee service", "[COMMITTEE] for [TERM]"],
            ["Preparation", "Read packet and financials before each meeting"],
            ["Planning retreat", "One annual retreat of [HOURS]"],
            ["Organization events", "[NUMBER] per year where possible"],
          ],
        },
      },
      {
        heading: "Confidentiality and conflicts",
        paragraphs: [
          "I will keep confidential personnel, client, legal, and board materials private. I will disclose actual or potential conflicts in writing at onboarding, annually, and before any relevant discussion. I will recuse myself from deliberation and voting when required and will not use board service for private advantage.",
        ],
      },
      {
        heading: "Fundraising and community role",
        paragraphs: [
          "I will support the organization's fundraising in ways appropriate to my capacity: making a personally meaningful gift if able, thanking donors, making introductions, hosting a table or event, or helping with a campaign. I will represent the mission accurately and will not promise outcomes the organization cannot deliver.",
        ],
      },
      {
        heading: "Term, resignation, and removal",
        paragraphs: [
          "My term is [NUMBER] years, subject to the bylaws. I may resign by written notice. The board may remove a director as provided by the bylaws and state law. On leaving, I will return organizational property and keep confidential information private.",
        ],
      },
      {
        heading: "Acknowledgment",
        paragraphs: [
          "I have read the bylaws, conflict-of-interest policy, board role description, and most recent financial statements. I have had an opportunity to ask questions. I accept the responsibilities described above.",
          "Director signature: ______________________   Date: __________",
          "Board president: ________________________   Date: __________",
        ],
      },
    ],
  },
  {
    slug: "conflict-of-interest-policy",
    title: "Conflict-of-Interest Policy",
    description:
      "A sample policy defining covered persons and interests, annual disclosure, recusal, review of related-party transactions, compensation decisions, and recordkeeping.",
    category: "board-and-governance",
    format: "pdf",
    version: "1.0",
    disclaimer: LEGAL_DISCLAIMER,
    usageInstructions:
      "Adapt this sample to state law and the organization's size. Pair it with an annual disclosure form, a recusal process in meetings, and a board review of compensation and related-party transactions.",
    previewText:
      "• Purpose and covered persons\n• Financial and personal interests\n• Annual and transaction disclosure\n• Recusal and fair-market review\n• Minutes, compensation, enforcement, review",
    blocks: [
      {
        heading: "1. Purpose",
        paragraphs: [
          "This policy protects the organization's mission and reputation by providing a consistent process for identifying, disclosing, and managing conflicts of interest. It is not intended to discourage legitimate relationships with the community; it is intended to ensure that decisions are made in the organization's best interest.",
        ],
      },
      {
        heading: "2. Covered persons and interests",
        paragraphs: [
          "This policy applies to directors, officers, key employees, committee members with delegated authority, and their immediate family members. A covered interest includes compensation, ownership, outside employment, business relationships, gifts, loans, board seats, and family relationships that could influence a decision.",
        ],
      },
      {
        heading: "3. Disclosure",
        paragraphs: [
          "Covered persons shall complete a written disclosure at onboarding and annually, and shall disclose a new conflict promptly after it arises. A disclosure should describe the relationship, the proposed transaction, the estimated value, and why the arrangement may benefit the organization.",
        ],
      },
      {
        heading: "4. Review and recusal",
        paragraphs: [
          "The interested person may provide factual information requested by the board but shall leave the room during deliberation and shall not vote. The remaining directors shall consider alternatives, obtain comparability or market information when relevant, and determine whether the transaction is fair, reasonable, and consistent with the mission.",
          "The minutes shall record the disclosed interest, the recusal, the alternatives considered, the comparability data reviewed, and the vote.",
        ],
      },
      {
        heading: "5. Compensation",
        paragraphs: [
          "Compensation for an officer, key employee, or director's services must be approved by a conflict-free body using comparability data and a documented reasonableness determination. A director who receives compensation for services may not vote on their own compensation or participate in the deliberation.",
        ],
      },
      {
        heading: "6. Records and enforcement",
        paragraphs: [
          "The secretary shall maintain disclosure forms and relevant minutes for the retention period required by the organization's records policy. Failure to disclose or improper participation may result in removal from a committee or board position, subject to the bylaws and applicable law. The board shall review this policy annually.",
        ],
      },
      {
        heading: "7. Annual acknowledgment",
        paragraphs: [
          "I have received and read this policy. I will disclose conflicts promptly and will comply with the recusal and recordkeeping requirements.",
          "Name: ______________________   Role: ______________________   Date: __________",
        ],
      },
    ],
  },
  {
    slug: "board-meeting-agenda",
    title: "Board Meeting Agenda",
    description:
      "A reusable agenda that separates consent items from strategic discussion, records decision owners, and keeps time for finance, governance, and executive session.",
    category: "board-and-governance",
    format: "docx",
    version: "1.0",
    usageInstructions:
      "Send the agenda and board packet several days before the meeting. Mark each item as information, discussion, or action, and assign a presenter and time limit. Replace the sample items with your actual decisions.",
    previewText:
      "• Call to order, quorum, and conflicts\n• Consent agenda and approval of minutes\n• Finance and program dashboard\n• Strategic decision items\n• Executive session and action summary",
    blocks: [
      {
        heading: "Meeting information",
        table: {
          headers: ["Item", "Detail"],
          rows: [
            ["Organization", "[LEGAL NAME]"],
            ["Meeting date and time", "[DATE] at [TIME]"],
            ["Location / remote link", "[LOCATION OR LINK]"],
            ["Presiding", "[PRESIDENT NAME]"],
            ["Recording secretary", "[SECRETARY NAME]"],
            ["Packet sent", "[DATE]"],
          ],
        },
      },
      {
        heading: "Agenda",
        table: {
          headers: ["Time", "Item", "Type", "Presenter"],
          rows: [
            ["5 min", "Call to order, welcome, quorum, conflict disclosures", "Information", "President"],
            ["5 min", "Approve agenda and prior minutes", "Action", "Secretary"],
            ["10 min", "Consent agenda: routine approvals", "Action", "President"],
            ["15 min", "Finance dashboard and budget variance", "Discussion", "Treasurer"],
            ["15 min", "Program dashboard and participant feedback", "Discussion", "Executive Director"],
            ["30 min", "Strategic decision: [TOPIC]", "Action", "Committee chair"],
            ["10 min", "Fundraising and partnership update", "Discussion", "Development lead"],
            ["10 min", "Governance, recruitment, and compliance calendar", "Discussion", "Governance chair"],
            ["15 min", "Executive session, if needed", "Information", "President"],
            ["5 min", "Review action items and adjourn", "Action", "Secretary"],
          ],
        },
      },
      {
        heading: "Consent agenda",
        checklist: [
          "Minutes of the prior meeting.",
          "Routine financial approvals within the delegated limit.",
          "Contracts or grants previously reviewed by the appropriate committee.",
          "Any item a director asks to pull for discussion.",
        ],
      },
      {
        heading: "Decision memo",
        paragraphs: [
          "For each action item, attach a one-page memo: the decision requested, background, options, financial or legal implications, recommendation, and the consequence of not deciding. This keeps the meeting focused on judgment rather than presentation.",
        ],
      },
      {
        heading: "After the meeting",
        checklist: [
          "Minutes record motions, votes, recusals, and action owners.",
          "Action items sent to owners with deadlines.",
          "Board packet and materials filed in the governance record.",
          "Follow-up items added to the next agenda.",
        ],
      },
    ],
  },
  {
    slug: "board-meeting-minutes",
    title: "Board Meeting Minutes",
    description:
      "A minutes template that records attendance, quorum, motions, votes, conflict recusals, executive sessions, and action items without turning into a transcript.",
    category: "board-and-governance",
    format: "docx",
    version: "1.0",
    usageInstructions:
      "Have the secretary draft minutes soon after the meeting. Record decisions and the basis for significant actions; do not include sensitive speculation or personal details that do not belong in the permanent record. The board approves the minutes at a later meeting.",
    previewText:
      "• Attendance, quorum, and conflicts\n• Approval of prior minutes\n• Motions, votes, and abstentions\n• Reports received and key discussion\n• Action items and executive session",
    blocks: [
      {
        heading: "Meeting header",
        table: {
          headers: ["Field", "Entry"],
          rows: [
            ["Organization", "[LEGAL NAME]"],
            ["Date, time, location", ""],
            ["Meeting type", "Regular / special / annual"],
            ["Presiding officer", ""],
            ["Recording secretary", ""],
            ["Directors present", ""],
            ["Directors absent", ""],
            ["Guests / staff present", ""],
            ["Quorum confirmed", "Yes / No"],
          ],
        },
      },
      {
        heading: "Call to order and conflicts",
        paragraphs: [
          "The meeting was called to order at [TIME]. The presiding officer confirmed a quorum. The following actual or potential conflicts were disclosed: [NAME AND INTEREST]. The affected person(s) recused from the relevant discussion and vote.",
        ],
      },
      {
        heading: "Approval of minutes and consent agenda",
        paragraphs: [
          "The minutes of the [DATE] meeting were approved as presented / amended. Motion by [NAME], seconded by [NAME]. Vote: [FOR / AGAINST / ABSTAIN].",
          "Consent agenda items: [LIST]. One item was pulled for discussion: [ITEM]. The remaining items were approved by consent.",
        ],
      },
      {
        heading: "Reports and discussion",
        table: {
          headers: ["Report", "Presented by", "Key points received"],
          rows: [
            ["Finance / treasurer", "", ""],
            ["Executive director", "", ""],
            ["Program / impact", "", ""],
            ["Fundraising", "", ""],
            ["Governance / compliance", "", ""],
          ],
        },
      },
      {
        heading: "Action items",
        table: {
          headers: ["Motion or decision", "Moved / seconded", "Vote", "Owner", "Deadline"],
          rows: [
            ["", "", "", "", ""],
            ["", "", "", "", ""],
            ["", "", "", "", ""],
          ],
        },
      },
      {
        heading: "Executive session",
        paragraphs: [
          "The board met in executive session at [TIME] to discuss [GENERAL SUBJECT, e.g., personnel or legal matter]. No final action was taken / the following action was taken: [DESCRIPTION]. The general session resumed at [TIME].",
        ],
      },
      {
        heading: "Adjournment and approval",
        paragraphs: [
          "The meeting adjourned at [TIME]. Minutes submitted by [SECRETARY] on [DATE]. Approved by the board on [DATE]. These minutes are a summary of actions and reports, not a verbatim transcript.",
        ],
      },
    ],
  },
  {
    slug: "board-resolution-template",
    title: "Board Resolution Template",
    description:
      "A formal resolution template for authorizing contracts, bank accounts, policies, grants, officer changes, and other documented board actions.",
    category: "board-and-governance",
    format: "docx",
    version: "1.0",
    usageInstructions:
      "Use one resolution per action. Confirm the board had proper notice and a quorum, record the exact motion and vote, and attach supporting materials. Some actions may require specific state-law language or member approval.",
    previewText:
      "• Organization, meeting, and quorum\n• Recitals and decision\n• Exact motion and vote\n• Authority and limitations\n• Secretary certification",
    blocks: [
      {
        heading: "Resolution information",
        table: {
          headers: ["Field", "Entry"],
          rows: [
            ["Organization", "[LEGAL NAME]"],
            ["Meeting date", ""],
            ["Meeting type", "Regular / special"],
            ["Quorum confirmed", "Yes"],
            ["Subject", ""],
            ["Supporting materials attached", ""],
          ],
        },
      },
      {
        heading: "Recitals",
        paragraphs: [
          "WHEREAS, [FACTUAL BACKGROUND]; and",
          "WHEREAS, the board has reviewed [MATERIALS, ANALYSIS, OR COMMITTEE RECOMMENDATION] and determined that the action is in the best interest of the organization and consistent with its mission;",
          "NOW, THEREFORE, BE IT RESOLVED that [SPECIFIC ACTION].",
        ],
      },
      {
        heading: "Authority and conditions",
        paragraphs: [
          "The board authorizes [OFFICER OR ROLE] to execute [DOCUMENT] on behalf of the organization, subject to [LIMITS, LEGAL REVIEW, FUNDING CONTINGENCY, OR OTHER CONDITIONS]. This authorization expires on [DATE] unless extended by the board.",
        ],
      },
      {
        heading: "Vote",
        table: {
          headers: ["Moved by", "Seconded by", "For", "Against", "Abstain / recused"],
          rows: [["", "", "", "", ""]],
        },
      },
      {
        heading: "Certification",
        paragraphs: [
          "I certify that the foregoing resolution was adopted at a duly noticed meeting at which a quorum was present and that the vote recorded above is accurate.",
          "Secretary: ______________________   Date: __________",
        ],
      },
    ],
  },
  {
    slug: "board-member-application",
    title: "Board Member Application",
    description:
      "An application and skills-interest form for prospective directors, including governance experience, community connections, fundraising comfort, and conflict screening.",
    category: "board-and-governance",
    format: "docx",
    version: "1.0",
    usageInstructions:
      "Use this with a written role description and a consistent interview process. Collect only information relevant to board service, protect the data, and follow applicable privacy and background-check rules.",
    previewText:
      "• Contact and board-interest questions\n• Skills, experience, and community ties\n• Time, fundraising, and committee capacity\n• Potential conflicts and references\n• Applicant and reviewer sign-off",
    blocks: [
      {
        heading: "Applicant information",
        table: {
          headers: ["Field", "Response"],
          rows: [
            ["Name", ""],
            ["Preferred contact", ""],
            ["City / neighborhood", ""],
            ["Occupation and employer", ""],
            ["Relevant board or committee experience", ""],
            ["Community or lived experience", ""],
          ],
        },
      },
      {
        heading: "Interest and capacity",
        bullets: [
          "Why are you interested in this organization and its mission?",
          "What perspective or skill would you bring to the board?",
          "Which committees interest you: finance, governance, fundraising, programs, technology?",
          "Can you attend the stated meeting schedule and annual retreat?",
          "Are you comfortable participating in fundraising conversations or making introductions?",
          "What time commitment can you realistically make?",
        ],
      },
      {
        heading: "Skills and connections",
        table: {
          headers: ["Area", "Experience level", "Notes"],
          rows: [
            ["Financial oversight / accounting", "", ""],
            ["Legal / compliance / HR", "", ""],
            ["Fundraising / donor relationships", "", ""],
            ["Program or subject expertise", "", ""],
            ["Community organizing / partnerships", "", ""],
            ["Technology / facilities / marketing", "", ""],
          ],
        },
      },
      {
        heading: "Conflicts and references",
        paragraphs: [
          "List any current or potential business, family, or financial relationship with the organization, its staff, directors, vendors, or major funders. A conflict does not automatically disqualify an applicant; it must be disclosed and managed.",
        ],
        table: {
          headers: ["Reference", "Relationship", "Contact"],
          rows: [
            ["", "", ""],
            ["", "", ""],
          ],
        },
      },
      {
        heading: "Acknowledgments",
        checklist: [
          "I have read the board role description and time commitment.",
          "I understand directors serve without compensation and owe fiduciary duties.",
          "I agree to complete conflict-of-interest and confidentiality forms if appointed.",
          "I consent to the organization contacting my references.",
        ],
        paragraphs: [
          "Applicant signature: ______________________   Date: __________",
          "Governance committee reviewer: ______________________   Date: __________",
        ],
      },
    ],
  },
];
