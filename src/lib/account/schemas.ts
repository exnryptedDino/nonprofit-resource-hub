import { z } from "zod";
import {
  ASSIGNABLE_ORGANIZATION_ROLES,
  MEMBER_ROLES,
  ORGANIZATION_ROLES,
  ORGANIZATION_SIZE_OPTIONS,
  ORGANIZATION_TYPE_OPTIONS,
  REPORT_CATEGORY_OPTIONS,
  TAX_EXEMPT_STATUS_OPTIONS,
  BUDGET_RANGE_OPTIONS,
} from "@/lib/account/constants";
import { US_STATES } from "@/lib/states";

const stateCodes = US_STATES.map((state) => state.code) as [string, ...string[]];

function emptyToNull<T extends z.ZodTypeAny>(schema: T) {
  return z.union([z.literal("").transform(() => null), schema]);
}

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters.`)
    .transform((value) => value || null);

const optionalWebsite = z
  .string()
  .trim()
  .max(300)
  .refine(
    (value) => {
      if (!value) return true;
      try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
      } catch {
        return false;
      }
    },
    "Enter a complete http:// or https:// website address.",
  )
  .transform((value) => value || null);

const optionalEin = z
  .string()
  .trim()
  .refine(
    (value) => !value || /^\d{2}-\d{7}$/.test(value),
    "Use the EIN format 12-3456789.",
  )
  .transform((value) => value || null);

const dateOnly = z
  .string()
  .trim()
  .refine((value) => /^\d{4}-\d{2}-\d{2}$/.test(value), "Use a valid date.")
  .refine((value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return (
      !Number.isNaN(parsed.getTime()) &&
      parsed.toISOString().slice(0, 10) === value
    );
  }, "Use a real calendar date.")
  .refine((value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    return new Date(`${value}T00:00:00.000Z`).getTime() <= Date.now();
  }, "The date cannot be in the future.")
  .transform((value) => new Date(`${value}T00:00:00.000Z`));

const optionalDate = emptyToNull(dateOnly);
const optionalDueDate = emptyToNull(
  z
    .string()
    .trim()
    .refine((value) => /^\d{4}-\d{2}-\d{2}$/.test(value), "Use a valid date.")
    .refine((value) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
      const parsed = new Date(`${value}T00:00:00.000Z`);
      return (
        !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === value
      );
    }, "Use a real calendar date.")
    .transform((value) => new Date(`${value}T00:00:00.000Z`)),
);

const optionalCount = emptyToNull(
  z.preprocess(
    (value) => (typeof value === "string" && value.trim() !== "" ? Number(value) : value),
    z
      .number({ error: "Enter a whole number." })
      .int("Enter a whole number.")
      .min(0, "The number cannot be negative.")
      .max(1_000_000, "Enter a number below 1,000,000."),
  ),
);

const optionalEnum = <T extends readonly [string, ...string[]]>(values: T) =>
  emptyToNull(z.enum(values));

export const organizationProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter the organization name.")
    .max(120, "Keep the organization name under 120 characters."),
  ein: optionalEin,
  website: optionalWebsite,
  mission: z
    .string()
    .trim()
    .max(2000, "Keep the mission under 2,000 characters.")
    .transform((value) => value || null),
  state: z.enum(stateCodes, { error: "Choose a valid U.S. state." }),
  city: optionalText(100),
  type: z.enum(
    ORGANIZATION_TYPE_OPTIONS.map((option) => option.value) as unknown as [
      string,
      ...string[],
    ],
    { error: "Choose an organization type." },
  ),
  taxExemptStatus: z.enum(
    TAX_EXEMPT_STATUS_OPTIONS.map((option) => option.value) as unknown as [
      string,
      ...string[],
    ],
    { error: "Choose a tax-exempt status." },
  ),
  incorporationDate: optionalDate,
  size: optionalEnum(
    ORGANIZATION_SIZE_OPTIONS.map((option) => option.value) as unknown as [
      string,
      ...string[],
    ],
  ),
  annualBudgetRange: optionalEnum(
    BUDGET_RANGE_OPTIONS.map((option) => option.value) as unknown as [
      string,
      ...string[],
    ],
  ),
  employeeCount: optionalCount,
  volunteerCount: optionalCount,
});

export const accountProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(100, "Keep your name under 100 characters."),
  memberRole: z.enum(MEMBER_ROLES, { error: "Choose a profile role." }),
});

export const accountCommunityProfileSchema = z
  .object({
    communityDisplayName: z
      .string()
      .trim()
      .max(60, "Keep the public display name under 60 characters.")
      .transform((value) => value || null),
    communityBio: z
      .string()
      .trim()
      .max(500, "Keep the public bio under 500 characters.")
      .transform((value) => value || null),
    communityProfileVisible: z
      .union([z.boolean(), z.literal("on"), z.literal("true"), z.literal("")])
      .transform((value) => value === true || value === "on" || value === "true"),
  })
  .superRefine((value, context) => {
    if (value.communityProfileVisible && !value.communityDisplayName) {
      context.addIssue({
        code: "custom",
        path: ["communityDisplayName"],
        message: "Add a public display name before enabling your community profile.",
      });
    }
  });

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: z
      .string()
      .min(10, "Password must be at least 10 characters.")
      .max(128, "Password must be 128 characters or fewer."),
    confirmPassword: z.string().min(1, "Confirm the new password."),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: "The new passwords do not match.",
    path: ["confirmPassword"],
  })
  .refine((value) => value.newPassword !== value.currentPassword, {
    message: "Choose a new password that differs from the current one.",
    path: ["newPassword"],
  });

export const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Enter a task title.")
    .max(200, "Keep the title under 200 characters."),
  notes: z
    .string()
    .trim()
    .max(2000, "Keep notes under 2,000 characters.")
    .transform((value) => value || null),
  dueDate: optionalDueDate,
  assigneeId: z.string().trim().min(1).optional(),
});

export const invitationSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  role: z.enum(ASSIGNABLE_ORGANIZATION_ROLES, {
    error: "Choose a role for the invited member.",
  }),
});

export const organizationRoleSchema = z.enum(ORGANIZATION_ROLES);

export const organizationResourceSchema = z
  .object({
    kind: z.enum(["LINK", "DOCUMENT"]),
    title: z
      .string()
      .trim()
      .min(2, "Enter a resource title.")
      .max(200, "Keep the title under 200 characters."),
    url: z
      .string()
      .trim()
      .max(500)
      .refine(
        (value) => {
          if (!value) return true;
          try {
            const parsed = new URL(value);
            return parsed.protocol === "http:" || parsed.protocol === "https:";
          } catch {
            return false;
          }
        },
        "Enter a complete http:// or https:// link.",
      )
      .optional(),
    downloadId: z.string().trim().optional(),
    notes: z
      .string()
      .trim()
      .max(1000, "Keep notes under 1,000 characters.")
      .optional(),
  })
  .refine(
    (value) =>
      (value.kind === "LINK" && Boolean(value.url)) ||
      (value.kind === "DOCUMENT" && Boolean(value.downloadId)),
    {
      message: "Choose a document or enter a link.",
      path: ["url"],
    },
  );

export const reminderSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Enter a reminder title.")
    .max(200, "Keep the title under 200 characters."),
  dueDate: z
    .string()
    .trim()
    .min(1, "Choose a due date.")
    .refine((value) => /^\d{4}-\d{2}-\d{2}$/.test(value), "Choose a valid date.")
    .refine((value) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
      const parsed = new Date(`${value}T00:00:00.000Z`);
      return (
        !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === value
      );
    }, "Choose a real calendar date."),
  notes: z
    .string()
    .trim()
    .max(2000, "Keep notes under 2,000 characters.")
    .transform((value) => value || null),
});

export const accountReportSchema = z
  .object({
    subjectEmail: z
      .string()
      .trim()
      .toLowerCase()
      .max(200)
      .refine(
        (value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        "Enter a valid email address or leave this blank.",
      ),
    category: z.enum(
      REPORT_CATEGORY_OPTIONS.map((option) => option.value) as unknown as [
        string,
        ...string[],
      ],
      { error: "Choose a report category." },
    ),
    details: z
      .string()
      .trim()
      .min(20, "Describe the concern in at least 20 characters.")
      .max(5000, "Keep the description under 5,000 characters."),
  })
  .transform((value) => ({
    ...value,
    subjectEmail: value.subjectEmail || null,
  }));

export const registrationSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters.")
      .max(100, "Keep your name under 100 characters."),
    email: z.string().trim().toLowerCase().email("Enter a valid email address."),
    password: z
      .string()
      .min(10, "Password must be at least 10 characters.")
      .max(128, "Password must be 128 characters or fewer."),
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "The passwords do not match.",
    path: ["confirmPassword"],
  });

export const emailRequestSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(1, "The reset token is missing."),
    newPassword: z
      .string()
      .min(10, "Password must be at least 10 characters.")
      .max(128, "Password must be 128 characters or fewer."),
    confirmPassword: z.string().min(1, "Confirm the new password."),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: "The passwords do not match.",
    path: ["confirmPassword"],
  });
