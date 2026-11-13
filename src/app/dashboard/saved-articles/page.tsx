import type { Metadata } from "next";
import Link from "next/link";
import { Bookmark, BookmarkMinus, Plus } from "lucide-react";
import {
  DashboardEmpty,
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/dashboard/dashboard-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CONTENT_TYPE_LABELS } from "@/lib/cms-schemas";
import { formatEditorialDate } from "@/lib/format";
import { toggleBookmarkAction } from "@/server/actions/account";
import { listSavedArticles } from "@/server/account";
import { requireAccount } from "@/server/auth";

export const metadata: Metadata = { title: "Saved articles" };

export default async function SavedArticlesPage() {
  const account = await requireAccount();
  const items = await listSavedArticles(account.id);

  return (
    <div>
      <DashboardPageHeader
        eyebrow="Saved articles"
        title="Reading you kept for later"
        description="Knowledge-center guides saved to your account. Saving creates a bookmark; it does not mark the guide complete or verify its contents for your organization."
        actions={
          <Button href="/library" variant="outline" size="sm">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Browse the library
          </Button>
        }
      />

      {items.length === 0 ? (
        <DashboardEmpty
          title="No saved articles yet"
          description="Open a knowledge-center guide and choose “Save article” to keep it here."
          action={<Button href="/library">Browse the knowledge center</Button>}
        />
      ) : (
        <DashboardPanel
          title={`${items.length} saved article${items.length === 1 ? "" : "s"}`}
          description="Newest saves first."
        >
          <ul className="divide-y divide-ink-100">
            {items.map((item) => (
              <li key={item.id} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
                <Bookmark className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/library/${item.slug}`}
                    className="text-sm font-semibold text-navy-900 hover:text-green-800 hover:underline"
                  >
                    {item.title}
                  </Link>
                  <p className="mt-1 text-sm leading-relaxed text-ink-600">{item.summary}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Badge variant="navy">{CONTENT_TYPE_LABELS[item.type]}</Badge>
                    {item.category ? <Badge>{item.category.name}</Badge> : null}
                    <span className="text-[11px] text-ink-600">
                      Published {formatEditorialDate(item.publishedAt)}
                    </span>
                  </div>
                </div>
                <form action={toggleBookmarkAction}>
                  <input type="hidden" name="contentId" value={item.id} />
                  <input type="hidden" name="returnTo" value="/dashboard/saved-articles" />
                  <button
                    type="submit"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-ink-300 bg-white px-3 text-xs font-semibold text-ink-700 hover:border-red-300 hover:text-red-700"
                  >
                    <BookmarkMinus className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </DashboardPanel>
      )}
    </div>
  );
}
