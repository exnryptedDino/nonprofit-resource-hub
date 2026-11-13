import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  FileSearch,
  Landmark,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { DisclaimerNotice } from "@/components/ui/notices";
import { PageHero } from "@/components/ui/page-hero";
import { GrantResults } from "@/components/funding/grant-results";
import {
  GRANT_CATEGORY_LABELS,
  GRANT_CATEGORY_PAGES,
} from "@/lib/funding/constants";
import { pageMetadata } from "@/lib/seo";
import { getCurrentAccount } from "@/server/auth";
import {
  getGrantDirectorySummary,
  searchPublicGrants,
  type GrantSearchFilters,
} from "@/server/grants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Nonprofit grant and funding directory",
  description:
    "Search a manually curated directory of nonprofit grants and funding opportunities. Filter by state, category, organization type, amount, deadline, and eligibility, then track applications in your account.",
  path: "/funding",
});

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function param(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

const categoryBlurbs: Record<string, string> = {
  FEDERAL: "Federal agency programs and official notices.",
  STATE: "State-administered grants and public funding.",
  FOUNDATION: "Private, family, and community foundations.",
  CORPORATE: "Company giving programs and corporate foundations.",
  LOCAL_COMMUNITY: "Place-based funders and local public programs.",
  SPONSORSHIP: "Business partnerships with defined benefits.",
};

export default async function FundingDirectoryPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const filters: GrantSearchFilters = {
    q: param(params.q),
    state: param(params.state),
    coverage: param(params.coverage),
    category: param(params.category),
    orgType: param(params.orgType),
    amount: param(params.amount),
    status: param(params.status),
    deadline: param(params.deadline),
    eligibility: param(params.eligibility),
  };
  const account = await getCurrentAccount();
  const [results, summary] = await Promise.all([
    searchPublicGrants(filters, account?.id),
    getGrantDirectorySummary(),
  ]);

  const returnParams = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) returnParams.set(key, value);
  }
  const returnTo = `/funding${returnParams.size ? `?${returnParams.toString()}` : ""}`;

  return (
    <>
      <PageHero
        eyebrow="Grant and funding center"
        title="Find funding, verify the source, and keep the work moving"
        description="A manually curated directory of nonprofit funding opportunities. Every listing is added from an official program page, shows when it was last checked, and can be saved to a personal shortlist with application tracking."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Funding" }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="#directory" variant="light">
            <FileSearch className="h-4 w-4" aria-hidden="true" />
            Search the directory
          </Button>
          <Button href="/funding/education" variant="outlineLight">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Grant writing education
          </Button>
        </div>
      </PageHero>

      <section className="border-b border-ink-200 bg-surface-50 py-7">
        <Container>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: "Published listings",
                value: summary.total,
                hint: "Manually reviewed records",
              },
              {
                label: "Open now",
                value: summary.open,
                hint: "Deadlines are checked at read time",
              },
              {
                label: "Opening soon",
                value: summary.upcoming,
                hint: "Future opening dates",
              },
              {
                label: "Verified open",
                value: summary.verified,
                hint: "Official source checked",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-lg border border-ink-200 bg-white p-4"
              >
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-600">
                  {stat.label}
                </p>
                <p className="mt-1.5 text-2xl font-bold text-navy-950">{stat.value}</p>
                <p className="mt-0.5 text-[11px] text-ink-600">{stat.hint}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-b border-ink-200 bg-white py-8">
        <Container>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: "Official sources only",
                body: "Each record requires an official source link. Administrator-added listings are never invented or copied from an unverifiable roundup.",
              },
              {
                icon: CalendarDays,
                title: "Expiration is enforced",
                body: "A passed deadline is always shown as closed, even if the stored listing was not updated. Expired opportunities never appear as open.",
              },
              {
                icon: Landmark,
                title: "No funding guarantee",
                body: "A listing is information, not an award or an endorsement. Eligibility, deadlines, and terms must be confirmed with the funder.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex gap-3 rounded-xl border border-ink-200 bg-surface-50 p-4"
              >
                <item.icon
                  className="mt-0.5 h-5 w-5 shrink-0 text-green-700"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="text-sm font-semibold text-navy-900">{item.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-ink-600">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-b border-ink-200 bg-surface-50 py-10">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-green-800">
                Browse by source
              </p>
              <h2 className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-navy-950">
                Six funding sections
              </h2>
            </div>
            <Link
              href="/funding/resources"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-800 hover:underline"
            >
              Fundraising resources
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {GRANT_CATEGORY_PAGES.map((page) => (
              <li key={page.slug}>
                <Link
                  href={`/funding/${page.slug}`}
                  className="group flex h-full flex-col rounded-xl border border-ink-200 bg-white p-4 transition-colors hover:border-green-600/45"
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-navy-900 group-hover:text-green-800">
                      {GRANT_CATEGORY_LABELS[page.category]}
                    </span>
                    <ArrowRight className="h-4 w-4 text-green-700" aria-hidden="true" />
                  </span>
                  <span className="mt-1 text-xs leading-relaxed text-ink-600">
                    {categoryBlurbs[page.category]}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section id="directory" className="scroll-mt-24 py-12 sm:py-16">
        <Container>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <Badge variant="green">Grant directory</Badge>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-navy-950 sm:text-3xl">
                Search every published opportunity
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-600">
                Search the full directory, or filter by the criteria that determine
                whether an opportunity is actually worth your time.
              </p>
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">
              Unverified listings are marked. Always reopen the official source.
            </div>
          </div>

          <GrantResults
            items={results.items}
            filters={{
              q: filters.q,
              state: filters.state,
              coverage: filters.coverage,
              category: filters.category,
              orgType: filters.orgType,
              amount: filters.amount,
              status: filters.status,
              deadline: filters.deadline,
              eligibility: filters.eligibility,
            }}
            actionPath="/funding"
            signedIn={Boolean(account)}
            returnTo={returnTo}
            emptyTitle={
              summary.total === 0
                ? "No funding opportunities have been published yet"
                : undefined
            }
            emptyDescription={
              summary.total === 0
                ? "This directory is built manually from official sources. An administrator must add an opportunity, include its official program link, and record a verification date before it appears. No placeholder grants have been invented to fill this page."
                : undefined
            }
          />

          <div className="mt-8">
            <DisclaimerNotice />
          </div>
        </Container>
      </section>

      <section className="border-t border-ink-200 bg-navy-950 py-12 text-white">
        <Container className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-[-0.02em]">
              Build a shortlist you can act on
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-navy-100">
              Save opportunities, mark the strongest ones for your shortlist, record
              application status and deadlines, and keep private notes on requested and
              awarded funding.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            {account ? (
              <Button href="/dashboard/grants" variant="light">
                Open my grant workspace
              </Button>
            ) : (
              <Button href="/register" variant="light">
                Create a free account
              </Button>
            )}
            <Button href="/funding/resources" variant="outlineLight">
              Explore fundraising resources
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
