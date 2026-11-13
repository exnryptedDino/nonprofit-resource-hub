import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Building2, CheckCircle2, Clock3, Mail, ShieldAlert } from "lucide-react";
import { SubmitButton } from "@/components/admin/action-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import {
  ORGANIZATION_ROLE_DESCRIPTIONS,
  ORGANIZATION_ROLE_LABELS,
  type OrganizationRoleValue,
} from "@/lib/account/constants";
import { formatDateTime } from "@/lib/format";
import { acceptOrganizationInvitationAction } from "@/server/actions/account";
import { getCurrentAccount } from "@/server/auth";
import { getInvitationByToken } from "@/server/organizations";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Organization invitation",
  robots: { index: false, follow: false },
};

export default async function InvitationPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ token }, query] = await Promise.all([params, searchParams]);
  let invitation;
  try {
    invitation = await getInvitationByToken(token);
  } catch {
    notFound();
  }
  const account = await getCurrentAccount();
  const emailMatches =
    account?.email.toLowerCase() === invitation.email.toLowerCase();
  const role = invitation.role as OrganizationRoleValue;

  return (
    <>
      <PageHero
        eyebrow="Organization invitation"
        title={`Join ${invitation.organization.name}`}
        description="Review the invitation and accept it with the account that uses the invited email address."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Invitation" },
        ]}
      />

      <section className="py-12 sm:py-16">
        <Container className="max-w-2xl">
          {query.error ? (
            <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {query.error}
            </div>
          ) : null}

          <div className="rounded-xl border border-ink-200 bg-white p-6 shadow-card sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="green">
                <Building2 className="h-3 w-3" aria-hidden="true" />
                {invitation.organization.state}
              </Badge>
              <Badge variant="navy">{ORGANIZATION_ROLE_LABELS[role]}</Badge>
              {invitation.accepted ? (
                <Badge variant="green">Accepted</Badge>
              ) : invitation.expired ? (
                <Badge variant="warning">Expired</Badge>
              ) : (
                <Badge>Pending</Badge>
              )}
            </div>

            <h2 className="mt-4 text-xl font-semibold text-navy-950">
              {invitation.organization.name}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">
              {ORGANIZATION_ROLE_DESCRIPTIONS[role]}
            </p>

            <dl className="mt-5 space-y-3 border-t border-ink-100 pt-4 text-sm">
              <div>
                <dt className="text-xs text-ink-600">Invited email</dt>
                <dd className="mt-0.5 font-medium text-navy-900">{invitation.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-600">Invited by</dt>
                <dd className="mt-0.5 font-medium text-navy-900">{invitation.invitedBy.name}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-600">Expires</dt>
                <dd className="mt-0.5 font-medium text-navy-900">{formatDateTime(invitation.expiresAt)}</dd>
              </div>
            </dl>

            <div className="mt-6 border-t border-ink-100 pt-5">
              {invitation.accepted ? (
                <p className="flex items-start gap-2 text-sm leading-relaxed text-ink-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                  This invitation has already been accepted. Open your dashboard to see
                  the organization.
                </p>
              ) : invitation.expired ? (
                <p className="flex items-start gap-2 text-sm leading-relaxed text-ink-700">
                  <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
                  This invitation expired. Ask an organization owner or administrator to
                  send a new one.
                </p>
              ) : !account ? (
                <div>
                  <p className="flex items-start gap-2 text-sm leading-relaxed text-ink-700">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                    Sign in with <strong>{invitation.email}</strong> to accept. If you do not
                    have an account yet, create one with that email address, verify it, then
                    reopen this link.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button
                      href={`/sign-in?next=${encodeURIComponent(`/invite/${token}`)}`}
                    >
                      Sign in to accept
                    </Button>
                    <Button href="/register" variant="outline">
                      Create an account
                    </Button>
                  </div>
                </div>
              ) : !emailMatches ? (
                <div>
                  <p className="flex items-start gap-2 text-sm leading-relaxed text-ink-700">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
                    You are signed in as <strong>{account.email}</strong>, but this invitation
                    was issued to <strong>{invitation.email}</strong>. Sign out and sign in
                    with the invited address.
                  </p>
                  <Button href="/sign-in" variant="outline" className="mt-4">
                    Go to sign in
                  </Button>
                </div>
              ) : (
                <form action={acceptOrganizationInvitationAction}>
                  <input type="hidden" name="token" value={token} />
                  <p className="mb-3 text-sm leading-relaxed text-ink-700">
                    Accepting adds your account to this organization. An owner can change
                    your role or remove you later. You can belong to more than one
                    organization.
                  </p>
                  <SubmitButton pendingLabel="Accepting…">Accept invitation</SubmitButton>
                </form>
              )}
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-ink-600">
            Signed in as {account?.email ?? "a visitor"}.{" "}
            <Link href="/dashboard" className="font-semibold text-green-800 hover:underline">
              Open dashboard
            </Link>
            .
          </p>
        </Container>
      </section>
    </>
  );
}
