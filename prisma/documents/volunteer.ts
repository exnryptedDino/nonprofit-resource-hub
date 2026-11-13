import { GENERAL_DISCLAIMER } from "./categories";
import type { DocumentSeed } from "./types";

export const volunteerDocuments: DocumentSeed[] = [
  {
    slug: "volunteer-application",
    title: "Volunteer Application",
    description:
      "An application for volunteer interests, availability, skills, emergency contact, references, background-check consent, and confidentiality acknowledgment.",
    category: "volunteer-management",
    format: "docx",
    version: "1.0",
    disclaimer:
      "EDUCATIONAL FORM — This is not legal advice. Background checks, working with minors, driving, and health information are regulated and require specific consent, retention, and access practices. Have counsel or a qualified HR professional review the final form.",
    usageInstructions:
      "Collect only information needed for the volunteer role. Store completed forms securely, limit access, and follow your background-check and minor-protection policies. Never request unnecessary medical details.",
    previewText:
      "• Contact, interests, and availability\n• Skills and experience\n• Emergency contact and references\n• Background-check and media consent\n• Confidentiality and applicant signature",
    blocks: [
      {
        heading: "Applicant information",
        table: {
          headers: ["Field", "Response"],
          rows: [
            ["Name", ""],
            ["Pronouns (optional)", ""],
            ["Email and phone", ""],
            ["City / neighborhood", ""],
            ["Preferred contact method", ""],
            ["How did you hear about us?", ""],
          ],
        },
      },
      {
        heading: "Volunteer interests and availability",
        table: {
          headers: ["Program or role", "Interest level", "Availability"],
          rows: [
            ["Program support", "", ""],
            ["Events and outreach", "", ""],
            ["Administrative support", "", ""],
            ["Board or committee", "", ""],
            ["Skills-based / pro bono", "", ""],
          ],
        },
        paragraphs: [
          "Days and times available: ______________________________________________",
          "Preferred frequency: ____________________________________________________",
          "Start date: _____________________________________________________________",
        ],
      },
      {
        heading: "Skills and experience",
        paragraphs: [
          "Describe relevant experience, languages, certifications, or interests. List any physical accommodations needed to perform the volunteer role. Do not include sensitive medical details unless required for safety planning.",
        ],
      },
      {
        heading: "Emergency contact and references",
        table: {
          headers: ["Type", "Name", "Relationship", "Phone"],
          rows: [
            ["Emergency contact", "", "", ""],
            ["Reference 1", "", "", ""],
            ["Reference 2", "", "", ""],
          ],
        },
      },
      {
        heading: "Consents and acknowledgments",
        checklist: [
          "I understand that volunteering is unpaid and does not create employment.",
          "I agree to follow the volunteer handbook, safety rules, and confidentiality policy.",
          "I consent to a background check if the role requires one (separate disclosure may apply).",
          "I consent / do not consent to use of my photo or story in organization communications.",
          "I understand that either party may end the volunteer relationship at any time.",
        ],
        paragraphs: [
          "Applicant signature: ______________________   Date: __________",
          "Staff reviewer: __________________________   Interview date: __________",
          "Role assigned: ____________________________   Start date: __________",
        ],
      },
    ],
  },
  {
    slug: "volunteer-handbook",
    title: "Volunteer Handbook",
    description:
      "A welcoming handbook covering the volunteer relationship, scheduling, conduct, safety, confidentiality, boundaries, expenses, reporting, and ending service.",
    category: "volunteer-management",
    format: "docx",
    version: "1.0",
    disclaimer: GENERAL_DISCLAIMER,
    usageInstructions:
      "Adapt this to the actual volunteer roles and risk level of your programs. Review it with volunteers during orientation and collect a signed acknowledgment. Add any minor-protection, driving, or clinical requirements that apply.",
    previewText:
      "• Welcome, mission, and volunteer role\n• Scheduling, communication, and attendance\n• Conduct, boundaries, and confidentiality\n• Safety, incidents, and mandated reporting\n• Expenses, recognition, and ending service",
    blocks: [
      {
        heading: "Welcome",
        paragraphs: [
          "Thank you for sharing your time with [ORGANIZATION]. Volunteers help us [MISSION IN PRACTICE]. This handbook explains what you can expect from us and what we ask of you. It is not an employment contract and does not create a promise of a particular role or duration.",
        ],
      },
      {
        heading: "Your role and our commitments",
        bullets: [
          "We will provide a clear role description, orientation, and a named supervisor.",
          "We will give you the training and materials needed to do the role safely.",
          "We will treat you with respect and respond to questions and concerns.",
          "We will not ask you to perform work reserved for licensed or employed staff.",
          "We will explain how your work supports the mission and share program updates.",
        ],
      },
      {
        heading: "Scheduling and communication",
        bullets: [
          "Confirm your availability and preferred contact method with your supervisor.",
          "Give as much notice as possible if you cannot attend; repeated no-shows may end the placement.",
          "Record hours using the approved tracker.",
          "Use organizational systems for organizational business; do not use personal accounts for client data.",
          "Tell your supervisor promptly about a change in availability or interest.",
        ],
      },
      {
        heading: "Conduct and boundaries",
        bullets: [
          "Follow the organization's nondiscrimination, harassment, and safety policies.",
          "Maintain appropriate boundaries with participants, families, and donors.",
          "Do not give legal, medical, financial, or tax advice; refer questions to staff.",
          "Do not accept money or gifts from participants or donors without staff approval.",
          "Do not transport participants unless approved, insured, and trained.",
          "Do not post identifiable participant information or photos without consent.",
        ],
      },
      {
        heading: "Confidentiality and data",
        paragraphs: [
          "You may see personal, financial, or program information that must remain private. Access only what you need, do not share it with others, and report a suspected loss or unauthorized access immediately. Confidentiality continues after your volunteer service ends.",
        ],
      },
      {
        heading: "Safety and incidents",
        checklist: [
          "Know the exits, emergency contacts, and first-aid location.",
          "Report every injury, near miss, conflict, or safety concern the same day.",
          "Do not attempt to manage a medical or mental-health emergency beyond your training.",
          "Follow mandated-reporting instructions if you work with minors or vulnerable adults.",
          "Complete an incident report and give it to your supervisor.",
        ],
      },
      {
        heading: "Expenses, recognition, and ending service",
        paragraphs: [
          "Pre-approved expenses may be reimbursed with receipts under the finance policy. We recognize that volunteers have different capacities; no volunteer is required to donate. Either you or the organization may end the volunteer relationship at any time. We will return your access, equipment, and records when service ends.",
        ],
      },
      {
        heading: "Acknowledgment",
        paragraphs: [
          "I have read this handbook, had an opportunity to ask questions, and agree to follow it. I understand that I am volunteering without pay and that this handbook is not an employment contract.",
          "Volunteer signature: ______________________   Date: __________",
          "Staff signature: __________________________   Date: __________",
        ],
      },
    ],
  },
  {
    slug: "volunteer-hours-tracker",
    title: "Volunteer Hours Tracker",
    description:
      "A workbook for logging volunteer dates, roles, start and end times, hours, supervisors, and notes, with a summary sheet for reporting.",
    category: "volunteer-management",
    format: "xlsx",
    version: "1.0",
    disclaimer: GENERAL_DISCLAIMER,
    usageInstructions:
      "Use consistent role and program names, have supervisors review entries, and avoid storing unnecessary personal information. Keep the file access-limited and reconcile reported hours before using them in grants or annual reports.",
    previewText:
      "• Date, volunteer, role, and program\n• Start/end time and calculated hours\n• Supervisor and activity notes\n• Summary by volunteer and program\n• Privacy and review reminder",
    sheets: [
      {
        name: "Hours log",
        columns: [
          { header: "Date", width: 13 },
          { header: "Volunteer name", width: 24 },
          { header: "Role", width: 22 },
          { header: "Program", width: 22 },
          { header: "Start", width: 10 },
          { header: "End", width: 10 },
          { header: "Hours", width: 10, numFmt: '0.00' },
          { header: "Supervisor", width: 20 },
          { header: "Activity / notes", width: 38 },
        ],
        rows: [
          ["2026-11-01", "Sample Volunteer", "Tutor", "After-school", "4:00 PM", "6:00 PM", 2, "Program staff", "Replace sample rows"],
          ["", "", "", "", "", "", "", "", ""],
          ["", "", "", "", "", "", "", "", ""],
          ["", "", "", "", "", "", "", "", ""],
        ],
      },
      {
        name: "Summary",
        columns: [
          { header: "Program", width: 24 },
          { header: "Volunteers", width: 12 },
          { header: "Total hours", width: 14, numFmt: '0.00' },
          { header: "Reporting period", width: 20 },
          { header: "Reviewed by", width: 20 },
        ],
        rows: [
          ["After-school", 0, 0, "", ""],
          ["Events", 0, 0, "", ""],
          ["Administration", 0, 0, "", ""],
        ],
      },
    ],
  },
];
