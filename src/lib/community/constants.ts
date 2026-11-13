export const COMMUNITY_CATEGORY_OPTIONS = [
  {
    value: "GENERAL",
    label: "General discussion",
    description: "Open conversations for nonprofit professionals.",
  },
  {
    value: "QUESTIONS",
    label: "Questions and answers",
    description: "Ask a specific question and help another organization solve it.",
  },
  {
    value: "RESOURCES",
    label: "Resource sharing",
    description: "Share a useful guide, template, or source with context.",
  },
  {
    value: "TECHNOLOGY",
    label: "Nonprofit technology",
    description: "Tools, data, websites, and practical technology decisions.",
  },
  {
    value: "GRANT_WRITING",
    label: "Grant writing",
    description: "Funder research, proposals, budgets, and reporting.",
  },
  {
    value: "LEADERSHIP",
    label: "Leadership",
    description: "Governance, management, strategy, and leading a team.",
  },
  {
    value: "VOLUNTEER_MANAGEMENT",
    label: "Volunteer management",
    description: "Recruiting, onboarding, retaining, and supporting volunteers.",
  },
  {
    value: "ANNOUNCEMENTS",
    label: "Announcements",
    description: "Platform and sector announcements. Moderators can pin important posts.",
  },
] as const;

export type CommunityCategoryValue =
  (typeof COMMUNITY_CATEGORY_OPTIONS)[number]["value"];

export const COMMUNITY_CATEGORY_LABELS: Record<
  CommunityCategoryValue,
  string
> = Object.fromEntries(
  COMMUNITY_CATEGORY_OPTIONS.map((option) => [option.value, option.label]),
) as Record<CommunityCategoryValue, string>;

export const COMMUNITY_CATEGORY_DESCRIPTIONS: Record<
  CommunityCategoryValue,
  string
> = Object.fromEntries(
  COMMUNITY_CATEGORY_OPTIONS.map((option) => [option.value, option.description]),
) as Record<CommunityCategoryValue, string>;

export const REACTION_OPTIONS = [
  { value: "LIKE", label: "Like" },
  { value: "HELPFUL", label: "Helpful" },
  { value: "CELEBRATE", label: "Celebrate" },
] as const;

export const COMMUNITY_REPORT_OPTIONS = [
  { value: "SPAM", label: "Spam or advertising" },
  { value: "HARASSMENT", label: "Harassment or abuse" },
  { value: "MISINFORMATION", label: "Misinformation" },
  { value: "PRIVACY", label: "Private or personal information" },
  { value: "OFF_TOPIC", label: "Off topic" },
  { value: "OTHER", label: "Something else" },
] as const;

export const COMMUNITY_REPORT_LABELS: Record<string, string> = Object.fromEntries(
  COMMUNITY_REPORT_OPTIONS.map((option) => [option.value, option.label]),
);

export const COMMUNITY_GUIDELINES = [
  {
    title: "Be specific and constructive",
    body: "Ask a clear question, explain the context that matters, and answer the question that was asked. Do not present a guess as legal, tax, or financial advice.",
  },
  {
    title: "Protect people and private information",
    body: "Do not post EINs, donor records, client case files, home addresses, private conversations, or another person's contact information. Organization membership is never shown automatically.",
  },
  {
    title: "No spam or undisclosed promotion",
    body: "Share a resource when it is relevant and disclose your relationship to it. Repeated links, copied posts, and unsolicited advertising are removed.",
  },
  {
    title: "Disagree without attacking",
    body: "Critique ideas, not people. Harassment, threats, discriminatory conduct, and deliberate misinformation are not allowed.",
  },
  {
    title: "Use reporting, not retaliation",
    body: "Report content that breaks these guidelines. Moderators review reports and record their decisions. Filing a report does not guarantee removal.",
  },
] as const;

/** Moderation and posting limits are enforced server-side in community.ts. */
export const COMMUNITY_LIMITS = {
  postsPerTenMinutes: 5,
  repliesPerTenMinutes: 10,
  reportsPerHour: 10,
  maxUrlsInBody: 3,
} as const;
