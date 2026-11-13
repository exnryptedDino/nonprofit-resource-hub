import { z } from "zod";
import {
  ORGANIZATION_CATEGORY_OPTIONS,
  PUBLIC_TAX_STATUS_OPTIONS,
  SERVICE_TYPE_OPTIONS,
} from "@/lib/directory/constants";
import { ORGANIZATION_SIZE_OPTIONS } from "@/lib/account/constants";
import { US_STATES } from "@/lib/states";

const stateCodes = US_STATES.map((state) => state.code) as [string, ...string[]];
const categoryValues = ORGANIZATION_CATEGORY_OPTIONS.map(
  (option) => option.value,
) as unknown as [string, ...string[]];
const serviceValues = SERVICE_TYPE_OPTIONS.map(
  (option) => option.value,
) as unknown as [string, ...string[]];
const sizeValues = ORGANIZATION_SIZE_OPTIONS.map(
  (option) => option.value,
) as unknown as [string, ...string[]];
const taxValues = PUBLIC_TAX_STATUS_OPTIONS.map(
  (option) => option.value,
) as unknown as [string, ...string[]];

function optionalText(max: number) {
  return z
    .union([z.string(), z.null()])
    .transform((value) => (value ?? "").trim())
    .pipe(z.string().max(max, `Keep this under ${max} characters.`))
    .transform((value) => value || null);
}

function optionalHttpUrl(label: string, max = 300) {
  return z
    .union([z.string(), z.null()])
    .transform((value) => (value ?? "").trim())
    .pipe(z.string().max(max))
    .refine((value) => {
      if (!value) return true;
      try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
      } catch {
        return false;
      }
    }, `Enter a complete http:// or https:// ${label}.`)
    .transform((value) => value || null);
}

export const directoryProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Enter the name shown in the directory.")
      .max(120, "Keep the public name under 120 characters."),
    mission: z
      .string()
      .trim()
      .min(20, "Write a public mission statement of at least 20 characters.")
      .max(2000, "Keep the mission under 2,000 characters."),
    website: optionalHttpUrl("website"),
    city: optionalText(100),
    state: z.enum(stateCodes, { error: "Choose a valid U.S. state." }),
    category: z.enum(categoryValues, { error: "Choose a directory category." }),
    serviceTypes: z
      .array(z.enum(serviceValues))
      .max(4, "Choose up to four service types.")
      .default([]),
    size: z
      .union([z.literal(""), z.literal(null), z.enum(sizeValues)])
      .transform((value) => (value === "" || value === null ? null : value)),
    showTaxStatus: z.boolean().default(false),
    taxStatus: z
      .union([z.literal(""), z.literal(null), z.enum(taxValues)])
      .transform((value) => (value === "" || value === null ? null : value)),
    publicEmail: z
      .union([z.string(), z.null()])
      .transform((value) => (value ?? "").trim())
      .pipe(z.string().max(200))
      .refine(
        (value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        "Enter a valid public email address.",
      )
      .transform((value) => value.toLowerCase() || null),
    publicPhone: optionalText(40),
    facebookUrl: optionalHttpUrl("Facebook link"),
    instagramUrl: optionalHttpUrl("Instagram link"),
    linkedinUrl: optionalHttpUrl("LinkedIn link"),
    xUrl: optionalHttpUrl("X link"),
    youtubeUrl: optionalHttpUrl("YouTube link"),
    published: z.boolean().default(false),
    removeLogo: z.boolean().default(false),
  })
  .superRefine((value, context) => {
    if (value.published && !value.mission.trim()) {
      context.addIssue({
        code: "custom",
        path: ["mission"],
        message: "Add a mission statement before publishing.",
      });
    }
    if (value.published && !value.city) {
      context.addIssue({
        code: "custom",
        path: ["city"],
        message: "Add a city before publishing.",
      });
    }
    if (value.published && !value.publicEmail && !value.publicPhone) {
      context.addIssue({
        code: "custom",
        path: ["publicEmail"],
        message: "Add at least one public contact method before publishing.",
      });
    }
    if (value.showTaxStatus && !value.taxStatus) {
      context.addIssue({
        code: "custom",
        path: ["taxStatus"],
        message: "Choose the tax status you want to disclose, or turn disclosure off.",
      });
    }
  });

export type DirectoryProfileInput = z.infer<typeof directoryProfileSchema>;

export const directorySearchSchema = z.object({
  q: z.string().trim().max(100).optional().default(""),
  state: z
    .union([z.literal(""), z.enum(stateCodes)])
    .optional()
    .default(""),
  category: z
    .union([z.literal(""), z.enum(categoryValues)])
    .optional()
    .default(""),
  serviceType: z
    .union([z.literal(""), z.enum(serviceValues)])
    .optional()
    .default(""),
  size: z
    .union([z.literal(""), z.enum(sizeValues)])
    .optional()
    .default(""),
  page: z.coerce.number().int().min(1).max(1000).optional().default(1),
});

export type DirectorySearchInput = z.infer<typeof directorySearchSchema>;
