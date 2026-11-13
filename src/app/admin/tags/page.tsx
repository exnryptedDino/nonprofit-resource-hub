import { redirect } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ActionForm, SubmitButton } from "@/components/admin/action-form";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { Notice } from "@/components/admin/notice";
import { Field, inputClass } from "@/components/admin/form-fields";
import { formatNumber } from "@/lib/format";
import { can } from "@/lib/permissions";
import {
  createTagAction,
  deleteTagAction,
  updateTagAction,
} from "@/server/actions/taxonomy";
import { requireAdmin } from "@/server/auth";
import { listTags } from "@/server/taxonomy";

export const metadata = { title: "Tags" };

export default async function TagsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string; error?: string }>;
}) {
  const user = await requireAdmin();
  if (!can(user.role, "taxonomy.manage")) redirect("/admin");

  const sp = await searchParams;
  const tags = await listTags();

  return (
    <div>
      <AdminPageHeader
        eyebrow="Organize"
        title="Tags"
        description="Tags describe cross-cutting topics. Editors assign them inside the content editor."
      />

      <Notice error={sp.error} success={sp.deleted ? "Tag deleted." : sp.saved ? "Tag updated." : undefined} />

      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <section className="h-fit rounded-xl border border-ink-200 bg-white p-5 shadow-card">
          <h2 className="text-base font-semibold text-navy-900">Add a tag</h2>
          <ActionForm action={createTagAction} submitLabel="Create tag" className="mt-4 space-y-4">
            <Field label="Name" htmlFor="name" required>
              <input id="name" name="name" required maxLength={60} className={inputClass} />
            </Field>
            <Field label="Slug" htmlFor="slug" hint="Optional. Generated from the name.">
              <input id="slug" name="slug" className={`${inputClass} font-mono text-[13px]`} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" />
            </Field>
          </ActionForm>
        </section>

        <section className="rounded-xl border border-ink-200 bg-white shadow-card">
          <div className="border-b border-ink-200 px-5 py-4">
            <h2 className="text-base font-semibold text-navy-900">All tags</h2>
            <p className="mt-0.5 text-xs text-ink-600">{tags.length} tag(s)</p>
          </div>
          {tags.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-ink-600">No tags yet. Create one on the left.</p>
          ) : (
            <ul className="divide-y divide-ink-200">
              {tags.map((tag) => (
                <li key={tag.id} className="flex flex-wrap items-end gap-3 px-5 py-4">
                  <form action={updateTagAction} className="flex flex-wrap items-end gap-3">
                    <input type="hidden" name="id" value={tag.id} />
                    <div className="min-w-[160px]">
                      <label htmlFor={`name-${tag.id}`} className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-600">Name</label>
                      <input id={`name-${tag.id}`} name="name" defaultValue={tag.name} required maxLength={60} className={`${inputClass} mt-1`} />
                    </div>
                    <div className="w-44">
                      <label htmlFor={`slug-${tag.id}`} className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-600">Slug</label>
                      <input id={`slug-${tag.id}`} name="slug" defaultValue={tag.slug} className={`${inputClass} mt-1 font-mono text-[13px]`} />
                    </div>
                    <div className="flex items-center gap-2 pb-0.5">
                      <SubmitButton>Save</SubmitButton>
                      <span className="text-[11px] text-ink-600">{formatNumber(tag._count.content)} item(s)</span>
                    </div>
                  </form>
                  <form action={deleteTagAction}>
                    <input type="hidden" name="id" value={tag.id} />
                    <ConfirmSubmit message={`Delete tag “${tag.name}”?`} variant="quiet">Delete</ConfirmSubmit>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
