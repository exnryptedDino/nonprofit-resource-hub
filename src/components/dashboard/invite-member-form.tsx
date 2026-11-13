"use client";

import { useActionState, useState } from "react";
import { Copy, Check } from "lucide-react";
import { Field, inputClass, selectClass } from "@/components/admin/form-fields";
import {
  ASSIGNABLE_ORGANIZATION_ROLES,
  ORGANIZATION_ROLE_LABELS,
} from "@/lib/account/constants";
import type { InvitationActionState } from "@/server/actions/account";

type InviteAction = (
  state: InvitationActionState,
  formData: FormData,
) => Promise<InvitationActionState>;

export function InviteMemberForm({
  action,
  organizationId,
}: {
  action: InviteAction;
  organizationId: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    if (!state?.inviteUrl) return;
    try {
      await navigator.clipboard.writeText(state.inviteUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="organizationId" value={organizationId} />
      {state?.error ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800">
          {state.error}
        </p>
      ) : null}
      {state?.success ? (
        <div role="status" className="rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-sm text-green-900">
          <p>{state.success}</p>
          {state.inviteUrl ? (
            <div className="mt-2">
              <label htmlFor="inviteUrl" className="block text-xs font-semibold text-ink-700">
                One-time invitation link for {state.inviteEmail}
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  id="inviteUrl"
                  readOnly
                  value={state.inviteUrl}
                  className={`${inputClass} font-mono text-[11px]`}
                  onFocus={(event) => event.currentTarget.select()}
                />
                <button
                  type="button"
                  onClick={copyLink}
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-ink-300 bg-white px-3 text-xs font-semibold text-navy-900 hover:bg-ink-100"
                >
                  {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-ink-600">
                Treat this link like a password. It expires in seven days and works once.
              </p>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-[1fr_190px]">
        <Field label="Email address" htmlFor="invite-email" required>
          <input
            id="invite-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className={inputClass}
            placeholder="colleague@organization.org"
          />
        </Field>
        <Field label="Organization role" htmlFor="invite-role" required>
          <select id="invite-role" name="role" defaultValue="STAFF" className={selectClass}>
            {ASSIGNABLE_ORGANIZATION_ROLES.map((role) => (
              <option key={role} value={role}>
                {ORGANIZATION_ROLE_LABELS[role]}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-10 items-center justify-center rounded-lg bg-green-700 px-4 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Creating invitation…" : "Invite member"}
      </button>
    </form>
  );
}
