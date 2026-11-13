import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ContentForm } from "@/components/admin/content-form";
import {
  CONTENT_TYPES,
  CONTENT_TYPE_LABELS,
  type ContentTypeValue,
} from "@/lib/cms-schemas";
import { assignableStatuses, can } from "@/lib/permissions";
import { requireAdmin } from "@/server/auth";
import { getEditorOptions } from "@/server/editor-data";

export const metadata = { title: "New content" };

const ROUTES: Record<ContentTypeValue, string> = {
  ARTICLE: "/admin/articles",
  GUIDE: "/admin/guides",
  TUTORIAL: "/admin/tutorials",
  RESOURCE_PAGE: "/admin/resource-pages",
  STATE_RESOURCE: "/admin/state-resources",
  ANNOUNCEMENT: "/admin/announcements",
};

export default async function NewContentPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string | string[] }>;
}) {
  const user = await requireAdmin();
  if (!can(user.role, "content.create")) redirect("/admin");

  const params = await searchParams;
  const requested = typeof params.type === "string" ? params.type : "ARTICLE";
  const type = CONTENT_TYPES.includes(requested as ContentTypeValue)
    ? (requested as ContentTypeValue)
    : "ARTICLE";

  const options = await getEditorOptions();
  const listPath = ROUTES[type];

  return (
    <div>
      <AdminPageHeader
        eyebrow="Content"
        title={`New ${CONTENT_TYPE_LABELS[type].toLowerCase()}`}
        description="Save a draft first. Publishing is a separate permission and is checked on the server."
        actions={
          <Link
            href={listPath}
            className="text-xs font-semibold text-green-800 hover:underline"
          >
            Back to {CONTENT_TYPE_LABELS[type].toLowerCase()} list
          </Link>
        }
      />

      <ContentForm
        initial={{
          id: "",
          type,
          title: "",
          slug: "",
          summary: "",
          body: "",
          status: "DRAFT",
          categoryId: "",
          tagIds: [],
          featuredImageId: "",
          seoTitle: "",
          seoDescription: "",
          stateCode: "",
          sources: "",
          scheduledFor: "",
          publishedAt: "",
          lastReviewedAt: "",
        }}
        allowedStatuses={assignableStatuses(user.role)}
        canPublish={can(user.role, "content.publish")}
        authorName={user.name}
        categories={options.categories}
        tags={options.tags}
        media={options.media}
        listPath={listPath}
      />
    </div>
  );
}
