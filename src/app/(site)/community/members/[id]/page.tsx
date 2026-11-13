import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { COMMUNITY_CATEGORY_LABELS } from "@/lib/community/constants";
import { formatDateTime } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { getCommunityMemberProfile } from "@/server/community";

type PageProps = { params: Promise<{ id: string }> };

async function memberOrNull(id: string) {
  try {
    return await getCommunityMemberProfile(id);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const member = await memberOrNull(id);
  if (!member) return { title: "Community profile not found" };
  return pageMetadata({
    title: `${member.communityDisplayName ?? "Community member"} — community profile`,
    description: member.communityBio ?? "A public community profile.",
    path: `/community/members/${id}`,
    noindex: true,
  });
}

export default async function CommunityMemberPage({ params }: PageProps) {
  const { id } = await params;
  const member = await memberOrNull(id);
  if (!member) notFound();
  const name = member.communityDisplayName ?? "Community member";

  return (
    <>
      <PageHero
        eyebrow="Community profile"
        title={name}
        description={member.communityBio ?? "This person has not added a public bio."}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Community", href: "/community" },
          { label: "Members" },
          { label: name },
        ]}
      >
        <Badge variant="light">Member since {formatDateTime(member.createdAt)}</Badge>
      </PageHero>

      <section className="py-10 sm:py-14">
        <Container>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
            <div className="space-y-6">
              <section className="rounded-xl border border-ink-200 bg-white p-6 shadow-card">
                <h2 className="flex items-center gap-2 text-base font-semibold text-navy-900">
                  <MessageSquare className="h-4 w-4 text-green-700" aria-hidden="true" />
                  Recent discussions
                </h2>
                {member.communityDiscussions.length === 0 ? (
                  <p className="mt-3 text-sm text-ink-600">No visible discussions yet.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-ink-100">
                    {member.communityDiscussions.map((discussion) => (
                      <li key={discussion.slug} className="py-3 first:pt-0 last:pb-0">
                        <Link
                          href={`/community/discussions/${discussion.slug}`}
                          className="text-sm font-semibold text-navy-900 hover:text-green-800 hover:underline"
                        >
                          {discussion.title}
                        </Link>
                        <p className="mt-1 text-xs text-ink-600">
                          {COMMUNITY_CATEGORY_LABELS[discussion.category]} ·{" "}
                          {formatDateTime(discussion.createdAt)}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="rounded-xl border border-ink-200 bg-white p-6 shadow-card">
                <h2 className="text-base font-semibold text-navy-900">Recent replies</h2>
                {member.communityReplies.length === 0 ? (
                  <p className="mt-3 text-sm text-ink-600">No visible replies yet.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-ink-100">
                    {member.communityReplies.map((reply) => (
                      <li key={reply.id} className="py-3 first:pt-0 last:pb-0">
                        <Link
                          href={`/community/discussions/${reply.discussion.slug}`}
                          className="text-sm font-semibold text-navy-900 hover:text-green-800 hover:underline"
                        >
                          Re: {reply.discussion.title}
                        </Link>
                        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-700">
                          {reply.body}
                        </p>
                        <p className="mt-1 text-xs text-ink-600">
                          {formatDateTime(reply.createdAt)}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            <aside className="space-y-4">
              <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
                <h2 className="text-sm font-semibold text-navy-900">What is shown here</h2>
                <p className="mt-2 text-xs leading-relaxed text-ink-600">
                  This page exists because the member chose to publish a community profile.
                  It shows only the display name, bio, and visible community activity. It never
                  shows the account email, legal name, or organization memberships.
                </p>
              </div>
              <Link
                href="/community/guidelines"
                className="inline-flex text-sm font-semibold text-green-800 hover:underline"
              >
                Read the community guidelines
              </Link>
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}
