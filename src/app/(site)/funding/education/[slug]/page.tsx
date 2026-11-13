import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { DisclaimerNotice } from "@/components/ui/notices";
import { FUNDING_GUIDES, getFundingGuide } from "@/content/funding-guides";
import { pageMetadata } from "@/lib/seo";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return FUNDING_GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getFundingGuide(slug);
  if (!guide) return { title: "Funding guide not found" };
  return pageMetadata({
    title: guide.title,
    description: guide.summary,
    path: `/funding/education/${guide.slug}`,
  });
}

export default async function FundingGuidePage({ params }: { params: Params }) {
  const { slug } = await params;
  const guide = getFundingGuide(slug);
  if (!guide) notFound();

  const index = FUNDING_GUIDES.findIndex((item) => item.slug === guide.slug);
  const previous = index > 0 ? FUNDING_GUIDES[index - 1] : null;
  const next =
    index < FUNDING_GUIDES.length - 1 ? FUNDING_GUIDES[index + 1] : null;

  return (
    <>
      <section className="border-b border-ink-200 bg-surface-50 py-10 sm:py-14">
        <Container className="max-w-4xl">
          <Link
            href="/funding/education"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-600 hover:text-navy-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Grant writing education
          </Link>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge variant="green">Funding guide</Badge>
            <span className="inline-flex items-center gap-1 text-xs text-ink-600">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {guide.readingTime}
            </span>
          </div>
          <h1 className="mt-4 text-balance text-3xl font-bold leading-tight tracking-[-0.025em] text-navy-950 sm:text-4xl">
            {guide.title}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-ink-600">
            {guide.summary}
          </p>
        </Container>
      </section>

      <section className="py-10 sm:py-14">
        <Container className="max-w-4xl">
          <div className="space-y-8">
            {guide.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-xl font-semibold tracking-[-0.015em] text-navy-950">
                  {section.heading}
                </h2>
                <div className="mt-3 space-y-3">
                  {section.paragraphs.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="text-[15px] leading-7 text-ink-700"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
                {section.bullets ? (
                  <ul className="mt-3 space-y-2 rounded-xl border border-ink-200 bg-surface-50 p-4">
                    {section.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex gap-2.5 text-sm leading-relaxed text-ink-700"
                      >
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-green-700"
                          aria-hidden="true"
                        />
                        {bullet}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>

          <section className="mt-10 rounded-xl border border-ink-200 bg-white p-5 shadow-card">
            <h2 className="text-base font-semibold text-navy-950">
              Official sources to check
            </h2>
            <ul className="mt-3 space-y-2">
              {guide.sources.map((source) => (
                <li key={source.href}>
                  <a
                    href={source.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-800 hover:underline"
                  >
                    {source.label}
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-ink-600">
              Requirements and processes vary by funder and change over time. These
              sources are starting points, not a substitute for the funder&apos;s
              current guidelines.
            </p>
          </section>

          <div className="mt-8">
            <DisclaimerNotice />
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-ink-200 pt-6 sm:flex-row sm:justify-between">
            {previous ? (
              <Link
                href={`/funding/education/${previous.slug}`}
                className="group max-w-sm rounded-lg border border-ink-200 bg-white p-4 hover:border-green-600/40"
              >
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.1em] text-ink-600">
                  <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                  Previous
                </span>
                <span className="mt-1 block text-sm font-semibold text-navy-900 group-hover:text-green-800">
                  {previous.title}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                href={`/funding/education/${next.slug}`}
                className="group max-w-sm rounded-lg border border-ink-200 bg-white p-4 text-right hover:border-green-600/40 sm:ml-auto"
              >
                <span className="inline-flex items-center justify-end gap-1 text-[11px] font-bold uppercase tracking-[0.1em] text-ink-600">
                  Next
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </span>
                <span className="mt-1 block text-sm font-semibold text-navy-900 group-hover:text-green-800">
                  {next.title}
                </span>
              </Link>
            ) : null}
          </div>
        </Container>
      </section>
    </>
  );
}
