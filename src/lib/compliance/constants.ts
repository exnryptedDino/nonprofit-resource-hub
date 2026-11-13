import type {
  ComplianceClassification,
  ComplianceDeadlineType,
} from "@prisma/client";

export const COMPLIANCE_DEADLINE_TYPES = [
  "FEDERAL_TAX",
  "STATE_REPORTING",
  "CHARITABLE_SOLICITATION",
  "INSURANCE_RENEWAL",
  "BOARD_MEETING",
  "GRANT_REPORTING",
  "POLICY_REVIEW",
  "OTHER",
] as const satisfies readonly ComplianceDeadlineType[];

export const COMPLIANCE_CLASSIFICATIONS = [
  "LEGAL_REQUIREMENT",
  "RECOMMENDED_PRACTICE",
  "ORGANIZATIONAL",
] as const satisfies readonly ComplianceClassification[];

export const COMPLIANCE_DEADLINE_TYPE_OPTIONS: Array<{
  value: ComplianceDeadlineType;
  label: string;
  description: string;
}> = [
  {
    value: "FEDERAL_TAX",
    label: "Federal tax filing",
    description: "An IRS return or notice your organization has determined applies.",
  },
  {
    value: "STATE_REPORTING",
    label: "State reporting",
    description: "A state corporate, tax, or annual filing.",
  },
  {
    value: "CHARITABLE_SOLICITATION",
    label: "Charitable solicitation renewal",
    description: "A state charity registration or renewal.",
  },
  {
    value: "INSURANCE_RENEWAL",
    label: "Insurance renewal",
    description: "Directors and officers, general liability, or other coverage.",
  },
  {
    value: "BOARD_MEETING",
    label: "Board meeting",
    description: "A scheduled meeting of the board or a committee.",
  },
  {
    value: "GRANT_REPORTING",
    label: "Grant reporting",
    description: "A funder report, invoice, or closeout deadline.",
  },
  {
    value: "POLICY_REVIEW",
    label: "Internal policy review",
    description: "A scheduled review of a governance or operations policy.",
  },
  {
    value: "OTHER",
    label: "Other",
    description: "Another date the organization wants to track.",
  },
];

export const COMPLIANCE_CLASSIFICATION_OPTIONS: Array<{
  value: ComplianceClassification;
  label: string;
  description: string;
}> = [
  {
    value: "LEGAL_REQUIREMENT",
    label: "Legal requirement",
    description:
      "The organization has confirmed this obligation applies and has recorded an official source.",
  },
  {
    value: "RECOMMENDED_PRACTICE",
    label: "Recommended practice",
    description:
      "A good governance or management practice, not presented as a legal obligation.",
  },
  {
    value: "ORGANIZATIONAL",
    label: "Organizational date",
    description:
      "An internal date chosen by the organization, such as a board meeting or policy review.",
  },
];

export const COMPLIANCE_DEADLINE_TYPE_LABELS: Record<
  ComplianceDeadlineType,
  string
> = Object.fromEntries(
  COMPLIANCE_DEADLINE_TYPE_OPTIONS.map((option) => [option.value, option.label]),
) as Record<ComplianceDeadlineType, string>;

export const COMPLIANCE_CLASSIFICATION_LABELS: Record<
  ComplianceClassification,
  string
> = Object.fromEntries(
  COMPLIANCE_CLASSIFICATION_OPTIONS.map((option) => [
    option.value,
    option.label,
  ]),
) as Record<ComplianceClassification, string>;

export const REMINDER_DAY_OPTIONS = [
  { value: "", label: "No reminder" },
  { value: "0", label: "On the due date" },
  { value: "7", label: "7 days before" },
  { value: "14", label: "14 days before" },
  { value: "30", label: "30 days before" },
  { value: "60", label: "60 days before" },
  { value: "90", label: "90 days before" },
] as const;

export const MAX_REMINDER_DAYS = 365;
