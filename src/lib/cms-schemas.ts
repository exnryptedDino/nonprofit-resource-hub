import { z } from "zod";
import { SLUG_PATTERN } from "@/lib/slug";
import { COURSE_CATEGORY_VALUES } from "@/lib/learning/constants";

export const CONTENT_TYPES = [
  "ARTICLE",
  "GUIDE",
  "TUTORIAL",
  "RESOURCE_PAGE",
  "STATE_RESOURCE",
  "ANNOUNCEMENT",
] as const;

export type ContentTypeValue = (typeof CONTENT_TYPES)[number];

export const CONTENT_TYPE_LABELS: Record<ContentTypeValue, string> = {
  ARTICLE: "Article",
  GUIDE: "Guide",
  TUTORIAL: "Tutorial",
  RESOURCE_PAGE: "Resource page",
  STATE_RESOURCE: "State-specific resource",
  ANNOUNCEMENT: "Announcement",
};

export const CONTENT_STATUSES = [
  "DRAFT",
  "IN_REVIEW",
  "APPROVED",
  "PUBLISHED",
  "ARCHIVED",
] as const;

export type ContentStatusValue = (typeof CONTENT_STATUSES)[number];

export const CONTENT_STATUS_LABELS: Record<ContentStatusValue, string> = {
  DRAFT: "Draft",
  IN_REVIEW: "In review",
  APPROVED: "Approved",
  PUBLISHED: "Published",
  ARCHIVED: "Archived",
};

export const COURSE_LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED"] as const;

export const adminRoleSchema = z.enum([
  "SUPER_ADMIN",
  "ADMIN",
  "COMMUNITY_MODERATOR",
  "CONTENT_MANAGER",
  "EDITOR",
  "CONTRIBUTOR",
]);

export const userStatusSchema = z.enum(["ACTIVE", "SUSPENDED"]);

export const reportStatusSchema = z.enum(["OPEN", "REVIEWED", "DISMISSED"]);

export const slugFormSchema = z
  .string()
  .trim()
  .min(3, "Slug must be at least 3 characters.")
  .max(120, "Slug must be 120 characters or fewer.")
  .regex(
    SLUG_PATTERN,
    "Use lowercase letters, numbers, and single hyphens only.",
  );

const optionalText = (max: number, message: string) =>
  z.string().trim().max(max, message).optional().default("");

const optionalId = z
  .string()
  .trim()
  .max(64)
  .optional()
  .default("")
  .transform((value) => (value === "" ? null : value));

const optionalDate = z.preprocess((value) => {
  if (value === "" || value === null || value === undefined) return null;
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? value : date;
}, z.date({ message: "Enter a valid date and time." }).nullable());

export const contentInputSchema = z
  .object({
    type: z.enum(CONTENT_TYPES),
    title: z
      .string()
      .trim()
      .min(3, "Title must be at least 3 characters.")
      .max(160, "Title must be 160 characters or fewer."),
    slug: z.union([slugFormSchema, z.literal("")]).optional().default(""),
    summary: z
      .string()
      .trim()
      .min(10, "Short description must be at least 10 characters.")
      .max(400, "Short description must be 400 characters or fewer."),
    body: z.string().max(200_000, "Content is too long.").default(""),
    status: z.enum(CONTENT_STATUSES),
    categoryId: optionalId,
    featuredImageId: optionalId,
    seoTitle: optionalText(70, "SEO title must be 70 characters or fewer."),
    seoDescription: optionalText(
      180,
      "SEO description must be 180 characters or fewer.",
    ),
    stateCode: z
      .string()
      .trim()
      .toUpperCase()
      .optional()
      .default(""),
    sources: optionalText(20_000, "Sources are too long."),
    scheduledFor: optionalDate,
    publishedAt: optionalDate,
    lastReviewedAt: optionalDate,
    tags: z.array(z.string().trim().min(1)).max(30).default([]),
  })
  .superRefine((value, ctx) => {
    if (value.type === "STATE_RESOURCE" && !/^[A-Z]{2}$/.test(value.stateCode)) {
      ctx.addIssue({
        code: "custom",
        path: ["stateCode"],
        message: "Choose a two-letter state code for a state-specific resource.",
      });
    }
    if (value.type !== "STATE_RESOURCE" && value.stateCode) {
      ctx.addIssue({
        code: "custom",
        path: ["stateCode"],
        message: "State code is only valid for state-specific resources.",
      });
    }
  });

