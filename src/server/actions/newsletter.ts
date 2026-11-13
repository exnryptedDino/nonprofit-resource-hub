"use server";

import { createHash } from "node:crypto";
import { firstZodError, formToObject } from "@/lib/cms-schemas";
import { newsletterSubscriptionSchema } from "@/lib/launch/schemas";
import { createNewsletterSubscription } from "@/server/newsletter";
import { ValidationError } from "@/server/errors";
import { enforceRateLimit } from "@/server/rate-limit";
import type { FormState } from "@/server/actions/types";

export async function subscribeNewsletterAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = newsletterSubscriptionSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };

  if (parsed.data.website) {
    return { success: "Check your inbox for a confirmation link." };
  }

  try {
    const key = createHash("sha256").update(parsed.data.email).digest("hex");
    await enforceRateLimit(`public:newsletter:${key}`, {
      limit: 3,
      windowSeconds: 60 * 60,
    });
    await createNewsletterSubscription(parsed.data.email);
  } catch (error) {
    if (error instanceof ValidationError) return { error: error.message };
    return { error: "The subscription could not be saved. Try again in a moment." };
  }

  return {
    success: "If that address can be subscribed, a confirmation link has been created. Check your inbox.",
  };
}
