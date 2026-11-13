import { NextResponse } from "next/server";
import { confirmNewsletterSubscription } from "@/server/newsletter";

export const runtime = "nodejs";

function redirectTo(request: Request, status: string) {
  const base =
    process.env.NEXT_PUBLIC_APP_URL ??
    process.env.BETTER_AUTH_URL ??
    new URL(request.url).origin;
  return NextResponse.redirect(
    new URL(`/newsletter?status=${encodeURIComponent(status)}`, base),
  );
}

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  try {
    const confirmed = await confirmNewsletterSubscription(token);
    return redirectTo(request, confirmed ? "confirmed" : "invalid");
  } catch {
    return redirectTo(request, "invalid");
  }
}
