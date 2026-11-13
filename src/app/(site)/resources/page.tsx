import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, FileText, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { categories } from "@/content/categories";
import { glossaryTerms } from "@/content/glossary";
import { templates } from "@/content/library";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Resource Library",
  description:
    "Guides, templates, worksheets, and glossary entries for starting, running, funding, and growing a nonprofit organization.",
  path: "/resources",
});

export default function ResourcesPage() {
  return (
    <>
      <PageHero
        eyebrow="Resource library"
        title="Everything we publish, in one place"
        description="Eleven introductory guides and a nonprofit glossary are available now. Templates, worksheets, and downloadable tools are in development and clearly labeled."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Resource Library" }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="/search" variant="light">
            <Search className="h-4 w-4" aria-hidden="true" />
            Search the library
          </Button>
          <Button href="/glossary" variant="outlineLight">
            Open the glossary
          </Button>
        </div>
      </PageHero>

      <section className="py-14 sm:py-16 lg:py-20">
        <Container>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-green-800">
                Available now
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-navy-900 sm:text-3xl">
                Introductory guides
              </h2>
              <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-600">
                Each guide explains the concepts, the sequence to follow, and the questions to ask.
                They are reviewed for general accuracy and marked with a review date.
              </p>
            </div>
            <p className="text-sm font-medium text-ink-600">{categories.length} guides</p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <Link
                  key={category.slug}
                  href={`/resources/${category.slug}`}
                  className="group flex flex-col rounded-xl border border-ink-200 bg-white p-5 shadow-card transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-green-600/45 hover:shadow-lift"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-green-800 ring-1 ring-inset ring-green-100">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <ArrowRight
                      className="h-4 w-4 text-ink-300 transition-transform group-hover:translate-x-0.5 group-hover:text-green-700"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-4 text-[15px] font-semibold text-navy-900">{category.title}</h3>
                  <p className="mt-1.5 flex-1 text-[13px] leading-relaxed text-ink-600">
                    {category.cardDescription}
                  </p>
                  <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.12em] text-ink-600">
                    Reviewed {category.reviewed}
                  </p>
                </Link>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-green-200 bg-green-50 px-5 py-4">
            <div>
              <p className="text-sm font-semibold text-navy-900">New from the editorial team</p>
              <p className="mt-0.5 text-[13px] leading-relaxed text-ink-600">
                Articles, tutorials, and state resources published through the content workflow.
              </p>
            </div>
            <Button href="/library" variant="outline">
              Open the published library
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Container>
      </section>

      <section className="border-y border-ink-200 bg-surface-50 py-14 sm:py-16 lg:py-20">
        <Container>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-green-800">
                Templates and worksheets
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-navy-900 sm:text-3xl">
                In development
              </h2>
              <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-600">
                These documents are being drafted, checked against current requirements, and
                reviewed before release. No download is available yet.
              </p>
            </div>
            <Badge variant="warning">{templates.length} planned</Badge>
          </div>

          <div className="mt-8 overflow-hidden rounded-xl border border-ink-200 bg-white">
            <div className="hidden grid-cols-[1.6fr_0.7fr_0.7fr_0.5fr] gap-4 border-b border-ink-200 bg-surface-50 px-5 py-3 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-600 md:grid">
              <span>Document</span>
              <span>Category</span>
              <span>Format</span>
              <span>Status</span>
            </div>
            <ul className="divide-y divide-ink-100">
              {templates.map((template) => (
                <li
                  key={template.name}
                  className="grid gap-1.5 px-5 py-4 md:grid-cols-[1.6fr_0.7fr_0.7fr_0.5fr] md:items-center md:gap-4"
                >
                  <div className="flex items-start gap-2.5">
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-ink-300" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-medium text-navy-900">{template.name}</p>
                      <p className="mt-0.5 text-[13px] leading-relaxed text-ink-600 md:hidden">
                        {template.description}
                      </p>
                    </div>
                  </div>
                  <span className="text-[13px] text-ink-600">{template.category}</span>
                  <span className="text-[13px] text-ink-600">{template.format}</span>
                  <Badge variant="warning" className="w-fit">
                    {template.status}
                  </Badge>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section className="py-14 sm:py-16">
        <Container className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-ink-200 bg-white p-6 shadow-card sm:p-7">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] bg-navy-50 text-navy-800 ring-1 ring-inset ring-navy-100">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-navy-900">Nonprofit glossary</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">
              {glossaryTerms.length} plain-language definitions covering formation, governance,
              finance, funding, and operations.
            </p>
            <Link
              href="/glossary"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-green-800 hover:text-green-900"
            >
              Open the glossary
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="rounded-xl border border-ink-200 bg-white p-6 shadow-card sm:p-7">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] bg-navy-50 text-navy-800 ring-1 ring-inset ring-navy-100">
              <Search className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-navy-900">Need something specific?</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">
              Search across every published guide, term, and page, or tell us what is missing so it
              can be prioritized.
            </p>
            <div className="mt-5 flex flex-wrap gap-4">
              <Link
                href="/search"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-800 hover:text-green-900"
              >
                Search the library
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-600 hover:text-navy-900"
              >
                Suggest a resource
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
