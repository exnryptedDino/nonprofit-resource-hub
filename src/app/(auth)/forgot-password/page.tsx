import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/admin/action-form";
import { Field, inputClass } from "@/components/admin/form-fields";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { requestPasswordResetAction } from "@/server/actions/account";
import { getCurrentAccount } from "@/server/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reset your password",
  description: "Request a password-reset link for your Nonprofit Resource Hub account.",
  robots: { index: false, follow: false },
};

export default async function ForgotPasswordPage() {
  const account = await getCurrentAccount();
  if (account) redirect(account.accountType === "STAFF" ? "/admin" : "/dashboard");

  return (
    <AuthPageShell
      eyebrow="Account recovery"
      title="Forgot your password?"
      description="Enter the email address on your account. If it matches, we will create a single-use reset link that expires in one hour."
    >
      <ActionForm
        action={requestPasswordResetAction}
        submitLabel="Send reset link"
        className="space-y-5"
      >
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
        <p className="text-xs leading-relaxed text-ink-600">
          For privacy, this page gives the same response whether or not an account
          exists. Resetting a password revokes all existing sessions.
        </p>
      </ActionForm>
      <p className="mt-6 border-t border-ink-100 pt-5 text-sm text-ink-600">
        Remembered it?{" "}
        <Link href="/sign-in" className="font-semibold text-green-800 hover:underline">
          Return to sign in
        </Link>
        .
      </p>
    </AuthPageShell>
  );
}
