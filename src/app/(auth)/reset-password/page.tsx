import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/admin/action-form";
import { Field, inputClass } from "@/components/admin/form-fields";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { resetPasswordAction } from "@/server/actions/account";
import { getCurrentAccount } from "@/server/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Choose a new password",
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const account = await getCurrentAccount();
  if (account) redirect(account.accountType === "STAFF" ? "/admin" : "/dashboard");

  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : "";

  if (!token) {
    return (
      <AuthPageShell
        eyebrow="Account recovery"
        title="Reset link missing"
        description="This page needs a reset token from your email."
      >
        <p className="text-sm leading-relaxed text-ink-700">
          Open the most recent password-reset email and follow its link, or request a
          new one.
        </p>
        <Link
          href="/forgot-password"
          className="mt-5 inline-flex h-11 items-center justify-center rounded-lg bg-green-700 px-5 text-sm font-semibold text-white hover:bg-green-800"
        >
          Request a new link
        </Link>
      </AuthPageShell>
    );
  }

  return (
    <AuthPageShell
      eyebrow="Account recovery"
      title="Choose a new password"
      description="Use at least 10 characters. Resetting your password signs out every other session."
    >
      <ActionForm
        action={resetPasswordAction}
        submitLabel="Save new password"
        className="space-y-5"
      >
        <input type="hidden" name="token" value={token} />
        <Field
          label="New password"
          htmlFor="newPassword"
          required
          hint="At least 10 characters."
        >
          <input
            id="newPassword"
            name="newPassword"
            type="password"
            required
            minLength={10}
            maxLength={128}
            autoComplete="new-password"
            className={inputClass}
          />
        </Field>
        <Field label="Confirm new password" htmlFor="confirmPassword" required>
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
        <p className="text-xs leading-relaxed text-ink-600">
          Reset links are single-use and expire after one hour. If this link fails,
          request a fresh one.
        </p>
      </ActionForm>
    </AuthPageShell>
  );
}
