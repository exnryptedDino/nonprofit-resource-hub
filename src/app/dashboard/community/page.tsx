import type { Metadata } from "next";
import Link from "next/link";
import { Bookmark, MessageSquare, Plus, UserPlus } from "lucide-react";
import {
  DashboardEmpty,
  DashboardPageHeader,
  DashboardPanel,
  DashboardStat,
} from "@/components/dashboard/dashboard-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { COMMUNITY_CATEGORY_LABELS } from "@/lib/community/constants";
import { formatDateTime } from "@/lib/format";
import { getCurrentAccount } from "@/server/auth";
import { listMyCommunityActivity } from "@/server/community";

export const metadata: Metadata = { title: "Community activity" };

export default async function DashboardCommunityPage() {
  const account = await getCurrentAccount();
  if (!account) return null;
  const activity = await listMyCommunityActivity(account.id);

  return (
    <div>
      <DashboardPageHeader
        eyebrow="Community"
        title="Your community activity"
        description="Return to the discussions you started, saved, or followed. Your public display name and profile visibility are controlled in account settings."
        actions={
          <>
            <Button href="/community/discussions/new">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Start a discussion
            </Button>
            <Button href="/dashboard/settings" variant="outline">
              Privacy settings
            </Button>
          </>
        }
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStat
          label="My discussions"
          value={activity.myDiscussions.length}
          hint="Visible posts you started"
        />
        <DashboardStat
          label="Saved"
          value={activity.saved.length}
          hint="Discussions you saved"
        />
        <DashboardStat
          label="Following"
          value={activity.followed.length}
          hint="Discussions you follow"
        />
        <DashboardStat
          label="Topics"
          value={activity.categories.length}
          hint="Categories you follow"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <DashboardPanel
          title="My discussions"
          description="Edit your own posts or reopen the conversation."
          actions={
            <Link href="/community/discussions" className="text-xs font-semibold text-green-800 hover:underline">
              All discussions
            </Link>
          }
        >
          {activity.myDiscussions.length === 0 ? (
            <DashboardEmpty
              title="You have not posted yet"
              description="Ask a real question or share a resource with the community."
              action={<Button href="/community/discussions/new" size="sm">Start a discussion</Button>}
            />
          ) : (
            <ul className="divide-y divide-ink-100">
              {activity.myDiscussions.map((discussion) => (
                <li key={discussion.id} className="py-3 first:pt-0 last:pb-0">
                  <Link
                    href={`/community/discussions/${discussion.slug}`}
                    className="text-sm font-semibold text-navy-900 hover:text-green-800 hover:underline"
                  >
                    {discussion.title}
                  </Link>
                  <p className="mt-1 text-xs text-ink-600">
                    {COMMUNITY_CATEGORY_LABELS[discussion.category]} · active{" "}
                    {formatDateTime(discussion.lastActivityAt)}
                  </p>
                  <Link
                    href={`/community/discussions/${discussion.slug}/edit`}
                    className="mt-1 inline-flex text-[11px] font-semibold text-green-800 hover:underline"
                  >
                    Edit post
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </DashboardPanel>

        <DashboardPanel
          title="Saved discussions"
          description="A private list only you can see."
          actions={<Bookmark className="h-4 w-4 text-green-700" aria-hidden="true" />}
        >
          {activity.saved.length === 0 ? (
            <p className="text-sm text-ink-600">No saved discussions yet.</p>
          ) : (
            <ul className="divide-y divide-ink-100">
              {activity.saved.map((discussion) => (
                <li key={discussion.id} className="py-3 first:pt-0 last:pb-0">
                  <Link
                    href={`/community/discussions/${discussion.slug}`}
                    className="text-sm font-semibold text-navy-900 hover:text-green-800 hover:underline"
                  >
                    {discussion.title}
                  </Link>
                  <p className="mt-1 text-xs text-ink-600">
                    {COMMUNITY_CATEGORY_LABELS[discussion.category]}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </DashboardPanel>

        <DashboardPanel
          title="Discussions you follow"
          description="Followed discussions stay here even as new replies arrive."
          actions={<UserPlus className="h-4 w-4 text-green-700" aria-hidden="true" />}
        >
          {activity.followed.length === 0 ? (
            <p className="text-sm text-ink-600">No followed discussions yet.</p>
          ) : (
            <ul className="divide-y divide-ink-100">
              {activity.followed.map((discussion) => (
                <li key={discussion.id} className="py-3 first:pt-0 last:pb-0">
                  <Link
                    href={`/community/discussions/${discussion.slug}`}
                    className="text-sm font-semibold text-navy-900 hover:text-green-800 hover:underline"
                  >
                    {discussion.title}
                  </Link>
                  <p className="mt-1 text-xs text-ink-600">
                    {COMMUNITY_CATEGORY_LABELS[discussion.category]} · active{" "}
                    {formatDateTime(discussion.lastActivityAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </DashboardPanel>

        <DashboardPanel
          title="Followed topics"
          description="Use the discussion list to follow or unfollow a category."
          actions={<MessageSquare className="h-4 w-4 text-green-700" aria-hidden="true" />}
        >
          {activity.categories.length === 0 ? (
            <p className="text-sm text-ink-600">No followed topics yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {activity.categories.map((category) => (
                <Link
                  key={category}
                  href={`/community/discussions?category=${category}`}
                  className="inline-flex"
                >
                  <Badge variant="green">{COMMUNITY_CATEGORY_LABELS[category]}</Badge>
                </Link>
              ))}
            </div>
          )}
        </DashboardPanel>
      </div>
    </div>
  );
}
