import { ContentListPage } from "@/components/admin/content-list-page";

export const metadata = { title: "Announcements" };

export default function AnnouncementsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <ContentListPage
      type="ANNOUNCEMENT"
      title="Announcements"
      description="Time-sensitive updates about the platform, deadlines, or policy changes."
      basePath="/admin/announcements"
      searchParams={searchParams}
    />
  );
}
