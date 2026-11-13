"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { firstZodError, formToObject } from "@/lib/cms-schemas";
import { contactSubmissionSchema } from "@/lib/launch/schemas";
import { site } from "@/lib/site";
import { getActor } from "@/server/action-utils";
import { createContactSubmission, markContactSubmissionHandled } from "@/server/contact";
import { sendTransactionalEmail } from "@/server/email";
import { ValidationError } from "@/server/errors";
import { enforceRateLimit } from "@/server/rate-limit";
import type { FormState } from "@/server/actions/types";

export async function submitContactAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = contactSubmissionSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };

  // The hidden field is intentionally empty for people and filled by bots.
  if (parsed.data.website) {
    return { success: "Your message has been received." };
  }

  try {
    const forwarded = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const key = createHash("sha256").update(forwarded).digest("hex");
    await enforceRateLimit(`public:contact:${key}`, {
      limit: 5,
      windowSeconds: 60 * 60,
    });
  } catch (error) {
    if (error instanceof ValidationError) return { error: error.message };
    return { error: "The form could not be submitted. Try again in a moment." };
  }

  let submission: Awaited<ReturnType<typeof createContactSubmission>>;
  try {
    submission = await createContactSubmission(parsed.data);
  } catch {
    return { error: "The form could not be submitted. Try again in a moment." };
  }

  // Persisting the inquiry is the source of truth. Email is a notification
  // channel; a provider outage must not discard the message.
  try {
    await sendTransactionalEmail({
      to: process.env.CONTACT_EMAIL ?? site.email,
      replyTo: parsed.data.email,
      subject: `Contact inquiry: ${parsed.data.subject}`,
      text: [
        `New contact inquiry #${submission.id}`,
        "",
        `Name: ${parsed.data.name}`,
        `Email: ${parsed.data.email}`,
        `Subject: ${parsed.data.subject}`,
        "",
        parsed.data.message,
        "",
        "Review this inquiry in Administration → Contact inquiries.",
      ].join("\n"),
    });
  } catch {
    // The inquiry remains available to administrators in the contact queue.
  }

  return {
    success:
      "Your message has been received and is queued for review. We cannot provide legal, tax, or accounting advice about a specific organization.",
  };
}

export async function markContactHandledAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  try {
    await markContactSubmissionHandled(actor, String(formData.get("id") ?? ""));
  } catch {
    redirect("/admin/contact?error=Could%20not%20update%20that%20inquiry.");
  }
  revalidatePath("/admin/contact");
  redirect("/admin/contact?handled=1");
}
