import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ComplianceDeadline } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import {
  CALENDAR_WEEKDAYS,
  buildMonthGrid,
  currentMonthKey,
  formatMonthLabel,
  groupByDateKey,
  shiftMonthKey,
} from "@/lib/compliance/dates";
import { COMPLIANCE_DEADLINE_TYPE_LABELS } from "@/lib/compliance/constants";

type CalendarDeadline = Pick<
  ComplianceDeadline,
  "id" | "title" | "type" | "classification" | "dueDate" | "completedAt"
>;

const typeTone: Record<CalendarDeadline["type"], string> = {
  FEDERAL_TAX: "border-green-200 bg-green-50 text-green-900",
  STATE_REPORTING: "border-sky-200 bg-sky-50 text-sky-900",
  CHARITABLE_SOLICITATION: "border-violet-200 bg-violet-50 text-violet-900",
  INSURANCE_RENEWAL: "border-amber-200 bg-amber-50 text-amber-900",
  BOARD_MEETING: "border-navy-100 bg-navy-50 text-navy-900",
  GRANT_REPORTING: "border-teal-200 bg-teal-50 text-teal-900",
  POLICY_REVIEW: "border-ink-200 bg-surface-50 text-ink-700",
  OTHER: "border-ink-200 bg-surface-50 text-ink-700",
};

function calendarHref(organizationId: string, monthKey: string) {
  return `/dashboard/compliance?organization=${organizationId}&month=${monthKey}`;
}

export function ComplianceCalendar({
  deadlines,
  monthKey,
  organizationId,
}: {
  deadlines: CalendarDeadline[];
  monthKey: string;
  organizationId: string;
}) {
  const grid = buildMonthGrid(monthKey);
  const grouped = groupByDateKey(deadlines);
  const weeks = Array.from({ length: 6 }, (_, index) =>
    grid.slice(index * 7, index * 7 + 7),
  );
  const thisMonth = currentMonthKey();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 pb-4">
        <div>
          <h3 className="text-lg font-semibold tracking-[-0.01em] text-navy-950">
            {formatMonthLabel(monthKey)}
          </h3>
          <p className="mt-0.5 text-xs text-ink-600">
            Deadlines are shown on the day they are due. All dates use UTC.
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <Link
            href={calendarHref(organizationId, shiftMonthKey(monthKey, -1))}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ink-300 bg-white text-navy-900 hover:bg-surface-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href={calendarHref(organizationId, thisMonth)}
            className="inline-flex h-8 items-center justify-center rounded-lg border border-ink-300 bg-white px-3 text-xs font-semibold text-navy-900 hover:bg-surface-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
          >
            This month
          </Link>
          <Link
            href={calendarHref(organizationId, shiftMonthKey(monthKey, 1))}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ink-300 bg-white text-navy-900 hover:bg-surface-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto" role="region" aria-label="Compliance deadline calendar">
        <div
          className="min-w-[760px]"
          role="grid"
          aria-label={`${formatMonthLabel(monthKey)} deadlines`}
        >
          <div className="grid grid-cols-7 border-b border-ink-100 pb-2" role="row">
            {CALENDAR_WEEKDAYS.map((day) => (
              <div
                key={day}
                role="columnheader"
                className="px-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-ink-600"
              >
                {day}
              </div>
            ))}
          </div>
          {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="grid grid-cols-7" role="row">
                {week.map((day) => {
                  const items = grouped.get(day.key) ?? [];
                  return (
                    <div
                      key={day.key}
                      role="gridcell"
                      aria-label={`${day.key}${items.length ? `, ${items.length} deadline${items.length === 1 ? "" : "s"}` : ""}`}
                      aria-current={day.isToday ? "date" : undefined}
                      className={
                        day.inMonth
                          ? "min-h-[112px] border-b border-r border-ink-100 p-1.5 last:border-r-0"
                          : "min-h-[112px] border-b border-r border-ink-100 bg-surface-50/70 p-1.5 last:border-r-0"
                      }
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={
                            day.inMonth
                              ? "text-xs font-semibold text-navy-900"
                              : "text-xs font-medium text-ink-600/70"
                          }
                        >
                          {day.dayNumber}
                        </span>
                        {day.isToday ? (
                          <span className="rounded-full bg-green-50 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-green-800 ring-1 ring-inset ring-green-200">
                            Today
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-1 space-y-1">
                        {items.slice(0, 3).map((deadline) => (
                          <Link
                            key={deadline.id}
                            href={`/dashboard/compliance/${deadline.id}?organization=${organizationId}&month=${monthKey}`}
                            className={`block rounded border px-1.5 py-1 text-[10px] font-semibold leading-tight hover:brightness-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-green-700 ${typeTone[deadline.type]} ${deadline.completedAt ? "line-through opacity-60" : ""}`}
                            title={`${deadline.title} — ${COMPLIANCE_DEADLINE_TYPE_LABELS[deadline.type]}`}
                          >
                            <span className="line-clamp-2">{deadline.title}</span>
                          </Link>
                        ))}
                        {items.length > 3 ? (
                          <p className="px-1 text-[10px] font-medium text-ink-600">
                            +{items.length - 3} more
                          </p>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-ink-600">
        <span className="font-semibold text-ink-700">Legend</span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm border border-green-200 bg-green-50" aria-hidden="true" />
          Federal tax
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm border border-sky-200 bg-sky-50" aria-hidden="true" />
          State reporting
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm border border-violet-200 bg-violet-50" aria-hidden="true" />
          Solicitation
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm border border-amber-200 bg-amber-50" aria-hidden="true" />
          Insurance
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm border border-navy-100 bg-navy-50" aria-hidden="true" />
          Board
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm border border-teal-200 bg-teal-50" aria-hidden="true" />
          Grant report
        </span>
        <Badge variant="neutral" className="text-[10px]">
          Completed items are struck through
        </Badge>
      </div>
    </div>
  );
}
