import { ANALYTICS_CONSENT_COOKIE } from "@/lib/analytics/constants";

export type ClientAnalyticsEventType = "PAGE_VIEW" | "SEARCH" | "TOOL_VIEW";

export function hasAnalyticsConsent(): boolean {
  return document.cookie
    .split(";")
    .map((item) => item.trim())
    .includes(`${ANALYTICS_CONSENT_COOKIE}=1`);
}

export function trackAnalyticsEvent(input: {
  type: ClientAnalyticsEventType;
  path: string;
  label?: string | null;
}): void {
  if (!hasAnalyticsConsent()) return;
  fetch("/api/analytics/event", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
    keepalive: true,
    credentials: "same-origin",
  }).catch(() => {
    // Measurement is best-effort and never blocks navigation or search.
  });
}
