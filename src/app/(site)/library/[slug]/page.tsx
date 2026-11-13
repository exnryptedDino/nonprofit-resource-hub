import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Bookmark, CalendarCheck, GraduationCap, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { DisclaimerNotice } from "@/components/ui/notices";
import { Markdown } from "@/components/admin/markdown";
import { CONTENT_TYPE_LABELS } from "@/lib/cms-schemas";
import { formatEditorialDate } from "@/lib/format";
import { absoluteUrl, pageMetadata, serializeJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";
import { getPublishedContentBySlug, publishDueContent } from "@/server/content";
import { prisma } from "@/lib/prisma";
import { getCurrentAccount } from "@/server/auth";
import {
  isContentBookmarked,
  isLearningComplete,
} from "@/server/account";
import {
  toggleBookmarkAction,
  toggleLearningAction,
} from "@/server/actions/account";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const content = await getPublishedContentBySlug(slug);
  if (!content) return { title: "Not found" };

  const metadata = pageMetadata({
    title: content.seoTitle || content.title,
    description: content.seoDescription || content.summary,
    path: `/library/${content.slug}`,
  });

  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      type: "article",
      publishedTime: content.publishedAt?.toISOString(),
      modifiedTime: content.updatedAt.toISOString(),
      images: content.featuredImage
        ? [{ url: `/api/public/media/${content.featuredImage.id}` }]
        : undefined,
    },
  };
}

function SourceReference({ line }: { line: string }) {
  const match = line.match(/^(.*)\s+—\s+(https?:\/\/\S+)$/);
  if (!match) return <>{line}</>;
  return (
    <a
      href={match[2]}
      target="_blank"
      rel="noopener noreferrer"
      className="text-green-800 underline-offset-2 hover:underline"
    >
      {match[1]}
    </a>
  );
}

