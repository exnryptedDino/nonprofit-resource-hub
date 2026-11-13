"use client";

import { useEffect, useState } from "react";
import {
  ANALYTICS_CONSENT_COOKIE,
  ANALYTICS_CONSENT_MAX_AGE,
} from "@/lib/analytics/constants";

function readConsent(): "1" | "0" | null {
  const entry = document.cookie
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${ANALYTICS_CONSENT_COOKIE}=`));
  const value = entry ? entry.slice(ANALYTICS_CONSENT_COOKIE.length + 1) : null;
  return value === "1" || value === "0" ? value : null;
}

export function CookiePreferences() {
  const [consent, setConsent] = useState<"1" | "0" | null>(null);

  useEffect(() => {
    setConsent(readConsent());
  }, []);

  function choose(value: "1" | "0") {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${ANALYTICS_CONSENT_COOKIE}=${value}; Path=/; Max-Age=${ANALYTICS_CONSENT_MAX_AGE}; SameSite=Lax${secure}`;
    setConsent(value);
    if (value === "1") {
      window.dispatchEvent(new Event("nrh-analytics-consent"));
    }
  }

  return (
    <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
      <h2 className="text-base font-semibold text-navy-950">Analytics preference</h2>
      <p className="mt-1 text-sm leading-relaxed text-ink-600" aria-live="polite">
        Current choice:{" "}
        <span className="font-semibold text-navy-900">
          {consent === "1" ? "allowed" : consent === "0" ? "declined" : "not chosen"}
        </span>
        .
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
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
          Decline analytics
        </button>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-ink-600">
        Declining does not affect account sign-in, saved resources, or any other site feature.
      </p>
    </div>
  );
}
