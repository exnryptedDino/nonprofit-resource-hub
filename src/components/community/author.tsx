import Link from "next/link";
import { formatDateTime } from "@/lib/format";

export function CommunityAuthor({
  author,
  createdAt,
  updatedAt,
}: {
  author: {
    id: string;
    communityDisplayName: string | null;
    communityProfileVisible: boolean;
  };
  createdAt: Date | string;
  updatedAt?: Date | string;
}) {
  const name = author.communityDisplayName?.trim() || "Community member";
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-600">
      {author.communityProfileVisible ? (
        <Link
          href={`/community/members/${author.id}`}
          className="font-semibold text-ink-800 hover:text-green-800 hover:underline"
        >
          {name}
        </Link>
      ) : (
        <span className="font-semibold text-ink-800">{name}</span>
      )}
      <span aria-hidden="true">·</span>
      <time dateTime={new Date(createdAt).toISOString()}>{formatDateTime(createdAt)}</time>
      {updatedAt && new Date(updatedAt).getTime() !== new Date(createdAt).getTime() ? (
        <span className="text-ink-500">edited</span>
      ) : null}
    </div>
  );
}
