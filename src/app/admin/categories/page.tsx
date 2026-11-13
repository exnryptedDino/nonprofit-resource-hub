import { redirect } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ActionForm, SubmitButton } from "@/components/admin/action-form";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { Notice } from "@/components/admin/notice";
import { Field, inputClass, textareaClass } from "@/components/admin/form-fields";
import { formatNumber } from "@/lib/format";
import { can } from "@/lib/permissions";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/server/actions/taxonomy";
import { requireAdmin } from "@/server/auth";
import { listCategories } from "@/server/taxonomy";

export const metadata = { title: "Categories" };

export default async function CategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string; error?: string }>;
}) {
  const user = await requireAdmin();
  if (!can(user.role, "taxonomy.manage")) redirect("/admin");

  const sp = await searchParams;
  const categories = await listCategories();

  return (
    <div>
      <AdminPageHeader
        eyebrow="Organize"
        title="Categories"
        description="Categories group content across every type. Deleting a category is blocked while content still uses it."
      />

      <Notice error={sp.error} success={sp.deleted ? "Category deleted." : sp.saved ? "Category updated." : undefined} />

      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <section className="h-fit rounded-xl border border-ink-200 bg-white p-5 shadow-card">
          <h2 className="text-base font-semibold text-navy-900">Add a category</h2>
          <ActionForm action={createCategoryAction} submitLabel="Create category" className="mt-4 space-y-4">
            <Field label="Name" htmlFor="name" required>
              <input id="name" name="name" required maxLength={80} className={inputClass} />
            </Field>
            <Field label="Slug" htmlFor="slug" hint="Optional. Generated from the name.">
              <input id="slug" name="slug" className={`${inputClass} font-mono text-[13px]`} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" />
            </Field>
            <Field label="Description" htmlFor="description">
              <textarea id="description" name="description" rows={3} maxLength={400} className={textareaClass} />
            </Field>
            <Field label="Sort order" htmlFor="sortOrder" hint="Lower numbers appear first.">
              <input id="sortOrder" name="sortOrder" type="number" min={0} max={999} defaultValue={0} className={inputClass} />
            </Field>
          </ActionForm>
        </section>

        <section className="rounded-xl border border-ink-200 bg-white shadow-card">
          <div className="border-b border-ink-200 px-5 py-4">
            <h2 className="text-base font-semibold text-navy-900">All categories</h2>
            <p className="mt-0.5 text-xs text-ink-600">{categories.length} categor{categories.length === 1 ? "y" : "ies"}</p>
          </div>
          {categories.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-ink-600">No categories yet. Create one on the left.</p>
          ) : (
            <ul className="divide-y divide-ink-200">
              {categories.map((category) => (
                <li key={category.id} className="px-5 py-4">
                  <form action={updateCategoryAction} className="flex flex-wrap items-end gap-3">
                    <input type="hidden" name="id" value={category.id} />
                    <div className="min-w-[160px] flex-1">
                      <label htmlFor={`name-${category.id}`} className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-600">Name</label>
                      <input id={`name-${category.id}`} name="name" defaultValue={category.name} required maxLength={80} className={`${inputClass} mt-1`} />
                    </div>
                    <div className="w-40">
                      <label htmlFor={`slug-${category.id}`} className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-600">Slug</label>
                      <input id={`slug-${category.id}`} name="slug" defaultValue={category.slug} className={`${inputClass} mt-1 font-mono text-[13px]`} />
                    </div>
                    <div className="w-24">
                      <label htmlFor={`sort-${category.id}`} className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-600">Order</label>
                      <input id={`sort-${category.id}`} name="sortOrder" type="number" min={0} max={999} defaultValue={category.sortOrder} className={`${inputClass} mt-1`} />
                    </div>
                    <input type="hidden" name="description" value={category.description ?? ""} />
                    <div className="flex items-center gap-2 pb-0.5">
                      <SubmitButton>Save</SubmitButton>
                      <span className="text-[11px] text-ink-600">{formatNumber(category._count.content)} item(s)</span>
                    </div>
                  </form>
                  <form action={deleteCategoryAction} className="mt-2">
                    <input type="hidden" name="id" value={category.id} />
                    <ConfirmSubmit message={`Delete category “${category.name}”?`} variant="quiet">Delete</ConfirmSubmit>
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
