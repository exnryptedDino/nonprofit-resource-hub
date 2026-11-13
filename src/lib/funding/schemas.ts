import { z } from "zod";
import {
  GRANT_APPLICATION_STATUSES,
  GRANT_CATEGORIES,
  GRANT_ORGANIZATION_TYPES,
  GRANT_ORGANIZATION_TYPE_OPTIONS,
  GRANT_RECURRENCES,
  GRANT_SCOPES,
} from "@/lib/funding/constants";
import { US_STATES } from "@/lib/states";

const stateCodes = US_STATES.map((state) => state.code) as [string, ...string[]];

function optionalDateString(label: string) {
  return z
    .string()
    .trim()
    .refine(
      (value) => {
        if (!value) return true;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
        const parsed = new Date(`${value}T00:00:00.000Z`);
        return (
          !Number.isNaN(parsed.getTime()) &&
          parsed.toISOString().slice(0, 10) === value
        );
      },
      `Enter a real calendar date for ${label}.`,
    )
    .transform((value) =>
      value ? new Date(`${value}T00:00:00.000Z`) : null,
    );
}

function optionalWholeDollars(label: string) {
  return z.preprocess(
    (value) => {
      if (typeof value === "string") {
        const trimmed = value.trim();
        if (!trimmed) return null;
        return Number(trimmed);
      }
      return value;
    },
    z
      .number({ error: `Enter a whole dollar amount for ${label}.` })
      .int(`Enter a whole dollar amount for ${label}.`)
      .min(0, `${label} cannot be negative.`)
      .max(1_000_000_000, `Keep ${label} below $1 billion.`)
      .nullable(),
  );
}

const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => value || null);

const httpUrl = (label: string) =>
  z
    .string()
    .trim()
    .max(500, `${label} must be 500 characters or fewer.`)
    .refine((value) => {
      try {
        const parsed = new URL(value);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    }, `${label} must be a complete http:// or https:// address.`);

const optionalHttpUrl = z
  .string()
  .trim()
  .max(500, "The application URL must be 500 characters or fewer.")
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
    "Enter a complete http:// or https:// application address, or leave it blank.",
  )
  .transform((value) => value || null);

