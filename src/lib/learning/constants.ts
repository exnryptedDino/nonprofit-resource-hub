import type { CourseCategory } from "@prisma/client";

export const COURSE_CATEGORY_VALUES = [
  "STARTING_A_NONPROFIT",
  "NONPROFIT_GOVERNANCE",
  "FINANCIAL_MANAGEMENT",
  "GRANT_WRITING",
  "FUNDRAISING",
  "VOLUNTEER_MANAGEMENT",
  "HUMAN_RESOURCES",
  "NONPROFIT_TECHNOLOGY",
  "LEGAL_AND_COMPLIANCE",
  "ORGANIZATIONAL_GROWTH",
] as const satisfies readonly CourseCategory[];

export const COURSE_CATEGORY_LABELS: Record<CourseCategory, string> = {
  STARTING_A_NONPROFIT: "Starting a Nonprofit",
  NONPROFIT_GOVERNANCE: "Nonprofit Governance",
  FINANCIAL_MANAGEMENT: "Financial Management",
  GRANT_WRITING: "Grant Writing",
  FUNDRAISING: "Fundraising",
  VOLUNTEER_MANAGEMENT: "Volunteer Management",
  HUMAN_RESOURCES: "Human Resources",
  NONPROFIT_TECHNOLOGY: "Nonprofit Technology",
  LEGAL_AND_COMPLIANCE: "Legal and Compliance",
  ORGANIZATIONAL_GROWTH: "Organizational Growth",
};

export const COURSE_CATEGORY_OPTIONS = Object.entries(
  COURSE_CATEGORY_LABELS,
).map(([value, label]) => ({ value, label }));

export const COURSE_LEVEL_LABELS = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
} as const;

export type CourseLevel = keyof typeof COURSE_LEVEL_LABELS;

export const COURSE_LEVEL_OPTIONS = Object.entries(COURSE_LEVEL_LABELS).map(
  ([value, label]) => ({ value, label }),
);

export const CERTIFICATE_STATEMENT =
  "This certificate records participation in an educational course offered by the Nonprofit Resource Hub. It is not professional licensure, government accreditation, a legal qualification, or a guarantee of competence. It does not authorize the holder to practice law, tax, accounting, or any other licensed profession.";

export const CERTIFICATE_SHORT_STATEMENT =
  "Educational participation record only. Not professional licensure, government accreditation, or a legal qualification.";
