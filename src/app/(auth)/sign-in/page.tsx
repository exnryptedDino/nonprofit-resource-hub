import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { SignInForm } from "@/components/auth/sign-in-form";
import { getCurrentAccount } from "@/server/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Nonprofit Resource Hub account or staff administration.",
  robots: { index: false, follow: false },
};

function safeNext(value: string | string[] | undefined): string {
  const candidate = typeof value === "string" ? value.trim() : "";
  if (
    candidate.startsWith("/") &&
    !candidate.startsWith("//") &&
    !candidate.startsWith("/api") &&
    !candidate.includes("\\") &&
    candidate.length <= 500
  ) {
    return candidate;
  }
  return "/dashboard";
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; reset?: string }>;
}) {
  const params = await searchParams;
  const next = safeNext(params.next);
  const account = await getCurrentAccount();
  if (account) {
    redirect(
      account.accountType === "STAFF"
        ? params.next
          ? next
          : "/admin"
        : "/dashboard",
    );
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.02fr_1fr]">
      <div className="relative hidden overflow-hidden bg-navy-950 px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div className="hero-grid absolute inset-0" aria-hidden="true" />
        <div className="hero-glow absolute inset-0" aria-hidden="true" />

        <div className="relative">
          <Link href="/" className="inline-flex items-center gap-2.5 rounded-lg">
            <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-white/10 ring-1 ring-inset ring-white/20">
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                <circle cx="12" cy="12" r="7.5" fill="none" stroke="white" strokeWidth="1.6" />
                <circle cx="12" cy="12" r="2.75" fill="#3d8562" />
                <path d="M12 4.5v2.6M12 16.9v2.6M4.5 12h2.6M16.9 12h2.6" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </span>
            <span className="text-sm font-semibold leading-[1.15] tracking-tight text-white">
              Nonprofit
              <br />
              <span className="text-navy-100">Resource Hub</span>
            </span>
          </Link>
        </div>

        <div className="relative max-w-lg">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-200">
            Your nonprofit workspace
          </p>
          <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight xl:text-4xl">
            Keep the mission, the work, and the next step together.
          </h1>
          <p className="mt-5 text-sm leading-relaxed text-navy-100/85">
            Save guides and documents, track startup progress, manage shared tasks
            with your organization, and keep your own compliance reminders.
          </p>
          <ul className="mt-8 space-y-3">
            {[
              "Private organization records with server-enforced membership",
              "Saved resources, tasks, and planning progress in one dashboard",
              "A separate staff CMS remains restricted to authorized administrators",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-white/90">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-200" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-navy-100/60">
          Sessions are protected. Suspended accounts cannot start a new session.
        </p>
      </div>

      <div className="flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-600 hover:text-navy-900 lg:hidden"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to the public site
          </Link>

          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-800">
            Welcome back
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-950 sm:text-3xl">
            Sign in
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-600">
            Use your public account email and password. Staff administrators use
            the same sign-in form.
          </p>

          {params.reset ? (
            <div
              role="status"
              className="mt-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-900"
            >
              Password changed. Sign in with your new password.
            </div>
          ) : null}

          <div className="mt-8">
            <SignInForm next={next} />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <Link href="/forgot-password" className="font-semibold text-green-800 hover:underline">
              Forgot your password?
            </Link>
            <Link href="/verify-email" className="font-semibold text-ink-600 hover:text-navy-900 hover:underline">
              Resend verification
            </Link>
          </div>

          <div className="mt-8 rounded-xl border border-ink-200 bg-white p-4">
            <p className="text-sm font-semibold text-navy-900">New to the Resource Hub?</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-600">
              Create a free account to save resources and use the personalized dashboard.
            </p>
            <Link
              href="/register"
              className="mt-3 inline-flex text-sm font-semibold text-green-800 hover:underline"
            >
              Create an account
            </Link>
          </div>

          <p className="mt-6 text-center text-xs text-ink-600">
            <Link href="/" className="font-semibold text-green-800 hover:underline">
              Return to Nonprofit Resource Hub
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
