import { redirect } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ActionForm, SubmitButton } from "@/components/admin/action-form";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { Notice } from "@/components/admin/notice";
import { RoleBadge } from "@/components/admin/status-badge";
import { Field, inputClass, selectClass } from "@/components/admin/form-fields";
import { formatDate, formatNumber } from "@/lib/format";
import { can, ROLE_LABELS, ROLES } from "@/lib/permissions";
import {
  createUserAction,
  updateRoleAction,
  updateStatusAction,
} from "@/server/actions/users";
import { requireAdmin } from "@/server/auth";
import { listUsers } from "@/server/users";

export const metadata = { title: "Users" };

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; created?: string; saved?: string; error?: string }>;
}) {
  const user = await requireAdmin();
  if (!can(user.role, "users.manage")) redirect("/admin");

  const sp = await searchParams;
  const users = await listUsers(user, sp.q);
  const isSuper = user.role === "SUPER_ADMIN";

  return (
    <div>
      <AdminPageHeader
        eyebrow="Access"
        title="Administrative users"
        description="Staff accounts are provisioned here. Public registration is separate and grants no CMS access. Every permission is enforced by the server, and role changes are logged."
      />

      <Notice
        error={sp.error}
        success={sp.created ? "User created. Share the initial password securely; it is not emailed." : sp.saved ? "User updated." : undefined}
      />

      <section className="mb-6 rounded-xl border border-ink-200 bg-white p-5 shadow-card">
        <h2 className="text-base font-semibold text-navy-900">Create a user</h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-600">
          Passwords must be at least 10 characters. Staff can change their own password after signing in; public users cannot access these accounts or the CMS.
        </p>
        <ActionForm action={createUserAction} submitLabel="Create user" className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-5 xl:items-end">
          <Field label="Full name" htmlFor="name" required>
            <input id="name" name="name" required maxLength={100} className={inputClass} />
          </Field>
          <Field label="Email" htmlFor="email" required>
            <input id="email" name="email" type="email" required className={inputClass} />
          </Field>
          <Field label="Initial password" htmlFor="password" required hint="At least 10 characters.">
            <input id="password" name="password" type="password" minLength={10} maxLength={128} required autoComplete="new-password" className={inputClass} />
          </Field>
          <Field label="Role" htmlFor="role" required>
            <select id="role" name="role" defaultValue="CONTRIBUTOR" className={selectClass}>
              {ROLES.filter((role) => isSuper || role !== "SUPER_ADMIN").map((role) => (
                <option key={role} value={role}>{ROLE_LABELS[role]}</option>
              ))}
            </select>
          </Field>
        </ActionForm>
      </section>

      <form method="get" action="/admin/users" className="mb-4 flex gap-2">
        <label htmlFor="q" className="sr-only">Search users</label>
        <input id="q" name="q" type="search" defaultValue={sp.q ?? ""} placeholder="Search name or email" className={`${inputClass} max-w-sm`} />
        <button type="submit" className="h-10 rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-800">Search</button>
      </form>

      <div className="overflow-hidden rounded-xl border border-ink-200 bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-ink-200 bg-surface-50 text-[11px] uppercase tracking-[0.1em] text-ink-600">
              <tr>
                <th className="px-4 py-2.5 font-semibold">User</th>
                <th className="px-3 py-2.5 font-semibold">Content</th>
                <th className="px-3 py-2.5 font-semibold">Role</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 font-semibold">Created</th>
                <th className="px-4 py-2.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-200">
              {users.map((account) => {
                const isSelf = account.id === user.id;
                const protectedSuper = account.role === "SUPER_ADMIN" && !isSuper;
                return (
                  <tr key={account.id} className="align-top">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy-900">
                        {account.name} {isSelf ? <span className="text-[10px] font-semibold uppercase text-green-800">(you)</span> : null}
                      </p>
                      <p className="text-xs text-ink-600">{account.email}</p>
                      <div className="mt-1"><RoleBadge role={account.role} /></div>
                    </td>
                    <td className="px-3 py-3 text-xs text-ink-700">{formatNumber(account._count.content)}</td>
                    <td className="px-3 py-3">
                      {isSelf || protectedSuper ? (
                        <span className="text-xs text-ink-600">—</span>
                      ) : (
                        <form action={updateRoleAction} className="flex items-center gap-2">
                          <input type="hidden" name="id" value={account.id} />
                          <select name="role" defaultValue={account.role} aria-label={`Role for ${account.name}`} className={`${inputClass} h-8 w-44 text-xs`}>
                            {ROLES.filter((role) => isSuper || role !== "SUPER_ADMIN").map((role) => (
                              <option key={role} value={role}>{ROLE_LABELS[role]}</option>
                            ))}
                          </select>
                          <SubmitButton>Save</SubmitButton>
                        </form>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <span className={account.status === "ACTIVE" ? "text-xs font-semibold text-green-800" : "text-xs font-semibold text-red-700"}>
                        {account.status === "ACTIVE" ? "Active" : "Suspended"}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-xs text-ink-600">{formatDate(account.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      {isSelf ? (
                        <span className="text-[11px] text-ink-600">Cannot change own access</span>
                      ) : protectedSuper ? (
                        <span className="text-[11px] text-ink-600">Super Administrator only</span>
                      ) : (
                        <form action={updateStatusAction}>
                          <input type="hidden" name="id" value={account.id} />
                          <input type="hidden" name="status" value={account.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE"} />
                          <ConfirmSubmit
                            variant={account.status === "ACTIVE" ? "danger" : "quiet"}
                            message={
                              account.status === "ACTIVE"
                                ? `Suspend ${account.name}? All of their sessions will be ended immediately.`
                                : `Reactivate ${account.name}?`
                            }
                          >
                            {account.status === "ACTIVE" ? "Suspend" : "Reactivate"}
                          </ConfirmSubmit>
                        </form>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <p className="mt-3 text-xs text-ink-600">
        {users.length} account(s). Only a Super Administrator can create or modify another Super Administrator, and the last active one cannot be demoted or suspended.
      </p>
    </div>
  );
}
