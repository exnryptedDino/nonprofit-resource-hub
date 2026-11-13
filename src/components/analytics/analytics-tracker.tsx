"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { trackAnalyticsEvent } from "@/lib/analytics/client";

function track() {
  const path = window.location.pathname;
  if (
    !path.startsWith("/") ||
    path.startsWith("/admin") ||
    path.startsWith("/dashboard") ||
    path.startsWith("/api") ||
    path.startsWith("/sign-in") ||
    path.startsWith("/register") ||
    path.startsWith("/forgot-password") ||
    path.startsWith("/reset-password") ||
    path.startsWith("/verify-email") ||
    path.startsWith("/invite") ||
    path.startsWith("/newsletter")
  ) {
    return;
  }

  const type = path.startsWith("/tools/") ? "TOOL_VIEW" : "PAGE_VIEW";
  trackAnalyticsEvent({ type, path });
}

export function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    track();
  }, [pathname]);

  useEffect(() => {
    const onConsent = () => track();
    window.addEventListener("nrh-analytics-consent", onConsent);
    return () => window.removeEventListener("nrh-analytics-consent", onConsent);
  }, []);

  return null;
}
