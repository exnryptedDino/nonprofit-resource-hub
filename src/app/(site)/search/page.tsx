import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { SearchExplorer } from "@/components/search/search-explorer";
import { pageMetadata } from "@/lib/seo";
import { searchDocuments } from "@/lib/search-index";

export const metadata: Metadata = pageMetadata({
  title: "Search",
  description:
    "Search nonprofit guides, glossary terms, templates, and platform pages on Nonprofit Resource Hub.",
  path: "/search",
  noindex: true,
});

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const initialQuery = (rawQuery ?? "").slice(0, 120);

  return (
    <>
      <PageHero
        eyebrow="Search"
        title="Find the guidance you need"
        description="Search every published guide, glossary entry, template, and platform page. Results are limited to content that actually exists today."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Search" },
        ]}
      />
      <section className="py-12 sm:py-16">
        <Container>
          <SearchExplorer documents={searchDocuments} initialQuery={initialQuery} />
        </Container>
      </section>
    </>
  );
}
