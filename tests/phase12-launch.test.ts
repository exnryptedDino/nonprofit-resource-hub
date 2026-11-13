import { beforeEach, describe, expect, it } from "vitest";
import { can } from "@/lib/permissions";
import { contactSubmissionSchema } from "@/lib/launch/schemas";
import { prisma } from "@/lib/prisma";
import { getAnalyticsOverview, recordAnalyticsEvent } from "@/server/analytics";
import {
  createContactSubmission,
  listContactSubmissions,
  markContactSubmissionHandled,
} from "@/server/contact";
import { ForbiddenError } from "@/server/errors";
import {
  confirmNewsletterSubscription,
  createNewsletterSubscription,
  listNewsletterSubscribers,
  unsubscribeNewsletter,
} from "@/server/newsletter";
import { createTestUser, resetDatabase } from "./helpers";

beforeEach(resetDatabase);

describe("Phase 12 public correspondence", () => {
  it("persists contact inquiries before notifying and lets administrators handle them", async () => {
    const admin = await createTestUser("ADMIN");
    const editor = await createTestUser("EDITOR");
    const input = contactSubmissionSchema.parse({
      name: "Riverbend Arts",
      email: "hello@riverbend.example.org",
      subject: "Correction to the board guide",
      message:
        "The review date on the board guide needs a source update. The linked agency page changed its filing instructions.",
      privacyAcknowledged: "on",
      website: "",
    });

    const submission = await createContactSubmission(input);
    expect(submission.status).toBe("NEW");
    expect((await listContactSubmissions(admin)).map((item) => item.id)).toContain(
      submission.id,
    );
    await expect(listContactSubmissions(editor)).rejects.toBeInstanceOf(ForbiddenError);

    const handled = await markContactSubmissionHandled(admin, submission.id);
    expect(handled.status).toBe("HANDLED");
    expect(handled.handledAt).toBeInstanceOf(Date);
    expect(
      await prisma.auditLog.count({ where: { action: "contact.handle", entityId: submission.id } }),
    ).toBe(1);
  });

  it("validates contact and newsletter consent at the boundary", () => {
    expect(() =>
      contactSubmissionSchema.parse({
        name: "A",
        email: "not-an-email",
        subject: "x",
        message: "short",
        privacyAcknowledged: "",
        website: "",
      }),
    ).toThrow();
  });
});

describe("Phase 12 newsletter consent", () => {
  it("uses double opt-in, one-time confirmation, and a working unsubscribe link", async () => {
    const result = await createNewsletterSubscription("Newsletter@Example.org");
    expect(result.created).toBe(true);

    const pending = await prisma.newsletterSubscriber.findUniqueOrThrow({
      where: { email: "newsletter@example.org" },
    });
    expect(pending.status).toBe("PENDING");
    expect(pending.confirmedAt).toBeNull();

    const message = await prisma.emailMessage.findFirstOrThrow({
      where: { to: "newsletter@example.org" },
      orderBy: { createdAt: "desc" },
    });
    const confirmToken = /confirm\?token=([^&\s]+)/.exec(message.body)?.[1];
    const unsubscribeToken = /unsubscribe\?token=([^&\s]+)/.exec(message.body)?.[1];
    expect(confirmToken).toBeTruthy();
    expect(unsubscribeToken).toBeTruthy();

    expect(await confirmNewsletterSubscription(decodeURIComponent(confirmToken!))).toBe(true);
    expect(await confirmNewsletterSubscription(decodeURIComponent(confirmToken!))).toBe(false);
    const confirmed = await prisma.newsletterSubscriber.findUniqueOrThrow({
      where: { email: "newsletter@example.org" },
    });
    expect(confirmed.status).toBe("CONFIRMED");
    expect(confirmed.confirmedAt).toBeInstanceOf(Date);

    expect(await unsubscribeNewsletter(decodeURIComponent(unsubscribeToken!))).toBe(true);
    expect(
      await prisma.newsletterSubscriber.findUniqueOrThrow({
        where: { email: "newsletter@example.org" },
      }),
    ).toMatchObject({ status: "UNSUBSCRIBED" });
  });

  it("lists subscriber consent state only for account administrators", async () => {
    const admin = await createTestUser("ADMIN");
    const editor = await createTestUser("EDITOR");
    await createNewsletterSubscription("reader@example.org");

    const result = await listNewsletterSubscribers(admin);
    expect(result.counts.pending).toBe(1);
    expect(result.subscribers[0]?.email).toBe("reader@example.org");
    await expect(listNewsletterSubscribers(editor)).rejects.toBeInstanceOf(ForbiddenError);
  });
});

describe("Phase 12 privacy-conscious analytics", () => {
  it("records consenting aggregate events and requires analytics.view", async () => {
    const admin = await createTestUser("ADMIN");
    const editor = await createTestUser("EDITOR");

    expect(can("ADMIN", "analytics.view")).toBe(true);
    expect(can("SUPER_ADMIN", "analytics.view")).toBe(true);
    expect(can("EDITOR", "analytics.view")).toBe(false);

    await recordAnalyticsEvent({
      type: "PAGE_VIEW",
      path: "/library",
      visitorKey: "visitor-token-one",
    });
    await recordAnalyticsEvent({
      type: "PAGE_VIEW",
      path: "/resources/starting-a-nonprofit",
      visitorKey: "visitor-token-one",
    });
    await recordAnalyticsEvent({
      type: "SEARCH",
      path: "/search",
      label: "board governance",
      visitorKey: "visitor-token-one",
    });
    await recordAnalyticsEvent({
      type: "TOOL_VIEW",
      path: "/tools/budget-calculator",
      visitorKey: "visitor-token-two",
    });
    await recordAnalyticsEvent({
      type: "DOWNLOAD",
      path: "/library/downloads/annual-budget-template",
      label: "Annual budget template",
    });

    const overview = await getAnalyticsOverview(admin);
    expect(overview.totals.pageViews).toBe(2);
    expect(overview.totals.searches).toBe(1);
    expect(overview.totals.toolViews).toBe(1);
    expect(overview.totals.downloads).toBe(1);
    expect(overview.totals.visitors).toBe(2);
    expect(overview.topSearches[0]).toEqual({ label: "board governance", count: 1 });
    await expect(getAnalyticsOverview(editor)).rejects.toBeInstanceOf(ForbiddenError);

    const event = await prisma.analyticsEvent.findFirstOrThrow({
      where: { type: "PAGE_VIEW" },
    });
    expect(event.visitorKeyHash).toHaveLength(64);
    expect(event.path).not.toContain("?");
  });
});
