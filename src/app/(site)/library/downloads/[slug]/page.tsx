import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  CalendarDays,
  Download,
  FileText,
  Hash,
  Heart,
  Layers,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { formatEditorialDate, formatNumber } from "@/lib/format";
import { absoluteUrl, pageMetadata, serializeJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";
import { getCurrentAccount } from "@/server/auth";
import {
  documentFormat,
  formatLabel,
  getFavoriteDocumentIds,
  getLibraryDocumentBySlug,
  getRelatedDocuments,
} from "@/server/documents";
import { toggleFavoriteAction } from "@/server/actions/downloads";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const document = await getLibraryDocumentBySlug(slug);
  if (!document) return { title: "Document not found", robots: { index: false, follow: false } };

  const metadata = pageMetadata({
    title: document.title,
    description: document.description,
    path: `/library/downloads/${document.slug}`,
  });

  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      type: "article",
      modifiedTime: (document.lastUpdatedAt ?? document.updatedAt).toISOString(),
    },
  };
}

export default async function DocumentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const document = await getLibraryDocumentBySlug(slug);
  if (!document) notFound();

  const user = await getCurrentAccount();
  const [favoriteIds, related] = await Promise.all([
    user ? getFavoriteDocumentIds(user.id) : Promise.resolve(new Set<string>()),
    getRelatedDocuments(document.categoryId, document.id),
  ]);
  const isFavorite = favoriteIds.has(document.id);
  const format = documentFormat(document.file.mimeType);
  const isLegalSample =
    document.category?.slug === "legal-and-compliance" ||
    document.disclaimer?.includes("SAMPLE ONLY") === true;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "DigitalDocument",
    name: document.title,
    description: document.description,
    dateModified: (document.lastUpdatedAt ?? document.updatedAt).toISOString(),
    encodingFormat: document.file.mimeType,
    isAccessibleForFree: true,
    url: absoluteUrl(`/library/downloads/${document.slug}`),
    identifier: document.slug,
    version: document.version ?? undefined,
    genre: document.category?.name,
    publisher: {
      "@type": "Organization",
      name: site.name,
      url: site.url,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <section className="border-b border-ink-200 bg-surface-50 py-9 sm:py-12">
        <Container className="max-w-6xl">
          <Link
            href="/library/downloads"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-600 hover:text-navy-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Document library
          </Link>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {document.category ? (
              <Link href={`/library/downloads?category=${document.category.slug}`}>
                <Badge variant="green" className="transition-colors hover:bg-green-100">
                  <Layers className="h-3 w-3" aria-hidden="true" />
                  {document.category.name}
                </Badge>
              </Link>
            ) : null}
            <Badge variant="navy">
              <FileText className="h-3 w-3" aria-hidden="true" />
              {formatLabel(format)}
            </Badge>
            <Badge>Version {document.version ?? "1.0"}</Badge>
            {isLegalSample ? <Badge variant="warning">Sample legal document</Badge> : null}
          </div>

          <h1 className="mt-4 max-w-4xl text-3xl font-bold leading-tight tracking-[-0.025em] text-navy-950 sm:text-4xl">
            {document.title}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-ink-600">
            {document.description}
          </p>

          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-ink-200 pt-4 text-xs text-ink-600">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              Last updated {formatEditorialDate(document.lastUpdatedAt ?? document.updatedAt)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Hash className="h-3.5 w-3.5" aria-hidden="true" />
              Version {document.version ?? "1.0"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {formatNumber(document.downloadCount)} download{document.downloadCount === 1 ? "" : "s"} recorded
            </span>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button href={`/api/downloads/${document.id}`} size="lg">
              <Download className="h-4 w-4" aria-hidden="true" />
              Download {formatLabel(format)}
            </Button>
            {user ? (
              <form action={toggleFavoriteAction}>
                <input type="hidden" name="downloadId" value={document.id} />
                <input
                  type="hidden"
                  name="returnTo"
                  value={`/library/downloads/${document.slug}`}
                />
                <button
                  type="submit"
                  aria-pressed={isFavorite}
                  className={
                    isFavorite
                      ? "inline-flex h-12 items-center gap-2 rounded-lg border border-green-700/35 bg-green-50 px-5 text-sm font-semibold text-green-900 hover:bg-green-100"
                      : "inline-flex h-12 items-center gap-2 rounded-lg border border-ink-300 bg-white px-5 text-sm font-semibold text-navy-900 hover:border-green-700/40 hover:text-green-800"
                  }
                >
                  <Heart
                    className={isFavorite ? "h-4 w-4 fill-current" : "h-4 w-4"}
                    aria-hidden="true"
                  />
                  {isFavorite ? "Saved to your list" : "Save document"}
                </button>
              </form>
            ) : (
              <Button
                href={`/sign-in?next=${encodeURIComponent(`/library/downloads/${document.slug}`)}`}
                variant="outline"
                size="lg"
              >
                <Bookmark className="h-4 w-4" aria-hidden="true" />
                Sign in to save
              </Button>
            )}
          </div>
        </Container>
      </section>

      <section className="py-10 sm:py-14">
        <Container className="max-w-6xl">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
            <div className="space-y-8">
              <section aria-labelledby="preview-heading">
                <h2 id="preview-heading" className="text-xl font-semibold text-navy-900">
                  Preview
                </h2>
                {format === "pdf" ? (
                  <div className="mt-3 overflow-hidden rounded-xl border border-ink-200 bg-white shadow-card">
                    <iframe
                      src={`/api/downloads/${document.id}/preview`}
                      title={`PDF preview of ${document.title}`}
                      className="h-[560px] w-full"
                      loading="lazy"
                    />
                    <p className="border-t border-ink-200 bg-surface-50 px-4 py-2 text-xs text-ink-600">
                      Inline PDF preview. The download button saves the same file to your device.
                    </p>
                  </div>
                ) : (
                  <div className="mt-3 rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-6">
                    <p className="text-sm leading-relaxed text-ink-600">
                      This {formatLabel(format)} file opens in {format === "xlsx" ? "Excel or a compatible spreadsheet app" : "Word or a compatible document editor"}. The outline below shows what is inside.
                    </p>
                    {document.previewText ? (
                      <div className="mt-4 whitespace-pre-line rounded-lg border border-ink-100 bg-surface-50 p-4 text-sm leading-relaxed text-ink-700">
                        {document.previewText}
                      </div>
                    ) : null}
                    <p className="mt-4 text-xs text-ink-600">
                      Download the file to view the full document, including instructions, fields,
                      tables, and the disclaimer.
                    </p>
                  </div>
                )}
              </section>

              <section aria-labelledby="usage-heading" className="rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-6">
                <h2 id="usage-heading" className="text-xl font-semibold text-navy-900">
                  How to use this document
                </h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-700">
                  {document.usageInstructions || "Review the document, adapt it to your organization, and obtain qualified review before adopting it."}
                </p>
              </section>

              <section aria-labelledby="disclaimer-heading" className="rounded-xl border border-amber-200 bg-amber-50/70 p-5 sm:p-6">
                <h2 id="disclaimer-heading" className="flex items-center gap-2 text-base font-semibold text-ink-900">
                  <AlertTriangle className="h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
                  Disclaimer
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-700">
                  {document.disclaimer ??
                    "This is an educational template, not legal, tax, financial, or accounting advice. It is not an official IRS or government form. Adapt it to your organization and obtain qualified professional review before use."}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-ink-600">
                  This document is provided for general informational purposes and does not create an
                  attorney-client, accountant-client, or advisory relationship with Nonprofit
                  Resource Hub.
                </p>
              </section>
            </div>

            <aside className="space-y-5 lg:sticky lg:top-24">
              <section className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
                <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-ink-600">
                  File details
                </h2>
                <dl className="mt-3 space-y-3 text-sm">
                  <div>
                    <dt className="text-xs text-ink-600">Category</dt>
                    <dd className="font-medium text-navy-900">{document.category?.name ?? "Uncategorized"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-600">Format</dt>
                    <dd className="font-medium text-navy-900">{formatLabel(format)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-600">Version</dt>
                    <dd className="font-medium text-navy-900">{document.version ?? "1.0"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-600">File size</dt>
                    <dd className="font-medium text-navy-900">
                      {document.file.sizeBytes
                        ? `${Math.max(1, Math.round(document.file.sizeBytes / 1024))} KB`
                        : "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-600">Last updated</dt>
                    <dd className="font-medium text-navy-900">
                      {formatEditorialDate(document.lastUpdatedAt ?? document.updatedAt)}
                    </dd>
                  </div>
                </dl>
                <Button href={`/api/downloads/${document.id}`} className="mt-5 w-full">
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download file
                </Button>
                <p className="mt-2 text-center text-[11px] text-ink-600">
                  Free download. No email address required.
                </p>
              </section>

              {related.length > 0 ? (
                <section className="rounded-xl border border-ink-200 bg-surface-50 p-5">
                  <h2 className="text-sm font-semibold text-navy-900">More in {document.category?.name}</h2>
                  <ul className="mt-3 space-y-2.5">
                    {related.map((entry) => (
                      <li key={entry.id}>
                        <Link
                          href={`/library/downloads/${entry.slug}`}
                          className="text-sm font-medium text-green-800 underline-offset-2 hover:underline"
                        >
                          {entry.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}
