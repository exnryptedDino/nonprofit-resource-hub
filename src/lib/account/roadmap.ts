export type AccountRoadmapStep = {
  key: string;
  title: string;
  description: string;
  group: "Foundation" | "Governance" | "Money" | "Operations";
};

/**
 * The account roadmap is intentionally a general planning sequence. It does not
 * assert a legal deadline, filing requirement, or state-specific rule. Users mark
 * their own progress and keep private notes.
 */
export const ACCOUNT_ROADMAP_STEPS: readonly AccountRoadmapStep[] = [
  {
    key: "mission-programs",
    title: "Define the mission and program model",
    description:
      "Write down who you serve, what will change, and how you will know the work is making a difference.",
    group: "Foundation",
  },
  {
    key: "legal-structure",
    title: "Choose and confirm a legal structure",
    description:
      "Compare a nonprofit corporation, fiscal sponsorship, and other structures. Confirm the choice with a qualified advisor before filing.",
    group: "Foundation",
  },
  {
    key: "initial-board",
    title: "Recruit an initial board",
    description:
      "Identify directors with the skills, independence, and commitment the organization needs.",
    group: "Governance",
  },
  {
    key: "formation-filing",
    title: "Complete the state formation filing",
    description:
      "File with the correct state office, keep a stamped copy, and record the board's organizing decisions.",
    group: "Foundation",
  },
  {
    key: "bylaws",
    title: "Adopt bylaws",
    description:
      "Document board structure, quorum, voting, officer roles, meetings, conflicts, and amendment rules.",
    group: "Governance",
  },
  {
    key: "ein",
    title: "Obtain an employer identification number",
    description:
      "Apply directly with the IRS and keep the confirmation with the organization's permanent records.",
    group: "Money",
  },
  {
    key: "bank-account",
    title: "Open a dedicated bank account",
    description:
      "Use the organization's legal name and EIN. Keep personal and organizational money separate.",
    group: "Money",
  },
  {
    key: "conflict-policy",
    title: "Adopt a conflict-of-interest process",
    description:
      "Require disclosures, recusal from conflicted decisions, and minutes that record how conflicts were handled.",
    group: "Governance",
  },
  {
    key: "first-budget",
    title: "Approve the first annual budget",
    description:
      "Build the budget from program plans and include personnel, space, insurance, fundraising, and contingency.",
    group: "Money",
  },
  {
    key: "exemption-path",
    title: "Confirm the federal tax-exemption path",
    description:
      "Review current IRS guidance and decide whether to apply for recognition. Confirm eligibility and requirements with the IRS or a qualified professional.",
    group: "Money",
  },
  {
    key: "solicitation-review",
    title: "Review state charitable solicitation rules",
    description:
      "Before asking for donations in a state, check that state charity regulator's registration and exemption rules.",
    group: "Operations",
  },
  {
    key: "compliance-calendar",
    title: "Create a compliance calendar",
    description:
      "List the filings, renewals, and board obligations that apply to your organization, with owners and official sources.",
    group: "Operations",
  },
] as const;

export const ACCOUNT_ROADMAP_STEP_KEYS = ACCOUNT_ROADMAP_STEPS.map(
  (step) => step.key,
);

export function accountRoadmapProgress(
  completedKeys: ReadonlySet<string>,
): { completed: number; total: number; percent: number } {
  const total = ACCOUNT_ROADMAP_STEPS.length;
  const completed = ACCOUNT_ROADMAP_STEPS.filter((step) =>
    completedKeys.has(step.key),
  ).length;
  return {
    completed,
    total,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}
