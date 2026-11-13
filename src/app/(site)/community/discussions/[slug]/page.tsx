import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Bookmark,
  ExternalLink,
  Flag,
  MessageSquare,
  Pencil,
  Pin,
  UserPlus,
} from "lucide-react";
import { ActionForm } from "@/components/admin/action-form";
import { Field, selectClass, textareaClass } from "@/components/admin/form-fields";
import { CommunityAuthor } from "@/components/community/author";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import {
  COMMUNITY_CATEGORY_LABELS,
  COMMUNITY_REPORT_OPTIONS,
  REACTION_OPTIONS,
} from "@/lib/community/constants";
import { formatDateTime } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { getCurrentAccount } from "@/server/auth";
import { getDiscussionForViewer } from "@/server/community";
import {
  createReplyAction,
  reportContentAction,
  toggleFollowAction,
  toggleReactionAction,
  toggleSaveAction,
  updateReplyAction,
} from "@/server/actions/community";
import type { CommunityReactionType } from "@prisma/client";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    created?: string;
    replied?: string;
    updated?: string;
    error?: string;
    replyPage?: string;
  }>;
};

async function discussionOrNull(
  slug: string,
  viewerId: string | null,
  replyPage = 1,
) {
  try {
    return await getDiscussionForViewer(slug, viewerId, { replyPage });
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await discussionOrNull(slug, null);
  if (!data) return { title: "Discussion not found" };
  return pageMetadata({
    title: `${data.discussion.title} — community discussion`,
    description: data.discussion.body.slice(0, 160),
    path: `/community/discussions/${slug}`,
  });
}

function ReactionBar({
  targetType,
  id,
  returnTo,
  counts,
  active,
}: {
  targetType: "discussion" | "reply";
  id: string;
  returnTo: string;
  counts: Record<string, number>;
  active: CommunityReactionType | null;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {REACTION_OPTIONS.map((option) => {
        const isActive = active === option.value;
        return (
          <form key={option.value} action={toggleReactionAction}>
            <input type="hidden" name="targetType" value={targetType} />
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="type" value={option.value} />
            <input type="hidden" name="returnTo" value={returnTo} />
            <button
              type="submit"
              aria-pressed={isActive}
              className={
                isActive
                  ? "inline-flex h-8 items-center gap-1.5 rounded-full bg-green-100 px-3 text-xs font-semibold text-green-900 ring-1 ring-inset ring-green-300"
                  : "inline-flex h-8 items-center gap-1.5 rounded-full border border-ink-200 bg-white px-3 text-xs font-medium text-ink-700 hover:border-green-600/40 hover:text-green-800"
              }
            >
              {option.label}
              <span className="tabular-nums text-ink-600">{counts[option.value] ?? 0}</span>
            </button>
          </form>
        );
      })}
    </div>
  );
}

function ReportForm({
  targetType,
  targetId,
}: {
  targetType: "discussion" | "reply";
  targetId: string;
}) {
  return (
    <details className="mt-3 rounded-lg border border-ink-200 bg-surface-50 px-3 py-2">
      <summary className="cursor-pointer text-xs font-semibold text-ink-700">
        Report inappropriate content
      </summary>
      <div className="mt-3">
        <ActionForm action={reportContentAction} submitLabel="Submit report" className="space-y-3">
          <input type="hidden" name="targetType" value={targetType} />
          <input type="hidden" name="targetId" value={targetId} />
          <Field label="Reason" htmlFor={`report-category-${targetId}`} required>
            <select
              id={`report-category-${targetId}`}
              name="category"
              required
              defaultValue="SPAM"
              className={selectClass}
            >
              {COMMUNITY_REPORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label="What should the moderator know?"
            htmlFor={`report-details-${targetId}`}
            required
            hint="Do not include passwords or private records."
          >
            <textarea
              id={`report-details-${targetId}`}
              name="details"
              required
              minLength={10}
              maxLength={2000}
              rows={3}
              className={textareaClass}
              placeholder="Explain the problem briefly."
            />
          </Field>
        </ActionForm>
      </div>
    </details>
  );
}

export default async function DiscussionPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const account = await getCurrentAccount();
  const requestedReplyPage = Number.parseInt(query.replyPage ?? "1", 10);
  const data = await discussionOrNull(
    slug,
    account?.id ?? null,
    Number.isInteger(requestedReplyPage) && requestedReplyPage > 0
      ? requestedReplyPage
      : 1,
  );
  if (!data) notFound();

  const { discussion, replies, reactions, viewer, replyTotal, replyPage, replyPages } = data;
  const path = `/community/discussions/${slug}`;

  return (
    <>
      <PageHero
        eyebrow="Community discussion"
        title={discussion.title}
        description={`${COMMUNITY_CATEGORY_LABELS[discussion.category]} · active ${formatDateTime(discussion.lastActivityAt)}`}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Community", href: "/community" },
          { label: "Discussions", href: "/community/discussions" },
          { label: discussion.title },
        ]}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="light">{COMMUNITY_CATEGORY_LABELS[discussion.category]}</Badge>
          {discussion.pinned ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-100">
              <Pin className="h-3.5 w-3.5" aria-hidden="true" />
              Pinned
            </span>
          ) : null}
          {account ? (
            <Button href="/community/discussions/new" variant="outlineLight" size="sm">
              Start a discussion
            </Button>
          ) : null}
        </div>
      </PageHero>

      <section className="py-8 sm:py-12">
        <Container>
          {query.error ? (
            <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
              {query.error}
            </div>
          ) : null}
          {query.created || query.replied || query.updated ? (
            <div role="status" className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-900">
              {query.created
                ? "Discussion posted."
                : query.replied
                  ? "Reply posted."
                  : "Discussion updated."}
            </div>
          ) : null}

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
            <div className="space-y-4">
              <article className="rounded-xl border border-ink-200 bg-white p-6 shadow-card">
                <CommunityAuthor
                  author={discussion.author}
                  createdAt={discussion.createdAt}
                />
                <div className="mt-4 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-ink-800">
                  {discussion.body}
                </div>
                {discussion.resourceUrl ? (
                  <a
                    href={discussion.resourceUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs font-semibold text-green-900 hover:bg-green-100"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    Open the linked resource
                  </a>
                ) : null}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 pt-4">
                  <ReactionBar
                    targetType="discussion"
                    id={discussion.id}
                    returnTo={path}
                    counts={reactions}
                    active={viewer.reaction}
                  />
                  <div className="flex flex-wrap gap-2">
                    {account ? (
                      <>
                        <form action={toggleFollowAction}>
                          <input type="hidden" name="targetType" value="discussion" />
                          <input type="hidden" name="id" value={discussion.id} />
                          <input type="hidden" name="returnTo" value={path} />
                          <button
                            type="submit"
                            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-ink-200 bg-white px-3 text-xs font-semibold text-ink-700 hover:border-green-600/40 hover:text-green-800"
                          >
                            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                            {viewer.following ? "Unfollow" : "Follow"}
                          </button>
                        </form>
                        <form action={toggleSaveAction}>
                          <input type="hidden" name="id" value={discussion.id} />
                          <input type="hidden" name="returnTo" value={path} />
                          <button
                            type="submit"
                            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-ink-200 bg-white px-3 text-xs font-semibold text-ink-700 hover:border-green-600/40 hover:text-green-800"
                          >
                            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                            {viewer.saved ? "Saved" : "Save"}
                          </button>
                        </form>
                      </>
                    ) : null}
                    {account?.id === discussion.author.id ? (
                      <Button href={`${path}/edit`} variant="outline" size="sm">
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit post
                      </Button>
                    ) : null}
                  </div>
                </div>
                {account ? <ReportForm targetType="discussion" targetId={discussion.id} /> : null}
              </article>

              <section aria-labelledby="replies-heading" className="rounded-xl border border-ink-200 bg-white shadow-card">
                <div className="border-b border-ink-200 px-5 py-4">
                  <h2 id="replies-heading" className="flex items-center gap-2 text-base font-semibold text-navy-900">
                    <MessageSquare className="h-4 w-4 text-green-700" aria-hidden="true" />
                    {replyTotal} {replyTotal === 1 ? "reply" : "replies"}
                  </h2>
                  <p className="mt-1 text-xs text-ink-600">
                    Replies are shown oldest first. Removed replies are not displayed.
                    {replyPages > 1
                      ? ` Page ${replyPage} of ${replyPages}; each page shows up to 50.`
                      : ""}
                  </p>
                </div>
                {replies.length === 0 ? (
                  <p className="px-5 py-8 text-sm text-ink-600">
                    No replies yet. A useful answer with concrete context is welcome.
                  </p>
                ) : (
                  <ul className="divide-y divide-ink-100">
                    {replies.map((reply) => (
                      <li key={reply.id} className="px-5 py-5">
                        <CommunityAuthor
                          author={reply.author}
                          createdAt={reply.createdAt}
                          updatedAt={reply.updatedAt}
                        />
                        <div className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-ink-800">
                          {reply.body}
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-3">
                          <ReactionBar
                            targetType="reply"
                            id={reply.id}
                            returnTo={path}
                            counts={reply.reactions}
                            active={reply.viewerReaction}
                          />
                          {account?.id === reply.author.id ? (
                            <details className="text-xs">
                              <summary className="cursor-pointer font-semibold text-ink-600 hover:text-green-800">
                                Edit reply
                              </summary>
                              <div className="mt-3 rounded-lg border border-ink-200 bg-surface-50 p-3">
                                <ActionForm
                                  action={updateReplyAction}
                                  submitLabel="Save reply"
                                  className="space-y-3"
                                >
                                  <input type="hidden" name="replyId" value={reply.id} />
                                  <input type="hidden" name="slug" value={slug} />
                                  <Field label="Reply" htmlFor={`edit-reply-${reply.id}`} required>
                                    <textarea
                                      id={`edit-reply-${reply.id}`}
                                      name="body"
                                      required
                                      minLength={2}
                                      maxLength={5000}
                                      rows={4}
                                      defaultValue={reply.body}
                                      className={textareaClass}
                                    />
                                  </Field>
                                </ActionForm>
                              </div>
                            </details>
                          ) : null}
                        </div>
                        {account && account.id !== reply.author.id ? (
                          <ReportForm targetType="reply" targetId={reply.id} />
                        ) : null}
                      </li>
                    ))}
                  </ul>
                )}
                {replyPages > 1 ? (
                  <nav
                    className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-100 px-5 py-3 text-xs"
                    aria-label="Reply pagination"
                  >
                    <span className="text-ink-600">
                      Page {replyPage} of {replyPages}
                    </span>
                    <div className="flex gap-2">
                      {replyPage > 1 ? (
                        <Link
                          href={`${path}?replyPage=${replyPage - 1}`}
                          className="rounded-md border border-ink-300 bg-white px-3 py-1.5 font-semibold text-navy-900 hover:bg-ink-100"
                        >
                          Newer replies
                        </Link>
                      ) : null}
                      {replyPage < replyPages ? (
                        <Link
                          href={`${path}?replyPage=${replyPage + 1}`}
                          className="rounded-md border border-ink-300 bg-white px-3 py-1.5 font-semibold text-navy-900 hover:bg-ink-100"
                        >
                          Older replies
                        </Link>
                      ) : null}
                    </div>
                  </nav>
                ) : null}
              </section>

              <section className="rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-6">
                <h2 className="text-base font-semibold text-navy-900">Add a reply</h2>
                {account ? (
                  <div className="mt-3">
                    <ActionForm action={createReplyAction} submitLabel="Post reply" className="space-y-3">
                      <input type="hidden" name="discussionId" value={discussion.id} />
                      <input type="hidden" name="slug" value={slug} />
                      <Field
                        label="Your reply"
                        htmlFor="reply-body"
                        required
                        hint="Plain text only. Do not post private records or contact information."
                      >
                        <textarea
                          id="reply-body"
                          name="body"
                          required
                          minLength={2}
                          maxLength={5000}
                          rows={5}
                          className={textareaClass}
                          placeholder="Answer the question or add useful context."
                        />
                      </Field>
                    </ActionForm>
                  </div>
                ) : (
                  <div className="mt-3 rounded-lg border border-ink-200 bg-surface-50 p-4">
                    <p className="text-sm text-ink-700">
                      Sign in to reply, react, follow, or save this discussion.
                    </p>
                    <Button
                      href={`/sign-in?next=${encodeURIComponent(path)}`}
                      size="sm"
                      className="mt-3"
                    >
                      Sign in
                    </Button>
                  </div>
                )}
              </section>
            </div>

            <aside className="space-y-4">
              <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
                <h2 className="text-sm font-semibold text-navy-900">About this space</h2>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink-600">
                  <li>Posts are plain text and rendered escaped; no raw HTML is executed.</li>
                  <li>Your account name and email are never shown on a post.</li>
                  <li>Organization membership is not displayed automatically.</li>
                  <li>Reports are reviewed by community moderators, not by the post author.</li>
                </ul>
                <Link
                  href="/community/guidelines"
                  className="mt-3 inline-flex text-xs font-semibold text-green-800 hover:underline"
                >
                  Community guidelines
                </Link>
              </div>
              <div className="rounded-xl border border-green-200 bg-green-50/60 p-5">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-green-900">
                  <Flag className="h-4 w-4" aria-hidden="true" />
                  See something wrong?
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-700">
                  Use the report control under a post or reply. Reports go to the moderation
                  queue with the reason you provide.
                </p>
              </div>
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}
