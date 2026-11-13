import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/admin/action-form";
import { Field, inputClass } from "@/components/admin/form-fields";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { resendVerificationAction } from "@/server/actions/account";
import { getCurrentAccount } from "@/server/auth";
import { emailDeliveryConfigured } from "@/server/email";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Verify your email",
  description: "Confirm your email address to finish setting up your account.",
  robots: { index: false, follow: false },
};

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; sent?: string }>;
}) {
  const account = await getCurrentAccount();
  if (account) redirect(account.accountType === "STAFF" ? "/admin" : "/dashboard");

  const params = await searchParams;
  const email = typeof params.email === "string" ? params.email.slice(0, 200) : "";
  const deliveryConfigured = emailDeliveryConfigured();

  return (
    <AuthPageShell
      eyebrow="One more step"
      title="Verify your email"
      description="Open the verification link sent to your email address. The link expires in one hour and can be used once."
    >
      {params.sent ? (
        <div
          role="status"
          className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900"
        >
          Account created. Check your email to verify the address before signing in.
        </div>
      ) : null}

      <p className="text-sm leading-relaxed text-ink-700">
        {email ? (
          <>
            We created a verification message for{" "}
            <strong className="font-semibold text-navy-900">{email}</strong>.
          </>
        ) : (
          "Enter the email address used for your account to request another verification message."
        )}
      </p>

      {!deliveryConfigured ? (
        <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50/75 p-4 text-xs leading-relaxed text-ink-700">
          <p className="font-semibold text-ink-900">Local email delivery is not configured.</p>
          <p className="mt-1">
            This deployment has no transactional email provider, so messages are
            written to the server-side outbox instead of being delivered. A site
            administrator can retrieve the link from Administration → Email outbox.
            Configure <code className="font-mono">RESEND_API_KEY</code> and{" "}
            <code className="font-mono">EMAIL_FROM</code> to deliver these messages
            normally.
          </p>
        </div>
      ) : null}

      <div className="mt-6 border-t border-ink-100 pt-5">
        <h2 className="text-sm font-semibold text-navy-900">Need another link?</h2>
        <ActionForm
          action={resendVerificationAction}
          submitLabel="Resend verification"
          className="mt-3 space-y-4"
        >
          <Field label="Email address" htmlFor="email" required>
            <input
              id="email"
              name="email"
              type="email"
              required
              defaultValue={email}
              autoComplete="email"
              className={inputClass}
            />
          </Field>
        </ActionForm>
      </div>

      <p className="mt-6 border-t border-ink-100 pt-5 text-sm text-ink-600">
        Already verified?{" "}
        <Link href="/sign-in" className="font-semibold text-green-800 hover:underline">
          Sign in
        </Link>
        .
      </p>
    </AuthPageShell>
  );
}
