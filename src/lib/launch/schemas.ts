import { z } from "zod";

const email = z
  .string()
  .trim()
  .toLowerCase()
  .email("Enter a valid email address.")
  .max(200, "Keep the email address under 200 characters.");

const honeypot = z
  .string()
  .trim()
  .max(0, "This field must be left blank.")
  .optional()
  .default("");

export const contactSubmissionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your name.")
    .max(100, "Keep your name under 100 characters."),
  email,
  subject: z
    .string()
    .trim()
    .min(3, "Add a short subject.")
    .max(150, "Keep the subject under 150 characters."),
  message: z
    .string()
    .trim()
    .min(20, "Add at least a little context so we can help.")
    .max(5000, "Keep the message under 5,000 characters."),
  privacyAcknowledged: z.literal("on", {
    error: "Confirm that you have read the privacy notice.",
  }),
  website: honeypot,
});

export const newsletterSubscriptionSchema = z.object({
  email,
  consent: z.literal("on", {
    error: "Confirm that you want to receive the newsletter.",
  }),
  website: honeypot,
});

export const analyticsEventSchema = z.object({
  type: z.enum(["PAGE_VIEW", "SEARCH", "DOWNLOAD", "REGISTRATION", "TOOL_VIEW"]),
  path: z
    .string()
    .trim()
    .min(1)
    .max(300)
    .refine((value) => value.startsWith("/") && !value.startsWith("//"), {
      message: "Path must be local.",
    }),
  label: z.string().trim().max(160).optional().nullable(),
});
