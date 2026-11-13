import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin, Search, Users } from "lucide-react";
import { DirectoryLogo } from "@/components/directory/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { formatNumber } from "@/lib/format";
import {
  DIRECTORY_PAGE_SIZE,
  DIRECTORY_SIZE_OPTIONS,
  DIRECTORY_SIZE_LABELS,
  ORGANIZATION_CATEGORY_LABELS,
  ORGANIZATION_CATEGORY_OPTIONS,
  SERVICE_TYPE_OPTIONS,
} from "@/lib/directory/constants";
import { US_STATES } from "@/lib/states";
import { pageMetadata } from "@/lib/seo";
import { getDirectorySummary, listServiceTypes, searchDirectoryProfiles } from "@/server/directory";

export const metadata: Metadata = pageMetadata({
  title: "Nonprofit directory",
  description:
    "Search public profiles of nonprofit organizations by name, location, state, category, service type, and voluntarily disclosed organization size.",
  path: "/directory",
});

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function one(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function locationLabel(city: string | null, state: string): string {
  return city ? `${city}, ${state}` : state;
}

function buildsHref(
  current: { q: string; state: string; category: string; serviceType: string; size: string },
  page: number,
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(current)) {
    if (value) params.set(key, value);
  }
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/directory?${query}` : "/directory";
}

export default async function DirectoryPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const raw = await searchParams;
  const [result, summary] = await Promise.all([
    searchDirectoryProfiles({
      q: one(raw.q),
      state: one(raw.state),
      category: one(raw.category),
      serviceType: one(raw.serviceType),
      size: one(raw.size),
      page: one(raw.page) || "1",
    }),
    getDirectorySummary(),
  ]);
  const current = {
    q: result.query.q,
    state: result.query.state,
    category: result.query.category,
    serviceType: result.query.serviceType,
    size: result.query.size,
  };
  const hasFilters = Object.values(current).some(Boolean);

  return (
    <>
      <PageHero
        eyebrow="Nonprofit directory"
        title="Find organizations doing the work"
        description="A public directory of organizations that chose to publish a profile. Search by mission, place, category, service type, or the size an organization volunteered to share."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Directory" }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="#search" variant="light">
            <Search className="h-4 w-4" aria-hidden="true" />
            Search the directory
          </Button>
          <Button href="/community" variant="outlineLight">
            Visit the community
          </Button>
        </div>
      </PageHero>

      <section className="border-b border-ink-200 bg-surface-50 py-6">
        <Container>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-ink-200 bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-600">
                Published profiles
              </p>
              <p className="mt-1 text-2xl font-bold text-navy-950">
                {formatNumber(summary.total)}
              </p>
            </div>
            <div className="rounded-xl border border-ink-200 bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-600">
                States represented
              </p>
              <p className="mt-1 text-2xl font-bold text-navy-950">
                {formatNumber(summary.stateCount)}
              </p>
            </div>
            <div className="rounded-xl border border-ink-200 bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-600">
                Categories represented
              </p>
              <p className="mt-1 text-2xl font-bold text-navy-950">
                {formatNumber(summary.categoryCount)}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-ink-600">
            Profiles are published by organizations. A profile is not an endorsement, a
            verification of tax status, or a substitute for checking an organization&apos;s
            official records.
          </p>
        </Container>
      </section>

      <section id="search" className="scroll-mt-24 py-10 sm:py-14">
        <Container>
          <form
            method="get"
            action="/directory"
            className="rounded-xl border border-ink-200 bg-white p-5 shadow-card"
          >
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))]">
              <div>
                <label htmlFor="directory-q" className="block text-xs font-semibold text-ink-700">
                  Name, mission, or city
                </label>
                <input
                  id="directory-q"
                  name="q"
                  type="search"
                  defaultValue={current.q}
                  placeholder="e.g. riverbend, food, Pittsburgh"
                  className="mt-1 h-10 w-full rounded-lg border border-ink-300 bg-white px-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-700/15"
                />
              </div>
              <div>
                <label htmlFor="directory-state" className="block text-xs font-semibold text-ink-700">
                  State
                </label>
                <select
                  id="directory-state"
                  name="state"
                  defaultValue={current.state}
                  className="mt-1 h-10 w-full rounded-lg border border-ink-300 bg-white px-3 text-sm"
                >
                  <option value="">All states</option>
                  {US_STATES.map((state) => (
                    <option key={state.code} value={state.code}>
                      {state.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="directory-category" className="block text-xs font-semibold text-ink-700">
                  Category
                </label>
                <select
                  id="directory-category"
                  name="category"
                  defaultValue={current.category}
                  className="mt-1 h-10 w-full rounded-lg border border-ink-300 bg-white px-3 text-sm"
                >
                  <option value="">All categories</option>
                  {ORGANIZATION_CATEGORY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="directory-service" className="block text-xs font-semibold text-ink-700">
                  Service type
                </label>
                <select
                  id="directory-service"
                  name="serviceType"
                  defaultValue={current.serviceType}
                  className="mt-1 h-10 w-full rounded-lg border border-ink-300 bg-white px-3 text-sm"
                >
                  <option value="">All service types</option>
                  {SERVICE_TYPE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="directory-size" className="block text-xs font-semibold text-ink-700">
                  Organization size
                </label>
                <select
                  id="directory-size"
                  name="size"
                  defaultValue={current.size}
                  className="mt-1 h-10 w-full rounded-lg border border-ink-300 bg-white px-3 text-sm"
                >
                  <option value="">Any size</option>
                  {DIRECTORY_SIZE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center rounded-lg bg-green-700 px-5 text-sm font-semibold text-white hover:bg-green-800"
              >
                Search directory
              </button>
              {hasFilters ? (
                <Link href="/directory" className="text-sm font-semibold text-ink-600 hover:text-green-800">
                  Clear filters
                </Link>
              ) : null}
              <span className="ml-auto text-xs text-ink-600">
                {formatNumber(result.total)} profile{result.total === 1 ? "" : "s"} found
              </span>
            </div>
          </form>

          {result.items.length === 0 ? (
            <div className="mt-8 rounded-xl border border-dashed border-ink-300 bg-surface-50 px-6 py-12 text-center">
              <Users className="mx-auto h-8 w-8 text-ink-300" aria-hidden="true" />
              <h2 className="mt-3 text-base font-semibold text-navy-900">
                {hasFilters ? "No profiles match those filters" : "The directory is waiting for its first published profile"}
              </h2>
              <p className="mx-auto mt-1.5 max-w-lg text-sm leading-relaxed text-ink-600">
                {hasFilters
                  ? "Try a broader search, or clear one of the filters. Only published profiles appear here."
                  : "Organizations can publish a public profile from their dashboard. No sample organizations have been invented for this directory."}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {hasFilters ? (
                  <Button href="/directory" variant="secondary" size="sm">
                    Clear filters
                  </Button>
                ) : null}
                <Button href="/dashboard/directory" variant="outline" size="sm">
                  Publish an organization profile
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {result.items.map((profile) => (
                <Card key={profile.slug} interactive className="flex h-full flex-col p-5">
                  <div className="flex items-start gap-4">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-ink-100 bg-white">
                      <DirectoryLogo
                        name={profile.name}
                        slug={profile.slug}
                        logoMediaId={profile.logoMediaId}
                        size={56}
                      />
                    </div>
                    <div className="min-w-0">
                      <Badge variant="green">
                        {ORGANIZATION_CATEGORY_LABELS[profile.category]}
                      </Badge>
                      <h2 className="mt-2 text-base font-semibold leading-snug text-navy-950">
                        <Link href={`/directory/${profile.slug}`} className="hover:text-green-800 hover:underline">
                          {profile.name}
                        </Link>
                      </h2>
                      <p className="mt-1 flex items-center gap-1 text-xs text-ink-600">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {locationLabel(profile.city, profile.state)}
                        {profile.size ? ` · ${DIRECTORY_SIZE_LABELS[profile.size] ?? profile.size}` : ""}
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 flex-1 text-sm leading-relaxed text-ink-700">
                    {profile.mission.length > 220
                      ? `${profile.mission.slice(0, 220).trimEnd()}…`
                      : profile.mission}
                  </p>
                  {profile.serviceTypes ? (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {listServiceTypes(profile.serviceTypes)
                        .slice(0, 3)
                        .map((label) => (
                          <span
                            key={label}
                            className="rounded-full bg-surface-50 px-2.5 py-1 text-[11px] font-medium text-ink-600 ring-1 ring-inset ring-ink-200"
                          >
                            {label}
                          </span>
                        ))}
                    </div>
                  ) : null}
                  <Link
                    href={`/directory/${profile.slug}`}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-green-800 hover:underline"
                  >
                    View profile
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Card>
              ))}
            </div>
          )}

          {result.pages > 1 ? (
            <nav aria-label="Directory pages" className="mt-8 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-ink-600">
                Page {result.page} of {result.pages} · {DIRECTORY_PAGE_SIZE} profiles per page
              </p>
              <div className="flex gap-2">
                {result.page > 1 ? (
                  <Button href={buildsHref(current, result.page - 1)} variant="outline" size="sm">
                    Previous
                  </Button>
                ) : null}
                {result.page < result.pages ? (
                  <Button href={buildsHref(current, result.page + 1)} variant="outline" size="sm">
                    Next
                  </Button>
                ) : null}
              </div>
            </nav>
          ) : null}
        </Container>
      </section>

      <section className="border-t border-ink-200 bg-surface-50 py-10">
        <Container>
          <div className="rounded-xl border border-green-200 bg-green-50/60 p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
            <div>
              <h2 className="text-lg font-semibold text-navy-950">Is your organization missing?</h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-700">
                Organization owners and administrators can create a public profile from the
                dashboard. Private EINs, budgets, internal notes, and membership lists are never
                included in the directory.
              </p>
            </div>
            <Button href="/dashboard/directory" variant="secondary" className="mt-4 shrink-0 sm:mt-0">
              Manage a public profile
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
