"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Logo } from "@/components/ui/logo";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled application error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col bg-surface-50">
      <header className="border-b border-ink-200 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center px-4 sm:px-6 lg:px-8">
          <Logo />
        </div>
      </header>

      <main className="flex flex-1 items-center py-16">
        <div className="mx-auto w-full max-w-xl px-4 sm:px-6">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-warning ring-1 ring-inset ring-amber-200">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-warning">
            Something went wrong
          </p>
          <h1 className="mt-2 text-balance text-3xl font-semibold tracking-[-0.025em] text-navy-900 sm:text-4xl">
            This page could not be loaded
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-600">
            The problem has been recorded. You can try the page again, or continue from the resource
            library.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-800"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Try again
            </button>
            <Link
              href="/resources"
              className="inline-flex items-center justify-center rounded-lg border border-ink-300 bg-white px-5 py-2.5 text-sm font-semibold text-navy-900 transition-colors hover:border-navy-800"
            >
              Browse resources
            </Link>
          </div>

          {error.digest ? (
            <p className="mt-6 text-xs text-ink-600">
              Reference: <span className="font-mono text-ink-700">{error.digest}</span>
            </p>
          ) : null}
        </div>
      </main>
    </div>
  );
}
