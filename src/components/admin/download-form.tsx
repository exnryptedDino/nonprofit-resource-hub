import Link from "next/link";
import { ActionForm } from "@/components/admin/action-form";
import { Field, inputClass, selectClass, textareaClass } from "@/components/admin/form-fields";
import { saveDownloadAction } from "@/server/actions/downloads";

export function DownloadForm({
  kind,
  initial,
  documents,
  categories,
  submitLabel,
}: {
  kind: "TEMPLATE" | "DOWNLOAD";
  initial: {
    id?: string;
    title: string;
    slug: string;
    description: string;
    version: string;
    fileId: string;
    categoryId: string;
    usageInstructions: string;
    disclaimer: string;
    previewText: string;
    lastUpdatedAt: string;
    status: string;
  };
  documents: { id: string; filename: string; mimeType: string }[];
  categories: { id: string; name: string }[];
  submitLabel: string;
}) {
  return (
    <ActionForm
      action={saveDownloadAction}
      submitLabel={submitLabel}
      className="max-w-3xl space-y-5 rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-6"
    >
      {initial.id ? <input type="hidden" name="id" value={initial.id} /> : null}
      <input type="hidden" name="kind" value={kind} />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Title" htmlFor="title" required>
          <input
            id="title"
            name="title"
            required
            maxLength={160}
            defaultValue={initial.title}
            className={inputClass}
          />
        </Field>
        <Field label="URL slug" htmlFor="slug" hint="Leave blank to generate from the title.">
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

      <Field
        label="Description"
        htmlFor="description"
        required
        hint="Explain what the file contains and who it is for. This appears in search results and cards."
      >
        <textarea
          id="description"
          name="description"
          required
          rows={4}
          maxLength={2000}
          defaultValue={initial.description}
          className={textareaClass}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Library category"
          htmlFor="categoryId"
          required={kind === "TEMPLATE"}
          hint={
            kind === "TEMPLATE"
              ? "Templates must be assigned to one of the ten library categories."
              : "Optional for general downloads."
          }
        >
          <select
            id="categoryId"
            name="categoryId"
            required={kind === "TEMPLATE"}
            defaultValue={initial.categoryId}
            className={selectClass}
          >
            <option value="">{kind === "TEMPLATE" ? "Choose a category" : "No category"}</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Version" htmlFor="version" hint="For example 1.0 or 2026.1.">
          <input
            id="version"
            name="version"
            maxLength={40}
            defaultValue={initial.version}
            className={inputClass}
          />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Status" htmlFor="status">
          <select id="status" name="status" defaultValue={initial.status} className={selectClass}>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </Field>
        <Field
          label="Last updated"
          htmlFor="lastUpdatedAt"
          hint="The date shown to visitors. Use the date the content was last reviewed."
        >
          <input
            id="lastUpdatedAt"
            name="lastUpdatedAt"
            type="date"
            defaultValue={initial.lastUpdatedAt}
            className={inputClass}
          />
        </Field>
      </div>

      <Field
        label="Usage instructions"
        htmlFor="usageInstructions"
        hint="Tell visitors how to adapt, complete, or review the document. Shown on the detail page and inside the file."
      >
        <textarea
          id="usageInstructions"
          name="usageInstructions"
          rows={4}
          maxLength={4000}
          defaultValue={initial.usageInstructions}
          className={textareaClass}
        />
      </Field>

      <Field
        label="What's inside / preview"
        htmlFor="previewText"
        hint="A short outline for DOCX and XLSX files. Use one bullet per line. PDFs are previewed directly."
      >
        <textarea
          id="previewText"
          name="previewText"
          rows={4}
          maxLength={4000}
          defaultValue={initial.previewText}
          className={textareaClass}
        />
      </Field>

      <Field
        label="Disclaimer"
        htmlFor="disclaimer"
        hint="State the limits clearly. Legal samples should say they are examples, not universally valid forms or official government forms."
      >
        <textarea
          id="disclaimer"
          name="disclaimer"
          rows={4}
          maxLength={3000}
          defaultValue={initial.disclaimer}
          className={textareaClass}
        />
      </Field>

      <div className="rounded-xl border border-ink-200 bg-surface-50 p-4">
        <h2 className="text-sm font-semibold text-navy-900">File</h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-600">
          Upload a replacement or choose a file already in the media library. Uploads are validated
          by type, magic bytes, and size. PDF, DOCX, XLSX, PPTX, CSV, and TXT documents up to 25 MB
          are accepted. A replacement creates a new media asset; the old file remains in the library.
        </p>

        <div className="mt-4 space-y-4">
          <Field
            label="Upload a new file"
            htmlFor="file"
            hint="Optional. Leave blank to keep the currently selected file."
          >
            <input
              id="file"
              name="file"
              type="file"
              accept=".pdf,.docx,.xlsx,.pptx,.csv,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              className="block w-full rounded-lg border border-ink-300 bg-white px-3 py-2 text-sm text-ink-900 file:mr-3 file:rounded-md file:border-0 file:bg-navy-900 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-navy-800 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700/15"
            />
          </Field>

          <Field
            label="Or choose a file already in the media library"
            htmlFor="fileId"
            hint={
              documents.length === 0
                ? "No document files are in the media library yet. Upload one above or add one in the media library."
                : "Select the file visitors will download."
            }
          >
            {documents.length === 0 ? (
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-ink-700">
                No document files uploaded yet.{" "}
                <Link href="/admin/media" className="font-semibold text-green-800 hover:underline">
                  Upload one in the media library
                </Link>
                .
              </div>
            ) : (
              <select
                id="fileId"
                name="fileId"
                defaultValue={initial.fileId}
                className={selectClass}
              >
                <option value="">Choose a file</option>
                {documents.map((file) => (
                  <option key={file.id} value={file.id}>
                    {file.filename}
                  </option>
                ))}
              </select>
            )}
          </Field>
        </div>
      </div>
    </ActionForm>
  );
}
