import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Info,
  Pencil,
} from "lucide-react";
import { ActionForm } from "@/components/admin/action-form";
import { Field, selectClass } from "@/components/admin/form-fields";
import { ComplianceCalendar } from "@/components/compliance/compliance-calendar";
import { DeadlineFields } from "@/components/compliance/deadline-fields";
import {
  DashboardEmpty,
  DashboardNotice,
  DashboardPageHeader,
  DashboardPanel,
  DashboardStat,
} from "@/components/dashboard/dashboard-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ORGANIZATION_ROLE_LABELS,
  type OrganizationRoleValue,
} from "@/lib/account/constants";
import {
  COMPLIANCE_CLASSIFICATION_LABELS,
  COMPLIANCE_DEADLINE_TYPE_LABELS,
} from "@/lib/compliance/constants";
import {
  deadlineTiming,
  formatCalendarDate,
  reminderDate,
  reminderIsDue,
} from "@/lib/compliance/dates";
import { requireAccount } from "@/server/auth";
import { getComplianceCalendar } from "@/server/compliance";
import { listOrganizationChoices } from "@/server/organizations";
import {
  createComplianceDeadlineAction,
  toggleComplianceDeadlineAction,
} from "@/server/actions/compliance";

export const metadata: Metadata = { title: "Compliance calendar" };

