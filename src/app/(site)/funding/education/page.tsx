import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { DisclaimerNotice } from "@/components/ui/notices";
import { PageHero } from "@/components/ui/page-hero";
import { FUNDING_GUIDES } from "@/content/funding-guides";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Grant writing and funding education",
  description:
    "Seven practical guides for nonprofit funding: finding opportunities, approaching foundations, writing proposals, building budgets, letters of inquiry, managing awards, and reporting outcomes.",
  path: "/funding/education",
});

export default function FundingEducationPage() {
  return (
    <>
      <PageHero
        eyebrow="Grant writing education"
        title="Learn the funding process before the deadline"
        description="Seven practical guides for nonprofit leaders and grant writers, from finding a fit and approaching a foundation to managing an award and reporting what happened."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Funding", href: "/funding" },
          { label: "Education" },
        ]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="#guides" variant="light">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Browse the guides
          </Button>
          <Button href="/funding" variant="outlineLight">
            Search the grant directory
          </Button>
        </div>
      </PageHero>

      <section id="guides" className="scroll-mt-24 py-12 sm:py-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-green-800">
                Practical, step by step
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-navy-950 sm:text-3xl">
                The full grant lifecycle
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-600">
                Read in order or start with the decision in front of you. Each guide
                explains the practice, the common mistakes, and the official source to
                check before relying on a requirement.
              </p>
            </div>
            <Badge variant="navy">{FUNDING_GUIDES.length} guides</Badge>
          </div>

          <ol className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {FUNDING_GUIDES.map((guide, index) => (
              <li key={guide.slug}>
                <Link
                  href={`/funding/education/${guide.slug}`}
                  className="group flex h-full flex-col rounded-xl border border-ink-200 bg-white p-5 shadow-card transition-[transform,box-shadow,border-color] hover:-translate-y-0.5 hover:border-green-600/45 hover:shadow-lift"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-green-50 text-xs font-bold text-green-800 ring-1 ring-inset ring-green-100">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-ink-600">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {guide.readingTime}
                    </span>
                  </div>
                  <h3 className="mt-4 text-[15px] font-semibold leading-snug text-navy-900 group-hover:text-green-800">
                    {guide.title}
                  </h3>
                  <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink-600">
                    {guide.summary}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-green-800">
                    Read guide
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ol>

          <div className="mt-10">
            <DisclaimerNotice />
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/funding/resources">Funding resources</Button>
            <Button href="/library/downloads" variant="outline">
              Download templates
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
