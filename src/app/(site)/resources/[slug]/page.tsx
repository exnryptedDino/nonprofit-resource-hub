import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { Container } from "@/components/ui/container";
import { DisclaimerNotice, InDevelopmentNotice } from "@/components/ui/notices";
import { PageHero } from "@/components/ui/page-hero";
import { categories, getCategory } from "@/content/categories";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return categories.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);

  if (!category) return {};

  return pageMetadata({
    title: category.title,
    description: category.heroDescription,
    path: `/resources/${category.slug}`,
  });
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = getCategory(slug);

  if (!category) notFound();

  const related = category.related
    .map((relatedSlug) => getCategory(relatedSlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <>
      <PageHero
        eyebrow="Resource guide"
        title={category.title}
        description={category.heroDescription}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Resource Library", href: "/resources" },
          { label: category.title },
        ]}
      />

      <section className="py-12 sm:py-16">
        <Container className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16">
          <article>
            <div className="prose-hub max-w-none">
              {category.intro.map((paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ))}

              {category.sections.map((section) => (
                <section key={section.heading}>
                  <h2>{section.heading}</h2>
                  {section.body.map((paragraph) => (
                    <p key={paragraph.slice(0, 40)}>{paragraph}</p>
                  ))}
                  {section.bullets ? (
                    <ul className="mt-4">
                      {section.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}
            </div>

            <div className="mt-10 space-y-4">
              <InDevelopmentNotice>
                <p>
                  This guide is an introduction. Expanded sections, downloadable worksheets, and
                  state-specific detail are in development and will be added as they are reviewed.
                  Last reviewed {category.reviewed}.
                </p>
              </InDevelopmentNotice>
              <DisclaimerNotice />
            </div>
          </article>

          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-xl border border-ink-200 bg-surface-50 p-5">
              <h2 className="text-sm font-semibold text-navy-900">First steps</h2>
              <ul className="mt-3.5 space-y-2.5">
                {category.checklist.map((item) => (
                  <li key={item} className="flex gap-2.5 text-[13px] leading-relaxed text-ink-700">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {related.length > 0 ? (
              <div className="rounded-xl border border-ink-200 bg-white p-5">
                <h2 className="text-sm font-semibold text-navy-900">Related guides</h2>
                <ul className="mt-3 space-y-1">
                  {related.map((item) => (
                    <li key={item.slug}>
                      <Link
                        href={`/resources/${item.slug}`}
                        className="group flex items-start justify-between gap-2 rounded-md px-2 py-2 text-[13px] font-medium text-ink-700 transition-colors hover:bg-surface-50 hover:text-green-800"
                      >
                        {item.title}
                        <ArrowRight
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-300 transition-transform group-hover:translate-x-0.5 group-hover:text-green-700"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="rounded-xl border border-ink-200 bg-white p-5">
              <h2 className="text-sm font-semibold text-navy-900">Keep exploring</h2>
              <div className="mt-3 space-y-2">
                <Link
                  href="/resources"
                  className="block rounded-md text-[13px] font-medium text-green-800 hover:underline"
                >
                  All resource guides
                </Link>
                <Link
                  href="/glossary"
                  className="block rounded-md text-[13px] font-medium text-green-800 hover:underline"
                >
                  Nonprofit glossary
                </Link>
                <Link
                  href="/search"
                  className="block rounded-md text-[13px] font-medium text-green-800 hover:underline"
                >
                  Search the library
                </Link>
              </div>
            </div>
          </aside>
        </Container>
      </section>

      <section className="border-t border-ink-200 bg-surface-50 py-12 sm:py-16">
        <Container>
          <h2 className="text-xl font-semibold tracking-[-0.015em] text-navy-900">
            Continue reading
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.slug}
                  href={`/resources/${item.slug}`}
                  className="group flex items-start gap-3.5 rounded-xl border border-ink-200 bg-white p-5 shadow-card transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-green-600/45 hover:shadow-lift"
                >
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-800 ring-1 ring-inset ring-green-100">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-navy-900">{item.title}</h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-ink-600">
                      {item.cardDescription}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>
    </>
  );
}
