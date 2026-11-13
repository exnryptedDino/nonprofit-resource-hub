import "server-only";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import type { AnalyticsEventType } from "@prisma/client";
import {
  ANALYTICS_CONSENT_COOKIE,
  ANALYTICS_VISITOR_COOKIE,
} from "@/lib/analytics/constants";
import { prisma } from "@/lib/prisma";
import { requireCapability } from "@/server/authorization";
import type { Actor } from "@/server/authorization";

const VISIT_WINDOW_MS = 30 * 60 * 1000;

function hashValue(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function cleanPath(value: string): string | null {
  const path = value.split("?")[0].slice(0, 300);
  if (!path.startsWith("/") || path.startsWith("//")) return null;
  return path;
}

function cleanLabel(value: string | null | undefined): string | null {
  if (!value) return null;
  const label = value.replace(/\s+/g, " ").trim().slice(0, 160);
  return label || null;
}

/**
 * Records one aggregate event after consent. The visitor token is an opaque
 * random cookie value; only its SHA-256 hash reaches the database. No IP
 * address, user agent, referrer, account ID, or free-form personal data is
 * stored in this table.
 */
export async function recordAnalyticsEvent(input: {
  type: AnalyticsEventType;
  path: string;
  label?: string | null;
  visitorKey?: string | null;
}): Promise<void> {
  const path = cleanPath(input.path);
  if (!path) return;

  const label = cleanLabel(input.label);
  const visitorKey = input.visitorKey?.trim().slice(0, 200) || null;
  const visitorKeyHash = visitorKey ? hashValue(visitorKey) : null;
  const now = new Date();

  if (visitorKeyHash) {
    const existing = await prisma.analyticsVisitor.findUnique({
      where: { keyHash: visitorKeyHash },
      select: { lastSeenAt: true },
    });
    const isNewVisit =
      !existing || now.getTime() - existing.lastSeenAt.getTime() > VISIT_WINDOW_MS;

    await prisma.analyticsVisitor.upsert({
      where: { keyHash: visitorKeyHash },
      create: { keyHash: visitorKeyHash, firstSeenAt: now, lastSeenAt: now },
      update: {
        lastSeenAt: now,
        ...(isNewVisit ? { visitCount: { increment: 1 } } : {}),
      },
    });
  }

  await prisma.analyticsEvent.create({
    data: {
      type: input.type,
      path,
      label,
      visitorKeyHash,
    },
  });
}

function cookieValue(request: Request, name: string): string | null {
  const cookies = request.headers.get("cookie");
  if (!cookies) return null;
  for (const item of cookies.split(";")) {
    const [key, ...rest] = item.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

export async function recordAnalyticsEventFromRequest(
  request: Request,
  input: { type: AnalyticsEventType; path: string; label?: string | null },
): Promise<boolean> {
  if (cookieValue(request, ANALYTICS_CONSENT_COOKIE) !== "1") return false;
  await recordAnalyticsEvent({
    ...input,
    visitorKey: cookieValue(request, ANALYTICS_VISITOR_COOKIE),
  });
  return true;
}

export async function recordAnalyticsEventFromCookies(input: {
  type: AnalyticsEventType;
  path: string;
  label?: string | null;
}): Promise<boolean> {
  const store = await cookies();
  if (store.get(ANALYTICS_CONSENT_COOKIE)?.value !== "1") return false;
  await recordAnalyticsEvent({
    ...input,
    visitorKey: store.get(ANALYTICS_VISITOR_COOKIE)?.value ?? null,
  });
  return true;
}

export async function getAnalyticsOverview(actor: Actor) {
  await requireCapability(actor, "analytics.view");
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const events = await prisma.analyticsEvent.findMany({
    where: { createdAt: { gte: since } },
    orderBy: { createdAt: "desc" },
    take: 50_000,
    select: { type: true, path: true, label: true, createdAt: true, visitorKeyHash: true },
  });

  const count = (type: AnalyticsEventType) =>
    events.filter((event) => event.type === type).length;

  const visitors = new Set(
    events.map((event) => event.visitorKeyHash).filter((value): value is string => Boolean(value)),
  ).size;

  const returningVisitors = await prisma.analyticsVisitor.count({
    where: { lastSeenAt: { gte: since }, visitCount: { gt: 1 } },
  });

  function topValues(
    type: AnalyticsEventType,
    selector: (event: (typeof events)[number]) => string | null,
    limit = 8,
  ) {
    const values = new Map<string, number>();
    for (const event of events) {
      if (event.type !== type) continue;
      const value = selector(event);
      if (!value) continue;
      values.set(value, (values.get(value) ?? 0) + 1);
    }
    return [...values.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([label, countValue]) => ({ label, count: countValue }));
  }

  const daily = Array.from({ length: 14 }, (_, index) => {
    const date = new Date();
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCDate(date.getUTCDate() - (13 - index));
    const day = date.toISOString().slice(0, 10);
    const dayEvents = events.filter(
      (event) => event.createdAt.toISOString().slice(0, 10) === day,
    );
    return {
      date: day,
      views: dayEvents.filter((event) => event.type === "PAGE_VIEW").length,
      visitors: new Set(
        dayEvents
          .map((event) => event.visitorKeyHash)
          .filter((value): value is string => Boolean(value)),
      ).size,
    };
  });

  return {
    since,
    sampleSize: events.length,
    totals: {
      pageViews: count("PAGE_VIEW"),
      searches: count("SEARCH"),
      downloads: count("DOWNLOAD"),
      registrations: count("REGISTRATION"),
      toolViews: count("TOOL_VIEW"),
      visitors,
      returningVisitors,
    },
    topPages: topValues("PAGE_VIEW", (event) => event.path),
    topSearches: topValues("SEARCH", (event) => event.label),
    topTools: topValues("TOOL_VIEW", (event) => event.path),
    daily,
  };
}
