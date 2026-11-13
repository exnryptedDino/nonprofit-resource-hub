import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { GuideCard } from "@/components/library/guide-card";
import { pageMetadata } from "@/lib/seo";
import { prisma } from "@/lib/prisma";
import { listPublishedContent, publishDueContent } from "@/server/content";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await prisma.category.findUnique({
    where: { slug },
    select: { name: true, description: true },
  });

  if (!category) return { title: "Category not found" };

  return pageMetadata({
    title: `${category.name} guides`,
    description:
      category.description ??
      `Practical, sourced guides on ${category.name.toLowerCase()} for nonprofit leaders.`,
    path: `/library/category/${slug}`,
  });
}

export default async function LibraryCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await publishDueContent();

  const [category, categories] = await Promise.all([
    prisma.category.findUnique({ where: { slug } }),
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { name: true, slug: true },
    }),
  ]);

  if (!category) notFound();

  const items = await listPublishedContent({ categorySlug: slug, limit: 100 });

  return (
    <>
      <PageHero
        eyebrow="Knowledge center"
        title={category.name}
        description={
          category.description ??
          `Practical, sourced guidance on ${category.name.toLowerCase()}.`
        }
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Knowledge center", href: "/library" },
          { label: category.name },
        ]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="/library" variant="light">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All categories
          </Button>
          <span className="inline-flex items-center text-sm text-navy-100">
            {items.length} published guide{items.length === 1 ? "" : "s"}
          </span>
        </div>
      </PageHero>

      <section className="border-b border-ink-200 bg-surface-50 py-5">
        <Container>
          <nav aria-label="Knowledge center categories">
            <ul className="flex flex-wrap gap-2">
              {categories.map((entry) => (
                <li key={entry.slug}>
                  <Link
                    href={`/library/category/${entry.slug}`}
                    aria-current={entry.slug === slug ? "page" : undefined}
                    className={
                      entry.slug === slug
                        ? "inline-flex rounded-full bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white"
                        : "inline-flex rounded-full border border-ink-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-700 transition-colors hover:border-green-600/45 hover:text-green-800"
                    }
                  >
                    {entry.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container>
          {items.length === 0 ? (
            <div className="rounded-xl border border-ink-200 bg-surface-50 px-6 py-12 text-center">
              <FileText className="mx-auto h-8 w-8 text-ink-300" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-semibold text-navy-900">
                No published guides in this category yet
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-ink-600">
                New guides appear here after they pass editorial review and are published.
              </p>
              <div className="mt-5 flex justify-center">
                <Button href="/library">Browse the knowledge center</Button>
              </div>
            </div>
          ) : (
            <>
              <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {items.map((item) => (
                  <li key={item.id}>
                    <GuideCard item={item} />
                  </li>
                ))}
              </ul>
              <div className="mt-10 border-t border-ink-200 pt-6">
                <Link
                  href="/library"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-800 hover:underline"
                >
                  Back to all categories
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </>
          )}
        </Container>
      </section>
    </>
  );
}
