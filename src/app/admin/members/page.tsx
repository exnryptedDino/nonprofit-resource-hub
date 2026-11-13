import Link from "next/link";
import { redirect } from "next/navigation";
import { Flag, ShieldAlert, Users } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { Notice } from "@/components/admin/notice";
import { inputClass, selectClass } from "@/components/admin/form-fields";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/format";
import { can } from "@/lib/permissions";
import {
  MEMBER_ROLE_LABELS,
  MEMBER_ROLES,
  type MemberRoleValue,
} from "@/lib/account/constants";
import { requireAdmin } from "@/server/auth";
import { getPublicAccountAdminSummary, listPublicAccounts } from "@/server/public-accounts";
import { updatePublicAccountStatusAction } from "@/server/actions/public-accounts";

export const metadata = { title: "Public accounts" };

export default async function PublicAccountsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
    role?: string;
    saved?: string;
    error?: string;
  }>;
}) {
  const user = await requireAdmin();
  if (!can(user.role, "users.manage")) redirect("/admin");
  const params = await searchParams;
  const [accounts, summary] = await Promise.all([
    listPublicAccounts(user, {
      q: params.q,
      status: params.status,
      role: params.role,
    }),
    getPublicAccountAdminSummary(user),
  ]);

  const returnParams = new URLSearchParams();
  if (params.q) returnParams.set("q", params.q);
  if (params.status) returnParams.set("status", params.status);
  if (params.role) returnParams.set("role", params.role);
  const returnTo = `/admin/members${returnParams.size ? `?${returnParams.toString()}` : ""}`;

  return (
    <div>
      <AdminPageHeader
        eyebrow="Oversight"
        title="Public accounts"
        description="Review registered public accounts, organization memberships, and account status. Suspending an account ends every session immediately; the last owner of an organization cannot be suspended until ownership is transferred."
      />

      <Notice
        error={params.error}
        success={params.saved ? "Public account updated." : undefined}
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Public accounts", value: summary.publicAccounts, hint: "All registered users" },
          { label: "Suspended", value: summary.suspended, hint: "Cannot start a session" },
          { label: "Open reports", value: summary.openReports, hint: "Awaiting administrator review" },
        ].map((metric) => (
          <div key={metric.label} className="rounded-xl border border-ink-200 bg-white p-4 shadow-card">
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-600">{metric.label}</p>
            <p className="mt-2 text-2xl font-bold text-navy-950">{metric.value}</p>
            <p className="mt-1 text-[11px] text-ink-600">{metric.hint}</p>
          </div>
        ))}
      </div>

      <form method="get" action="/admin/members" className="mb-4 grid gap-2 sm:grid-cols-[1fr_180px_220px_auto]">
        <div>
          <label htmlFor="q" className="sr-only">Search accounts</label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={params.q ?? ""}
            placeholder="Search name or email"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="status" className="sr-only">Status</label>
          <select id="status" name="status" defaultValue={params.status ?? ""} className={selectClass}>
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>
        <div>
          <label htmlFor="role" className="sr-only">Profile role</label>
          <select id="role" name="role" defaultValue={params.role ?? ""} className={selectClass}>
            <option value="">All profile roles</option>
            {MEMBER_ROLES.map((role) => (
              <option key={role} value={role}>{MEMBER_ROLE_LABELS[role]}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="h-10 rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-800">
          Filter
        </button>
      </form>

      <div className="overflow-hidden rounded-xl border border-ink-200 bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="border-b border-ink-200 bg-surface-50 text-[11px] uppercase tracking-[0.1em] text-ink-600">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Account</th>
                <th className="px-3 py-2.5 font-semibold">Profile role</th>
                <th className="px-3 py-2.5 font-semibold">Organizations</th>
                <th className="px-3 py-2.5 font-semibold">Reports</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 font-semibold">Joined</th>
                <th className="px-4 py-2.5 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-200">
              {accounts.map((account) => (
                <tr key={account.id} className="align-top hover:bg-surface-50">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-navy-900">{account.name}</p>
                    <p className="text-xs text-ink-600">{account.email}</p>
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-ink-600">
                      {account.emailVerified ? "Email verified" : "Email not verified"}
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <Badge variant="navy">{MEMBER_ROLE_LABELS[account.memberRole as MemberRoleValue]}</Badge>
                  </td>
                  <td className="px-3 py-3">
                    {account.organizationMembers.length === 0 ? (
                      <span className="text-xs text-ink-600">None</span>
                    ) : (
                      <ul className="space-y-1">
                        {account.organizationMembers.map((membership) => (
                          <li key={`${membership.organization.id}-${membership.role}`} className="text-xs text-ink-700">
                            {membership.organization.name}{" "}
                            <span className="text-[10px] uppercase text-ink-600">({membership.role})</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </td>
                  <td className="px-3 py-3 text-xs">
                    <p>{account._count.reportsSubmitted} submitted</p>
                    <p className={account._count.reportsReceived > 0 ? "font-semibold text-red-700" : "text-ink-600"}>
                      {account._count.reportsReceived} open against
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <span className={account.status === "ACTIVE" ? "text-xs font-semibold text-green-800" : "text-xs font-semibold text-red-700"}>
                      {account.status === "ACTIVE" ? "Active" : "Suspended"}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-xs text-ink-600">{formatDate(account.createdAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <form action={updatePublicAccountStatusAction}>
                      <input type="hidden" name="id" value={account.id} />
                      <input type="hidden" name="returnTo" value={returnTo} />
                      <input type="hidden" name="status" value={account.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE"} />
                      <ConfirmSubmit
                        variant={account.status === "ACTIVE" ? "danger" : "quiet"}
                        message={
                          account.status === "ACTIVE"
                            ? `Suspend ${account.name}? All sessions will end immediately.`
                            : `Reactivate ${account.name}?`
                        }
                      >
                        <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                        {account.status === "ACTIVE" ? "Suspend" : "Reactivate"}
                      </ConfirmSubmit>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {accounts.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-ink-600">No public accounts match these filters.</p>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-600">
        <p>{accounts.length} account(s) shown. EINs and private organization details are not displayed here.</p>
        <div className="flex gap-4">
          <Link href="/admin/reports" className="inline-flex items-center gap-1 font-semibold text-green-800 hover:underline">
            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
            Review reports
          </Link>
          <Link href="/admin/users" className="inline-flex items-center gap-1 font-semibold text-green-800 hover:underline">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            Staff accounts
          </Link>
        </div>
      </div>
    </div>
  );
}