export default async function ComplianceCalendarPage({
  searchParams,
}: {
  searchParams: Promise<{
    organization?: string;
    month?: string;
    created?: string;
    updated?: string;
    deleted?: string;
    error?: string;
  }>;
}) {
  const account = await requireAccount();
  const params = await searchParams;
  const memberships = await listOrganizationChoices(account.id);

  if (memberships.length === 0) {
    return (
      <div>
        <DashboardPageHeader
          eyebrow="Compliance calendar"
          title="A shared calendar for dates your organization chooses"
          description="Create a private organization workspace first, then record the dates your team needs to track. The platform does not pre-fill deadlines or decide which filings apply."
          actions={
            <Button href="/dashboard/reminders" variant="outline" size="sm">
              Personal reminders
            </Button>
          }
        />
        <DashboardEmpty
          title="No organization yet"
          description="The compliance calendar is organization-scoped. Create a private organization workspace, then invite the people who should see or manage its dates."
          action={
            <Button href="/dashboard/organization" variant="secondary">
              Create an organization
            </Button>
          }
        />
        <div className="mt-6 rounded-xl border border-ink-200 bg-white p-5 text-sm leading-relaxed text-ink-700 shadow-card">
          <h2 className="flex items-center gap-2 font-semibold text-navy-900">
            <CalendarDays className="h-4 w-4 text-green-700" aria-hidden="true" />
            Not sure which dates apply?
          </h2>
          <p className="mt-2">
            Start with the{" "}
            <Link href="/compliance" className="font-semibold text-green-800 underline-offset-4 hover:underline">
              compliance resource center
            </Link>{" "}
            and the official sources for your jurisdiction. A date recorded here is
            the organization&apos;s note, not a legal determination.
          </p>
        </div>
      </div>
    );
  }

  const selected =
    memberships.find(
      (membership) => membership.organization.id === params.organization,
    ) ?? memberships[0];
  const organizationId = selected.organization.id;
  const calendar = await getComplianceCalendar(
    account.id,
    organizationId,
    params.month,
  );
  const returnTo = `/dashboard/compliance?organization=${organizationId}&month=${calendar.monthKey}`;
  const now = new Date();

  return (
    <div>
      <DashboardPageHeader
        eyebrow="Compliance calendar"
        title="Dates your organization chooses to track"
        description="Record federal and state filing dates, solicitation renewals, insurance renewals, board meetings, grant reports, and policy reviews. Nothing is assigned automatically."
        actions={
          <>
            <Button href="/compliance" variant="outline" size="sm">
              Compliance center
            </Button>
            <Button href="/dashboard/organization" variant="secondary" size="sm">
              Organization
            </Button>
          </>
        }
      />

      <DashboardNotice
        error={params.error}
        success={
          params.created
            ? "Deadline added."
            : params.updated
              ? "Calendar updated."
              : params.deleted
                ? "Deadline deleted."
                : undefined
        }
      />

      <dl className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStat
          label="Open"
          value={calendar.stats.open}
          hint="All dates not yet completed"
        />
        <DashboardStat
          label="Past due"
          value={calendar.stats.overdue}
          hint="Open dates before today"
        />
        <DashboardStat
          label="This month"
          value={calendar.stats.dueThisMonth}
          hint="Open dates in the displayed month"
        />
        <DashboardStat
          label="Reminders due"
          value={calendar.stats.remindersDue}
          hint="In-app reminder dates reached"
        />
      </dl>

      <div className="mb-5 flex flex-wrap items-end gap-3 rounded-xl border border-ink-200 bg-white p-4 shadow-card">
        <form
          method="get"
          action="/dashboard/compliance"
          className="flex flex-wrap items-end gap-3"
        >
          <Field
            label="Filter by organization"
            htmlFor="compliance-org"
            className="min-w-[240px]"
          >
            <select
              id="compliance-org"
              name="organization"
              defaultValue={organizationId}
              className={selectClass}
            >
              {memberships.map((membership) => (
                <option key={membership.organization.id} value={membership.organization.id}>
                  {membership.organization.name}
                </option>
              ))}
            </select>
          </Field>
          <input type="hidden" name="month" value={calendar.monthKey} />
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-ink-300 bg-white px-4 text-sm font-semibold text-navy-900 hover:bg-surface-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
          >
            Apply filter
          </button>
        </form>
        <p className="ml-auto text-xs text-ink-600">
          Your role:{" "}
          <span className="font-semibold text-navy-900">
            {ORGANIZATION_ROLE_LABELS[selected.role as OrganizationRoleValue]}
          </span>
          {" · "}
          {calendar.canManage
            ? "You can add, edit, complete, and delete dates."
            : "You can view dates. A staff member, administrator, or owner can manage them."}
        </p>
      </div>

      <div className="mb-6 flex gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm leading-relaxed text-ink-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
        <div>
          <p className="font-semibold text-ink-900">
            This calendar does not determine which requirements apply.
          </p>
          <p className="mt-1">
            Every organization&apos;s obligations depend on its state, legal form, tax
            status, fundraising, employment, grants, and activities. A date marked
            &ldquo;legal requirement&rdquo; requires the team to record an official source;
            it is still the organization&apos;s entry, not the platform&apos;s determination.
            Reminders are in-app only and do not send email.
          </p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start">
        <div className="space-y-6">
          <DashboardPanel
            title={`${calendar.organization.name} calendar`}
            description="Use the arrow controls to move between months. Select a date to view or edit it."
          >
            <ComplianceCalendar
              deadlines={calendar.monthDeadlines}
              monthKey={calendar.monthKey}
              organizationId={organizationId}
            />
          </DashboardPanel>

          <DashboardPanel
            title="Upcoming and past due"
            description="Open dates in the next 90 days, plus anything already past due. Soonest first."
            actions={<Badge variant="navy">{calendar.upcoming.length} open</Badge>}
          >
            {calendar.upcoming.length === 0 ? (
              <DashboardEmpty
                title="No upcoming dates"
                description="Add a date with the form, or choose a later month in the calendar. No deadlines have been pre-filled."
              />
            ) : (
              <ul className="divide-y divide-ink-100">
                {calendar.upcoming.map((deadline) => {
                  const timing = deadlineTiming(
                    deadline.dueDate,
                    deadline.completedAt,
                    now,
                  );
                  const reminder = reminderDate(
                    deadline.dueDate,
                    deadline.reminderDaysBefore,
                  );
                  const remindDue = reminderIsDue(
                    deadline.dueDate,
                    deadline.reminderDaysBefore,
                    deadline.completedAt,
                    now,
                  );
                  return (
                    <li key={deadline.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                      {calendar.canManage ? (
                        <form action={toggleComplianceDeadlineAction}>
                          <input type="hidden" name="id" value={deadline.id} />
                          <input type="hidden" name="returnTo" value={returnTo} />
                          <button
                            type="submit"
                            className="mt-0.5 rounded p-0.5 text-green-700 hover:text-green-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-700"
                            aria-label={`Mark ${deadline.title} complete`}
                          >
                            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                          </button>
                        </form>
                      ) : (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 text-ink-300" aria-hidden="true" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/dashboard/compliance/${deadline.id}?organization=${organizationId}&month=${calendar.monthKey}`}
                            className="text-sm font-semibold text-navy-900 underline-offset-4 hover:text-green-800 hover:underline"
                          >
                            {deadline.title}
                          </Link>
                          {timing.status === "OVERDUE" ? (
                            <Badge variant="warning">
                              Past due {Math.abs(timing.daysUntil)}d
                            </Badge>
                          ) : timing.status === "TODAY" ? (
                            <Badge variant="green">Due today</Badge>
                          ) : timing.status === "UPCOMING" && timing.daysUntil <= 14 ? (
                            <Badge variant="navy">In {timing.daysUntil}d</Badge>
                          ) : null}
                          {remindDue ? (
                            <Badge variant="warning">
                              <Bell className="h-3 w-3" aria-hidden="true" />
                              Reminder due
                            </Badge>
                          ) : null}
                        </div>
                        <p className="mt-1 text-xs text-ink-600">
                          {COMPLIANCE_DEADLINE_TYPE_LABELS[deadline.type]} · Due{" "}
                          {formatCalendarDate(deadline.dueDate)}
                          {" · "}
                          {COMPLIANCE_CLASSIFICATION_LABELS[deadline.classification]}
                        </p>
                        {reminder ? (
                          <p className="mt-1 text-[11px] text-ink-600">
                            In-app reminder: {formatCalendarDate(reminder)}
                            {remindDue ? " (reached)" : ""}
                          </p>
                        ) : null}
                        {deadline.notes ? (
                          <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-ink-600">
                            {deadline.notes}
                          </p>
                        ) : null}
                        {deadline.sourceUrl ? (
                          <a
                            href={deadline.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-green-800 hover:underline"
                          >
                            Official source
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            <span className="sr-only">(opens in a new tab)</span>
                          </a>
                        ) : null}
                      </div>
                      <Link
                        href={`/dashboard/compliance/${deadline.id}?organization=${organizationId}&month=${calendar.monthKey}`}
                        className="mt-0.5 inline-flex items-center gap-1 rounded px-1.5 py-1 text-xs font-semibold text-ink-600 hover:text-navy-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-700"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        {calendar.canManage ? "Edit" : "View"}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </DashboardPanel>

          <div className="rounded-xl border border-ink-200 bg-surface-50 p-4 text-xs leading-relaxed text-ink-600">
            <p className="font-semibold text-ink-900">Need to check a requirement?</p>
            <p className="mt-1">
              Read the{" "}
              <Link href="/compliance/federal" className="font-semibold text-green-800 underline-offset-4 hover:underline">
                federal compliance guide
              </Link>{" "}
              or the{" "}
              <Link href="/state-resources" className="font-semibold text-green-800 underline-offset-4 hover:underline">
                state resource center
              </Link>
              . The calendar never adds an obligation for you.
            </p>
          </div>
        </div>

        <aside className="space-y-4">
          {calendar.canManage ? (
            <DashboardPanel
              title="Add a deadline"
              description={`For ${calendar.organization.name}. Visible only to organization members.`}
            >
              <ActionForm
                action={createComplianceDeadlineAction}
                submitLabel="Add to calendar"
                className="space-y-4"
              >
                <input type="hidden" name="organizationId" value={organizationId} />
                <input type="hidden" name="returnTo" value={returnTo} />
                <DeadlineFields />
              </ActionForm>
            </DashboardPanel>
          ) : (
            <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
              <h2 className="text-sm font-semibold text-navy-900">View-only access</h2>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-700">
                Your organization role can view the calendar but cannot add, edit,
                complete, or delete dates. Ask an owner or administrator if you need
                a management role.
              </p>
              <Link
                href={`/dashboard/organization?organization=${organizationId}`}
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-green-800 hover:underline"
              >
                View organization roles
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}

          <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-navy-900">
              <CalendarDays className="h-4 w-4 text-green-700" aria-hidden="true" />
              What belongs here
            </h2>
            <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-ink-700">
              <li>Federal and state filing dates you have confirmed.</li>
              <li>Charitable solicitation and insurance renewal dates.</li>
              <li>Board meetings, grant reports, and policy reviews.</li>
              <li>Internal dates that keep the team accountable.</li>
            </ul>
            <p className="mt-3 border-t border-ink-100 pt-3 text-xs leading-relaxed text-ink-600">
              A date entered by one organization does not apply to another. Use the
              organization filter before adding or interpreting a date.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
