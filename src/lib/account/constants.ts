export const MEMBER_ROLES = [
  "INDIVIDUAL",
  "FOUNDER",
  "ORG_ADMIN",
  "ORG_STAFF",
  "BOARD_MEMBER",
  "VOLUNTEER",
] as const;

export type MemberRoleValue = (typeof MEMBER_ROLES)[number];

export const MEMBER_ROLE_LABELS: Record<MemberRoleValue, string> = {
  INDIVIDUAL: "Individual user",
  FOUNDER: "Nonprofit founder",
  ORG_ADMIN: "Organization administrator",
  ORG_STAFF: "Organization staff",
  BOARD_MEMBER: "Organization board member",
  VOLUNTEER: "Volunteer",
};

export const MEMBER_ROLE_DESCRIPTIONS: Record<MemberRoleValue, string> = {
  INDIVIDUAL: "Exploring nonprofit work or using the library and tools.",
  FOUNDER: "Starting or leading a new nonprofit organization.",
  ORG_ADMIN: "Responsible for an organization's account, people, and settings.",
  ORG_STAFF: "Delivering programs or running day-to-day operations.",
  BOARD_MEMBER: "Serving on a governing board or committee.",
  VOLUNTEER: "Serving in a volunteer role for an organization.",
};

export const ORGANIZATION_ROLES = [
  "OWNER",
  "ADMIN",
  "STAFF",
  "BOARD_MEMBER",
  "VOLUNTEER",
  "VIEWER",
] as const;

export type OrganizationRoleValue = (typeof ORGANIZATION_ROLES)[number];

export const ORGANIZATION_ROLE_LABELS: Record<OrganizationRoleValue, string> = {
  OWNER: "Owner",
  ADMIN: "Administrator",
  STAFF: "Staff",
  BOARD_MEMBER: "Board member",
  VOLUNTEER: "Volunteer",
  VIEWER: "Viewer",
};

export const ORGANIZATION_ROLE_DESCRIPTIONS: Record<OrganizationRoleValue, string> = {
  OWNER: "Full control, including membership, organization settings, and all shared work.",
  ADMIN: "Can edit the organization profile and shared work, but cannot manage owners or delete the organization.",
  STAFF: "Can work with shared tasks and resources and view organization information.",
  BOARD_MEMBER: "Can view organization information and participate in shared tasks and resources.",
  VOLUNTEER: "Can view organization information and participate in shared work.",
  VIEWER: "Read-only access to organization information and shared work.",
};

export const ASSIGNABLE_ORGANIZATION_ROLES = [
  "ADMIN",
  "STAFF",
  "BOARD_MEMBER",
  "VOLUNTEER",
  "VIEWER",
] as const;

export const ORGANIZATION_TYPE_OPTIONS = [
  { value: "NONPROFIT_CORPORATION", label: "Nonprofit corporation" },
  { value: "FISCAL_SPONSORSHIP", label: "Fiscal sponsorship" },
  { value: "UNINCORPORATED", label: "Unincorporated group" },
  { value: "OTHER", label: "Other or not yet decided" },
] as const;

export const TAX_EXEMPT_STATUS_OPTIONS = [
  { value: "UNKNOWN", label: "Not sure yet" },
  { value: "NOT_STARTED", label: "Not started" },
  { value: "PENDING", label: "Application pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REVOKED", label: "Revoked or terminated" },
  { value: "NOT_APPLICABLE", label: "Not applicable" },
] as const;

export const ORGANIZATION_SIZE_OPTIONS = [
  { value: "MICRO", label: "Micro (1–5 people)" },
  { value: "SMALL", label: "Small (6–20 people)" },
  { value: "MEDIUM", label: "Medium (21–100 people)" },
  { value: "LARGE", label: "Large (more than 100 people)" },
] as const;

export const BUDGET_RANGE_OPTIONS = [
  { value: "UNDER_50K", label: "Under $50,000" },
  { value: "FROM_50K_TO_250K", label: "$50,000–$250,000" },
  { value: "FROM_250K_TO_1M", label: "$250,000–$1,000,000" },
  { value: "FROM_1M_TO_5M", label: "$1,000,000–$5,000,000" },
  { value: "OVER_5M", label: "More than $5,000,000" },
  { value: "NOT_DISCLOSED", label: "Prefer not to say" },
] as const;

export const REPORT_CATEGORY_OPTIONS = [
  { value: "ABUSE", label: "Abuse or harassment" },
  { value: "SPAM", label: "Spam or a fake account" },
  { value: "IMPERSONATION", label: "Impersonation" },
  { value: "OTHER", label: "Something else" },
] as const;

export const REPORT_STATUS_LABELS = {
  OPEN: "Open",
  REVIEWED: "Reviewed",
  DISMISSED: "Dismissed",
} as const;

export const REPORT_CATEGORY_LABELS = {
  ABUSE: "Abuse or harassment",
  SPAM: "Spam or a fake account",
  IMPERSONATION: "Impersonation",
  OTHER: "Other",
} as const;

export function maskEin(ein: string | null | undefined): string {
  if (!ein) return "Not provided";
  const digits = ein.replace(/\D/g, "");
  return digits.length === 9 ? `••-•••${digits.slice(-4)}` : "Stored privately";
}
