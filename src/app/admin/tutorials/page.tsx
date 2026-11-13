import { ContentListPage } from "@/components/admin/content-list-page";

export const metadata = { title: "Tutorials" };

export default function TutorialsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <ContentListPage
      type="TUTORIAL"
      title="Tutorials"
      description="Step-by-step walkthroughs for specific tasks and tools."
      basePath="/admin/tutorials"
      searchParams={searchParams}
    />
  );
}