export default async function PublishedContentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await publishDueContent();
  const content = await getPublishedContentBySlug(slug);
  if (!content) notFound();

  const account = await getCurrentAccount();
  const [bookmarked, learningComplete] = account
    ? await Promise.all([
        isContentBookmarked(account.id, content.id),
        isLearningComplete(account.id, content.id),
      ])
    : [false, false];

  const related = await prisma.content.findMany({
    where: {
      status: "PUBLISHED",
      deletedAt: null,
      publishedAt: { lte: new Date() },
      id: { not: content.id },
      ...(content.categoryId ? { categoryId: content.categoryId } : {}),
    },
    orderBy: { publishedAt: "desc" },
    take: 3,
    select: { title: true, slug: true, publishedAt: true },
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: content.title,
    description: content.summary,
    datePublished: content.publishedAt?.toISOString(),
    dateModified: content.updatedAt.toISOString(),
    author: { "@type": "Person", name: content.author.name },
    publisher: {
      "@type": "Organization",
      name: site.name,
      url: site.url,
    },
    mainEntityOfPage: absoluteUrl(`/library/${content.slug}`),
    image: content.featuredImage
      ? absoluteUrl(`/api/public/media/${content.featuredImage.id}`)
      : undefined,
    articleSection: content.category?.name,
    inLanguage: "en-US",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <section className="border-b border-ink-200 bg-surface-50 py-10 sm:py-14">
        <Container className="max-w-4xl">
          <Link
            href="/library"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-600 hover:text-navy-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Knowledge center
          </Link>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge variant="navy">{CONTENT_TYPE_LABELS[content.type]}</Badge>
            {content.category ? (
              <Link href={`/library/category/${content.category.slug}`}>
                <Badge className="transition-colors hover:bg-green-50 hover:text-green-800">
                  {content.category.name}
                </Badge>
              </Link>
            ) : null}
            {content.stateCode ? <Badge>{content.stateCode}</Badge> : null}
          </div>

          <h1 className="mt-4 text-3xl font-bold leading-tight tracking-[-0.02em] text-navy-950 sm:text-4xl">
            {content.title}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-ink-600">
            {content.summary}
          </p>

          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-ink-200 pt-4 text-xs text-ink-600">
            <span className="inline-flex items-center gap-1.5">
              <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
              {content.author.name}
            </span>
            {content.publishedAt ? (
              <span>Published {formatEditorialDate(content.publishedAt)}</span>
            ) : null}
            {content.lastReviewedAt ? (
              <span className="inline-flex items-center gap-1.5">
                <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Reviewed {formatEditorialDate(content.lastReviewedAt)}
              </span>
            ) : null}
          </div>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container className="max-w-4xl">
          {content.featuredImage ? (
            <Image
              src={`/api/public/media/${content.featuredImage.id}`}
              alt={content.featuredImage.altText ?? content.featuredImage.filename}
              width={1200}
              height={630}
              sizes="(min-width: 1024px) 896px, 100vw"
              className="mb-8 h-auto w-full rounded-xl border border-ink-200"
              priority
            />
          ) : null}

          <Markdown>{content.body}</Markdown>

          <div className="mt-8 rounded-xl border border-ink-200 bg-surface-50 p-4 print:hidden">
            {account ? (
              <div className="flex flex-wrap items-center gap-2">
                <form action={toggleBookmarkAction}>
                  <input type="hidden" name="contentId" value={content.id} />
                  <input type="hidden" name="returnTo" value={`/library/${content.slug}`} />
                  <button
                    type="submit"
                    aria-pressed={bookmarked}
                    className={
                      bookmarked
                        ? "inline-flex h-10 items-center gap-2 rounded-lg border border-green-700/35 bg-green-50 px-4 text-sm font-semibold text-green-900 hover:bg-green-100"
                        : "inline-flex h-10 items-center gap-2 rounded-lg border border-ink-300 bg-white px-4 text-sm font-semibold text-navy-900 hover:border-green-700/40 hover:text-green-800"
                    }
                  >
                    <Bookmark
                      className={bookmarked ? "h-4 w-4 fill-current" : "h-4 w-4"}
                      aria-hidden="true"
                    />
                    {bookmarked ? "Saved to your dashboard" : "Save article"}
                  </button>
                </form>
                <form action={toggleLearningAction}>
                  <input type="hidden" name="contentId" value={content.id} />
                  <input type="hidden" name="returnTo" value={`/library/${content.slug}`} />
                  <button
                    type="submit"
                    aria-pressed={learningComplete}
                    className={
                      learningComplete
                        ? "inline-flex h-10 items-center gap-2 rounded-lg border border-green-700/35 bg-green-50 px-4 text-sm font-semibold text-green-900 hover:bg-green-100"
                        : "inline-flex h-10 items-center gap-2 rounded-lg border border-ink-300 bg-white px-4 text-sm font-semibold text-navy-900 hover:border-green-700/40 hover:text-green-800"
                    }
                  >
                    <GraduationCap className="h-4 w-4" aria-hidden="true" />
                    {learningComplete ? "Marked complete" : "Mark as complete"}
                  </button>
                </form>
                <Link
                  href="/dashboard/saved-articles"
                  className="text-xs font-semibold text-green-800 hover:underline"
                >
                  Open saved articles
                </Link>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2 text-sm text-ink-600">
                <Bookmark className="h-4 w-4 text-green-700" aria-hidden="true" />
                <span>Save this guide and track learning progress with a free account.</span>
                <Link
                  href={`/sign-in?next=${encodeURIComponent(`/library/${content.slug}`)}`}
                  className="font-semibold text-green-800 hover:underline"
                >
                  Sign in
                </Link>
                <span aria-hidden="true">·</span>
                <Link href="/register" className="font-semibold text-green-800 hover:underline">
                  Create account
                </Link>
              </div>
            )}
          </div>

          {content.tags.length > 0 ? (
            <div className="mt-8 flex flex-wrap gap-2">
              {content.tags.map((entry) => (
                <Badge key={entry.tag.id}>{entry.tag.name}</Badge>
              ))}
            </div>
          ) : null}

          {content.sources ? (
            <section className="mt-10 rounded-xl border border-ink-200 bg-surface-50 p-5">
              <h2 className="text-base font-semibold text-navy-900">Sources and references</h2>
              <ul className="mt-3 space-y-2">
                {content.sources
                  .split("\n")
                  .map((line) => line.trim())
                  .filter(Boolean)
                  .map((line) => (
                    <li
                      key={line}
                      className="break-words text-xs leading-relaxed text-ink-700"
                    >
                      <SourceReference line={line} />
                    </li>
                  ))}
              </ul>
            </section>
          ) : null}

          <div className="mt-8">
            <DisclaimerNotice />
          </div>

          {related.length > 0 ? (
            <section className="mt-12 border-t border-ink-200 pt-8">
              <h2 className="text-lg font-semibold text-navy-900">Related reading</h2>
              <ul className="mt-4 space-y-3">
                {related.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/library/${item.slug}`}
                      className="text-sm font-semibold text-green-800 hover:underline"
                    >
                      {item.title}
                    </Link>
                    <span className="ml-2 text-xs text-ink-600">
                      {item.publishedAt ? formatEditorialDate(item.publishedAt) : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </Container>
      </section>
    </>
  );
}
