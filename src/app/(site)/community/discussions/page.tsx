import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquare, Plus, Search } from "lucide-react";
import { CommunityDiscussionCard } from "@/components/community/discussion-card";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import {
  COMMUNITY_CATEGORY_LABELS,
  COMMUNITY_CATEGORY_OPTIONS,
} from "@/lib/community/constants";
import { pageMetadata } from "@/lib/seo";
import { getCurrentAccount } from "@/server/auth";
import {
  isFollowingCategory,
  listDiscussions,
} from "@/server/community";
import { toggleFollowAction } from "@/server/actions/community";
import type { CommunityCategory } from "@prisma/client";

export const metadata: Metadata = pageMetadata({
  title: "Community discussions",
  description:
    "Search and filter moderated nonprofit discussions by topic. Ask questions, share resources, and follow the subjects that matter to your organization.",
  path: "/community/discussions",
});

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function one(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function hrefFor(input: {
  category: string;
  q: string;
  sort: string;
  page?: number;
}) {
  const params = new URLSearchParams();
  if (input.category) params.set("category", input.category);
  if (input.q) params.set("q", input.q);
  if (input.sort && input.sort !== "active") params.set("sort", input.sort);
  if (input.page && input.page > 1) params.set("page", String(input.page));
  const query = params.toString();
  return query ? `/community/discussions?${query}` : "/community/discussions";
}

export default async function CommunityDiscussionsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const raw = await searchParams;
  const result = await listDiscussions({
    category: one(raw.category),
    q: one(raw.q),
    sort: one(raw.sort),
    page: one(raw.page),
  });
  const account = await getCurrentAccount();
  const following =
    account && result.category
      ? await isFollowingCategory(account.id, result.category)
      : false;
  const returnTo = hrefFor({
    category: result.category ?? "",
    q: result.search,
    sort: result.sort,
  });

  return (
    <>
      <PageHero
        eyebrow="Community discussions"
        title="Questions, resources, and practical experience"
        description="Filter by topic, search the discussion text, and follow a category to keep it close. Only the public display name you choose is shown on a post."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Community", href: "/community" },
          { label: "Discussions" },
        ]}
      >
        {account ? (
          <Button href="/community/discussions/new" variant="light">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Start a discussion
          </Button>
        ) : (
          <Button href="/register" variant="light">
            Create an account to post
          </Button>
        )}
      </PageHero>

      <section className="py-8 sm:py-12">
        <Container>
          <div className="flex flex-wrap gap-2">
            <Link
              href={hrefFor({ category: "", q: result.search, sort: result.sort })}
              className={
                !result.category
                  ? "rounded-full bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white"
                  : "rounded-full border border-ink-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-700 hover:border-green-600/40"
              }
            >
              All topics
            </Link>
            {COMMUNITY_CATEGORY_OPTIONS.map((category) => (
              <Link
                key={category.value}
                href={hrefFor({
                  category: category.value,
                  q: result.search,
                  sort: result.sort,
                })}
                className={
                  result.category === category.value
                    ? "rounded-full bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white"
                    : "rounded-full border border-ink-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-700 hover:border-green-600/40"
                }
              >
                {category.label}
              </Link>
            ))}
          </div>

          <div className="mt-5 rounded-xl border border-ink-200 bg-white p-4 shadow-card">
            <form method="get" action="/community/discussions" className="flex flex-col gap-3 sm:flex-row sm:items-end">
              {result.category ? (
                <input type="hidden" name="category" value={result.category} />
              ) : null}
              {result.sort !== "active" ? (
                <input type="hidden" name="sort" value={result.sort} />
              ) : null}
              <div className="min-w-0 flex-1">
                <label htmlFor="community-search" className="block text-xs font-semibold text-ink-700">
                  Search discussions
                </label>
                <div className="relative mt-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" aria-hidden="true" />
                  <input
                    id="community-search"
                    name="q"
                    type="search"
                    defaultValue={result.search}
                    placeholder="Search titles and post text"
                    className="h-10 w-full rounded-lg border border-ink-300 bg-white pl-9 pr-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-700/15"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center rounded-lg bg-green-700 px-5 text-sm font-semibold text-white hover:bg-green-800"
              >
                Search
              </button>
            </form>
            <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-ink-100 pt-3">
              <span className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-600">
                Sort
              </span>
              {[
                { value: "active", label: "Recently active" },
                { value: "latest", label: "Newest" },
              ].map((sort) => (
                <Link
                  key={sort.value}
                  href={hrefFor({
                    category: result.category ?? "",
                    q: result.search,
                    sort: sort.value,
                  })}
                  className={
                    result.sort === sort.value
                      ? "text-xs font-semibold text-green-800 underline underline-offset-4"
                      : "text-xs font-medium text-ink-600 hover:text-green-800"
                  }
                >
                  {sort.label}
                </Link>
              ))}
              <span className="ml-auto text-xs text-ink-600">
                {result.total} discussion{result.total === 1 ? "" : "s"}
              </span>
            </div>
          </div>

          {result.category && account ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50/60 px-4 py-3">
              <p className="text-sm text-ink-700">
                <span className="font-semibold text-green-900">
                  {COMMUNITY_CATEGORY_LABELS[result.category as CommunityCategory]}
                </span>{" "}
                — follow this topic to find it from your dashboard.
              </p>
              <form action={toggleFollowAction}>
                <input type="hidden" name="targetType" value="category" />
                <input type="hidden" name="category" value={result.category} />
                <input type="hidden" name="returnTo" value={returnTo} />
                <button
                  type="submit"
                  className="h-8 rounded-lg border border-green-300 bg-white px-3 text-xs font-semibold text-green-900 hover:bg-green-50"
                >
                  {following ? "Unfollow topic" : "Follow topic"}
                </button>
              </form>
            </div>
          ) : null}

          {result.items.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-ink-300 bg-surface-50 px-6 py-12 text-center">
              <MessageSquare className="mx-auto h-8 w-8 text-ink-300" aria-hidden="true" />
              <h2 className="mt-3 text-base font-semibold text-navy-900">
                {result.search || result.category
                  ? "No discussions match this view"
                  : "No discussions yet"}
              </h2>
              <p className="mx-auto mt-1.5 max-w-lg text-sm leading-relaxed text-ink-600">
                {result.search || result.category
                  ? "Try a broader search or a different topic."
                  : "Start a real conversation with a question or a resource. Placeholder posts are not added to make the community look busy."}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {result.search || result.category ? (
                  <Button href="/community/discussions" variant="outline" size="sm">
                    Clear filters
                  </Button>
                ) : null}
                <Button
                  href={account ? "/community/discussions/new" : "/register"}
                  size="sm"
                >
                  {account ? "Start a discussion" : "Create an account"}
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {result.items.map((discussion) => (
                <CommunityDiscussionCard key={discussion.id} discussion={discussion} />
              ))}
            </div>
          )}

          {result.pages > 1 ? (
            <nav aria-label="Discussion pages" className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-ink-600">
                Page {result.page} of {result.pages}
              </p>
              <div className="flex gap-2">
                {result.page > 1 ? (
                  <Button
                    href={hrefFor({
                      category: result.category ?? "",
                      q: result.search,
                      sort: result.sort,
                      page: result.page - 1,
                    })}
                    variant="outline"
                    size="sm"
                  >
                    Previous
                  </Button>
                ) : null}
                {result.page < result.pages ? (
                  <Button
                    href={hrefFor({
                      category: result.category ?? "",
                      q: result.search,
                      sort: result.sort,
                      page: result.page + 1,
                    })}
                    variant="outline"
                    size="sm"
                  >
                    Next
                  </Button>
                ) : null}
              </div>
            </nav>
          ) : null}
        </Container>
      </section>
    </>
  );
}
