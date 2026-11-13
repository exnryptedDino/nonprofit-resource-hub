import type { ContentTypeValue } from "@/lib/cms-schemas";

export const CONTENT_ROUTES: Record<ContentTypeValue, string> = {
  ARTICLE: "/admin/articles",
  GUIDE: "/admin/guides",
  TUTORIAL: "/admin/tutorials",
  RESOURCE_PAGE: "/admin/resource-pages",
  STATE_RESOURCE: "/admin/state-resources",
  ANNOUNCEMENT: "/admin/announcements",
};
