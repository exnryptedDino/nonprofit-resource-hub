import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { DeadlineFields } from "@/components/compliance/deadline-fields";
import {
  DashboardNotice,
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/dashboard/dashboard-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  COMPLIANCE_CLASSIFICATION_LABELS,
  COMPLIANCE_DEADLINE_TYPE_LABELS,
} from "@/lib/compliance/constants";
import {
  deadlineTiming,
  formatCalendarDate,
  formatCalendarDay,
  normalizeMonthKey,
  reminderDate,
} from "@/lib/compliance/dates";
import { requireAccount } from "@/server/auth";
import { getComplianceDeadline } from "@/server/compliance";
import {
  deleteComplianceDeadlineAction,
  toggleComplianceDeadlineAction,
  updateComplianceDeadlineAction,
} from "@/server/actions/compliance";

export const metadata: Metadata = { title: "Compliance deadline" };

export default async function ComplianceDeadlinePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    organization?: string;
    month?: string;
    updated?: string;
    error?: string;
  }>;
}) {
  const account = await requireAccount();
  const { id } = await params;
  const query = await searchParams;

  let result;
  try {
    result = await getComplianceDeadline(account.id, id);
  } catch {
    notFound();
  }

  const deadline = result.deadline;
  const organizationId = result.organization.id;
  const monthKey = normalizeMonthKey(query.month, new Date());
  const calendarHref = `/dashboard/compliance?organization=${organizationId}&month=${monthKey}`;
  const detailHref = `/dashboard/compliance/${deadline.id}?organization=${organizationId}&month=${monthKey}`;
  const timing = deadlineTiming(
    deadline.dueDate,
    deadline.completedAt,
    new Date(),
  );
  const reminder = reminderDate(deadline.dueDate, deadline.reminderDaysBefore);

  return (
    <div>
      <DashboardPageHeader
        eyebrow="Compliance calendar"
        title={deadline.title}
        description={`${result.organization.name} · ${COMPLIANCE_DEADLINE_TYPE_LABELS[deadline.type]}`}
        actions={
          <>
            <Button href={calendarHref} variant="outline" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Calendar
            </Button>
            {result.canManage ? (
              <form action={toggleComplianceDeadlineAction}>
                <input type="hidden" name="id" value={deadline.id} />
                <input type="hidden" name="returnTo" value={detailHref} />
                <Button type="submit" variant="secondary" size="sm">
                  {deadline.completedAt ? (
                    <>
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Reopen
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Mark complete
                    </>
                  )}
                </Button>
              </form>
            ) : null}
          </>
        }
      />

      <DashboardNotice
        error={query.error}
        success={query.updated ? "Calendar updated." : undefined}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start">
        <div className="space-y-6">
          <DashboardPanel
            title="Date details"
            description="This record belongs to the organization shown above. Access is re-checked on every request."
            actions={
              deadline.completedAt ? (
                <Badge variant="green">Complete</Badge>
              ) : timing.status === "OVERDUE" ? (
                <Badge variant="warning">Past due</Badge>
              ) : timing.status === "TODAY" ? (
                <Badge variant="green">Due today</Badge>
              ) : (
                <Badge variant="navy">Upcoming</Badge>
              )
            }
          >
            <dl className="grid gap-5 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-600">
                  Due date
                </dt>
                <dd className="mt-1 text-sm font-semibold text-navy-900">
                  {formatCalendarDay(deadline.dueDate)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-600">
                  Classification
                </dt>
                <dd className="mt-1 text-sm font-semibold text-navy-900">
                  {COMPLIANCE_CLASSIFICATION_LABELS[deadline.classification]}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-600">
                  Reminder
                </dt>
                <dd className="mt-1 text-sm font-semibold text-navy-900">
                  {reminder
                    ? `${formatCalendarDate(reminder)} (${deadline.reminderDaysBefore} days before)`
                    : "No reminder set"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-600">
                  Added by
                </dt>
                <dd className="mt-1 text-sm font-semibold text-navy-900">
                  {deadline.createdBy.name}
                </dd>
              </div>
              {deadline.completedAt ? (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-600">
                    Completed
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-navy-900">
                    {formatCalendarDate(deadline.completedAt)}
                  </dd>
                </div>
              ) : null}
              {deadline.sourceUrl ? (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-600">
                    Official source
                  </dt>
                  <dd className="mt-1">
                    <a
                      href={deadline.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 break-all text-sm font-semibold text-green-800 hover:underline"
                    >
                      {deadline.sourceUrl}
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </dd>
                </div>
              ) : null}
              {deadline.notes ? (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-600">
                    Notes
                  </dt>
                  <dd className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-700">
                    {deadline.notes}
                  </dd>
                </div>
              ) : null}
            </dl>
          </DashboardPanel>

          {result.canManage ? (
            <DashboardPanel
              title="Edit deadline"
              description="Changing a date does not change the underlying legal requirement. Re-check the official source when circumstances change."
            >
              <ActionForm
                action={updateComplianceDeadlineAction}
                submitLabel="Save changes"
                className="space-y-4"
              >
                <input type="hidden" name="id" value={deadline.id} />
                <input type="hidden" name="returnTo" value={detailHref} />
                <DeadlineFields
                  idPrefix="edit-deadline"
                  deadline={{
                    title: deadline.title,
                    type: deadline.type,
                    classification: deadline.classification,
                    dueDate: deadline.dueDate,
                    reminderDaysBefore: deadline.reminderDaysBefore,
                    sourceUrl: deadline.sourceUrl,
                    notes: deadline.notes,
                  }}
                />
              </ActionForm>
            </DashboardPanel>
          ) : (
            <div className="rounded-xl border border-ink-200 bg-white p-5 text-sm leading-relaxed text-ink-700 shadow-card">
              <p className="font-semibold text-navy-900">View-only access</p>
              <p className="mt-1">
                Your organization role can view this date but cannot edit it. Ask an
                organization staff member, administrator, or owner to make changes.
              </p>
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-ink-200 bg-surface-50 p-5">
            <h2 className="text-sm font-semibold text-navy-900">Organization context</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-700">
              {result.organization.name}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ink-600">
              A deadline can be private to this organization. Similar-sounding
              organizations may have different fiscal years, registrations, and
              funders.
            </p>
            <Link
              href={`/dashboard/organization?organization=${organizationId}`}
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-green-800 hover:underline"
            >
              Open organization workspace
            </Link>
          </div>

          {result.canManage ? (
            <div className="rounded-xl border border-red-200 bg-white p-5">
              <h2 className="text-sm font-semibold text-navy-900">Remove this date</h2>
              <p className="mt-2 text-xs leading-relaxed text-ink-600">
                Deleting removes the organization&apos;s calendar entry. It does not
                change any filing or legal obligation.
              </p>
              <form action={deleteComplianceDeadlineAction} className="mt-4">
                <input type="hidden" name="id" value={deadline.id} />
                <input type="hidden" name="returnTo" value={calendarHref} />
                <ConfirmSubmit
                  variant="danger"
                  message={`Delete the deadline “${deadline.title}”?`}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete deadline
                </ConfirmSubmit>
              </form>
            </div>
          ) : null}

          <p className="px-1 text-xs leading-relaxed text-ink-600">
            Today is {formatCalendarDate(new Date())}. Calendar dates are stored as
            UTC date-only values.
          </p>
        </aside>
      </div>
    </div>
  );
}
