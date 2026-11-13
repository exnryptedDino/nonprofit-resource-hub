"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ANALYTICS_CONSENT_COOKIE, ANALYTICS_CONSENT_MAX_AGE } from "@/lib/analytics/constants";

function readConsent(): string | null {
  const entry = document.cookie
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${ANALYTICS_CONSENT_COOKIE}=`));
  return entry ? entry.slice(ANALYTICS_CONSENT_COOKIE.length + 1) : null;
}

export function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(readConsent() === null);
  }, []);

  function choose(value: "1" | "0") {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${ANALYTICS_CONSENT_COOKIE}=${value}; Path=/; Max-Age=${ANALYTICS_CONSENT_MAX_AGE}; SameSite=Lax${secure}`;
    setVisible(false);
    if (value === "1") {
      window.dispatchEvent(new Event("nrh-analytics-consent"));
    }
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Analytics cookie choice"
      aria-live="polite"
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-3xl rounded-xl border border-ink-200 bg-white p-4 shadow-lift sm:p-5"
    >
      <p className="text-sm font-semibold text-navy-950">Your choice about analytics</p>
      <p className="mt-1 text-xs leading-relaxed text-ink-600">
        We use first-party, aggregate analytics only if you allow it. That helps us see which
        resources are useful and what searches fail. It does not use advertising, third-party
        trackers, or sell data. Read the{" "}
        <Link href="/privacy" className="font-semibold text-green-800 underline">
          privacy policy
        </Link>{" "}
        or manage your choice at any time on the{" "}
        <Link href="/cookies" className="font-semibold text-green-800 underline">
          cookie page
        </Link>
        .
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => choose("1")}
          className="inline-flex h-9 items-center rounded-lg bg-green-700 px-4 text-xs font-semibold text-white hover:bg-green-800"
        >
          Allow analytics
        </button>
        <button
          type="button"
          onClick={() => choose("0")}
          className="inline-flex h-9 items-center rounded-lg border border-ink-300 bg-white px-4 text-xs font-semibold text-navy-900 hover:bg-surface-50"
        >
          Decline
        </button>
      </div>
    </div>
  );
}
