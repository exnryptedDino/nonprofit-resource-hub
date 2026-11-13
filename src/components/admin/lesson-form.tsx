import { ActionForm } from "@/components/admin/action-form";
import {
  Field,
  inputClass,
  selectClass,
  textareaClass,
} from "@/components/admin/form-fields";
import { saveLessonAction } from "@/server/actions/courses";

type Option = { id: string; title: string };

export function LessonForm({
  courseId,
  modules,
  articles,
  downloads,
  initial,
}: {
  courseId: string;
  modules: Array<{ id: string; title: string; position: number }>;
  articles: Option[];
  downloads: Array<Option & { kind: string }>;
  initial: {
    id?: string;
    moduleId: string;
    title: string;
    slug: string;
    summary: string;
    content: string;
    readingMaterials: string;
    videoUrl: string;
    estimatedMinutes: number;
    position: number;
    relatedArticleIds: string[];
    relatedTemplateIds: string[];
    resourceIds: string[];
  };
}) {
  const templates = downloads.filter((download) => download.kind === "TEMPLATE");
  const resources = downloads;

  return (
    <ActionForm
      action={saveLessonAction}
      submitLabel={initial.id ? "Save lesson" : "Create lesson"}
      className="max-w-4xl space-y-5 rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-6"
    >
      <input type="hidden" name="courseId" value={courseId} />
      {initial.id ? <input type="hidden" name="lessonId" value={initial.id} /> : null}

      <div className="grid gap-5 sm:grid-cols-[1fr_180px]">
        <Field label="Lesson title" htmlFor="title" required>
          <input
            id="title"
            name="title"
            required
            maxLength={160}
            defaultValue={initial.title}
            className={inputClass}
          />
        </Field>
        <Field label="Position" htmlFor="position" hint="Lower numbers appear first.">
          <input
            id="position"
            name="position"
            type="number"
            min={1}
            max={999}
            defaultValue={initial.position}
            className={inputClass}
          />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Module" htmlFor="moduleId" required>
          <select
            id="moduleId"
            name="moduleId"
            defaultValue={initial.moduleId}
            className={selectClass}
            required
          >
            {modules.map((module) => (
              <option key={module.id} value={module.id}>
                {module.position}. {module.title}
              </option>
            ))}
          </select>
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

      <div className="grid gap-5 sm:grid-cols-[1fr_180px]">
        <Field label="Short summary" htmlFor="summary" hint="Used in the course outline.">
          <input
            id="summary"
            name="summary"
            maxLength={600}
            defaultValue={initial.summary}
            className={inputClass}
          />
        </Field>
        <Field label="Estimated minutes" htmlFor="estimatedMinutes">
          <input
            id="estimatedMinutes"
            name="estimatedMinutes"
            type="number"
            min={0}
            max={10000}
            defaultValue={initial.estimatedMinutes}
            className={inputClass}
          />
        </Field>
      </div>

      <Field
        label="Lesson content"
        htmlFor="content"
        required
        hint="Markdown is supported for headings, lists, links, and emphasis. Raw HTML is not executed."
      >
        <textarea
          id="content"
          name="content"
          required
          rows={18}
          maxLength={200000}
          defaultValue={initial.content}
          className={`${textareaClass} font-mono text-[13px]`}
        />
      </Field>

      <Field
        label="Reading materials"
        htmlFor="readingMaterials"
        hint="Optional notes, prompts, or a reading list. Markdown is supported."
      >
        <textarea
          id="readingMaterials"
          name="readingMaterials"
          rows={6}
          maxLength={30000}
          defaultValue={initial.readingMaterials}
          className={`${textareaClass} font-mono text-[13px]`}
        />
      </Field>

      <Field
        label="Approved video URL"
        htmlFor="videoUrl"
        hint="Optional. Only YouTube and Vimeo links are accepted; the page embeds them without executing third-party HTML."
      >
        <input
          id="videoUrl"
          name="videoUrl"
          type="url"
          maxLength={500}
          placeholder="https://www.youtube.com/watch?v=… or https://vimeo.com/…"
          defaultValue={initial.videoUrl}
          className={inputClass}
        />
      </Field>

      <div className="grid gap-5 lg:grid-cols-3">
        <Field
          label="Related articles"
          htmlFor="relatedArticleIds"
          hint="Use Ctrl/Cmd to select more than one."
        >
          <select
            id="relatedArticleIds"
            name="relatedArticleIds"
            multiple
            size={8}
            defaultValue={initial.relatedArticleIds}
            className={`${selectClass} h-auto py-2`}
          >
            {articles.map((article) => (
              <option key={article.id} value={article.id}>
                {article.title}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label="Related templates"
          htmlFor="relatedTemplateIds"
          hint="Published document-library templates."
        >
          <select
            id="relatedTemplateIds"
            name="relatedTemplateIds"
            multiple
            size={8}
            defaultValue={initial.relatedTemplateIds}
            className={`${selectClass} h-auto py-2`}
          >
            {templates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.title}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label="Downloadable resources"
          htmlFor="resourceIds"
          hint="Any published template or download."
        >
          <select
            id="resourceIds"
            name="resourceIds"
            multiple
            size={8}
            defaultValue={initial.resourceIds}
            className={`${selectClass} h-auto py-2`}
          >
            {resources.map((resource) => (
              <option key={resource.id} value={resource.id}>
                {resource.title}
              </option>
            ))}
          </select>
        </Field>
      </div>
    </ActionForm>
  );
}
