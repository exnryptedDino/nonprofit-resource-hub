import { DownloadListPage } from "@/components/admin/download-list-page";

export const metadata = { title: "Templates" };

export default function TemplatesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; saved?: string; deleted?: string; error?: string }>;
}) {
  return (
    <DownloadListPage
      kind="TEMPLATE"
      title="Templates"
      description="Reusable documents such as bylaws, budgets, and board policies."
      basePath="/admin/templates"
      searchParams={searchParams}
    />
  );
}
