import { beforeEach, describe, expect, it } from "vitest";
import { can } from "@/lib/permissions";
import { serializeJsonLd } from "@/lib/seo";
import { prisma } from "@/lib/prisma";
import { createAccountReport } from "@/server/account";
import { enforceAccountWriteLimit } from "@/server/rate-limit";
import { listCourses } from "@/server/courses";
import { listMedia } from "@/server/media";
import { ForbiddenError, ValidationError } from "@/server/errors";
import { createTestPublicUser, createTestUser, resetDatabase } from "./helpers";

beforeEach(resetDatabase);

describe("Phase 11 security regressions", () => {
  it("escapes CMS values embedded in JSON-LD without changing the data", () => {
    const payload = {
      name: "</script><script>alert('xss')</script>",
      description: "Research & evaluation",
      separator: "\u2028\u2029",
    };
    const serialized = serializeJsonLd(payload);

    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003c/script\\u003e");
    expect(serialized).toContain("\\u0026");
    expect(JSON.parse(serialized)).toEqual(payload);
  });

  it("limits media reads to content roles rather than every staff role", () => {
    expect(can("CONTRIBUTOR", "media.read")).toBe(true);
    expect(can("EDITOR", "media.read")).toBe(true);
    expect(can("COMMUNITY_MODERATOR", "media.read")).toBe(false);
  });

  it("restricts audit history and the email outbox to account administrators", () => {
    expect(can("EDITOR", "audit.view")).toBe(false);
    expect(can("CONTENT_MANAGER", "audit.view")).toBe(false);
    expect(can("COMMUNITY_MODERATOR", "audit.view")).toBe(false);
    expect(can("ADMIN", "audit.view")).toBe(true);
    expect(can("ADMIN", "outbox.view")).toBe(false);
    expect(can("SUPER_ADMIN", "outbox.view")).toBe(true);
  });

  it("rejects admin-only read services for callers without the capability", async () => {
    const editor = await createTestUser("EDITOR");
    const moderator = await createTestUser("COMMUNITY_MODERATOR");

    await expect(listCourses(editor, {})).rejects.toBeInstanceOf(ForbiddenError);
    await expect(listMedia(moderator)).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("shares a database-backed write throttle across processes", async () => {
    const account = await createTestPublicUser();

    await enforceAccountWriteLimit(account.id, "test-write", {
      limit: 2,
      windowSeconds: 60,
    });
    await enforceAccountWriteLimit(account.id, "test-write", {
      limit: 2,
      windowSeconds: 60,
    });
    await expect(
      enforceAccountWriteLimit(account.id, "test-write", {
        limit: 2,
        windowSeconds: 60,
      }),
    ).rejects.toBeInstanceOf(ValidationError);

    const bucket = await prisma.rateLimit.findUnique({
      where: { key: `write:test-write:${account.id}` },
    });
    expect(bucket?.count).toBe(2);
  });

  it("rate-limits account reports per reporter", async () => {
    const reporter = await createTestPublicUser();
    const input = {
      subjectEmail: null,
      category: "SPAM" as const,
      details: "This account repeatedly sends unsolicited promotional messages.",
    };

    for (let index = 0; index < 5; index += 1) {
      await createAccountReport(reporter.id, input);
    }

    await expect(createAccountReport(reporter.id, input)).rejects.toBeInstanceOf(
      ValidationError,
    );
    expect(
      await prisma.accountReport.count({ where: { reporterId: reporter.id } }),
    ).toBe(5);
  });
});
