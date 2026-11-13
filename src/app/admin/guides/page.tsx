import { ContentListPage } from "@/components/admin/content-list-page";

export const metadata = { title: "Guides" };

export default function GuidesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <ContentListPage
      type="GUIDE"
      title="Guides"
      description="Long-form operational guides organized by nonprofit function."
      basePath="/admin/guides"
      searchParams={searchParams}
    />
  );
}
