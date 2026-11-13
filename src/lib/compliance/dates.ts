const DAY_MS = 24 * 60 * 60 * 1000;
export const CALENDAR_WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export type CalendarDay = {
  date: Date;
  key: string;
  dayNumber: number;
  inMonth: boolean;
  isToday: boolean;
};

export type DeadlineTiming =
  | { status: "COMPLETED"; daysUntil: null }
  | { status: "OVERDUE"; daysUntil: number }
  | { status: "TODAY"; daysUntil: 0 }
  | { status: "UPCOMING"; daysUntil: number };

export function startOfUtcDay(value: Date | string): Date {
  const date = typeof value === "string" ? new Date(value) : new Date(value);
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

export function dateKey(value: Date | string): string {
  const date = startOfUtcDay(value);
  return date.toISOString().slice(0, 10);
}

export function dateFromKey(value: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error("Invalid date key.");
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new Error("Invalid date key.");
  }
  return date;
}

export function monthKeyFor(value: Date | string): string {
  const date = startOfUtcDay(value);
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function currentMonthKey(now: Date = new Date()): string {
  return monthKeyFor(now);
}

export function isValidMonthKey(value: string | null | undefined): value is string {
  if (!value || !/^\d{4}-\d{2}$/.test(value)) return false;
  const month = Number(value.slice(5, 7));
  return month >= 1 && month <= 12;
}

export function normalizeMonthKey(
  value: string | null | undefined,
  now: Date = new Date(),
): string {
  return isValidMonthKey(value) ? value : currentMonthKey(now);
}

export function monthStart(monthKey: string): Date {
  if (!isValidMonthKey(monthKey)) throw new Error("Invalid month key.");
  return new Date(`${monthKey}-01T00:00:00.000Z`);
}

export function shiftMonthKey(monthKey: string, delta: number): string {
  const start = monthStart(monthKey);
  return monthKeyFor(
    new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + delta, 1)),
  );
}

export function monthRange(monthKey: string): { start: Date; endExclusive: Date } {
  return {
    start: monthStart(monthKey),
    endExclusive: monthStart(shiftMonthKey(monthKey, 1)),
  };
}

export function formatMonthLabel(monthKey: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(monthStart(monthKey));
}

export function buildMonthGrid(
  monthKey: string,
  now: Date = new Date(),
): CalendarDay[] {
  const { start, endExclusive } = monthRange(monthKey);
  const leadingDays = start.getUTCDay();
  const gridStart = new Date(start.getTime() - leadingDays * DAY_MS);
  const today = dateKey(now);
  const days: CalendarDay[] = [];

  for (let index = 0; index < 42; index += 1) {
    const date = new Date(gridStart.getTime() + index * DAY_MS);
    const key = dateKey(date);
    days.push({
      date,
      key,
      dayNumber: date.getUTCDate(),
      inMonth: date >= start && date < endExclusive,
      isToday: key === today,
    });
  }

  return days;
}

export function daysBetween(start: Date | string, end: Date | string): number {
  return Math.round(
    (startOfUtcDay(end).getTime() - startOfUtcDay(start).getTime()) / DAY_MS,
  );
}

export function deadlineTiming(
  dueDate: Date | string,
  completedAt: Date | string | null | undefined,
  now: Date = new Date(),
): DeadlineTiming {
  if (completedAt) return { status: "COMPLETED", daysUntil: null };
  const daysUntil = daysBetween(now, dueDate);
  if (daysUntil < 0) return { status: "OVERDUE", daysUntil };
  if (daysUntil === 0) return { status: "TODAY", daysUntil: 0 };
  return { status: "UPCOMING", daysUntil };
}

export function reminderDate(
  dueDate: Date | string,
  reminderDaysBefore: number | null | undefined,
): Date | null {
  if (reminderDaysBefore === null || reminderDaysBefore === undefined) {
    return null;
  }
  return new Date(startOfUtcDay(dueDate).getTime() - reminderDaysBefore * DAY_MS);
}

export function reminderIsDue(
  dueDate: Date | string,
  reminderDaysBefore: number | null | undefined,
  completedAt: Date | string | null | undefined,
  now: Date = new Date(),
): boolean {
  if (completedAt) return false;
  const date = reminderDate(dueDate, reminderDaysBefore);
  if (!date) return false;
  return date.getTime() <= startOfUtcDay(now).getTime();
}

export function upcomingDeadlines<T extends { dueDate: Date; completedAt: Date | null }>(
  items: T[],
  now: Date = new Date(),
  windowDays = 90,
): T[] {
  const cutoff = new Date(startOfUtcDay(now).getTime() + windowDays * DAY_MS);
  return items
    .filter(
      (item) =>
        !item.completedAt &&
        startOfUtcDay(item.dueDate).getTime() <= cutoff.getTime(),
    )
    .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
}

export function groupByDateKey<T extends { dueDate: Date }>(
  items: T[],
): Map<string, T[]> {
  const grouped = new Map<string, T[]>();
  for (const item of items) {
    const key = dateKey(item.dueDate);
    const bucket = grouped.get(key) ?? [];
    bucket.push(item);
    grouped.set(key, bucket);
  }
  return grouped;
}

export function formatCalendarDay(value: Date | string): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(startOfUtcDay(value));
}

export function formatCalendarDate(value: Date | string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(startOfUtcDay(value));
}
