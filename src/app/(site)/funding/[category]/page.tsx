import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink, ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/container";
import { DisclaimerNotice } from "@/components/ui/notices";
import { PageHero } from "@/components/ui/page-hero";
import { GrantResults } from "@/components/funding/grant-results";
import {
  GRANT_CATEGORY_LABELS,
  getGrantCategoryPage,
} from "@/lib/funding/constants";
import { pageMetadata } from "@/lib/seo";
import { getCurrentAccount } from "@/server/auth";
import {
  getGrantDirectorySummary,
  searchPublicGrants,
  type GrantSearchFilters,
} from "@/server/grants";

export const dynamic = "force-dynamic";

type Params = Promise<{ category: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function param(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { category } = await params;
  const page = getGrantCategoryPage(category);
  if (!page) return { title: "Funding section not found" };
  return pageMetadata({
    title: `${GRANT_CATEGORY_LABELS[page.category]} for nonprofits`,
    description: page.description,
    path: `/funding/${page.slug}`,
  });
}

export default async function FundingCategoryPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { category } = await params;
  const page = getGrantCategoryPage(category);
  if (!page) notFound();
  const query = await searchParams;
  const filters: GrantSearchFilters = {
    q: param(query.q),
    state: param(query.state),
    coverage: param(query.coverage),
    orgType: param(query.orgType),
    amount: param(query.amount),
    status: param(query.status),
    deadline: param(query.deadline),
    eligibility: param(query.eligibility),
    category: page.category,
  };
  const account = await getCurrentAccount();
  const [results, summary] = await Promise.all([
    searchPublicGrants(filters, account?.id),
    getGrantDirectorySummary(),
  ]);

  const returnParams = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value && key !== "category") returnParams.set(key, value);
  }
  const returnTo = `/funding/${page.slug}${returnParams.size ? `?${returnParams.toString()}` : ""}`;

  return (
    <>
      <PageHero
        eyebrow={page.eyebrow}
        title={page.title}
        description={page.description}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Funding", href: "/funding" },
          { label: GRANT_CATEGORY_LABELS[page.category] },
        ]}
      />

      <section className="border-b border-ink-200 bg-surface-50 py-8">
        <Container>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/funding"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-600 hover:text-navy-900"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  All funding
                </Link>
                <span className="text-ink-300" aria-hidden="true">
                  /
                </span>
                <span className="text-xs font-semibold text-green-800">
                  {summary.total} published listing{summary.total === 1 ? "" : "s"} in the directory
                </span>
              </div>
              <h2 className="mt-4 text-xl font-semibold text-navy-950">
                Before you apply
              </h2>
              <ul className="mt-3 space-y-2.5">
                {page.guidance.map((item) => (
                  <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-ink-700">
                    <ShieldCheck
                      className="mt-0.5 h-4 w-4 shrink-0 text-green-700"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-ink-200 bg-white p-5">
              <h2 className="text-sm font-semibold text-navy-900">
                Official starting points
              </h2>
              <ul className="mt-3 space-y-3">
                {page.resources.map((resource) => (
                  <li key={resource.href}>
                    <a
                      href={resource.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-800 hover:underline"
                    >
                      {resource.label}
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-600">
                      {resource.description}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container>
          <div className="mb-6">
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-navy-950">
              {GRANT_CATEGORY_LABELS[page.category]} opportunities
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-600">
              Search and filter this section. Listings are added manually from official
              sources and are never treated as open after their deadline passes.
            </p>
          </div>

          <GrantResults
            items={results.items}
            filters={{
              q: filters.q,
              state: filters.state,
              coverage: filters.coverage,
              orgType: filters.orgType,
              amount: filters.amount,
              status: filters.status,
              deadline: filters.deadline,
              eligibility: filters.eligibility,
            }}
            actionPath={`/funding/${page.slug}`}
            fixedCategory={page.category}
            activeCategory={page.category}
            signedIn={Boolean(account)}
            returnTo={returnTo}
            emptyTitle={`No ${GRANT_CATEGORY_LABELS[page.category].toLowerCase()} listings match yet`}
            emptyDescription="This section is curated manually from official sources. Try another section or reset the filters. No placeholder opportunities are added to make the page look full."
          />

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/funding/education"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-800 hover:underline"
            >
              Learn how to research and approach funders
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/funding/resources"
              className="text-sm font-semibold text-green-800 hover:underline"
            >
              Fundraising resources
            </Link>
          </div>

          <div className="mt-8">
            <DisclaimerNotice />
          </div>
        </Container>
      </section>
    </>
  );
}
