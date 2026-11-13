import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Download, FileText, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { GuideCard } from "@/components/library/guide-card";
import { pageMetadata } from "@/lib/seo";
import { prisma } from "@/lib/prisma";
import { listPublishedContent, publishDueContent } from "@/server/content";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "Nonprofit knowledge center",
  description:
    "Practical, sourced guides for starting, governing, funding, and growing a nonprofit, organized across the full organizational lifecycle.",
  path: "/library",
});

export default async function PublishedLibraryPage() {
  await publishDueContent();
  const [items, categories, downloads] = await Promise.all([
    listPublishedContent({ limit: 100 }),
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, slug: true, description: true },
    }),
    prisma.downloadAsset.count({
      where: { status: "PUBLISHED", publishedAt: { lte: new Date() } },
    }),
  ]);

  const grouped = categories
    .map((category) => ({
      ...category,
      items: items.filter((item) => item.categoryId === category.id),
    }))
    .filter((category) => category.items.length > 0);

  const uncategorized = items.filter((item) => !item.categoryId);
  const total = items.length;

  return (
    <>
      <PageHero
        eyebrow="Nonprofit knowledge center"
        title="Guidance for every stage of the nonprofit lifecycle"
        description="Start with the stage you are in. Each guide explains the decision, the practical steps, the common mistakes, and the official sources to verify before you act."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Knowledge center" }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="#categories" variant="light">
            Browse the seven categories
          </Button>
          {downloads > 0 ? (
            <Button href="/library/downloads" variant="outlineLight">
              <Download className="h-4 w-4" aria-hidden="true" />
              Downloads ({downloads})
            </Button>
          ) : null}
        </div>
      </PageHero>

      <section id="categories" className="scroll-mt-24 border-b border-ink-200 bg-surface-50 py-8">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-green-800">
                <Layers className="h-4 w-4" aria-hidden="true" />
                Browse by category
              </p>
              <p className="mt-2 text-sm text-ink-600">
                {total} published guide{total === 1 ? "" : "s"} across the nonprofit lifecycle.
              </p>
            </div>
            <Link
              href="/resources"
              className="text-sm font-semibold text-green-800 underline-offset-4 hover:underline"
            >
              Looking for the introductory resource library?
            </Link>
          </div>

          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {grouped.map((category) => (
              <li key={category.id}>
                <Link
                  href={`/library/category/${category.slug}`}
                  className="group flex h-full flex-col rounded-xl border border-ink-200 bg-white p-4 transition-colors hover:border-green-600/45"
                >
                  <span className="text-sm font-semibold text-navy-900 group-hover:text-green-800">
                    {category.name}
                  </span>
                  <span className="mt-1 text-xs text-ink-600">
                    {category.items.length} guide{category.items.length === 1 ? "" : "s"}
                  </span>
                  <ArrowRight
                    className="mt-3 h-4 w-4 text-green-700"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container>
          {items.length === 0 ? (
            <div className="rounded-xl border border-ink-200 bg-surface-50 px-6 py-12 text-center">
              <FileText className="mx-auto h-8 w-8 text-ink-300" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-semibold text-navy-900">
                No CMS-published content yet
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-ink-600">
                Import the Phase 3 knowledge center content or publish a guide from the
                editorial dashboard. The introductory resource library remains available.
              </p>
              <div className="mt-5 flex justify-center">
                <Button href="/resources">Open the resource library</Button>
              </div>
            </div>
          ) : (
            <div className="space-y-12">
              {grouped.map((category) => (
                <section
                  key={category.id}
                  id={category.slug}
                  className="scroll-mt-24 border-t border-ink-200 pt-10 first:border-t-0 first:pt-0"
                >
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-semibold tracking-[-0.02em] text-navy-950">
                        {category.name}
                      </h2>
                      {category.description ? (
                        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-600">
                          {category.description}
                        </p>
                      ) : null}
                    </div>
                    <Link
                      href={`/library/category/${category.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-800 hover:underline"
                    >
                      View category
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>

                  <ul className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {category.items.map((item) => (
                      <li key={item.id}>
                        <GuideCard item={item} />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}

              {uncategorized.length > 0 ? (
                <section className="border-t border-ink-200 pt-10">
                  <h2 className="text-2xl font-semibold tracking-[-0.02em] text-navy-950">
                    More guidance
                  </h2>
                  <ul className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {uncategorized.map((item) => (
                      <li key={item.id}>
                        <GuideCard item={item} />
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
