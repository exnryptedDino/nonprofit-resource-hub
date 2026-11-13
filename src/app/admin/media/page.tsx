import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FileText, ImageOff } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { Notice } from "@/components/admin/notice";
import { EmptyState } from "@/components/admin/empty-state";
import { Field, inputClass, selectClass } from "@/components/admin/form-fields";
import { formatBytes, formatDateTime } from "@/lib/format";
import { can } from "@/lib/permissions";
import { deleteMediaAction, uploadMediaAction } from "@/server/actions/media";
import { requireAdmin } from "@/server/auth";
import { listMedia } from "@/server/media";

export const metadata = { title: "Media library" };

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kind?: string; uploaded?: string; deleted?: string; error?: string }>;
}) {
  const user = await requireAdmin();
  if (!can(user.role, "media.read")) redirect("/admin");
  const sp = await searchParams;
  const kind = sp.kind === "image" || sp.kind === "document" ? sp.kind : undefined;
  const assets = await listMedia(user, { q: sp.q, kind });
  const canUpload = can(user.role, "media.upload");
  const canDelete = can(user.role, "media.delete");

  return (
    <div>
      <AdminPageHeader
        eyebrow="Assets"
        title="Media library"
        description="Uploads are validated by MIME type, magic bytes, and size. Files are stored outside the public web root and served only to authorized staff."
      />

      <Notice
        error={sp.error}
        success={sp.deleted ? "File deleted." : sp.uploaded ? "File uploaded." : undefined}
      />

      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <div className="space-y-5">
          {canUpload ? (
            <section className="h-fit rounded-xl border border-ink-200 bg-white p-5 shadow-card">
              <h2 className="text-base font-semibold text-navy-900">Upload a file</h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-600">
                Images: JPG, PNG, WebP, GIF (10 MB). Documents: PDF, DOCX, XLSX, PPTX, CSV, TXT (25 MB). SVG and executables are rejected.
              </p>
              <ActionForm action={uploadMediaAction} submitLabel="Upload file" className="mt-4 space-y-4">
                <Field label="File" htmlFor="file" required>
                  <input
                    id="file"
                    name="file"
                    type="file"
                    required
                    accept=".jpg,.jpeg,.png,.webp,.gif,.pdf,.docx,.xlsx,.pptx,.csv,.txt"
                    className="block w-full rounded-lg border border-ink-300 bg-white px-3 py-2 text-sm text-ink-700 file:mr-3 file:rounded-md file:border-0 file:bg-navy-900 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                  />
                </Field>
                <Field label="Alt text" htmlFor="altText" hint="Required in practice for images. Describe the content, not the filename.">
                  <input id="altText" name="altText" maxLength={300} className={inputClass} />
                </Field>
              </ActionForm>
            </section>
          ) : null}

          <section className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
            <h2 className="text-sm font-semibold text-navy-900">Storage note</h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-600">
              Local development stores uploads in <code className="rounded bg-ink-100 px-1 py-0.5">storage/uploads</code>, which is gitignored. Production needs object storage and a backup policy before launch; this is tracked in the TODO.
            </p>
          </section>
        </div>

        <div>
          <form method="get" action="/admin/media" className="mb-5 grid gap-3 rounded-xl border border-ink-200 bg-white p-4 shadow-card sm:grid-cols-[1fr_180px_auto]">
            <div>
              <label htmlFor="q" className="sr-only">Search files</label>
              <input id="q" name="q" type="search" defaultValue={sp.q ?? ""} placeholder="Search filename or alt text" className={inputClass} />
            </div>
            <div>
              <label htmlFor="kind" className="sr-only">File type</label>
              <select id="kind" name="kind" defaultValue={kind ?? ""} className={selectClass}>
                <option value="">All files</option>
                <option value="image">Images</option>
                <option value="document">Documents</option>
              </select>
            </div>
            <button type="submit" className="h-10 rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-800">Filter</button>
          </form>

          {assets.length === 0 ? (
            <EmptyState
              title="No files"
              description={canUpload ? "Upload an image or document to use in content and downloads." : "No files match the current filters."}
            />
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2">
              {assets.map((asset) => {
                const isImage = asset.mimeType.startsWith("image/");
                return (
                  <li key={asset.id} className="overflow-hidden rounded-xl border border-ink-200 bg-white shadow-card">
                    <div className="relative flex h-40 items-center justify-center border-b border-ink-200 bg-surface-50">
                      {isImage ? (
                        <Image
                          src={`/api/media/${asset.id}`}
                          alt={asset.altText ?? asset.filename}
                          width={400}
                          height={240}
                          unoptimized
                          className="h-full w-full object-contain p-2"
                        />
                      ) : (
                        <div className="text-center">
                          <FileText className="mx-auto h-8 w-8 text-green-800" aria-hidden="true" />
                          <p className="mt-2 line-clamp-2 max-w-[220px] px-3 text-xs text-ink-600">{asset.filename}</p>
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <p className="truncate text-sm font-semibold text-navy-900" title={asset.filename}>{asset.filename}</p>
                      <dl className="mt-2 space-y-1 text-[11px] text-ink-600">
                        <div className="flex justify-between gap-2"><dt>Type</dt><dd className="truncate font-mono">{asset.mimeType}</dd></div>
                        <div className="flex justify-between gap-2"><dt>Size</dt><dd>{formatBytes(asset.sizeBytes)}</dd></div>
                        <div className="flex justify-between gap-2"><dt>Uploaded</dt><dd>{formatDateTime(asset.createdAt)}</dd></div>
                        <div className="flex justify-between gap-2"><dt>Used by</dt><dd>{asset._count.featuredFor} content · {asset._count.downloads} download(s)</dd></div>
                      </dl>
                      {asset.altText ? <p className="mt-2 line-clamp-2 text-[11px] italic text-ink-600">“{asset.altText}”</p> : null}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Link
                          href={`/api/media/${asset.id}`}
                          target="_blank"
                          className="inline-flex h-8 items-center rounded-md border border-ink-300 px-2.5 text-[11px] font-semibold text-navy-900 hover:bg-ink-100"
                        >
                          Open file
                        </Link>
                        {canDelete ? (
                          <form action={deleteMediaAction}>
                            <input type="hidden" name="id" value={asset.id} />
                            <ConfirmSubmit message={`Delete “${asset.filename}”? Files used by content or downloads cannot be removed.`}>Delete</ConfirmSubmit>
                          </form>
                        ) : null}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {assets.length === 0 ? (
            <p className="mt-4 flex items-center gap-2 text-xs text-ink-600">
              <ImageOff className="h-4 w-4" aria-hidden="true" />
              Files are never served from a public directory.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
