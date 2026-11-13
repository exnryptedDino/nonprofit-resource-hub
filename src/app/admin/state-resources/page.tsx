import { ContentListPage } from "@/components/admin/content-list-page";

export const metadata = { title: "State resources" };

export default function StateResourcesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <ContentListPage
      type="STATE_RESOURCE"
      title="State resources"
      description="State-specific filing, registration, and compliance resources."
      basePath="/admin/state-resources"
      searchParams={searchParams}
    />
  );
}
