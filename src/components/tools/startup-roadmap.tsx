"use client";

import { useState } from "react";
import { Map } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import {
  emptyStartupAnswers,
  generateStartupRoadmap,
  initialCompletedIds,
  PRIORITY_LABELS,
  roadmapToText,
  STARTUP_QUESTIONS,
  type RoadmapPriority,
  type RoadmapResult,
  type StartupAnswers,
} from "@/lib/tools/roadmap";
import { ToolInputError } from "@/lib/tools/inputs";
import {
  EmptyResult,
  FormulaDetails,
  ResultPanel,
  SelectField,
  Stat,
  ToolActions,
  ToolNotice,
} from "./tool-ui";

const priorityVariants: Record<RoadmapPriority, "warning" | "neutral"> = {
  now: "warning",
  next: "neutral",
  later: "neutral",
};

export function StartupRoadmap() {
  const [answers, setAnswers] = useState<StartupAnswers>(emptyStartupAnswers);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [result, setResult] = useState<RoadmapResult | null>(null);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());

  function update(key: keyof StartupAnswers, value: string) {
    setAnswers((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
    setFormError("");
    setResult(null);
    setCompletedIds(new Set());
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    for (const question of STARTUP_QUESTIONS) {
      if (!answers[question.key]) nextErrors[question.key] = "Choose an answer.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setFormError("Answer every question before building the roadmap.");
      setResult(null);
      return;
    }

    try {
      const roadmap = generateStartupRoadmap(answers);
      setResult(roadmap);
      setCompletedIds(initialCompletedIds(roadmap));
      setFormError("");
    } catch (error) {
      setFormError(
        error instanceof ToolInputError ? error.message : "The roadmap could not be generated.",
      );
      setResult(null);
    }
  }

  function reset() {
    setAnswers(emptyStartupAnswers());
    setErrors({});
    setFormError("");
    setResult(null);
    setCompletedIds(new Set());
  }

  function toggleTask(id: string) {
    setCompletedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const progress = result
    ? result.total === 0
      ? 0
      : Math.round((completedIds.size / result.total) * 100)
    : 0;
  const exportContent = result ? roadmapToText(result, completedIds) : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(340px,420px)] lg:items-start">
      <form
        onSubmit={submit}
        noValidate
        className="rounded-xl border border-ink-200 bg-white p-5 shadow-card print:hidden sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-800 ring-1 ring-inset ring-green-100">
            <Map className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-navy-950">Tell us where you are</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-600">
              Every question must be answered so the checklist does not assume facts about your
              organization.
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
          {STARTUP_QUESTIONS.map((question) => (
            <SelectField
              key={question.key}
              id={`roadmap-${question.key}`}
              label={question.label}
              value={answers[question.key]}
              onChange={(value) => update(question.key, value)}
              options={question.options}
              placeholder="Choose an answer"
              hint={question.help}
              error={errors[question.key]}
              required
            />
          ))}
        </div>

        <div className="mt-5">
          <ToolNotice>
            <p>
              The checklist is generated from your answers and general nonprofit practices. It is a
              planning aid, not legal or tax advice. Confirm state filing, solicitation, employment,
              and tax rules with the relevant agency or a qualified professional.
            </p>
          </ToolNotice>
        </div>

        <div className="mt-5">
          <Button type="submit">Build my roadmap</Button>
        </div>

        <ToolActions
          onReset={reset}
          exportName="nonprofit-startup-roadmap.txt"
          exportContent={exportContent}
          mimeType="text/plain;charset=utf-8"
          exportLabel="Download checklist"
        />

        <FormulaDetails summary="How this checklist is customized">
          <p>
            Each answer changes which tasks appear, their priority, or whether an existing document
            is marked complete. For example, a corporation sees formation and state solicitation
            tasks, while a group with no legal entity sees structure-selection tasks first.
          </p>
          <p>
            Checkboxes marked complete reflect only the answers you supplied. Clear an item or check
            it yourself as your work changes; the progress count is based on the boxes currently
            checked in this browser.
          </p>
        </FormulaDetails>
      </form>

      <div className="space-y-4">
        {result ? (
          <>
            <ResultPanel
              title="Your startup roadmap"
              description="A customized checklist, ordered by where you are now. Check items off as you complete them."
            >
              <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                <Stat
                  label="Progress"
                  value={`${progress}%`}
                  emphasis
                  detail={`${completedIds.size} of ${result.total} tasks checked.`}
                />
                <Stat
                  label="Sections"
                  value={String(result.sections.length)}
                  detail="Tasks grouped by the part of the organization they affect."
                />
              </div>

              <div className="mt-5 h-2 overflow-hidden rounded-full bg-ink-100" aria-hidden="true">
                <div
                  className="h-full rounded-full bg-green-700 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="mt-6 space-y-6">
                {result.sections.map((section) => (
                  <section key={section.id}>
                    <h3 className="text-sm font-bold uppercase tracking-[0.1em] text-green-800">
                      {section.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-ink-600">{section.description}</p>
                    <ul className="mt-3 space-y-2.5">
                      {section.items.map((task) => {
                        const checked = completedIds.has(task.id);
                        return (
                          <li
                            key={task.id}
                            className={cn(
                              "rounded-lg border p-3",
                              checked ? "border-green-200 bg-green-50/70" : "border-ink-200 bg-white",
                            )}
                          >
                            <div className="flex items-start gap-3">
                              <input
                                id={`task-${task.id}`}
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleTask(task.id)}
                                className="mt-1 h-4 w-4 shrink-0 rounded border-ink-300 text-green-700 focus:ring-green-700"
                              />
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <label
                                    htmlFor={`task-${task.id}`}
                                    className={cn(
                                      "text-sm font-semibold",
                                      checked ? "text-ink-600 line-through" : "text-navy-900",
                                    )}
                                  >
                                    {task.title}
                                  </label>
                                  <Badge variant={priorityVariants[task.priority]}>
                                    {PRIORITY_LABELS[task.priority]}
                                  </Badge>
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-ink-600">
                                  {task.detail}
                                </p>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ))}
              </div>
            </ResultPanel>
            <p className="text-xs leading-relaxed text-ink-600">
              Download the checklist as a text file or print this page. Your answers and checked
              items are not saved anywhere.
            </p>
          </>
        ) : (
          <EmptyResult>
            Answer all {STARTUP_QUESTIONS.length} questions and choose{" "}
            <strong>Build my roadmap</strong> to create a prioritized checklist.
          </EmptyResult>
        )}
      </div>
    </div>
  );
}
