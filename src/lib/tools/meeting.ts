import {
  assertDate,
  assertInteger,
  assertText,
  assertTime,
  ToolInputError,
} from "./inputs";

export type AgendaItemInput = {
  title: string;
  presenter: string;
  minutes: number;
};

export type ActionItemInput = {
  description: string;
  owner: string;
  due: string;
};

export type MeetingInput = {
  title: string;
  date: string;
  startTime: string;
  agenda: AgendaItemInput[];
  actions: ActionItemInput[];
};

export type ScheduledAgendaItem = AgendaItemInput & {
  start: string;
  end: string;
};

export type MeetingResult = {
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  totalMinutes: number;
  agenda: ScheduledAgendaItem[];
  actions: ActionItemInput[];
};

export function emptyAgendaItem(): AgendaItemInput {
  return { title: "", presenter: "", minutes: 15 };
}

export function emptyActionItem(): ActionItemInput {
  return { description: "", owner: "", due: "" };
}

function timeToMinutes(value: string): number {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

export function formatClock(minutesFromMidnight: number): string {
  const normalized = ((minutesFromMidnight % 1440) + 1440) % 1440;
  const hours24 = Math.floor(normalized / 60);
  const minutes = normalized % 60;
  const suffix = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

export function buildMeetingPlan(input: MeetingInput): MeetingResult {
  const title = assertText(input.title, "Meeting title", 160);
  const date = assertDate(input.date, "Meeting date");
  const startTime = assertTime(input.startTime, "Start time");
  if (input.agenda.length === 0) {
    throw new ToolInputError("Add at least one agenda item.");
  }

  const startClock = formatClock(timeToMinutes(startTime));
  let cursor = timeToMinutes(startTime);
  let totalMinutes = 0;
  const agenda = input.agenda.map((entry, index) => {
    const itemTitle = assertText(entry.title, `Agenda item ${index + 1} title`, 160);
    const minutes = assertInteger(entry.minutes, `Agenda item ${index + 1} minutes`, {
      min: 1,
      max: 1440,
      allowZero: false,
    });
    const start = cursor;
    cursor += minutes;
    totalMinutes += minutes;
    return {
      title: itemTitle,
      presenter: entry.presenter.trim(),
      minutes,
      start: formatClock(start),
      end: formatClock(cursor),
    };
  });

  if (totalMinutes > 1440) {
    throw new ToolInputError("Keep the total agenda under 24 hours.");
  }

  const actions = input.actions
    .filter((action) => action.description.trim() || action.owner.trim() || action.due.trim())
    .map((action, index) => ({
      description: assertText(action.description, `Action item ${index + 1} description`, 300),
      owner: action.owner.trim(),
      due: action.due.trim() ? assertDate(action.due, `Action item ${index + 1} due date`) : "",
    }));

  return {
    title,
    date,
    startTime: startClock,
    endTime: formatClock(cursor),
    totalMinutes,
    agenda,
    actions,
  };
}

export function meetingToText(result: MeetingResult): string {
  const lines = [
    result.title.toUpperCase(),
    `Date: ${result.date}`,
    `Time: ${result.startTime} to ${result.endTime} (${result.totalMinutes} minutes)`,
    "",
    "AGENDA",
  ];

  result.agenda.forEach((item, index) => {
    lines.push(
      `${index + 1}. ${item.start}–${item.end}  ${item.title}${item.presenter ? ` — ${item.presenter}` : ""}`,
    );
  });

  lines.push("", "ACTION ITEMS");
  if (result.actions.length === 0) {
    lines.push("No action items recorded.");
  } else {
    result.actions.forEach((action, index) => {
      lines.push(
        `${index + 1}. ${action.description}${action.owner ? ` — Owner: ${action.owner}` : ""}${action.due ? ` — Due: ${action.due}` : ""}`,
      );
    });
  }

  lines.push(
    "",
    "This agenda is a planning aid. Confirm quorum, notice, and voting requirements in the organization's bylaws.",
  );

  return `${lines.join("\n").trim()}\n`;
}
