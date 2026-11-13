import { ContentListPage } from "@/components/admin/content-list-page";

export const metadata = { title: "Articles" };

export default function ArticlesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <ContentListPage
      type="ARTICLE"
      title="Articles"
      description="News, explainers, and practical articles for nonprofit leaders."
      basePath="/admin/articles"
      searchParams={searchParams}
    />
  );
}
