import { ContentListPage } from "@/components/admin/content-list-page";

export const metadata = { title: "Resource pages" };

export default function ResourcePagesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <ContentListPage
      type="RESOURCE_PAGE"
      title="Resource pages"
      description="Reference pages that explain a topic, process, or requirement."
      basePath="/admin/resource-pages"
      searchParams={searchParams}
    />
  );
}
