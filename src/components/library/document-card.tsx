import Link from "next/link";
import { Download, FileSpreadsheet, FileText, Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatEditorialDate } from "@/lib/format";
import type { PublicDocument } from "@/server/documents";
import { documentFormat, formatLabel } from "@/server/documents";
import { toggleFavoriteAction } from "@/server/actions/downloads";

function FormatIcon({ format }: { format: ReturnType<typeof documentFormat> }) {
  if (format === "xlsx") {
    return <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />;
  }
  return <FileText className="h-4 w-4" aria-hidden="true" />;
}

export function DocumentCard({
  item,
  isFavorite,
  signedIn,
  returnTo,
}: {
  item: PublicDocument;
  isFavorite: boolean;
  signedIn: boolean;
  returnTo: string;
}) {
  const format = documentFormat(item.file.mimeType);
  const isLegalSample =
    item.category?.slug === "legal-and-compliance" ||
    item.disclaimer?.includes("SAMPLE ONLY") === true;
  const preview = item.previewText?.trim();

  return (
    <article className="flex h-full flex-col rounded-xl border border-ink-200 bg-white p-5 shadow-card transition-colors hover:border-green-600/40 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        {item.category ? <Badge variant="green">{item.category.name}</Badge> : null}
        <Badge variant="navy">
          <FormatIcon format={format} />
          {formatLabel(format)}
        </Badge>
        {item.version ? <Badge>v{item.version}</Badge> : null}
        {isLegalSample ? <Badge variant="warning">Sample legal document</Badge> : null}
      </div>

      <h3 className="mt-3 text-lg font-semibold leading-snug text-navy-900">
        <Link
          href={`/library/downloads/${item.slug}`}
          className="rounded-sm hover:text-green-800 hover:underline hover:underline-offset-4"
        >
          {item.title}
        </Link>
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-ink-600">{item.description}</p>

      <dl className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-600">
        <div className="flex gap-1">
          <dt>Updated</dt>
          <dd className="font-medium text-ink-700">
            {formatEditorialDate(item.lastUpdatedAt ?? item.updatedAt)}
          </dd>
        </div>
        <div className="flex gap-1">
          <dt>File</dt>
          <dd className="font-medium text-ink-700">
            {formatLabel(format)}
            {item.file.sizeBytes ? ` · ${Math.max(1, Math.round(item.file.sizeBytes / 1024))} KB` : ""}
          </dd>
        </div>
      </dl>

      {preview ? (
        <details className="mt-4 rounded-lg border border-ink-100 bg-surface-50 px-3 py-2.5">
          <summary className="cursor-pointer text-xs font-semibold text-navy-900">
            What&apos;s inside
          </summary>
          <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-ink-600">
            {preview}
          </p>
        </details>
      ) : null}

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
        <Link
          href={`/library/downloads/${item.slug}`}
          className="inline-flex h-9 items-center justify-center rounded-lg border border-ink-300 bg-white px-3 text-xs font-semibold text-navy-900 hover:border-navy-800 hover:bg-navy-50"
        >
          View details
        </Link>
        <a
          href={`/api/downloads/${item.id}`}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-green-700 px-3 text-xs font-semibold text-white hover:bg-green-800"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Download
        </a>
        {signedIn ? (
          <form action={toggleFavoriteAction} className="ml-auto">
            <input type="hidden" name="downloadId" value={item.id} />
            <input type="hidden" name="returnTo" value={returnTo} />
            <button
              type="submit"
              aria-pressed={isFavorite}
              className={
                isFavorite
                  ? "inline-flex h-9 items-center gap-1.5 rounded-lg border border-green-700/35 bg-green-50 px-3 text-xs font-semibold text-green-900 hover:bg-green-100"
                  : "inline-flex h-9 items-center gap-1.5 rounded-lg border border-ink-300 bg-white px-3 text-xs font-semibold text-ink-700 hover:border-green-700/40 hover:text-green-800"
              }
            >
              <Heart
                className={isFavorite ? "h-3.5 w-3.5 fill-current" : "h-3.5 w-3.5"}
                aria-hidden="true"
              />
              {isFavorite ? "Saved" : "Save"}
            </button>
          </form>
        ) : null}
      </div>
    </article>
  );
}
