import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Flag, KeyRound, MonitorSmartphone, ShieldCheck } from "lucide-react";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { Field, inputClass, selectClass, textareaClass } from "@/components/admin/form-fields";
import {
  DashboardEmpty,
  DashboardNotice,
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/dashboard/dashboard-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  MEMBER_ROLE_DESCRIPTIONS,
  MEMBER_ROLE_LABELS,
  MEMBER_ROLES,
  REPORT_CATEGORY_LABELS,
  REPORT_CATEGORY_OPTIONS,
  REPORT_STATUS_LABELS,
} from "@/lib/account/constants";
import { formatDateTime } from "@/lib/format";
import {
  changePasswordAction,
  revokeOtherSessionsAction,
  submitReportAction,
  updateProfileAction,
} from "@/server/actions/account";
import { listAccountSessions, listMyReports } from "@/server/account";
import { getCurrentAccount, getCurrentSession } from "@/server/auth";

export const metadata: Metadata = { title: "Account settings" };

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ sessions?: string; error?: string }>;
}) {
  const account = await getCurrentAccount();
  if (!account) return null;
  const params = await searchParams;
  const [sessions, reports, currentSession] = await Promise.all([
    listAccountSessions(account.id),
    listMyReports(account.id),
    getCurrentSession(),
  ]);
  const currentSessionId = currentSession?.session.id;

  return (
    <div>
      <DashboardPageHeader
        eyebrow="Account settings"
        title="Profile, password, and sessions"
        description="Choose exactly what the community can see. Your legal name, email, and organization memberships stay private unless you deliberately publish a separate community profile."
      />

      <DashboardNotice
        error={params.error}
        success={
          params.sessions !== undefined
            ? `Signed out ${params.sessions} other session(s).`
            : undefined
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start">
        <div className="space-y-6">
          <DashboardPanel
            title="Profile and community privacy"
            description="Your account name is used inside your own dashboard. The community display name is the only name shown on community posts."
          >
            <ActionForm action={updateProfileAction} submitLabel="Save profile" className="space-y-4">
              <Field label="Full name" htmlFor="profile-name" required>
                <input
                  id="profile-name"
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  defaultValue={account.name}
                  autoComplete="name"
                  className={inputClass}
                />
              </Field>
              <Field
                label="Profile role"
                htmlFor="profile-role"
                hint={MEMBER_ROLE_DESCRIPTIONS[account.memberRole]}
              >
                <select
                  id="profile-role"
                  name="memberRole"
                  defaultValue={account.memberRole}
                  className={selectClass}
                >
                  {MEMBER_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {MEMBER_ROLE_LABELS[role]}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="rounded-lg border border-ink-200 bg-surface-50 p-4">
                <h3 className="text-sm font-semibold text-navy-900">Public community profile</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-600">
                  This is separate from your account name. Posts always use the display name below, or
                  “Community member” when none is set. Your organization memberships are never shown.
                </p>
                <div className="mt-4 space-y-4">
                  <Field
                    label="Public display name"
                    htmlFor="community-display-name"
                    hint="Optional. This is shown on your posts and public profile."
                  >
                    <input
                      id="community-display-name"
                      name="communityDisplayName"
                      type="text"
                      maxLength={60}
                      defaultValue={account.communityDisplayName ?? ""}
                      className={inputClass}
                      placeholder="e.g. Jordan at Riverbend Arts"
                    />
                  </Field>
                  <Field
                    label="Public bio"
                    htmlFor="community-bio"
                    hint="Optional. Do not include a home address, private email, or client information."
                  >
                    <textarea
                      id="community-bio"
                      name="communityBio"
                      rows={4}
                      maxLength={500}
                      defaultValue={account.communityBio ?? ""}
                      className={textareaClass}
                      placeholder="What nonprofit work do you focus on?"
                    />
                  </Field>
                  <label className="flex items-start gap-2 text-sm text-ink-700">
                    <input
                      type="checkbox"
                      name="communityProfileVisible"
                      defaultChecked={account.communityProfileVisible}
                      className="mt-0.5 h-4 w-4 rounded border-ink-300"
                    />
                    <span>
                      <span className="font-semibold text-navy-900">Publish my community profile</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-ink-600">
                        When off, your display name can still appear on your posts, but there is no public
                        profile page for your account. Unchecking this hides the profile page immediately.
                      </span>
                    </span>
                  </label>
                  {account.communityProfileVisible ? (
                    <Link
                      href={`/community/members/${account.id}`}
                      className="inline-flex text-xs font-semibold text-green-800 hover:underline"
                    >
                      View your public community profile
                    </Link>
                  ) : null}
                </div>
              </div>
              <div className="rounded-lg border border-ink-200 bg-surface-50 p-3 text-xs leading-relaxed text-ink-600">
                <p className="font-semibold text-ink-900">Email address</p>
                <p className="mt-1">{account.email}</p>
                <p className="mt-1 inline-flex items-center gap-1.5 font-semibold text-green-800">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {account.emailVerified ? "Verified" : "Not verified"}
                </p>
                <p className="mt-1">
                  Email changes require a verification flow and are not enabled in this
                  phase. Contact support if you need to correct the address.
                </p>
              </div>
            </ActionForm>
          </DashboardPanel>

          <DashboardPanel
            title="Password"
            description="Changing your password keeps this session signed in."
          >
            <ActionForm action={changePasswordAction} submitLabel="Change password" className="space-y-4">
              <Field label="Current password" htmlFor="current-password" required>
                <input
                  id="current-password"
                  name="currentPassword"
                  type="password"
                  required
                  autoComplete="current-password"
                  className={inputClass}
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="New password" htmlFor="new-password" required hint="At least 10 characters.">
                  <input
                    id="new-password"
                    name="newPassword"
                    type="password"
                    required
                    minLength={10}
                    maxLength={128}
                    autoComplete="new-password"
                    className={inputClass}
                  />
                </Field>
                <Field label="Confirm new password" htmlFor="confirm-password" required>
                  <input
                    id="confirm-password"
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
            </ActionForm>
          </DashboardPanel>

          <DashboardPanel
            title="Active sessions"
            description="Sessions expire after 12 hours. Revoke other sessions if you used a shared device."
          >
            <ul className="divide-y divide-ink-100">
              {sessions.map((session) => (
                <li key={session.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                  <MonitorSmartphone className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-navy-900">
                        {session.id === currentSessionId ? "This device" : "Another device"}
                      </p>
                      {session.id === currentSessionId ? <Badge variant="green">Current</Badge> : null}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-ink-600">
                      {session.userAgent || "User agent not recorded"}
                    </p>
                    <p className="text-[11px] text-ink-600">
                      Started {formatDateTime(session.createdAt)} · expires {formatDateTime(session.expiresAt)}
                      {session.ipAddress ? ` · ${session.ipAddress}` : ""}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            {sessions.length > 1 ? (
              <form action={revokeOtherSessionsAction} className="mt-4 border-t border-ink-100 pt-4">
                <ConfirmSubmit
                  variant="danger"
                  message="Sign out every session except this one?"
                >
                  <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                  Sign out other sessions
                </ConfirmSubmit>
              </form>
            ) : (
              <p className="mt-3 text-xs text-ink-600">No other active sessions.</p>
            )}
          </DashboardPanel>

          <DashboardPanel
            title="Report a concern"
            description="Report suspected abuse, spam, impersonation, or another platform-conduct issue for administrator review."
          >
            <ActionForm action={submitReportAction} submitLabel="Submit report" className="space-y-4">
              <Field
                label="Account email"
                htmlFor="report-email"
                hint="Optional. Leave blank if you do not know the account email."
              >
                <input
                  id="report-email"
                  name="subjectEmail"
                  type="email"
                  maxLength={200}
                  className={inputClass}
                  placeholder="account@example.org"
                />
              </Field>
              <Field label="Category" htmlFor="report-category" required>
                <select id="report-category" name="category" defaultValue="ABUSE" className={selectClass}>
                  {REPORT_CATEGORY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="What happened?" htmlFor="report-details" required>
                <textarea
                  id="report-details"
                  name="details"
                  rows={5}
                  required
                  minLength={20}
                  maxLength={5000}
                  className={textareaClass}
                  placeholder="Describe what you observed and any relevant dates or links. Do not include passwords."
                />
              </Field>
              <p className="flex gap-2 text-xs leading-relaxed text-ink-600">
                <Flag className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Reports are reviewed by site administrators. Submitting a report does not
                guarantee suspension or any other particular outcome, and this form is not
                for emergencies or legal disputes.
              </p>
            </ActionForm>

            {reports.length > 0 ? (
              <div className="mt-6 border-t border-ink-100 pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-600">
                  Your reports
                </h3>
                <ul className="mt-2 space-y-2">
                  {reports.map((report) => (
                    <li key={report.id} className="rounded-lg border border-ink-100 p-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold text-navy-900">
                          {REPORT_CATEGORY_LABELS[report.category]}
                        </p>
                        <Badge variant={report.status === "OPEN" ? "warning" : "neutral"}>
                          {REPORT_STATUS_LABELS[report.status]}
                        </Badge>
                      </div>
                      <p className="mt-1 text-ink-600">Submitted {formatDateTime(report.createdAt)}</p>
                      {report.resolutionNote ? (
                        <p className="mt-1 leading-relaxed text-ink-700">{report.resolutionNote}</p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </DashboardPanel>
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-green-200 bg-green-50/60 p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-green-900">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Security model
            </h2>
            <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-ink-700">
              <li>Passwords are hashed by Better Auth; plaintext is never stored.</li>
              <li>Public accounts cannot reach the staff CMS.</li>
              <li>Organization access is rechecked in the data layer on every call.</li>
              <li>Suspended accounts lose their sessions and cannot start new ones.</li>
              <li>Sign-in and recovery requests share Better Auth rate limits.</li>
            </ul>
          </div>

          {account.accountType === "STAFF" ? (
            <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
              <h2 className="text-sm font-semibold text-navy-900">Staff administration</h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-600">
                Your account is also a CMS staff account. Administrative access is
                governed separately by the staff capability matrix.
              </p>
              <Button href="/admin" variant="outline" size="sm" className="mt-3">
                Open administration
              </Button>
            </div>
          ) : null}

          <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
            <h2 className="text-sm font-semibold text-navy-900">Need to leave?</h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-600">
              You can sign out from the dashboard sidebar. Account and organization
              deletion are not enabled in this phase; contact support if you need help.
            </p>
            <Link href="/contact" className="mt-2 inline-flex text-xs font-semibold text-green-800 hover:underline">
              Contact the Resource Hub
            </Link>
          </div>
        </aside>
      </div>

      <DashboardEmpty
        title="Account data ownership"
        description="Your saved resources, roadmap notes, reminders, and tasks belong to your account. Organization-shared records remain available to the organization if your membership ends."
      />
    </div>
  );
}
