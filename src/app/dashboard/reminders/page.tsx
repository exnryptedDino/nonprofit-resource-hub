import type { Metadata } from "next";
import { Bell, CheckCircle2, Trash2 } from "lucide-react";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { Field, inputClass, textareaClass } from "@/components/admin/form-fields";
import {
  DashboardEmpty,
  DashboardNotice,
  DashboardPageHeader,
  DashboardPanel,
  DashboardStat,
} from "@/components/dashboard/dashboard-ui";
import { Badge } from "@/components/ui/badge";
import { formatEditorialDate } from "@/lib/format";
import {
  addReminderAction,
  deleteReminderAction,
  toggleReminderAction,
} from "@/server/actions/account";
import { listComplianceReminders } from "@/server/account";
import { requireAccount } from "@/server/auth";

export const metadata: Metadata = { title: "Compliance reminders" };

export default async function RemindersPage({
  searchParams,
}: {
  searchParams: Promise<{ updated?: string; deleted?: string; error?: string }>;
}) {
  const account = await requireAccount();
  const params = await searchParams;
  const reminders = await listComplianceReminders(account.id);
  const now = new Date();
  const open = reminders.filter((reminder) => !reminder.completedAt);
  const complete = reminders.filter((reminder) => reminder.completedAt);
  const overdue = open.filter((reminder) => reminder.dueDate < now);

  return (
    <div>
      <DashboardPageHeader
        eyebrow="Compliance reminders"
        title="Your dates, in one place"
        description="Create reminders for filings, renewals, board meetings, or internal deadlines. These are your own notes, not a determination of which rules apply."
      />

      <DashboardNotice
        error={params.error}
        success={
          params.updated ? "Reminder updated." : params.deleted ? "Reminder deleted." : undefined
        }
      />

      <dl className="mb-6 grid gap-3 sm:grid-cols-3">
        <DashboardStat label="Open" value={open.length} hint="Including dates you saved earlier" />
        <DashboardStat label="Past due" value={overdue.length} hint="Still unchecked" />
        <DashboardStat label="Completed" value={complete.length} hint="Kept for your records" />
      </dl>

      <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-sm leading-relaxed text-ink-700">
        <p className="font-semibold text-ink-900">This is a personal reminder list, not a compliance calendar.</p>
        <p className="mt-1">
          Nonprofit obligations depend on your state, activities, tax status, funding,
          and employment. Check official sources and qualified advisors rather than
          treating a reminder as proof of a deadline or requirement.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start">
        <DashboardPanel title="Reminders" description="Soonest due first.">
          {reminders.length === 0 ? (
            <DashboardEmpty
              title="No reminders yet"
              description="Add a date for something your organization needs to remember."
            />
          ) : (
            <ul className="divide-y divide-ink-100">
              {reminders.map((reminder) => {
                const done = Boolean(reminder.completedAt);
                const past = !done && reminder.dueDate < now;
                return (
                  <li key={reminder.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                    <form action={toggleReminderAction}>
                      <input type="hidden" name="id" value={reminder.id} />
                      <button
                        type="submit"
                        className="mt-0.5 rounded p-0.5 text-green-700 hover:text-green-900"
                        aria-label={
                          done ? `Reopen ${reminder.title}` : `Mark ${reminder.title} complete`
                        }
                      >
                        <CheckCircle2 className={done ? "h-5 w-5 fill-current" : "h-5 w-5"} aria-hidden="true" />
                      </button>
                    </form>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className={done ? "text-sm font-semibold text-ink-600 line-through" : "text-sm font-semibold text-navy-900"}>
                          {reminder.title}
                        </p>
                        {past ? <Badge variant="warning">Past due</Badge> : null}
                        {done ? <Badge variant="green">Complete</Badge> : null}
                      </div>
                      <p className="mt-0.5 text-xs text-ink-600">
                        Due {formatEditorialDate(reminder.dueDate)}
                      </p>
                      {reminder.notes ? (
                        <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-ink-600">
                          {reminder.notes}
                        </p>
                      ) : null}
                    </div>
                    <form action={deleteReminderAction}>
                      <input type="hidden" name="id" value={reminder.id} />
                      <ConfirmSubmit
                        variant="danger"
                        message={`Delete the reminder “${reminder.title}”?`}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Delete
                      </ConfirmSubmit>
                    </form>
                  </li>
                );
              })}
            </ul>
          )}
        </DashboardPanel>

        <DashboardPanel title="Add a reminder" description="Private to your account.">
          <ActionForm
            action={addReminderAction}
            submitLabel="Add reminder"
            className="space-y-4"
          >
            <Field label="Reminder" htmlFor="reminder-title" required>
              <input
                id="reminder-title"
                name="title"
                required
                minLength={2}
                maxLength={200}
                className={inputClass}
                placeholder="Review annual filing requirements"
              />
            </Field>
            <Field label="Due date" htmlFor="reminder-due" required>
              <input id="reminder-due" name="dueDate" type="date" required className={inputClass} />
            </Field>
            <Field label="Notes" htmlFor="reminder-notes">
              <textarea
                id="reminder-notes"
                name="notes"
                rows={3}
                maxLength={2000}
                className={textareaClass}
                placeholder="Owner, official source, or what needs to happen."
              />
            </Field>
            <div className="flex items-start gap-2 border-t border-ink-100 pt-4 text-xs leading-relaxed text-ink-600">
              <Bell className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Reminders do not send email or push notifications; they appear on this dashboard.
            </div>
          </ActionForm>
        </DashboardPanel>
      </div>
    </div>
  );
}
