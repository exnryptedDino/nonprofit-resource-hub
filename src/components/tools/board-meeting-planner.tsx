"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, CalendarDays, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  buildMeetingPlan,
  meetingToText,
  type AgendaItemInput,
  type MeetingResult,
} from "@/lib/tools/meeting";
import { ToolInputError } from "@/lib/tools/inputs";
import {
  EmptyResult,
  FormulaDetails,
  NumberField,
  ResultPanel,
  Stat,
  TextAreaField,
  TextField,
  ToolActions,
  ToolNotice,
} from "./tool-ui";

type AgendaDraft = { title: string; presenter: string; minutes: string };
type ActionDraft = { description: string; owner: string; due: string };

function emptyAgendaDraft(): AgendaDraft {
  return { title: "", presenter: "", minutes: "15" };
}

function emptyActionDraft(): ActionDraft {
  return { description: "", owner: "", due: "" };
}

export function BoardMeetingPlanner() {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [agenda, setAgenda] = useState<AgendaDraft[]>([emptyAgendaDraft()]);
  const [actions, setActions] = useState<ActionDraft[]>([emptyActionDraft()]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [result, setResult] = useState<MeetingResult | null>(null);

  function clearResult() {
    setResult(null);
    setFormError("");
  }

  function updateAgenda(index: number, field: keyof AgendaDraft, value: string) {
    setAgenda((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    );
    setErrors((current) => ({ ...current, [`agenda-${index}-${field}`]: "" }));
    clearResult();
  }

  function updateAction(index: number, field: keyof ActionDraft, value: string) {
    setActions((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    );
    setErrors((current) => ({ ...current, [`action-${index}-${field}`]: "" }));
    clearResult();
  }

  function addAgenda() {
    setAgenda((current) => [...current, emptyAgendaDraft()]);
    clearResult();
  }

  function removeAgenda(index: number) {
    setAgenda((current) => current.filter((_, itemIndex) => itemIndex !== index));
    clearResult();
  }

  function moveAgenda(index: number, direction: -1 | 1) {
    setAgenda((current) => {
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= current.length) return current;
      const next = [...current];
      const [item] = next.splice(index, 1);
      next.splice(nextIndex, 0, item);
      return next;
    });
    clearResult();
  }

  function addAction() {
    setActions((current) => [...current, emptyActionDraft()]);
    clearResult();
  }

  function removeAction(index: number) {
    setActions((current) => current.filter((_, itemIndex) => itemIndex !== index));
    clearResult();
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!title.trim()) nextErrors.title = "Enter a meeting title.";
    if (!date) nextErrors.date = "Choose a meeting date.";
    if (!startTime) nextErrors.startTime = "Choose a start time.";
    if (agenda.length === 0) nextErrors.agenda = "Add at least one agenda item.";

    agenda.forEach((item, index) => {
      if (!item.title.trim()) nextErrors[`agenda-${index}-title`] = "Enter an agenda item.";
      const minutes = Number(item.minutes);
      if (!Number.isFinite(minutes) || !Number.isInteger(minutes) || minutes < 1) {
        nextErrors[`agenda-${index}-minutes`] = "Use a whole number of minutes.";
      }
    });

    actions.forEach((action, index) => {
      const hasAny = action.description.trim() || action.owner.trim() || action.due.trim();
      if (hasAny && !action.description.trim()) {
        nextErrors[`action-${index}-description`] = "Describe the action item or clear the row.";
      }
    });

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setResult(null);
      setFormError("Check the highlighted fields before building the agenda.");
      return;
    }

    try {
      const agendaInput: AgendaItemInput[] = agenda.map((item) => ({
        title: item.title,
        presenter: item.presenter,
        minutes: Number(item.minutes),
      }));
      const next = buildMeetingPlan({
        title,
        date,
        startTime,
        agenda: agendaInput,
        actions,
      });
      setResult(next);
      setFormError("");
    } catch (error) {
      setFormError(
        error instanceof ToolInputError ? error.message : "The meeting plan could not be built.",
      );
      setResult(null);
    }
  }

  function reset() {
    setTitle("");
    setDate("");
    setStartTime("09:00");
    setAgenda([emptyAgendaDraft()]);
    setActions([emptyActionDraft()]);
    setErrors({});
    setFormError("");
    setResult(null);
  }

  const exportContent = result ? meetingToText(result) : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(340px,420px)] lg:items-start">
      <form
        onSubmit={submit}
        noValidate
        className="rounded-xl border border-ink-200 bg-white p-5 shadow-card print:hidden sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-800 ring-1 ring-inset ring-green-100">
            <CalendarDays className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-navy-950">Meeting details</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-600">
              Build a timed agenda and an action list. Times are calculated from the start time and
              the duration of each item.
            </p>
          </div>
        </div>

        {formError ? (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800"
          >
            {formError}
          </p>
        ) : null}

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <TextField
            id="meeting-title"
            label="Meeting title"
            value={title}
            onChange={(value) => {
              setTitle(value);
              setErrors((current) => ({ ...current, title: "" }));
              clearResult();
            }}
            placeholder="e.g. Finance committee quarterly meeting"
            error={errors.title}
            required
          />
          <TextField
            id="meeting-date"
            label="Meeting date"
            type="date"
            value={date}
            onChange={(value) => {
              setDate(value);
              setErrors((current) => ({ ...current, date: "" }));
              clearResult();
            }}
            error={errors.date}
            required
          />
          <TextField
            id="meeting-start"
            label="Start time"
            type="time"
            value={startTime}
            onChange={(value) => {
              setStartTime(value);
              setErrors((current) => ({ ...current, startTime: "" }));
              clearResult();
            }}
            hint="24-hour input; the schedule displays in 12-hour time."
            error={errors.startTime}
            required
          />
        </div>

        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-navy-900">Agenda items</h3>
              <p className="mt-1 text-xs text-ink-600">
                Keep the order you want. Minutes must be whole numbers.
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={addAgenda}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add item
            </Button>
          </div>
          {errors.agenda ? (
            <p role="alert" className="mt-2 text-xs font-medium text-red-700">
              {errors.agenda}
            </p>
          ) : null}

          <div className="mt-3 space-y-3">
            {agenda.map((item, index) => (
              <div key={index} className="rounded-lg border border-ink-200 bg-surface-50 p-3">
                <div className="grid gap-3 sm:grid-cols-[1fr_160px_100px]">
                  <TextField
                    id={`agenda-${index}-title`}
                    label={`Item ${index + 1}`}
                    value={item.title}
                    onChange={(value) => updateAgenda(index, "title", value)}
                    placeholder="e.g. Review year-to-date budget"
                    error={errors[`agenda-${index}-title`]}
                    required
                  />
                  <TextField
                    id={`agenda-${index}-presenter`}
                    label="Presenter (optional)"
                    value={item.presenter}
                    onChange={(value) => updateAgenda(index, "presenter", value)}
                    placeholder="Name or role"
                  />
                  <NumberField
                    id={`agenda-${index}-minutes`}
                    label="Minutes"
                    value={item.minutes}
                    onChange={(value) => updateAgenda(index, "minutes", value)}
                    suffix="min"
                    min={1}
                    max={1440}
                    step="1"
                    error={errors[`agenda-${index}-minutes`]}
                    required
                  />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => moveAgenda(index, -1)}
                    disabled={index === 0}
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    Move up
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => moveAgenda(index, 1)}
                    disabled={index === agenda.length - 1}
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    Move down
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeAgenda(index)}
                    disabled={agenda.length === 1}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-navy-900">Action items</h3>
              <p className="mt-1 text-xs text-ink-600">
                Optional. A row with any content needs a description.
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={addAction}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add action
            </Button>
          </div>

          <div className="mt-3 space-y-3">
            {actions.map((action, index) => (
              <div key={index} className="rounded-lg border border-ink-200 bg-surface-50 p-3">
                <div className="grid gap-3 sm:grid-cols-[1fr_160px_150px]">
                  <TextAreaField
                    id={`action-${index}-description`}
                    label={`Action ${index + 1}`}
                    value={action.description}
                    onChange={(value) => updateAction(index, "description", value)}
                    rows={2}
                    placeholder="What will be done?"
                    error={errors[`action-${index}-description`]}
                  />
                  <TextField
                    id={`action-${index}-owner`}
                    label="Owner (optional)"
                    value={action.owner}
                    onChange={(value) => updateAction(index, "owner", value)}
                    placeholder="Name or role"
                  />
                  <TextField
                    id={`action-${index}-due`}
                    label="Due date (optional)"
                    type="date"
                    value={action.due}
                    onChange={(value) => updateAction(index, "due", value)}
                  />
                </div>
                <div className="mt-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeAction(index)}
                    disabled={actions.length === 1}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Remove action
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <ToolNotice>
            <p>
              Confirm notice, quorum, voting, and minutes requirements in the organization&apos;s
              bylaws. This planner creates a schedule and action list; it does not conduct or record
              the meeting.
            </p>
          </ToolNotice>
        </div>

        <div className="mt-5">
          <Button type="submit">Build meeting plan</Button>
        </div>

        <ToolActions
          onReset={reset}
          exportName="board-meeting-plan.txt"
          exportContent={exportContent}
          mimeType="text/plain;charset=utf-8"
          exportLabel="Download agenda"
        />

        <FormulaDetails summary="How the schedule is built">
          <p>
            The first item starts at the entered start time. Each following item starts when the
            previous item ends. <strong>End time</strong> = start time + all agenda durations.
          </p>
          <p>
            The total agenda must stay under 24 hours, and each item must have a whole-number
            duration of at least one minute. A blank action row is ignored; a row with an owner or
            due date but no description is rejected.
          </p>
        </FormulaDetails>
      </form>

      <div className="space-y-4">
        {result ? (
          <>
            <ResultPanel
              title={result.title}
              description={`${result.date} · ${result.startTime}–${result.endTime} · ${result.totalMinutes} minutes`}
            >
              <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                <Stat label="Meeting starts" value={result.startTime} />
                <Stat label="Meeting ends" value={result.endTime} emphasis />
                <Stat
                  label="Agenda items"
                  value={String(result.agenda.length)}
                  detail={`${result.totalMinutes} total minutes.`}
                />
              </div>

              <ol className="mt-5 space-y-2">
                {result.agenda.map((item, index) => (
                  <li key={`${item.title}-${index}`} className="rounded-lg border border-ink-200 bg-white p-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-navy-900">
                        {index + 1}. {item.title}
                      </p>
                      <p className="text-xs font-medium tabular-nums text-green-800">
                        {item.start}–{item.end}
                      </p>
                    </div>
                    <p className="mt-1 text-xs text-ink-600">
                      {item.minutes} min{item.presenter ? ` · ${item.presenter}` : ""}
                    </p>
                  </li>
                ))}
              </ol>

              <div className="mt-6">
                <h3 className="text-sm font-bold uppercase tracking-[0.1em] text-green-800">
                  Action items
                </h3>
                {result.actions.length === 0 ? (
                  <p className="mt-2 text-sm text-ink-600">No action items were added.</p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {result.actions.map((action, index) => (
                      <li key={`${action.description}-${index}`} className="rounded-lg border border-ink-200 bg-white p-3 text-sm">
                        <p className="font-medium text-ink-900">{action.description}</p>
                        <p className="mt-1 text-xs text-ink-600">
                          {action.owner ? `Owner: ${action.owner}` : "Owner not assigned"}
                          {action.due ? ` · Due: ${action.due}` : " · No due date"}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </ResultPanel>
            <p className="text-xs leading-relaxed text-ink-600">
              Print or download the agenda and action list. Times are local to the organization and
              are not saved.
            </p>
          </>
        ) : (
          <EmptyResult>
            Enter the meeting details, add agenda items with durations, and choose{" "}
            <strong>Build meeting plan</strong> to see a timed schedule and action list.
          </EmptyResult>
        )}
      </div>
    </div>
  );
}
