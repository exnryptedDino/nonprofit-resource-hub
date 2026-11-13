import Link from "next/link";
import { ArrowRight, FileSearch, Info } from "lucide-react";
import { GrantCard } from "@/components/funding/grant-card";
import {
  GrantFilters,
  type GrantFilterValues,
} from "@/components/funding/grant-filters";
import {
  GRANT_CATEGORY_LABELS,
  GRANT_CATEGORY_PAGES,
} from "@/lib/funding/constants";
import type { GrantCard as GrantCardData } from "@/server/grants";

export function GrantCategoryTabs({
  activeCategory,
}: {
  activeCategory?: string;
}) {
  return (
    <nav aria-label="Funding sections" className="flex flex-wrap gap-1.5">
      <Link
        href="/funding"
        className={
          activeCategory
            ? "rounded-full border border-ink-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-700 hover:border-green-600/40 hover:text-green-800"
            : "rounded-full bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white"
        }
      >
        All funding
      </Link>
      {GRANT_CATEGORY_PAGES.map((page) => (
        <Link
          key={page.slug}
          href={`/funding/${page.slug}`}
          className={
            activeCategory === page.category
              ? "rounded-full bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white"
              : "rounded-full border border-ink-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-700 hover:border-green-600/40 hover:text-green-800"
          }
        >
          {GRANT_CATEGORY_LABELS[page.category]}
        </Link>
      ))}
      <Link
        href="/funding/resources"
        className="rounded-full border border-ink-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-700 hover:border-green-600/40 hover:text-green-800"
      >
        Fundraising resources
      </Link>
      <Link
        href="/funding/education"
        className="rounded-full border border-ink-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-700 hover:border-green-600/40 hover:text-green-800"
      >
        Grant writing education
      </Link>
    </nav>
  );
}

export function GrantResults({
  items,
  filters,
  actionPath,
  fixedCategory,
  activeCategory,
  signedIn,
  returnTo,
  emptyTitle,
  emptyDescription,
}: {
  items: GrantCardData[];
  filters: GrantFilterValues;
  actionPath: string;
  fixedCategory?: string;
  activeCategory?: string;
  signedIn: boolean;
  returnTo: string;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  return (
    <div className="space-y-6">
      <GrantCategoryTabs activeCategory={activeCategory} />
      <GrantFilters
        actionPath={actionPath}
        values={filters}
        fixedCategory={fixedCategory}
        resetPath={fixedCategory ? actionPath : "/funding"}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-ink-600">
          <span className="font-semibold text-navy-900">{items.length}</span>{" "}
          {items.length === 1 ? "opportunity" : "opportunities"} matching this view.
        </p>
        <p className="inline-flex items-center gap-1.5 text-xs text-ink-600">
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
          Confirm details at the official source before applying.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-ink-300 bg-surface-50 px-6 py-12 text-center">
          <FileSearch className="mx-auto h-8 w-8 text-ink-300" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-semibold text-navy-900">
            {emptyTitle ?? "No listings match these filters"}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-ink-600">
            {emptyDescription ??
              "The directory is curated manually. Try a broader search, or reset the filters to see every reviewed listing. New opportunities appear only after an administrator adds an official source and verification date."}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link
              href={actionPath}
              className="inline-flex h-9 items-center rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-800"
            >
              Reset filters
            </Link>
            <Link
              href="/funding/education"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-ink-300 bg-white px-4 text-sm font-semibold text-navy-900 hover:border-green-600/40"
            >
              Learn how to research funding
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((grant) => (
            <li key={grant.id}>
              <GrantCard grant={grant} returnTo={returnTo} signedIn={signedIn} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
