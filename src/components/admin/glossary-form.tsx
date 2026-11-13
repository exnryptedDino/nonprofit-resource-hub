import { ActionForm } from "@/components/admin/action-form";
import { Field, inputClass, selectClass, textareaClass } from "@/components/admin/form-fields";
import { saveGlossaryAction } from "@/server/actions/glossary";

export function GlossaryForm({
  initial,
  submitLabel,
}: {
  initial: {
    id?: string;
    term: string;
    slug: string;
    definition: string;
    category: string;
    sourceUrl: string;
    status: string;
  };
  submitLabel: string;
}) {
  return (
    <ActionForm
      action={saveGlossaryAction}
      submitLabel={submitLabel}
      className="max-w-3xl space-y-5 rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-6"
    >
      {initial.id ? <input type="hidden" name="id" value={initial.id} /> : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Term" htmlFor="term" required>
          <input
            id="term"
            name="term"
            required
            maxLength={120}
            defaultValue={initial.term}
            className={inputClass}
          />
        </Field>
        <Field label="URL slug" htmlFor="slug" hint="Leave blank to generate from the term.">
          <input
            id="slug"
            name="slug"
            defaultValue={initial.slug}
            className={`${inputClass} font-mono text-[13px]`}
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            title="Lowercase letters, numbers, and single hyphens"
          />
        </Field>
      </div>

      <Field label="Definition" htmlFor="definition" required hint="Plain text or Markdown. At least 20 characters.">
        <textarea
          id="definition"
          name="definition"
          required
          rows={8}
          maxLength={8000}
          defaultValue={initial.definition}
          className={textareaClass}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Category" htmlFor="category" hint="Optional grouping, such as Governance or Finance.">
          <input
            id="category"
            name="category"
            maxLength={80}
            defaultValue={initial.category}
            className={inputClass}
          />
        </Field>
        <Field label="Source URL" htmlFor="sourceUrl" hint="Optional authoritative reference.">
          <input
            id="sourceUrl"
            name="sourceUrl"
            type="url"
            maxLength={500}
            defaultValue={initial.sourceUrl}
            className={inputClass}
            placeholder="https://"
          />
        </Field>
      </div>

      <Field label="Status" htmlFor="status" hint="Draft terms are not treated as reviewed. Archived terms stay in the database but are hidden.">
        <select id="status" name="status" defaultValue={initial.status} className={selectClass}>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </Field>
    </ActionForm>
  );
}
