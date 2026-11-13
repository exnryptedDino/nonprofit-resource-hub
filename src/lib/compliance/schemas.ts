import { z } from "zod";
import {
  COMPLIANCE_CLASSIFICATIONS,
  COMPLIANCE_DEADLINE_TYPES,
  MAX_REMINDER_DAYS,
} from "@/lib/compliance/constants";

const dateOnly = z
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
  }, "Choose a real calendar date.")
  .transform((value) => new Date(`${value}T00:00:00.000Z`));

const optionalSourceUrl = z
  .string()
  .trim()
  .max(500, "Keep the source link under 500 characters.")
  .refine((value) => {
    if (!value) return true;
    try {
      const parsed = new URL(value);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  }, "Enter a complete http:// or https:// source link.")
  .transform((value) => value || null);

const reminderDays = z.preprocess(
  (value) => {
    if (typeof value === "string" && value.trim() === "") return null;
    if (typeof value === "string") return Number(value);
    return value;
  },
  z
    .number({ error: "Choose a valid reminder interval." })
    .int("Choose a whole number of days.")
    .min(0, "The reminder cannot be before the due date by a negative number.")
    .max(
      MAX_REMINDER_DAYS,
      `Choose a reminder of no more than ${MAX_REMINDER_DAYS} days.`,
    )
    .nullable(),
);

export const complianceDeadlineSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Enter a deadline title.")
      .max(200, "Keep the title under 200 characters."),
    type: z.enum(COMPLIANCE_DEADLINE_TYPES, {
      error: "Choose a deadline type.",
    }),
    classification: z.enum(COMPLIANCE_CLASSIFICATIONS, {
      error: "Choose whether this is a legal requirement or a practice.",
    }),
    dueDate: dateOnly,
    reminderDaysBefore: reminderDays,
    sourceUrl: optionalSourceUrl,
    notes: z
      .string()
      .trim()
      .max(4000, "Keep notes under 4,000 characters.")
      .transform((value) => value || null),
  })
  .superRefine((value, ctx) => {
    if (value.classification === "LEGAL_REQUIREMENT" && !value.sourceUrl) {
      ctx.addIssue({
        code: "custom",
        path: ["sourceUrl"],
        message:
          "Add an official source link before recording this as a legal requirement.",
      });
    }
  });

export type ComplianceDeadlineInput = z.infer<typeof complianceDeadlineSchema>;
