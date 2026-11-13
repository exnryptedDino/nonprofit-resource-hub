import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { requireCapability } from "@/server/authorization";
import type { Actor } from "@/server/authorization";
import { emailDeliveryConfigured, sendTransactionalEmail } from "@/server/email";

function appUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL ??
    process.env.BETTER_AUTH_URL ??
    "http://localhost:3000"
  ).replace(/\/$/, "");
}

function tokenHash(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createNewsletterSubscription(rawEmail: string) {
  const email = rawEmail.trim().toLowerCase();
  const existing = await prisma.newsletterSubscriber.findUnique({ where: { email } });
  if (existing?.status === "CONFIRMED") {
    return { created: false, delivered: false };
  }

  const confirmToken = randomBytes(32).toString("base64url");
  const unsubscribeToken = randomBytes(32).toString("base64url");
  const confirmExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const data = {
    status: "PENDING",
    confirmTokenHash: tokenHash(confirmToken),
    confirmExpiresAt,
    unsubscribeTokenHash: tokenHash(unsubscribeToken),
    confirmedAt: null,
    unsubscribedAt: null,
  };

  await prisma.newsletterSubscriber.upsert({
    where: { email },
    create: { email, ...data },
    update: data,
  });

  const confirmUrl = `${appUrl()}/newsletter/confirm?token=${encodeURIComponent(confirmToken)}`;
  const unsubscribeUrl = `${appUrl()}/newsletter/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`;
  let delivered = false;
  try {
    await sendTransactionalEmail({
      to: email,
      subject: "Confirm your Nonprofit Resource Hub newsletter subscription",
      text: [
        "Please confirm that you want to receive the Nonprofit Resource Hub newsletter.",
        "",
        "Confirm your subscription:",
        confirmUrl,
        "",
        "The confirmation link expires in seven days. If you did not request this, ignore the message or use the unsubscribe link below.",
        "",
        "Unsubscribe:",
        unsubscribeUrl,
        "",
        "Nonprofit Resource Hub",
      ].join("\n"),
    });
    delivered = emailDeliveryConfigured();
  } catch {
    // The pending subscription remains in the database so an administrator can
    // diagnose the provider failure without losing the request.
  }

  return { created: true, delivered };
}

export async function confirmNewsletterSubscription(token: string) {
  if (!token || token.length > 200) return false;
  const subscriber = await prisma.newsletterSubscriber.findUnique({
    where: { confirmTokenHash: tokenHash(token) },
  });
  if (!subscriber || subscriber.status !== "PENDING") return false;
  if (!subscriber.confirmExpiresAt || subscriber.confirmExpiresAt < new Date()) {
    return false;
  }

  await prisma.newsletterSubscriber.update({
    where: { id: subscriber.id },
    data: {
      status: "CONFIRMED",
      confirmedAt: new Date(),
      confirmTokenHash: null,
      confirmExpiresAt: null,
    },
  });
  return true;
}

export async function unsubscribeNewsletter(token: string) {
  if (!token || token.length > 200) return false;
  const subscriber = await prisma.newsletterSubscriber.findUnique({
    where: { unsubscribeTokenHash: tokenHash(token) },
  });
  if (!subscriber) return false;

  await prisma.newsletterSubscriber.update({
    where: { id: subscriber.id },
    data: {
      status: "UNSUBSCRIBED",
      unsubscribedAt: new Date(),
      confirmTokenHash: null,
      confirmExpiresAt: null,
    },
  });
  return true;
}

export async function listNewsletterSubscribers(actor: Actor) {
  await requireCapability(actor, "users.manage");
  const [subscribers, confirmed, pending, unsubscribed] = await Promise.all([
    prisma.newsletterSubscriber.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
      select: {
        id: true,
        email: true,
        status: true,
        confirmedAt: true,
        unsubscribedAt: true,
        createdAt: true,
      },
    }),
    prisma.newsletterSubscriber.count({ where: { status: "CONFIRMED" } }),
    prisma.newsletterSubscriber.count({ where: { status: "PENDING" } }),
    prisma.newsletterSubscriber.count({ where: { status: "UNSUBSCRIBED" } }),
  ]);

  return { subscribers, counts: { confirmed, pending, unsubscribed } };
}
