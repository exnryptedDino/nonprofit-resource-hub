"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ActionForm } from "@/components/admin/action-form";
import {
  Field,
  inputClass,
  textareaClass,
} from "@/components/admin/form-fields";
import { saveQuizAction } from "@/server/actions/courses";

type Option = { text: string; isCorrect: boolean };
type Question = { prompt: string; explanation: string; options: Option[] };

export type QuizEditorInitial = {
  title: string;
  instructions: string;
  passingScore: number;
  questions: Question[];
};

function blankQuestion(): Question {
  return {
    prompt: "",
    explanation: "",
    options: [
      { text: "", isCorrect: true },
      { text: "", isCorrect: false },
    ],
  };
}

export function QuizEditor({
  courseId,
  lessonId,
  initial,
  hasExistingQuiz,
}: {
  courseId: string;
  lessonId: string;
  initial: QuizEditorInitial;
  hasExistingQuiz: boolean;
}) {
  const [title, setTitle] = useState(initial.title);
  const [instructions, setInstructions] = useState(initial.instructions);
  const [passingScore, setPassingScore] = useState(initial.passingScore);
  const [questions, setQuestions] = useState<Question[]>(
    initial.questions.length > 0 ? initial.questions : [blankQuestion()],
  );

  function updateQuestion(index: number, patch: Partial<Question>) {
    setQuestions((current) =>
      current.map((question, questionIndex) =>
        questionIndex === index ? { ...question, ...patch } : question,
      ),
    );
  }

  function updateOption(questionIndex: number, optionIndex: number, text: string) {
    setQuestions((current) =>
      current.map((question, index) =>
        index === questionIndex
          ? {
              ...question,
              options: question.options.map((option, currentOptionIndex) =>
                currentOptionIndex === optionIndex ? { ...option, text } : option,
              ),
            }
          : question,
      ),
    );
  }

  function setCorrect(questionIndex: number, optionIndex: number) {
    setQuestions((current) =>
      current.map((question, index) =>
        index === questionIndex
          ? {
              ...question,
              options: question.options.map((option, currentOptionIndex) => ({
                ...option,
                isCorrect: currentOptionIndex === optionIndex,
              })),
            }
          : question,
      ),
    );
  }

  const payload = JSON.stringify({
    title,
    instructions,
    passingScore,
    questions,
  });

  return (
    <ActionForm
      action={saveQuizAction}
      submitLabel={hasExistingQuiz ? "Save knowledge check" : "Create knowledge check"}
      className="max-w-4xl space-y-5 rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-6"
    >
      <input type="hidden" name="courseId" value={courseId} />
      <input type="hidden" name="lessonId" value={lessonId} />
      <input type="hidden" name="quizJson" value={payload} />

      {hasExistingQuiz ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
          Saving replaces the current questions and removes previous quiz attempts.
          Completion certificates already issued are retained.
        </p>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-[1fr_160px]">
        <Field label="Knowledge-check title" htmlFor="quiz-title">
          <input
            id="quiz-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={160}
            className={inputClass}
          />
        </Field>
        <Field
          label="Passing score"
          htmlFor="passing-score"
          hint="Percent required to pass."
        >
          <input
            id="passing-score"
            type="number"
            min={50}
            max={100}
            value={passingScore}
            onChange={(event) => setPassingScore(Number(event.target.value))}
            className={inputClass}
          />
        </Field>
      </div>

      <Field label="Instructions" htmlFor="quiz-instructions">
        <textarea
          id="quiz-instructions"
          value={instructions}
          onChange={(event) => setInstructions(event.target.value)}
          rows={2}
          maxLength={1000}
          className={textareaClass}
        />
      </Field>

      <div className="space-y-5">
        {questions.map((question, questionIndex) => (
          <section
            key={questionIndex}
            className="rounded-lg border border-ink-200 bg-surface-50 p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm font-semibold text-navy-900">
                Question {questionIndex + 1}
              </h3>
              {questions.length > 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setQuestions((current) =>
                      current.filter((_, index) => index !== questionIndex),
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Remove
                </button>
              ) : null}
            </div>

            <div className="mt-3 space-y-4">
              <Field
                label="Question"
                htmlFor={`question-${questionIndex}`}
                required
              >
                <textarea
                  id={`question-${questionIndex}`}
                  value={question.prompt}
                  onChange={(event) =>
                    updateQuestion(questionIndex, { prompt: event.target.value })
                  }
                  rows={2}
                  maxLength={1000}
                  className={textareaClass}
                />
              </Field>

              <div>
                <p className="text-sm font-semibold text-navy-900">
                  Answer options
                </p>
                <p className="mt-0.5 text-xs text-ink-600">
                  Mark exactly one correct answer.
                </p>
                <div className="mt-2 space-y-2">
                  {question.options.map((option, optionIndex) => (
                    <div
                      key={optionIndex}
                      className="flex items-center gap-2 rounded-lg border border-ink-200 bg-white p-2"
                    >
                      <input
                        type="radio"
                        name={`correct-${questionIndex}`}
                        checked={option.isCorrect}
                        onChange={() => setCorrect(questionIndex, optionIndex)}
                        aria-label={`Correct answer for question ${questionIndex + 1}, option ${optionIndex + 1}`}
                        className="h-4 w-4"
                      />
                      <input
                        value={option.text}
                        onChange={(event) =>
                          updateOption(questionIndex, optionIndex, event.target.value)
                        }
                        maxLength={500}
                        aria-label={`Question ${questionIndex + 1}, option ${optionIndex + 1}`}
                        placeholder={`Option ${optionIndex + 1}`}
                        className={inputClass}
                      />
                      {question.options.length > 2 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setQuestions((current) =>
                              current.map((currentQuestion, index) => {
                                if (index !== questionIndex) return currentQuestion;
                                const options = currentQuestion.options.filter(
                                  (_, currentOptionIndex) =>
                                    currentOptionIndex !== optionIndex,
                                );
                                const hasCorrect = options.some((item) => item.isCorrect);
                                if (!hasCorrect && options[0]) {
                                  options[0] = { ...options[0], isCorrect: true };
                                }
                                return { ...currentQuestion, options };
                              }),
                            )
                          }
                          className="shrink-0 rounded p-1 text-ink-500 hover:bg-red-50 hover:text-red-700"
                          aria-label="Remove option"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      ) : null}
                    </div>
                  ))}
                </div>
                {question.options.length < 6 ? (
                  <button
                    type="button"
                    onClick={() =>
                      updateQuestion(questionIndex, {
                        options: [
                          ...question.options,
                          { text: "", isCorrect: false },
                        ],
                      })
                    }
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-green-800 hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add option
                  </button>
                ) : null}
              </div>

              <Field
                label="Staff explanation"
                htmlFor={`explanation-${questionIndex}`}
                hint="Optional note stored with the question. Learners currently see score and pass state, not per-question feedback."
              >
                <textarea
                  id={`explanation-${questionIndex}`}
                  value={question.explanation}
                  onChange={(event) =>
                    updateQuestion(questionIndex, { explanation: event.target.value })
                  }
                  rows={2}
                  maxLength={2000}
                  className={textareaClass}
                />
              </Field>
            </div>
          </section>
        ))}
      </div>

      {questions.length < 20 ? (
        <button
          type="button"
          onClick={() => setQuestions((current) => [...current, blankQuestion()])}
          className="inline-flex items-center gap-1.5 rounded-lg border border-ink-300 bg-white px-3 py-2 text-xs font-semibold text-navy-900 hover:bg-ink-100"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add question
        </button>
      ) : null}
    </ActionForm>
  );
}
