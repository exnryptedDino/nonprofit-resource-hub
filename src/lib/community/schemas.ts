import { z } from "zod";
import {
  COMMUNITY_CATEGORY_OPTIONS,
  COMMUNITY_REPORT_OPTIONS,
} from "@/lib/community/constants";

const categoryValues = COMMUNITY_CATEGORY_OPTIONS.map(
  (option) => option.value,
) as unknown as [string, ...string[]];
const reportValues = COMMUNITY_REPORT_OPTIONS.map(
  (option) => option.value,
) as unknown as [string, ...string[]];

function optionalHttpUrl(max = 500) {
  return z
    .string()
    .trim()
    .max(max)
    .refine((value) => {
      if (!value) return true;
      try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
      } catch {
        return false;
      }
    }, "Enter a complete http:// or https:// link.")
    .transform((value) => value || null);
}

export const communityDiscussionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Give the discussion a title of at least 5 characters.")
    .max(160, "Keep the title under 160 characters."),
  body: z
    .string()
    .trim()
    .min(20, "Add at least 20 characters of context so others can respond.")
    .max(10000, "Keep the post under 10,000 characters."),
  category: z.enum(categoryValues, { error: "Choose a discussion category." }),
  resourceUrl: optionalHttpUrl(),
});

export const communityReplySchema = z.object({
  body: z
    .string()
    .trim()
    .min(2, "Write a reply.")
    .max(5000, "Keep the reply under 5,000 characters."),
});

export const communityReportSchema = z.object({
  category: z.enum(reportValues, { error: "Choose a report category." }),
  details: z
    .string()
    .trim()
    .min(10, "Add a short explanation for the moderator.")
    .max(2000, "Keep the explanation under 2,000 characters."),
});

export const communityModerationSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(5, "Record a reason for the moderation decision.")
    .max(500, "Keep the reason under 500 characters."),
});

export const communityProfileSchema = z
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
    communityProfileVisible: z.boolean().default(false),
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
