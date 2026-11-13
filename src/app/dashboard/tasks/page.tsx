import type { Metadata } from "next";
import Link from "next/link";
import { CheckSquare, Trash2 } from "lucide-react";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { Field, inputClass, textareaClass } from "@/components/admin/form-fields";
import {
  DashboardEmpty,
  DashboardPageHeader,
  DashboardPanel,
  DashboardStat,
} from "@/components/dashboard/dashboard-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatEditorialDate } from "@/lib/format";
import {
  addPersonalTaskAction,
  deleteTaskAction,
  toggleTaskAction,
} from "@/server/actions/account";
import { getMyTasks } from "@/server/account";
import { requireAccount } from "@/server/auth";

export const metadata: Metadata = { title: "My tasks" };

export default async function TasksPage() {
  const account = await requireAccount();
  const tasks = await getMyTasks(account.id);
  const open = tasks.filter((task) => !task.completedAt);
  const complete = tasks.filter((task) => task.completedAt);
  const now = new Date();

  return (
    <div>
      <DashboardPageHeader
        eyebrow="My tasks"
        title="Tasks and follow-through"
        description="Personal tasks and work assigned to you by an organization. Organization tasks are controlled by your membership role."
        actions={
          <Button href="/dashboard/organization" variant="outline" size="sm">
            Organization workspace
          </Button>
        }
      />

      <dl className="mb-6 grid gap-3 sm:grid-cols-3">
        <DashboardStat label="Open" value={open.length} hint="Tasks that still need attention" />
        <DashboardStat
          label="Overdue"
          value={open.filter((task) => task.dueDate && task.dueDate < now).length}
          hint="Based on the due date you entered"
        />
        <DashboardStat label="Completed" value={complete.length} hint="Kept for your records" />
      </dl>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start">
        <div className="space-y-6">
          <DashboardPanel title="Open tasks" description="Newest and soonest first.">
            {open.length === 0 ? (
              <DashboardEmpty
                title="Nothing open"
                description="Add a personal task, or create a shared task from your organization workspace."
              />
            ) : (
              <ul className="divide-y divide-ink-100">
                {open.map((task) => {
                  const overdue = task.dueDate && task.dueDate < now;
                  return (
                    <li key={task.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                      <form action={toggleTaskAction}>
                        <input type="hidden" name="id" value={task.id} />
                        <input type="hidden" name="returnTo" value="/dashboard/tasks" />
                        <button
                          type="submit"
                          className="mt-0.5 rounded p-0.5 text-green-700 hover:text-green-900"
                          aria-label={`Mark ${task.title} complete`}
                        >
                          <CheckSquare className="h-5 w-5" aria-hidden="true" />
                        </button>
                      </form>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-navy-900">{task.title}</p>
                          {overdue ? <Badge variant="warning">Overdue</Badge> : null}
                          {task.organization ? <Badge variant="navy">{task.organization.name}</Badge> : <Badge>Personal</Badge>}
                        </div>
                        <p className="mt-0.5 text-xs text-ink-600">
                          {task.dueDate ? `Due ${formatEditorialDate(task.dueDate)}` : "No due date"}
                          {task.organization ? ` · assigned to ${task.assignee.name}` : ""}
                        </p>
                        {task.notes ? (
                          <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-ink-600">
                            {task.notes}
                          </p>
                        ) : null}
                      </div>
                      {!task.organizationId ? (
                        <form action={deleteTaskAction}>
                          <input type="hidden" name="id" value={task.id} />
                          <input type="hidden" name="returnTo" value="/dashboard/tasks" />
                          <ConfirmSubmit
                            variant="danger"
                            message={`Delete the task “${task.title}”?`}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Delete
                          </ConfirmSubmit>
                        </form>
                      ) : (
                        <Link
                          href={`/dashboard/organization?organization=${task.organization?.id}`}
                          className="text-xs font-semibold text-green-800 hover:underline"
                        >
                          Manage
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </DashboardPanel>

          {complete.length > 0 ? (
            <DashboardPanel title="Completed" description="Completed tasks remain visible until deleted.">
              <ul className="divide-y divide-ink-100">
                {complete.slice(0, 25).map((task) => (
                  <li key={task.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                    <form action={toggleTaskAction}>
                      <input type="hidden" name="id" value={task.id} />
                      <input type="hidden" name="returnTo" value="/dashboard/tasks" />
                      <button
                        type="submit"
                        className="mt-0.5 rounded p-0.5 text-green-700 hover:text-green-900"
                        aria-label={`Reopen ${task.title}`}
                      >
                        <CheckSquare className="h-5 w-5 fill-current" aria-hidden="true" />
                      </button>
                    </form>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink-600 line-through">{task.title}</p>
                      <p className="mt-0.5 text-xs text-ink-600">
                        Completed {formatDate(task.completedAt)}
                        {task.organization ? ` · ${task.organization.name}` : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </DashboardPanel>
          ) : null}
        </div>

        <DashboardPanel title="Add a personal task" description="Only you can see this task.">
          <ActionForm
            action={addPersonalTaskAction}
            submitLabel="Add task"
            className="space-y-4"
          >
            <Field label="Task" htmlFor="task-title" required>
              <input
                id="task-title"
                name="title"
                required
                minLength={2}
                maxLength={200}
                className={inputClass}
                placeholder="Review the annual budget draft"
              />
            </Field>
            <Field label="Due date" htmlFor="task-due">
              <input id="task-due" name="dueDate" type="date" className={inputClass} />
            </Field>
            <Field label="Notes" htmlFor="task-notes">
              <textarea
                id="task-notes"
                name="notes"
                rows={3}
                maxLength={2000}
                className={textareaClass}
                placeholder="Optional context or next action."
              />
            </Field>
          </ActionForm>
          <p className="mt-4 text-xs leading-relaxed text-ink-600">
            Personal tasks are private to your account. Shared tasks belong to the
            organization and are visible to its members.
          </p>
        </DashboardPanel>
      </div>
    </div>
  );
}
