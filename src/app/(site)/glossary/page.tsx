import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { DisclaimerNotice } from "@/components/ui/notices";
import { PageHero } from "@/components/ui/page-hero";
import { glossaryCategories, glossaryTerms } from "@/content/glossary";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Nonprofit Glossary",
  description:
    "Plain-language definitions of nonprofit formation, governance, finance, funding, and operations terms, from 501(c)(3) to unrestricted funds.",
  path: "/glossary",
});

function categoryAnchor(category: string): string {
  return `category-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

export default function GlossaryPage() {
  return (
    <>
      <PageHero
        eyebrow="Glossary"
        title="Nonprofit terms, explained without jargon"
        description="Definitions for the language used in formation, governance, finance, funding, and operations — written so a new board member can follow them."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Nonprofit Glossary" }]}
      />

      <section className="py-12 sm:py-16">
        <Container className="grid gap-10 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-14">
          <nav aria-label="Glossary categories" className="lg:sticky lg:top-24 lg:self-start">
            <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-ink-600">
              {glossaryTerms.length} terms
            </p>
            <ul className="mt-3 space-y-1">
              {glossaryCategories.map((category) => (
                <li key={category}>
                  <a
                    href={`#${categoryAnchor(category)}`}
                    className="block rounded-md px-2 py-1.5 text-[13px] font-medium text-ink-700 transition-colors hover:bg-surface-50 hover:text-green-800"
                  >
                    {category}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-6 border-t border-ink-200 pt-4 text-xs leading-relaxed text-ink-600">
              The glossary is growing. If a term is missing,{" "}
              <a href="/contact" className="font-medium text-green-800 underline-offset-4 hover:underline">
                suggest it
              </a>
              .
            </p>
          </nav>

          <div className="space-y-12">
            {glossaryCategories.map((category) => {
              const terms = glossaryTerms.filter((term) => term.category === category);
              if (terms.length === 0) return null;

              return (
                <section key={category} id={categoryAnchor(category)} className="scroll-mt-24">
                  <h2 className="text-xl font-semibold tracking-[-0.015em] text-navy-900">
                    {category}
                  </h2>
                  <dl className="mt-4 divide-y divide-ink-100 border-t border-ink-100">
                    {terms.map((term) => (
                      <div key={term.slug} id={term.slug} className="scroll-mt-24 py-5">
                        <dt className="text-[15px] font-semibold text-navy-900">{term.term}</dt>
                        <dd className="mt-1.5 text-[15px] leading-relaxed text-ink-600">
                          {term.definition}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              );
            })}

            <DisclaimerNotice />
          </div>
        </Container>
      </section>
    </>
  );
}
