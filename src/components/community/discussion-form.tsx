import { ActionForm } from "@/components/admin/action-form";
import { Field, inputClass, selectClass, textareaClass } from "@/components/admin/form-fields";
import { COMMUNITY_CATEGORY_OPTIONS } from "@/lib/community/constants";
import type { FormState } from "@/server/actions/types";

type Action = (state: FormState, formData: FormData) => Promise<FormState>;

export function CommunityDiscussionForm({
  action,
  submitLabel,
  defaults,
  canAnnounce = false,
  discussionId,
}: {
  action: Action;
  submitLabel: string;
  defaults?: {
    title: string;
    body: string;
    category: string;
    resourceUrl: string | null;
  };
  canAnnounce?: boolean;
  discussionId?: string;
}) {
  return (
    <ActionForm action={action} submitLabel={submitLabel} className="space-y-5">
      {discussionId ? <input type="hidden" name="id" value={discussionId} /> : null}
      <Field label="Title" htmlFor="discussion-title" required>
        <input
          id="discussion-title"
          name="title"
          required
          minLength={5}
          maxLength={160}
          defaultValue={defaults?.title ?? ""}
          className={inputClass}
          placeholder="A specific question or a useful summary"
        />
      </Field>
      <Field label="Category" htmlFor="discussion-category" required>
        <select
          id="discussion-category"
          name="category"
          required
          defaultValue={defaults?.category ?? "GENERAL"}
          className={selectClass}
        >
          {COMMUNITY_CATEGORY_OPTIONS.filter(
            (option) => canAnnounce || option.value !== "ANNOUNCEMENTS",
          ).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </Field>
      <Field
        label="Post"
        htmlFor="discussion-body"
        required
        hint="Plain text only. Do not include EINs, client records, private addresses, or private conversations."
      >
        <textarea
          id="discussion-body"
          name="body"
          rows={10}
          required
          minLength={20}
          maxLength={10000}
          defaultValue={defaults?.body ?? ""}
          className={textareaClass}
          placeholder="What is the context, what have you tried, and what would help?"
        />
      </Field>
      <Field
        label="Resource link"
        htmlFor="discussion-resource"
        hint="Optional. A single public http:// or https:// link relevant to the post."
      >
        <input
          id="discussion-resource"
          name="resourceUrl"
          type="url"
          maxLength={500}
          defaultValue={defaults?.resourceUrl ?? ""}
          className={inputClass}
          placeholder="https://"
        />
      </Field>
      <p className="rounded-lg border border-ink-200 bg-surface-50 p-3 text-xs leading-relaxed text-ink-600">
        By posting, you agree to the community guidelines. Moderators can remove content that
        breaks them, and moderation decisions are recorded in a history. You can edit your own
        posts later.
      </p>
    </ActionForm>
  );
}
