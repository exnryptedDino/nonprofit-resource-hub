import { DownloadListPage } from "@/components/admin/download-list-page";

export const metadata = { title: "Downloads" };

export default function DownloadsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; saved?: string; deleted?: string; error?: string }>;
}) {
  return (
    <DownloadListPage
      kind="DOWNLOAD"
      title="Downloads"
      description="Reports, checklists, and reference documents with real download counts."
      basePath="/admin/downloads"
      searchParams={searchParams}
    />
  );
}
