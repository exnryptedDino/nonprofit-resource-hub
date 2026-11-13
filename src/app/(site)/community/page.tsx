import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MessageSquare, Plus, ShieldCheck } from "lucide-react";
import { CommunityDiscussionCard } from "@/components/community/discussion-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import {
  COMMUNITY_CATEGORY_DESCRIPTIONS,
  COMMUNITY_CATEGORY_OPTIONS,
  COMMUNITY_GUIDELINES,
} from "@/lib/community/constants";
import { formatNumber } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { getCurrentAccount } from "@/server/auth";
import {
  listCommunityCategories,
  listDiscussions,
} from "@/server/community";

export const metadata: Metadata = pageMetadata({
  title: "Nonprofit community",
  description:
    "A moderated community for nonprofit professionals: questions and answers, resource sharing, technology, grant writing, leadership, volunteer management, and announcements.",
  path: "/community",
});

export default async function CommunityPage() {
  const [categories, recent, account] = await Promise.all([
    listCommunityCategories(),
    listDiscussions({ sort: "active" }),
    getCurrentAccount(),
  ]);

  return (
    <>
      <PageHero
        eyebrow="Community"
        title="A moderated place to ask, share, and learn"
        description="Talk with other nonprofit professionals about the work behind the mission. Posts are plain text, reports go to community moderators, and no one's organization membership is published automatically."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Community" }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="/community/discussions" variant="light">
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            Browse discussions
          </Button>
          {account ? (
            <Button href="/community/discussions/new" variant="outlineLight">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Start a discussion
            </Button>
          ) : (
            <Button href="/register" variant="outlineLight">
              Create an account to participate
            </Button>
          )}
        </div>
      </PageHero>

      <section className="border-b border-ink-200 bg-surface-50 py-8">
        <Container>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-ink-200 bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-600">
                Discussion topics
              </p>
              <p className="mt-1 text-2xl font-bold text-navy-950">
                {formatNumber(categories.length)}
              </p>
            </div>
            <div className="rounded-xl border border-ink-200 bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-600">
                Visible discussions
              </p>
              <p className="mt-1 text-2xl font-bold text-navy-950">
                {formatNumber(recent.total)}
              </p>
            </div>
            <div className="rounded-xl border border-ink-200 bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-600">
                Moderation
              </p>
              <p className="mt-1 text-2xl font-bold text-navy-950">Report and review</p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-ink-600">
            Counts reflect real posts only. No sample users or conversations have been created
            to make the community look active.
          </p>
        </Container>
      </section>

      <section className="py-10 sm:py-14">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-green-800">
                Browse by topic
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-navy-950">
                Find the conversation you need
              </h2>
            </div>
            <Button href="/community/discussions" variant="outline" size="sm">
              All discussions
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {COMMUNITY_CATEGORY_OPTIONS.map((category) => {
              const stats = categories.find((entry) => entry.value === category.value);
              return (
                <Link
                  key={category.value}
                  href={`/community/discussions?category=${category.value}`}
                  className="group rounded-xl border border-ink-200 bg-white p-5 shadow-card transition-colors hover:border-green-600/45"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="green">{category.label}</Badge>
                    <span className="text-xs font-semibold tabular-nums text-ink-600">
                      {formatNumber(stats?.discussionCount ?? 0)}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-ink-700">
                    {COMMUNITY_CATEGORY_DESCRIPTIONS[category.value]}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-green-800 group-hover:underline">
                    Open topic
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="border-y border-ink-200 bg-surface-50 py-10 sm:py-14">
        <Container>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
            <div>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-green-800">
                    Recent activity
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-navy-950">
                    What people are discussing
                  </h2>
                </div>
              </div>
              {recent.items.length === 0 ? (
                <div className="mt-5 rounded-xl border border-dashed border-ink-300 bg-white px-6 py-12 text-center">
                  <MessageSquare className="mx-auto h-8 w-8 text-ink-300" aria-hidden="true" />
                  <h3 className="mt-3 text-base font-semibold text-navy-900">
                    The community is ready for its first conversation
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-lg text-sm leading-relaxed text-ink-600">
                    There are no discussions yet. If you have a real question or a useful
                    resource, start the first one. We do not create placeholder conversations.
                  </p>
                  <Button
                    href={account ? "/community/discussions/new" : "/register"}
                    className="mt-4"
                    size="sm"
                  >
                    {account ? "Start a discussion" : "Create an account"}
                  </Button>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  {recent.items.slice(0, 6).map((discussion) => (
                    <CommunityDiscussionCard key={discussion.id} discussion={discussion} />
                  ))}
                </div>
              )}
              {recent.items.length > 0 ? (
                <Button href="/community/discussions" variant="secondary" className="mt-5">
                  See all discussions
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              ) : null}
            </div>

            <aside className="space-y-4">
              <div className="rounded-xl border border-green-200 bg-green-50/60 p-5">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-green-900">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  How moderation works
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-ink-700">
                  Community moderators review reports, can remove or restore content, and can
                  suspend a public account that breaks the guidelines. Each decision is recorded
                  in the moderation history.
                </p>
                <Link
                  href="/community/guidelines"
                  className="mt-3 inline-flex text-xs font-semibold text-green-900 hover:underline"
                >
                  Read the community guidelines
                </Link>
              </div>
              <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
                <h2 className="text-sm font-semibold text-navy-900">Keep private things private</h2>
                <ul className="mt-2 space-y-2 text-xs leading-relaxed text-ink-600">
                  {COMMUNITY_GUIDELINES.slice(0, 3).map((guideline) => (
                    <li key={guideline.title}>
                      <span className="font-semibold text-ink-800">{guideline.title}.</span>{" "}
                      {guideline.body}
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}