export type ContentInput = z.infer<typeof contentInputSchema>;

export const glossaryInputSchema = z.object({
  term: z
    .string()
    .trim()
    .min(2, "Term must be at least 2 characters.")
    .max(120, "Term must be 120 characters or fewer."),
  slug: z.union([slugFormSchema, z.literal("")]).optional().default(""),
  definition: z
    .string()
    .trim()
    .min(20, "Definition must be at least 20 characters.")
    .max(8_000, "Definition is too long."),
  category: optionalText(80, "Category must be 80 characters or fewer."),
  sourceUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (value) => value === "" || /^https?:\/\/\S+$/i.test(value),
      "Source URL must start with http:// or https://.",
    )
    .optional()
    .default(""),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
});

export type GlossaryInput = z.infer<typeof glossaryInputSchema>;

export const downloadInputSchema = z.object({
  kind: z.enum(["TEMPLATE", "DOWNLOAD"]),
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters.")
    .max(160),
  slug: z.union([slugFormSchema, z.literal("")]).optional().default(""),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(2_000),
  version: optionalText(40, "Version must be 40 characters or fewer."),
  fileId: z.string().trim().min(1, "Select a file or upload a replacement."),
  categoryId: optionalId,
  usageInstructions: optionalText(4_000, "Usage instructions are too long."),
  disclaimer: optionalText(3_000, "Disclaimer is too long."),
  previewText: optionalText(4_000, "Preview text is too long."),
  lastUpdatedAt: optionalDate,
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
}).superRefine((value, ctx) => {
  if (value.kind === "TEMPLATE" && !value.categoryId) {
    ctx.addIssue({
      code: "custom",
      path: ["categoryId"],
      message: "Choose a library category for this template.",
    });
  }
});

export type DownloadInput = z.infer<typeof downloadInputSchema>;

export const courseInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters.")
    .max(160),
  slug: z.union([slugFormSchema, z.literal("")]).optional().default(""),
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters.")
    .max(4_000),
  level: z.enum(COURSE_LEVELS).default("BEGINNER"),
  category: z.enum(COURSE_CATEGORY_VALUES).default("STARTING_A_NONPROFIT"),
  targetAudience: optionalText(
    500,
    "Target audience must be 500 characters or fewer.",
  ),
  learningObjectives: optionalText(
    4_000,
    "Learning objectives are too long.",
  ),
  estimatedMinutes: z.coerce
    .number()
    .int()
    .min(0, "Estimated time cannot be negative.")
    .max(10_000, "Estimated time is too long.")
    .default(0),
  certificateEnabled: z
    .preprocess(
      (value) => value === "on" || value === "true" || value === true,
      z.boolean(),
    )
    .default(false),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
});

export type CourseInput = z.infer<typeof courseInputSchema>;

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(80),
  slug: z.union([slugFormSchema, z.literal("")]).optional().default(""),
  description: z.string().trim().max(400).optional().default(""),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const tagInputSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(60),
  slug: z.union([slugFormSchema, z.literal("")]).optional().default(""),
});

export const userInputSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z
    .string()
    .min(10, "Password must be at least 10 characters.")
    .max(128),
  role: z.enum([
    "SUPER_ADMIN",
    "ADMIN",
    "COMMUNITY_MODERATOR",
    "CONTENT_MANAGER",
    "EDITOR",
    "CONTRIBUTOR",
  ]),
});

export function formToObject(formData: FormData): Record<string, unknown> {
  const values: Record<string, unknown> = {};
  for (const key of new Set(formData.keys())) {
    const entries = formData
      .getAll(key)
      .filter((value): value is string => typeof value === "string");
    values[key] = key === "tags" ? entries : (entries[0] ?? "");
  }
  return values;
}

export function firstZodError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Please check the form and try again.";
}
