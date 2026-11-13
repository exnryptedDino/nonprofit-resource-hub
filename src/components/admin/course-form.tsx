import { ActionForm } from "@/components/admin/action-form";
import {
  Field,
  inputClass,
  selectClass,
  textareaClass,
} from "@/components/admin/form-fields";
import {
  COURSE_CATEGORY_OPTIONS,
  COURSE_LEVEL_OPTIONS,
} from "@/lib/learning/constants";
import { saveCourseAction } from "@/server/actions/courses";

export function CourseForm({
  initial,
  submitLabel,
}: {
  initial: {
    id?: string;
    title: string;
    slug: string;
    description: string;
    level: string;
    category: string;
    targetAudience: string;
    learningObjectives: string;
    estimatedMinutes: number;
    certificateEnabled: boolean;
    status: string;
    featuredImage?: { id: string; filename: string } | null;
  };
  submitLabel: string;
}) {
  return (
    <ActionForm
      action={saveCourseAction}
      submitLabel={submitLabel}
      className="max-w-3xl space-y-5 rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-6"
    >
      {initial.id ? <input type="hidden" name="id" value={initial.id} /> : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Course title" htmlFor="title" required>
          <input
            id="title"
            name="title"
            required
            maxLength={160}
            defaultValue={initial.title}
            className={inputClass}
          />
        </Field>
        <Field
          label="URL slug"
          htmlFor="slug"
          hint="Leave blank to generate from the title."
        >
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
        hint="What the course covers and why it matters. This appears on the public card."
      >
        <textarea
          id="description"
          name="description"
          required
          rows={5}
          maxLength={4000}
          defaultValue={initial.description}
          className={textareaClass}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Category" htmlFor="category">
          <select
            id="category"
            name="category"
            defaultValue={initial.category}
            className={selectClass}
          >
            {COURSE_CATEGORY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Level" htmlFor="level">
          <select
            id="level"
            name="level"
            defaultValue={initial.level}
            className={selectClass}
          >
            {COURSE_LEVEL_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Status" htmlFor="status">
          <select
            id="status"
            name="status"
            defaultValue={initial.status}
            className={selectClass}
          >
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-[1fr_180px]">
        <Field
          label="Target audience"
          htmlFor="targetAudience"
          hint="Who should take this course, such as new founders or volunteer coordinators."
        >
          <input
            id="targetAudience"
            name="targetAudience"
            maxLength={500}
            defaultValue={initial.targetAudience}
            className={inputClass}
          />
        </Field>
        <Field
          label="Estimated minutes"
          htmlFor="estimatedMinutes"
          hint="Optional total time."
        >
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
        label="Learning objectives"
        htmlFor="learningObjectives"
        hint="One objective per line. These appear on the public course page."
      >
        <textarea
          id="learningObjectives"
          name="learningObjectives"
          rows={5}
          maxLength={4000}
          defaultValue={initial.learningObjectives}
          className={textareaClass}
        />
      </Field>

      <div className="rounded-lg border border-ink-200 bg-surface-50 p-4">
        <Field
          label="Featured image"
          htmlFor="featuredImage"
          hint="Optional JPG, PNG, WebP, or GIF. Used on course cards and the course page."
        >
          <input
            id="featuredImage"
            name="featuredImage"
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif"
            className="block w-full text-sm text-ink-700 file:mr-3 file:rounded-md file:border-0 file:bg-navy-900 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white"
          />
        </Field>
        {initial.featuredImage ? (
          <label className="mt-3 flex items-center gap-2 text-xs text-ink-700">
            <input type="checkbox" name="removeFeaturedImage" className="h-4 w-4" />
            Remove the current featured image ({initial.featuredImage.filename})
          </label>
        ) : null}
      </div>

      <label className="flex items-start gap-2 rounded-lg border border-ink-200 p-4 text-sm text-ink-700">
        <input
          type="checkbox"
          name="certificateEnabled"
          defaultChecked={initial.certificateEnabled}
          className="mt-0.5 h-4 w-4"
        />
        <span>
          <span className="font-semibold text-navy-900">
            Issue a completion certificate
          </span>
          <span className="mt-0.5 block text-xs leading-relaxed text-ink-600">
            The certificate is an educational participation record. It must never
            state or imply professional licensure, government accreditation, or a
            legal qualification.
          </span>
        </span>
      </label>

      <p className="text-xs leading-relaxed text-ink-600">
        A course must have at least one module, and every module must have at least
        one lesson, before it can be published. Add those below after saving the
        course shell.
      </p>
    </ActionForm>
  );
}