export const grantInputSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Enter a grant title.")
      .max(180, "Keep the grant title under 180 characters."),
    fundingOrganization: z
      .string()
      .trim()
      .min(2, "Enter the funding organization.")
      .max(180, "Keep the funding organization under 180 characters."),
    category: z.enum(GRANT_CATEGORIES, {
      error: "Choose a grant category.",
    }),
    description: z
      .string()
      .trim()
      .min(30, "Describe the opportunity in at least 30 characters.")
      .max(6_000, "Keep the description under 6,000 characters."),
    geographicScope: z.enum(GRANT_SCOPES, {
      error: "Choose a geographic coverage.",
    }),
    geographicEligibility: z
      .string()
      .trim()
      .min(5, "Describe the geographic eligibility.")
      .max(1_000, "Keep geographic eligibility under 1,000 characters."),
    states: z
      .array(z.enum(stateCodes, { error: "Choose a valid U.S. state." }))
      .max(51)
      .default([]),
    eligibleOrgTypes: z
      .array(
        z.enum(GRANT_ORGANIZATION_TYPES, {
          error: "Choose a valid organization type.",
        }),
      )
      .min(1, "Choose at least one eligible organization type.")
      .max(GRANT_ORGANIZATION_TYPE_OPTIONS.length),
    amountMin: optionalWholeDollars("the minimum amount"),
    amountMax: optionalWholeDollars("the maximum amount"),
    amountNotes: optionalText(
      300,
      "Keep the funding note under 300 characters.",
    ),
    opensAt: optionalDateString("the opening date"),
    deadline: optionalDateString("the deadline"),
    deadlineNotes: optionalText(
      300,
      "Keep the deadline note under 300 characters.",
    ),
    recurrence: z.enum(GRANT_RECURRENCES, {
      error: "Choose whether this opportunity is one-time, recurring, or rolling.",
    }),
    eligibilityRequirements: z
      .string()
      .trim()
      .min(10, "Describe the eligibility requirements.")
      .max(5_000, "Keep eligibility requirements under 5,000 characters."),
    requiredDocuments: z
      .string()
      .trim()
      .min(3, "List the required documents or state that none are listed.")
      .max(3_000, "Keep required documents under 3,000 characters."),
    applicationUrl: optionalHttpUrl,
    sourceUrl: httpUrl("The official source URL"),
    verified: z.preprocess(
      (value) => value === true || value === "true" || value === "on",
      z.boolean(),
    ),
    lastVerifiedAt: optionalDateString("the last verified date"),
    status: z.enum(["OPEN", "UPCOMING", "CLOSED", "ARCHIVED"], {
      error: "Choose a listing status.",
    }),
  })
  .superRefine((value, ctx) => {
    if (
      value.amountMin != null &&
      value.amountMax != null &&
      value.amountMax < value.amountMin
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["amountMax"],
        message: "The maximum amount cannot be less than the minimum.",
      });
    }

    if (value.opensAt && value.deadline && value.deadline < value.opensAt) {
      ctx.addIssue({
        code: "custom",
        path: ["deadline"],
        message: "The deadline cannot be before the opening date.",
      });
    }

    if (value.deadline) {
      const today = new Date();
      const start = new Date(
        Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
      );
      if (value.deadline < start && value.status === "OPEN") {
        ctx.addIssue({
          code: "custom",
          path: ["status"],
          message:
            "This deadline has passed. Set the status to Closed so it cannot be displayed as open.",
        });
      }
    }

    if (
      ["STATEWIDE", "LOCAL", "REGIONAL", "MULTISTATE"].includes(
        value.geographicScope,
      ) &&
      value.states.length === 0
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["states"],
        message: "Choose at least one eligible state for this coverage.",
      });
    }

    if (value.geographicScope === "MULTISTATE" && value.states.length < 2) {
      ctx.addIssue({
        code: "custom",
        path: ["states"],
        message: "Choose at least two states for multi-state coverage.",
      });
    }

    if (value.geographicScope === "STATEWIDE" && value.states.length > 1) {
      ctx.addIssue({
        code: "custom",
        path: ["states"],
        message:
          "Statewide coverage uses one state. Choose multiple states to describe a multi-state program.",
      });
    }

    if (value.verified && !value.lastVerifiedAt) {
      ctx.addIssue({
        code: "custom",
        path: ["lastVerifiedAt"],
        message:
          "Record the date you checked the official source before marking this listing verified.",
      });
    }

    if (!value.verified && value.lastVerifiedAt) {
      ctx.addIssue({
        code: "custom",
        path: ["lastVerifiedAt"],
        message:
          "A verification date is only valid on a verified listing. Mark the listing verified or clear the date.",
      });
    }

    if (
      value.lastVerifiedAt &&
      value.lastVerifiedAt.getTime() >
        Date.now() + 24 * 60 * 60 * 1_000
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["lastVerifiedAt"],
        message: "The last verified date cannot be in the future.",
      });
    }
  });

export type GrantInput = z.infer<typeof grantInputSchema>;

export const grantApplicationSchema = z.object({
  status: z.enum(GRANT_APPLICATION_STATUSES, {
    error: "Choose an application status.",
  }),
  personalDeadline: optionalDateString("your personal deadline"),
  requestedAmount: optionalWholeDollars("the requested funding"),
  awardedAmount: optionalWholeDollars("the awarded funding"),
  notes: z
    .string()
    .trim()
    .max(5_000, "Keep notes under 5,000 characters.")
    .transform((value) => value || ""),
});

export type GrantApplicationInput = z.infer<typeof grantApplicationSchema>;

/**
 * FormData preserves repeated checkbox keys. The generic CMS formToObject
 * keeps only one value per key, so grant forms collect arrays explicitly.
 */
export function grantFormToObject(formData: FormData): Record<string, unknown> {
  const values: Record<string, unknown> = {};
  for (const key of new Set(formData.keys())) {
    if (key === "states" || key === "eligibleOrgTypes") {
      values[key] = formData
        .getAll(key)
        .filter((value): value is string => typeof value === "string");
    } else {
      values[key] = formData.get(key) ?? "";
    }
  }
  return values;
}

export const grantIdSchema = z.string().trim().min(1, "Grant is missing.");

export const grantFlagSchema = z.object({
  note: z
    .string()
    .trim()
    .min(5, "Describe what needs to be checked.")
    .max(2_000, "Keep the review note under 2,000 characters."),
});
