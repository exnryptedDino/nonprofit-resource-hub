import { Field, inputClass, selectClass, textareaClass } from "@/components/admin/form-fields";
import {
  COMPLIANCE_CLASSIFICATION_OPTIONS,
  COMPLIANCE_DEADLINE_TYPE_OPTIONS,
  REMINDER_DAY_OPTIONS,
} from "@/lib/compliance/constants";
import { dateKey } from "@/lib/compliance/dates";

type DeadlineDefaults = {
  title: string;
  type: string;
  classification: string;
  dueDate: Date;
  reminderDaysBefore: number | null;
  sourceUrl: string | null;
  notes: string;
};

export function DeadlineFields({
  deadline,
  idPrefix = "deadline",
}: {
  deadline?: DeadlineDefaults;
  idPrefix?: string;
}) {
  return (
    <>
      <Field label="Deadline title" htmlFor={`${idPrefix}-title`} required>
        <input
          id={`${idPrefix}-title`}
          name="title"
          required
          minLength={2}
          maxLength={200}
          defaultValue={deadline?.title}
          className={inputClass}
          placeholder="Review Pennsylvania charitable renewal"
        />
      </Field>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Deadline type" htmlFor={`${idPrefix}-type`} required>
          <select
            id={`${idPrefix}-type`}
            name="type"
            required
            defaultValue={deadline?.type ?? "OTHER"}
            className={selectClass}
          >
            {COMPLIANCE_DEADLINE_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Due date" htmlFor={`${idPrefix}-date`} required>
          <input
            id={`${idPrefix}-date`}
            name="dueDate"
            type="date"
            required
            defaultValue={deadline ? dateKey(deadline.dueDate) : undefined}
            className={inputClass}
          />
        </Field>
      </div>

      <Field
        label="How should this be classified?"
        htmlFor={`${idPrefix}-classification`}
        hint="A legal requirement needs an official source link. If you have not checked, use recommended practice or organizational date."
        required
      >
        <select
          id={`${idPrefix}-classification`}
          name="classification"
          required
          defaultValue={deadline?.classification ?? "ORGANIZATIONAL"}
          className={selectClass}
        >
          {COMPLIANCE_CLASSIFICATION_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label} — {option.description}
            </option>
          ))}
        </select>
      </Field>

      <Field
        label="Official source"
        htmlFor={`${idPrefix}-source`}
        hint="Required when you classify this as a legal requirement. Use an official government or funder page."
      >
        <input
          id={`${idPrefix}-source`}
          name="sourceUrl"
          type="url"
          maxLength={500}
          defaultValue={deadline?.sourceUrl ?? ""}
          className={inputClass}
          placeholder="https://www.irs.gov/..."
        />
      </Field>

      <Field
        label="Reminder"
        htmlFor={`${idPrefix}-reminder`}
        hint="In-app only. The calendar highlights the reminder after this many days before the due date; it does not send email or push notifications."
      >
        <select
          id={`${idPrefix}-reminder`}
          name="reminderDaysBefore"
          defaultValue={
            deadline?.reminderDaysBefore === null ||
            deadline?.reminderDaysBefore === undefined
              ? ""
              : String(deadline.reminderDaysBefore)
          }
          className={selectClass}
        >
          {REMINDER_DAY_OPTIONS.map((option) => (
            <option key={option.value || "none"} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Notes" htmlFor={`${idPrefix}-notes`}>
        <textarea
          id={`${idPrefix}-notes`}
          name="notes"
          rows={4}
          maxLength={4000}
          defaultValue={deadline?.notes}
          className={textareaClass}
          placeholder="What needs to happen, who owns it, and the official source you checked."
        />
      </Field>
    </>
  );
}
