export const ORGANIZATION_CATEGORY_OPTIONS = [
  { value: "FOOD_ASSISTANCE", label: "Food Assistance" },
  { value: "HOUSING", label: "Housing" },
  { value: "EDUCATION", label: "Education" },
  { value: "HEALTHCARE", label: "Healthcare" },
  { value: "ANIMAL_WELFARE", label: "Animal Welfare" },
  { value: "COMMUNITY_DEVELOPMENT", label: "Community Development" },
  { value: "YOUTH_SERVICES", label: "Youth Services" },
  { value: "SENIOR_SERVICES", label: "Senior Services" },
  { value: "ENVIRONMENTAL", label: "Environmental Organizations" },
  { value: "ARTS_AND_CULTURE", label: "Arts and Culture" },
  { value: "HUMAN_SERVICES", label: "Human Services" },
  { value: "OTHER", label: "Other" },
] as const;

export type OrganizationCategoryValue =
  (typeof ORGANIZATION_CATEGORY_OPTIONS)[number]["value"];

export const ORGANIZATION_CATEGORY_LABELS: Record<
  OrganizationCategoryValue,
  string
> = Object.fromEntries(
  ORGANIZATION_CATEGORY_OPTIONS.map((option) => [option.value, option.label]),
) as Record<OrganizationCategoryValue, string>;

export const SERVICE_TYPE_OPTIONS = [
  { value: "DIRECT_SERVICES", label: "Direct services" },
  { value: "ADVOCACY", label: "Advocacy and public policy" },
  { value: "CAPACITY_BUILDING", label: "Capacity building" },
  { value: "COMMUNITY_OUTREACH", label: "Community outreach" },
  { value: "EDUCATION_TRAINING", label: "Education and training" },
  { value: "EMERGENCY_ASSISTANCE", label: "Emergency assistance" },
  { value: "RESEARCH", label: "Research" },
  { value: "OTHER", label: "Other services" },
] as const;

export type ServiceTypeValue = (typeof SERVICE_TYPE_OPTIONS)[number]["value"];

export const SERVICE_TYPE_LABELS: Record<ServiceTypeValue, string> =
  Object.fromEntries(
    SERVICE_TYPE_OPTIONS.map((option) => [option.value, option.label]),
  ) as Record<ServiceTypeValue, string>;

export const DIRECTORY_SIZE_OPTIONS = [
  { value: "MICRO", label: "Micro (1–5 people)" },
  { value: "SMALL", label: "Small (6–20 people)" },
  { value: "MEDIUM", label: "Medium (21–100 people)" },
  { value: "LARGE", label: "Large (more than 100 people)" },
] as const;

export const DIRECTORY_SIZE_LABELS: Record<string, string> = Object.fromEntries(
  DIRECTORY_SIZE_OPTIONS.map((option) => [option.value, option.label]),
);

export const PUBLIC_TAX_STATUS_OPTIONS = [
  { value: "APPROVED", label: "Tax-exempt status approved" },
  { value: "PENDING", label: "Tax-exempt application pending" },
  { value: "NOT_APPLICABLE", label: "Fiscal sponsorship or not applicable" },
  { value: "UNKNOWN", label: "Status not disclosed" },
] as const;

export const PUBLIC_TAX_STATUS_LABELS: Record<string, string> = {
  APPROVED: "Tax-exempt status approved",
  PENDING: "Tax-exempt application pending",
  NOT_STARTED: "Tax-exempt application not started",
  REVOKED: "Tax-exempt status revoked or terminated",
  NOT_APPLICABLE: "Fiscal sponsorship or not applicable",
  UNKNOWN: "Status not disclosed",
};

export const DIRECTORY_PAGE_SIZE = 24;
