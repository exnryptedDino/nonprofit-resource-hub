import Link from "next/link";
import { MessageSquare, Pin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { COMMUNITY_CATEGORY_LABELS } from "@/lib/community/constants";
import { formatDateTime } from "@/lib/format";
import { CommunityAuthor } from "@/components/community/author";
import type { CommunityCategory } from "@prisma/client";

export type CommunityDiscussionCardItem = {
  slug: string;
  title: string;
  body: string;
  category: CommunityCategory;
  pinned?: boolean;
  createdAt: Date;
  lastActivityAt: Date;
  author: {
    id: string;
    communityDisplayName: string | null;
    communityProfileVisible: boolean;
  };
  replyCount: number;
};

export function CommunityDiscussionCard({
  discussion,
}: {
  discussion: CommunityDiscussionCardItem;
}) {
  return (
    <article className="rounded-xl border border-ink-200 bg-white p-5 shadow-card transition-colors hover:border-green-600/40">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="green">{COMMUNITY_CATEGORY_LABELS[discussion.category]}</Badge>
        {discussion.pinned ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800">
            <Pin className="h-3 w-3" aria-hidden="true" />
            Pinned
          </span>
        ) : null}
      </div>
      <h2 className="mt-2 text-base font-semibold leading-snug text-navy-950">
        <Link href={`/community/discussions/${discussion.slug}`} className="hover:text-green-800 hover:underline">
          {discussion.title}
        </Link>
      </h2>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-700">
        {discussion.body.length > 220
          ? `${discussion.body.slice(0, 220).trimEnd()}…`
          : discussion.body}
      </p>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-ink-100 pt-3">
        <CommunityAuthor author={discussion.author} createdAt={discussion.createdAt} />
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-600">
          <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
          {discussion.replyCount} {discussion.replyCount === 1 ? "reply" : "replies"}
          <span aria-hidden="true">·</span>
          active {formatDateTime(discussion.lastActivityAt)}
        </span>
      </div>
    </article>
  );
}
