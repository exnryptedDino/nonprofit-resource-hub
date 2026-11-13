"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex h-10 items-center gap-2 rounded-lg border border-ink-300 bg-white px-4 text-sm font-semibold text-navy-900 hover:bg-ink-100"
    >
      <Printer className="h-4 w-4" aria-hidden="true" />
      Print certificate
    </button>
  );
}
