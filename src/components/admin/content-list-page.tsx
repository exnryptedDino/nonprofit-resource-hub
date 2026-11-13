import Link from "next/link";
import { Eye, Plus, Search } from "lucide-react";
import type { ContentType } from "@prisma/client";
import { AdminPageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { Notice } from "@/components/admin/notice";
import { StatusBadge } from "@/components/admin/status-badge";
import { SubmitButton } from "@/components/admin/action-form";
import { Button } from "@/components/ui/button";
import {
  CONTENT_STATUS_LABELS,
  CONTENT_TYPE_LABELS,
  type ContentStatusValue,
} from "@/lib/cms-schemas";
import { formatDateTime } from "@/lib/format";
import { can } from "@/lib/permissions";
import { bulkPublishAction } from "@/server/actions/content";
import { requireAdmin } from "@/server/auth";
import { listContent } from "@/server/content";
import { listCategories } from "@/server/taxonomy";
import { inputClass, selectClass } from "@/components/admin/form-fields";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return typeof value === "string" ? value : "";
}

function pageHref(
  basePath: string,
  params: { q: string; status: string; category: string; page: number },
): string {
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.status) query.set("status", params.status);
  if (params.category) query.set("category", params.category);
  if (params.page > 1) query.set("page", String(params.page));
  const suffix = query.toString();
  return suffix ? `${basePath}?${suffix}` : basePath;
}

const FILTER_STATUSES: ContentStatusValue[] = [
  "DRAFT",
  "IN_REVIEW",
  "APPROVED",
  "PUBLISHED",
  "ARCHIVED",
];

