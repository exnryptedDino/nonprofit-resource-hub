import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

export function AuthPageShell({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-surface-50">
      <header className="border-b border-ink-200 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="inline-flex items-center gap-2.5 rounded-lg">
            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-navy-950">
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                <circle cx="12" cy="12" r="7.5" fill="none" stroke="white" strokeWidth="1.6" />
                <circle cx="12" cy="12" r="2.75" fill="#3d8562" />
                <path d="M12 4.5v2.6M12 16.9v2.6M4.5 12h2.6M16.9 12h2.6" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </span>
            <span className="text-sm font-semibold leading-[1.15] tracking-tight text-navy-950">
              Nonprofit
              <br />
              <span className="text-ink-600">Resource Hub</span>
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-600 hover:text-navy-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to the site
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-lg">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-800">
            {eyebrow}
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-navy-950 sm:text-3xl">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-600">{description}</p>
          <div className="mt-7 rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-7">
            {children}
          </div>
          <p className="mt-5 text-center text-xs leading-relaxed text-ink-600">
            Need help?{" "}
            <Link href="/contact" className="font-semibold text-green-800 hover:underline">
              Contact the Resource Hub
            </Link>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
