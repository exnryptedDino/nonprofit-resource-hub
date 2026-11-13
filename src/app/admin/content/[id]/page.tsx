import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, History } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ContentForm } from "@/components/admin/content-form";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { Notice } from "@/components/admin/notice";
import { CONTENT_ROUTES } from "@/lib/content-routes";
import { toDateInput, toDateTimeLocal } from "@/lib/format";
import { assignableStatuses, can } from "@/lib/permissions";
import { deleteContentAction } from "@/server/actions/content";
import { requireAdmin } from "@/server/auth";
import { getContent } from "@/server/content";
import { getEditorOptions } from "@/server/editor-data";
import { NotFoundError } from "@/server/errors";

export const metadata = { title: "Edit content" };

export default async function EditContentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string | string[] }>;
}) {
  const user = await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;

  let content;
  try {
    content = await getContent(user, id);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }

  const isContributor = !can(user.role, "content.edit.any");
  if (isContributor && !["DRAFT", "IN_REVIEW"].includes(content.status)) {
    return (
      <div>
        <AdminPageHeader
          title={content.title}
          description="This item has moved beyond the editing stage."
        />
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm leading-relaxed text-ink-700">
          <p className="font-semibold text-navy-900">
            Contributors can only edit their own drafts and items in review.
          </p>
          <p className="mt-2">
            This item is currently {content.status.toLowerCase()}. An editor or
            content manager can make further changes.
          </p>
          <div className="mt-4 flex gap-2">
            <Link
              href={`/admin/content/${content.id}/preview`}
              className="rounded-lg bg-navy-900 px-3 py-2 text-xs font-semibold text-white"
            >
              Open preview
            </Link>
            <Link
              href={CONTENT_ROUTES[content.type]}
              className="rounded-lg border border-ink-300 bg-white px-3 py-2 text-xs font-semibold text-navy-900"
            >
              Back to list
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const options = await getEditorOptions();
  const listPath = CONTENT_ROUTES[content.type];
  const saved = typeof sp.saved === "string" ? sp.saved : "";

  return (
    <div>
      <AdminPageHeader
        eyebrow={`${content.type.replaceAll("_", " ").toLowerCase()}`}
        title={content.title}
        description="Changes are versioned. Use the preview to check the rendered result before publishing."
        actions={
          <>
            <Link
              href={`/admin/content/${content.id}/preview`}
              className="inline-flex h-9 items-center rounded-lg border border-ink-300 bg-white px-3 text-xs font-semibold text-navy-900 hover:bg-ink-100"
            >
              Preview
            </Link>
            <Link
              href={`/admin/content/${content.id}/history`}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-ink-300 bg-white px-3 text-xs font-semibold text-navy-900 hover:bg-ink-100"
            >
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              History
            </Link>
            {content.status === "PUBLISHED" ? (
              <Link
                href={`/library/${content.slug}`}
                target="_blank"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-navy-900 px-3 text-xs font-semibold text-white hover:bg-navy-800"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                View live
              </Link>
            ) : null}
          </>
        }
      />

      <Notice success={saved ? "Changes saved." : undefined} />

      <ContentForm
        initial={{
          id: content.id,
          type: content.type,
          title: content.title,
          slug: content.slug,
          summary: content.summary,
          body: content.body,
          status: content.status,
          categoryId: content.categoryId ?? "",
          tagIds: content.tags.map((entry) => entry.tagId),
          featuredImageId: content.featuredImageId ?? "",
          seoTitle: content.seoTitle ?? "",
          seoDescription: content.seoDescription ?? "",
          stateCode: content.stateCode ?? "",
          sources: content.sources ?? "",
          scheduledFor: toDateTimeLocal(content.scheduledFor),
          publishedAt: toDateTimeLocal(content.publishedAt),
          lastReviewedAt: toDateInput(content.lastReviewedAt),
        }}
        allowedStatuses={assignableStatuses(user.role)}
        canPublish={can(user.role, "content.publish")}
        authorName={content.author.name}
        categories={options.categories}
        tags={options.tags}
        media={options.media}
        listPath={listPath}
      />

      {can(user.role, "content.delete") ? (
        <div className="mt-8 rounded-xl border border-red-200 bg-red-50/50 p-5">
          <h2 className="text-sm font-semibold text-navy-900">Delete this content</h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-ink-600">
            Deletion removes the item from all administrative and public lists.
            The record is retained in the database and the audit log, but it is
            not recoverable from the interface.
          </p>
          <form action={deleteContentAction} className="mt-3">
            <input type="hidden" name="id" value={content.id} />
            <input type="hidden" name="returnTo" value={listPath} />
            <ConfirmSubmit message={`Delete “${content.title}”? It will disappear from the library.`}>
              Delete content
            </ConfirmSubmit>
          </form>
        </div>
      ) : null}
    </div>
  );
}
