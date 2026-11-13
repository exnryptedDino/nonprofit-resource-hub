import { createHash, randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { analyticsEventSchema } from "@/lib/launch/schemas";
import {
  ANALYTICS_CONSENT_COOKIE,
  ANALYTICS_VISITOR_COOKIE,
  ANALYTICS_VISITOR_MAX_AGE,
} from "@/lib/analytics/constants";
import { recordAnalyticsEvent } from "@/server/analytics";
import { enforceRateLimit } from "@/server/rate-limit";
import { ValidationError } from "@/server/errors";

export const runtime = "nodejs";

function sameOrigin(request: Request): boolean {
  const appOrigin = (process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin).replace(
    /\/$/,
    "",
  );
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin") return false;
  if (origin && origin !== appOrigin && origin !== new URL(request.url).origin) return false;
  return true;
}

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  return createHash("sha256").update(forwarded).digest("hex");
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (request.cookies.get(ANALYTICS_CONSENT_COOKIE)?.value !== "1") {
    return new NextResponse(null, { status: 204 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  }
  const parsed = analyticsEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  }

  try {
    await enforceRateLimit(`analytics:${clientKey(request)}`, {
      limit: 120,
      windowSeconds: 60,
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: "Too many events" }, { status: 429 });
    }
    throw error;
  }

  const visitorKey =
    request.cookies.get(ANALYTICS_VISITOR_COOKIE)?.value ??
    randomBytes(24).toString("base64url");

  try {
    await recordAnalyticsEvent({
      type: parsed.data.type,
      path: parsed.data.path,
      label: parsed.data.label,
      visitorKey,
    });
  } catch {
    // Analytics must never break a public page.
    return new NextResponse(null, { status: 204 });
  }

  const response = new NextResponse(null, { status: 204 });
  if (!request.cookies.get(ANALYTICS_VISITOR_COOKIE)?.value) {
    response.cookies.set(ANALYTICS_VISITOR_COOKIE, visitorKey, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: ANALYTICS_VISITOR_MAX_AGE,
      path: "/",
    });
  }
  return response;
}
