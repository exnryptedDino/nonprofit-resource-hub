"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Eye, FileText, Image as ImageIcon, Save } from "lucide-react";
import {
  CONTENT_STATUS_LABELS,
  CONTENT_TYPES,
  CONTENT_TYPE_LABELS,
  type ContentTypeValue,
} from "@/lib/cms-schemas";
import { US_STATES } from "@/lib/states";
import { Markdown } from "@/components/admin/markdown";
import {
  AdminPanel,
  Field,
  inputClass,
  selectClass,
  textareaClass,
} from "@/components/admin/form-fields";
import { saveContentAction } from "@/server/actions/content";
import { cn } from "@/lib/cn";

export type ContentFormValues = {
  id: string;
  type: ContentTypeValue;
  title: string;
  slug: string;
  summary: string;
  body: string;
  status: string;
  categoryId: string;
  tagIds: string[];
  featuredImageId: string;
  seoTitle: string;
  seoDescription: string;
  stateCode: string;
  sources: string;
  scheduledFor: string;
  publishedAt: string;
  lastReviewedAt: string;
};

export function ContentForm({
  initial,
  allowedStatuses,
  canPublish,
  authorName,
  categories,
  tags,
  media,
  listPath,
}: {
  initial: ContentFormValues;
  allowedStatuses: string[];
  canPublish: boolean;
  authorName: string;
  categories: { id: string; name: string }[];
  tags: { id: string; name: string }[];
  media: { id: string; filename: string; altText: string | null }[];
  listPath: string;
}) {
  const [state, formAction, pending] = useActionState(saveContentAction, null);
  const [type, setType] = useState<ContentTypeValue>(initial.type);
  const [body, setBody] = useState(initial.body);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [status, setStatus] = useState(initial.status);

  const isStateResource = type === "STATE_RESOURCE";
  const statusOptions = [...new Set([...allowedStatuses, initial.status])];


  return (
    <form action={formAction} className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      {initial.id ? <input type="hidden" name="id" value={initial.id} /> : null}
      <input type="hidden" name="type" value={type} />

      <div className="space-y-5">
        {state?.error ? (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
          >
            {state.error}
          </div>
        ) : null}

        <AdminPanel>
          <div className="space-y-5">
            <Field label="Title" htmlFor="title" required>
              <input
                id="title"
                name="title"
                type="text"
                required
                maxLength={160}
                defaultValue={initial.title}
                className={inputClass}
                placeholder="A clear, specific headline"
              />
            </Field>

            <Field
              label="URL slug"
              htmlFor="slug"
              hint={`Public URL: /library/${initial.slug || "your-slug"}. Leave blank to generate from the title.`}
            >
              <input
                id="slug"
                name="slug"
                type="text"
                defaultValue={initial.slug}
                className={`${inputClass} font-mono text-[13px]`}
                placeholder="generated-from-title"
                pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                title="Lowercase letters, numbers, and single hyphens"
              />
            </Field>

            <Field
              label="Short description"
              htmlFor="summary"
              hint="Used on cards, search results, and as the SEO description fallback. 10–400 characters."
              required
            >
              <textarea
                id="summary"
                name="summary"
                rows={3}
                required
                maxLength={400}
                defaultValue={initial.summary}
                className={textareaClass}
              />
            </Field>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="body" className="text-sm font-semibold text-navy-900">
                  Main content
                </label>
                <div className="flex rounded-lg border border-ink-300 bg-surface-50 p-0.5">
                  <button
                    type="button"
                    onClick={() => setTab("write")}
                    className={cn(
                      "rounded-md px-2.5 py-1 text-xs font-semibold",
                      tab === "write"
                        ? "bg-white text-navy-900 shadow-sm"
                        : "text-ink-600",
                    )}
                  >
                    Write
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("preview")}
                    className={cn(
                      "rounded-md px-2.5 py-1 text-xs font-semibold",
                      tab === "preview"
                        ? "bg-white text-navy-900 shadow-sm"
                        : "text-ink-600",
                    )}
                  >
                    Preview
                  </button>
                </div>
              </div>
              <p className="mt-1 text-xs text-ink-600">
                Markdown is supported: headings, lists, links, and tables. Raw HTML is not rendered.
              </p>

              {tab === "write" ? (
                <textarea
                  id="body"
                  name="body"
                  rows={24}
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  className={`${textareaClass} mt-2 font-mono text-[13px]`}
                  placeholder={"## Section heading\n\nWrite the guidance here…"}
                />
              ) : (
                <div className="mt-2 min-h-[420px] rounded-lg border border-ink-200 bg-surface-50 px-5 py-4">
                  <input type="hidden" name="body" value={body} />
                  {body.trim() ? (
                    <Markdown>{body}</Markdown>
                  ) : (
                    <p className="text-sm text-ink-600">
                      Nothing to preview yet. Switch to Write and add content.
                    </p>
                  )}
                </div>
              )}
            </div>

            <Field
              label="Sources and references"
              htmlFor="sources"
              hint="One source per line. Include the organization, document title, and URL where available."
            >
              <textarea
                id="sources"
                name="sources"
                rows={4}
                maxLength={20000}
                defaultValue={initial.sources}
                className={textareaClass}
                placeholder={"IRS, Exempt Organizations check sheet — https://www.irs.gov/…"}
              />
            </Field>
          </div>
        </AdminPanel>

        <AdminPanel
          title="Search appearance"
          description="Optional overrides. Fall back to the title and short description."
        >
          <div className="space-y-5">
            <Field label="SEO title" htmlFor="seoTitle" hint="Up to 70 characters.">
              <input
                id="seoTitle"
                name="seoTitle"
                type="text"
                maxLength={70}
                defaultValue={initial.seoTitle}
                className={inputClass}
                placeholder={initial.title || "Title shown in search results"}
              />
            </Field>
            <Field
              label="SEO description"
              htmlFor="seoDescription"
              hint="Up to 180 characters. Write it as a complete sentence."
            >
              <textarea
                id="seoDescription"
                name="seoDescription"
                rows={3}
                maxLength={180}
                defaultValue={initial.seoDescription}
                className={textareaClass}
              />
            </Field>
          </div>
        </AdminPanel>
      </div>

      <aside className="space-y-5">
        <AdminPanel title="Publishing">
          <div className="space-y-4">
            <Field label="Status" htmlFor="status">
              <select
                id="status"
                name="status"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className={selectClass}
              >
                {statusOptions.map((value) => (
                  <option key={value} value={value}>
                    {CONTENT_STATUS_LABELS[value as keyof typeof CONTENT_STATUS_LABELS] ?? value}
                  </option>
                ))}
              </select>
            </Field>

            {canPublish ? (
              <>
                <Field
                  label="Publication date"
                  htmlFor="publishedAt"
                  hint="Set automatically when published. Edit only to backdate."
                >
                  <input
                    id="publishedAt"
                    name="publishedAt"
                    type="datetime-local"
                    defaultValue={initial.publishedAt}
                    className={inputClass}
                  />
                </Field>
                <Field
                  label="Schedule for"
                  htmlFor="scheduledFor"
                  hint="Set status to Approved and choose a future time. Due items publish automatically."
                >
                  <input
                    id="scheduledFor"
                    name="scheduledFor"
                    type="datetime-local"
                    defaultValue={initial.scheduledFor}
                    className={inputClass}
                  />
                </Field>
              </>
            ) : (
              <>
                <input type="hidden" name="publishedAt" value={initial.publishedAt} />
                <input type="hidden" name="scheduledFor" value="" />
              </>
            )}

            <Field label="Last reviewed" htmlFor="lastReviewedAt">
              <input
                id="lastReviewedAt"
                name="lastReviewedAt"
                type="date"
                defaultValue={initial.lastReviewedAt}
                className={inputClass}
              />
            </Field>

            <div className="grid grid-cols-2 gap-2">
              <Link
                href={`/admin/content/${initial.id}/preview`}
                aria-disabled={!initial.id}
                className={cn(
                  "inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-ink-300 text-xs font-semibold",
                  initial.id
                    ? "text-navy-900 hover:bg-ink-100"
                    : "pointer-events-none opacity-50",
                )}
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                Preview
              </Link>
              <Link
                href={`/admin/content/${initial.id}/history`}
                aria-disabled={!initial.id}
                className={cn(
                  "inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-ink-300 text-xs font-semibold",
                  initial.id
                    ? "text-navy-900 hover:bg-ink-100"
                    : "pointer-events-none opacity-50",
                )}
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                History
              </Link>
            </div>

            <button
              type="submit"
              disabled={pending}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-green-700 px-4 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-wait disabled:opacity-60"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              {pending ? "Saving…" : status === "PUBLISHED" ? "Save and publish" : "Save"}
            </button>
            {status === "PUBLISHED" && body.trim().length < 20 ? (
              <p className="text-xs font-medium text-red-700">
                Add at least 20 characters of content before publishing.
              </p>
            ) : null}
            <p className="text-[11px] leading-relaxed text-ink-600">
              Every save creates a revision. Published items appear on the public
              library immediately.
            </p>
          </div>
        </AdminPanel>

        <AdminPanel title="Organization">
          <div className="space-y-4">
            <Field label="Content type" htmlFor="typeSelect">
              <select
                id="typeSelect"
                value={type}
                onChange={(event) => setType(event.target.value as ContentTypeValue)}
                className={selectClass}
              >
                {CONTENT_TYPES.map((value) => (
                  <option key={value} value={value}>
                    {CONTENT_TYPE_LABELS[value]}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Category" htmlFor="categoryId">
              <select
                id="categoryId"
                name="categoryId"
                defaultValue={initial.categoryId}
                className={selectClass}
              >
                <option value="">Uncategorized</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>

            {isStateResource ? (
              <Field label="State" htmlFor="stateCode" required>
                <select
                  id="stateCode"
                  name="stateCode"
                  defaultValue={initial.stateCode}
                  className={selectClass}
                  required
                >
                  <option value="">Choose a state</option>
                  {US_STATES.map((state) => (
                    <option key={state.code} value={state.code}>
                      {state.name} ({state.code})
                    </option>
                  ))}
                </select>
              </Field>
            ) : (
              <input type="hidden" name="stateCode" value="" />
            )}

            <Field
              label="Featured image"
              htmlFor="featuredImageId"
              hint={
                <>
                  Upload images in the{" "}
                  <Link href="/admin/media" className="font-semibold text-green-800 hover:underline">
                    media library
                  </Link>
                  .
                </>
              }
            >
              <select
                id="featuredImageId"
                name="featuredImageId"
                defaultValue={initial.featuredImageId}
                className={selectClass}
              >
                <option value="">No featured image</option>
                {media.map((asset) => (
                  <option key={asset.id} value={asset.id}>
                    {asset.filename}
                  </option>
                ))}
              </select>
            </Field>

            <div>
              <p className="text-sm font-semibold text-navy-900">Tags</p>
              {tags.length === 0 ? (
                <p className="mt-1 text-xs text-ink-600">
                  No tags yet.{" "}
                  <Link href="/admin/tags" className="font-semibold text-green-800 hover:underline">
                    Create tags
                  </Link>
                  .
                </p>
              ) : (
                <div className="mt-2 max-h-44 space-y-1.5 overflow-y-auto rounded-lg border border-ink-200 bg-surface-50 p-3">
                  {tags.map((tag) => (
                    <label key={tag.id} className="flex items-center gap-2 text-sm text-ink-700">
                      <input
                        type="checkbox"
                        name="tags"
                        value={tag.id}
                        defaultChecked={initial.tagIds.includes(tag.id)}
                        className="h-4 w-4 rounded border-ink-300 text-green-700 focus:ring-green-700"
                      />
                      {tag.name}
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-lg border border-ink-200 bg-surface-50 px-3 py-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-600">
                Author
              </p>
              <p className="mt-1 text-sm text-navy-900">{authorName}</p>
            </div>
          </div>
        </AdminPanel>

        <div className="rounded-xl border border-ink-200 bg-white p-4 text-xs leading-relaxed text-ink-600 shadow-card">
          <p className="flex items-center gap-1.5 font-semibold text-navy-900">
            <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
            Preview is private
          </p>
          <p className="mt-1.5">
            Drafts are visible only to authorized staff. Public library pages
            require Published status and a publication date that has passed.
          </p>
          <Link
            href={listPath}
            className="mt-2 inline-block font-semibold text-green-800 hover:underline"
          >
            Back to the list
          </Link>
        </div>
      </aside>
    </form>
  );
}