export async function ContentListPage({
  type,
  title,
  description,
  basePath,
  searchParams,
}: {
  type: ContentType;
  title: string;
  description: string;
  basePath: string;
  searchParams: SearchParams;
}) {
  const user = await requireAdmin();
  const sp = await searchParams;
  const q = first(sp.q).trim();
  const statusParam = first(sp.status);
  const categoryId = first(sp.category);
  const page = Math.max(1, Number.parseInt(first(sp.page), 10) || 1);

  const status =
    statusParam === "SCHEDULED" ||
    FILTER_STATUSES.includes(statusParam as ContentStatusValue)
      ? (statusParam as ContentStatusValue | "SCHEDULED")
      : undefined;

  const [data, categories] = await Promise.all([
    listContent(user, {
      type,
      q,
      status,
      categoryId: categoryId || undefined,
      page,
    }),
    listCategories(),
  ]);

  const canPublish = can(user.role, "content.publish");
  const canCreate = can(user.role, "content.create");
  const error = first(sp.error);
  const deleted = first(sp.deleted);
  const saved = first(sp.saved);
  const bulk = first(sp.bulk);
  const skipped = first(sp.skipped);

  return (
    <div>
      <AdminPageHeader
        eyebrow="Content"
        title={title}
        description={description}
        actions={
          canCreate ? (
            <Button href={`/admin/content/new?type=${type}`}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              New {CONTENT_TYPE_LABELS[type].toLowerCase()}
            </Button>
          ) : undefined
        }
      />

      <Notice
        error={error}
        success={
          deleted
            ? "Content deleted. It is excluded from public and administrative lists."
            : saved
              ? "Changes saved."
              : bulk
                ? `${bulk} item(s) published${skipped && skipped !== "0" ? `; ${skipped} skipped because they were ineligible or incomplete` : ""}.`
                : undefined
        }
      />

      <form
        method="get"
        action={basePath}
        className="mb-5 grid gap-3 rounded-xl border border-ink-200 bg-white p-4 shadow-card sm:grid-cols-[1fr_170px_200px_auto]"
      >
        <div className="relative">
          <label htmlFor="q" className="sr-only">
            Search {title.toLowerCase()}
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-600"
            aria-hidden="true"
          />
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Search title, summary, or slug"
            className={`${inputClass} pl-9`}
          />
        </div>
        <div>
          <label htmlFor="status" className="sr-only">
            Status
          </label>
          <select id="status" name="status" defaultValue={statusParam} className={selectClass}>
            <option value="">All statuses</option>
            {FILTER_STATUSES.map((value) => (
              <option key={value} value={value}>
                {CONTENT_STATUS_LABELS[value]}
              </option>
            ))}
            <option value="SCHEDULED">Scheduled</option>
          </select>
        </div>
        <div>
          <label htmlFor="category" className="sr-only">
            Category
          </label>
          <select id="category" name="category" defaultValue={categoryId} className={selectClass}>
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-800"
        >
          Filter
        </button>
      </form>

      {data.items.length === 0 ? (
        <EmptyState
          title={q || status || categoryId ? "No matching content" : "Nothing here yet"}
          description={
            q || status || categoryId
              ? "Adjust the filters or search term to see other items."
              : `Create the first ${CONTENT_TYPE_LABELS[type].toLowerCase()}. Every save is versioned and only authorized roles can publish.`
          }
          action={
            canCreate ? (
              <Button href={`/admin/content/new?type=${type}`}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                New {CONTENT_TYPE_LABELS[type].toLowerCase()}
              </Button>
            ) : undefined
          }
        />
      ) : (
        <form action={bulkPublishAction}>
          <input type="hidden" name="returnTo" value={basePath} />
          <div className="overflow-hidden rounded-xl border border-ink-200 bg-white shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-200 px-4 py-3">
              <p className="text-xs text-ink-600">
                Showing <span className="font-semibold text-navy-900">{data.items.length}</span> of{" "}
                <span className="font-semibold text-navy-900">{data.total}</span> item(s)
                {canPublish ? " · Select eligible items to publish in bulk" : ""}
              </p>
              {canPublish ? (
                <SubmitButton pendingLabel="Publishing…" variant="secondary">
                  Publish selected
                </SubmitButton>
              ) : null}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-ink-200 bg-surface-50 text-[11px] uppercase tracking-[0.1em] text-ink-600">
                  <tr>
                    {canPublish ? <th className="w-10 px-4 py-2.5"><span className="sr-only">Select</span></th> : null}
                    <th className="px-4 py-2.5 font-semibold">Title</th>
                    <th className="px-3 py-2.5 font-semibold">Category</th>
                    <th className="px-3 py-2.5 font-semibold">Status</th>
                    <th className="px-3 py-2.5 font-semibold">Updated</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-200">
                  {data.items.map((item) => {
                    const eligible = ["DRAFT", "IN_REVIEW", "APPROVED"].includes(item.status);
                    return (
                      <tr key={item.id} className="align-top hover:bg-surface-50">
                        {canPublish ? (
                          <td className="px-4 py-3">
                            {eligible ? (
                              <input
                                type="checkbox"
                                name="ids"
                                value={item.id}
                                aria-label={`Select ${item.title}`}
                                className="mt-1 h-4 w-4 rounded border-ink-300 text-green-700 focus:ring-green-700"
                              />
                            ) : (
                              <span className="block text-center text-ink-300">—</span>
                            )}
                          </td>
                        ) : null}
                        <td className="max-w-[340px] px-4 py-3">
                          <Link
                            href={`/admin/content/${item.id}`}
                            className="font-semibold text-navy-900 hover:text-green-800 hover:underline"
                          >
                            {item.title}
                          </Link>
                          <p className="mt-0.5 truncate font-mono text-[11px] text-ink-600">
                            /{item.slug}
                          </p>
                          <p className="mt-1 text-[11px] text-ink-600">
                            By {item.author.name}
                            {item.stateCode ? ` · ${item.stateCode}` : ""}
                          </p>
                        </td>
                        <td className="px-3 py-3 text-xs text-ink-700">
                          {item.category?.name ?? "Uncategorized"}
                        </td>
                        <td className="px-3 py-3">
                          <StatusBadge status={item.status} scheduledFor={item.scheduledFor} />
                        </td>
                        <td className="px-3 py-3 text-xs text-ink-600">
                          {formatDateTime(item.updatedAt)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            {item.status === "PUBLISHED" ? (
                              <Link
                                href={`/library/${item.slug}`}
                                className="inline-flex h-8 items-center gap-1 rounded-md border border-ink-300 px-2 text-[11px] font-semibold text-ink-700 hover:bg-ink-100"
                                target="_blank"
                              >
                                <Eye className="h-3 w-3" aria-hidden="true" />
                                View
                              </Link>
                            ) : null}
                            <Link
                              href={`/admin/content/${item.id}`}
                              className="inline-flex h-8 items-center rounded-md bg-navy-900 px-2.5 text-[11px] font-semibold text-white hover:bg-navy-800"
                            >
                              Edit
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </form>
      )}

      {data.totalPages > 1 ? (
        <nav className="mt-5 flex items-center justify-between text-sm" aria-label="Pagination">
          <p className="text-xs text-ink-600">
            Page {data.page} of {data.totalPages}
          </p>
          <div className="flex gap-2">
            {data.page > 1 ? (
              <Link
                href={pageHref(basePath, { q, status: statusParam, category: categoryId, page: data.page - 1 })}
                className="rounded-lg border border-ink-300 bg-white px-3 py-2 text-xs font-semibold text-navy-900 hover:bg-ink-100"
              >
                Previous
              </Link>
            ) : null}
            {data.page < data.totalPages ? (
              <Link
                href={pageHref(basePath, { q, status: statusParam, category: categoryId, page: data.page + 1 })}
                className="rounded-lg border border-ink-300 bg-white px-3 py-2 text-xs font-semibold text-navy-900 hover:bg-ink-100"
              >
                Next
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </div>
  );
}
