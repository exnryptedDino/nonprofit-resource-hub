import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Check, LockKeyhole } from "lucide-react";
import { ActionForm } from "@/components/admin/action-form";
import { Field, inputClass } from "@/components/admin/form-fields";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { pageMetadata } from "@/lib/seo";
import { registerAccountAction } from "@/server/actions/account";
import { getCurrentAccount } from "@/server/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Create a free account",
    description:
      "Create a Nonprofit Resource Hub account to save guides and documents, track startup progress, manage tasks, and keep compliance reminders.",
    path: "/register",
  }),
};

export default async function RegisterPage() {
  const account = await getCurrentAccount();
  if (account) redirect(account.accountType === "STAFF" ? "/admin" : "/dashboard");

  return (
    <>
      <PageHero
        eyebrow="Your nonprofit workspace"
        title="Create a free account"
        description="Save what matters, track the work, and keep your organization's private records separate from everyone else's."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Create account" }]}
      />

      <section className="py-12 sm:py-16">
        <Container className="grid max-w-5xl gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div className="rounded-xl border border-ink-200 bg-white p-6 shadow-card sm:p-8">
            <h2 className="text-xl font-semibold text-navy-950">Account details</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">
              We will create a verification link for your email. You must verify the
              address before you can sign in.
            </p>

            <ActionForm
              action={registerAccountAction}
              submitLabel="Create my account"
              className="mt-6 space-y-5"
            >
              <Field label="Full name" htmlFor="name" required>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  className={inputClass}
                  placeholder="Jordan Lee"
                />
              </Field>
              <Field label="Email address" htmlFor="email" required>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  className={inputClass}
                  placeholder="you@organization.org"
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Password"
                  htmlFor="password"
                  required
                  hint="At least 10 characters."
                >
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    minLength={10}
                    maxLength={128}
                    autoComplete="new-password"
                    className={inputClass}
                  />
                </Field>
                <Field label="Confirm password" htmlFor="confirmPassword" required>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    required
                    minLength={10}
                    maxLength={128}
                    autoComplete="new-password"
                    className={inputClass}
                  />
                </Field>
              </div>

              <p className="text-xs leading-relaxed text-ink-600">
                By creating an account, you agree to the{" "}
                <Link href="/terms" className="font-semibold text-green-800 hover:underline">
                  terms of service
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="font-semibold text-green-800 hover:underline">
                  privacy policy
                </Link>
                . You can choose a profile role, such as founder, staff, board member,
                or volunteer, after signing in. Your profile role does not grant access
                to another organization's records.
              </p>
            </ActionForm>

            <p className="mt-6 border-t border-ink-100 pt-5 text-sm text-ink-600">
              Already have an account?{" "}
              <Link href="/sign-in" className="font-semibold text-green-800 hover:underline">
                Sign in
              </Link>
              .
            </p>
          </div>

          <aside className="space-y-4">
            <div className="rounded-xl border border-ink-200 bg-surface-50 p-5">
              <h2 className="text-sm font-semibold text-navy-900">What you can do</h2>
              <ul className="mt-3 space-y-2.5">
                {[
                  "Save knowledge-center guides and document templates.",
                  "Track startup steps, notes, and completion percentage.",
                  "Create a private organization profile and invite your team.",
                  "Share tasks and documents with the right organization members.",
                  "Keep your own compliance reminders and learning progress.",
                ].map((item) => (
                  <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-ink-700">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-green-200 bg-green-50/60 p-5">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-green-900">
                <LockKeyhole className="h-4 w-4" aria-hidden="true" />
                Private by default
              </h2>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-700">
                Organization records are visible only to signed-in members. EINs are
                never displayed publicly and are masked for members without owner or
                administrator access.
              </p>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-5">
              <h2 className="text-sm font-semibold text-ink-900">Staff accounts are separate</h2>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-700">
                Content administration accounts are provisioned internally. Creating a
                public account does not grant access to the CMS.
              </p>
            </div>
          </aside>
        </Container>
      </section>
    </>
  );
}
