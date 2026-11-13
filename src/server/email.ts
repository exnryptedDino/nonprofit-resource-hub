import "server-only";
import { prisma } from "@/lib/prisma";

type EmailInput = {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
};

export function emailDeliveryConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

/**
 * Sends through Resend when both RESEND_API_KEY and EMAIL_FROM are configured.
 * Without a provider, the message is written to the local EmailMessage outbox so
 * the real token flow can still be exercised honestly. The outbox is server-only
 * and is not exposed through a public page.
 */
export async function sendTransactionalEmail(input: EmailInput): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (apiKey && from) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: input.subject,
        text: input.text,
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
      }),
    });

    if (!response.ok) {
      await prisma.emailMessage.create({
        data: {
          to: input.to,
          subject: input.subject,
          status: "FAILED",
          provider: "RESEND",
        },
      });
      throw new Error("Transactional email could not be delivered.");
    }

    // Do not persist message bodies or links when a real provider delivered them.
    await prisma.emailMessage.create({
      data: {
        to: input.to,
        subject: input.subject,
        status: "SENT",
        provider: "RESEND",
        sentAt: new Date(),
      },
    });
    return;
  }

  await prisma.emailMessage.create({
    data: {
      to: input.to,
      subject: input.subject,
      body: input.text,
      status: "QUEUED",
      provider: "OUTBOX",
    },
  });
}
