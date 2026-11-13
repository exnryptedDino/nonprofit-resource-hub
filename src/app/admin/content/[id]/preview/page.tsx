import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Markdown } from "@/components/admin/markdown";
import { StatusBadge } from "@/components/admin/status-badge";
import { CONTENT_TYPE_LABELS } from "@/lib/cms-schemas";
import { formatDateTime } from "@/lib/format";
import { requireAdmin } from "@/server/auth";
import { getContent } from "@/server/content";
import { NotFoundError } from "@/server/errors";

export const metadata = {
  title: "Content preview",
  robots: { index: false, follow: false },
};

export default async function ContentPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAdmin();
  const { id } = await params;

  let content;
  try {
    content = await getContent(user, id);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/admin/content/${content.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-600 hover:text-navy-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to editor
        </Link>
        <div className="flex items-center gap-2">
          <StatusBadge status={content.status} scheduledFor={content.scheduledFor} />
          {content.status === "PUBLISHED" ? (
            <Link
              href={`/library/${content.slug}`}
              target="_blank"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-navy-900 px-2.5 text-[11px] font-semibold text-white"
            >
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
              View public page
            </Link>
          ) : null}
        </div>
      </div>

      <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-ink-700">
        Private preview. {content.status === "PUBLISHED"
          ? "This item is live; the preview reflects the latest saved version."
          : "This item is not visible to the public."}
      </div>

      <article className="rounded-xl border border-ink-200 bg-white px-5 py-8 shadow-card sm:px-10 sm:py-10">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-green-800">
          {CONTENT_TYPE_LABELS[content.type]}
          {content.category ? ` · ${content.category.name}` : ""}
          {content.stateCode ? ` · ${content.stateCode}` : ""}
        </p>
        <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-navy-950 sm:text-4xl">
          {content.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-600">{content.summary}</p>

        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 border-y border-ink-200 py-3 text-xs text-ink-600">
          <span>By {content.author.name}</span>
          <span>Updated {formatDateTime(content.updatedAt)}</span>
          {content.publishedAt ? <span>Published {formatDateTime(content.publishedAt)}</span> : null}
          {content.lastReviewedAt ? <span>Reviewed {formatDateTime(content.lastReviewedAt)}</span> : null}
        </div>

        {content.featuredImage ? (
          <Image
            src={`/api/media/${content.featuredImage.id}`}
            alt={content.featuredImage.altText ?? content.featuredImage.filename}
            width={1200}
            height={630}
            unoptimized
            className="mt-6 h-auto w-full rounded-xl border border-ink-200"
          />
        ) : null}

        <div className="mt-8">
          <Markdown>{content.body || "_No content has been written yet._"}</Markdown>
        </div>

        {content.sources ? (
          <section className="mt-10 rounded-xl border border-ink-200 bg-surface-50 p-5">
            <h2 className="text-sm font-semibold text-navy-900">Sources and references</h2>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink-700">
              {content.sources.split("\n").filter(Boolean).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        ) : null}
      </article>
    </div>
  );
}
