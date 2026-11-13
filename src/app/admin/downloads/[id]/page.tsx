import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/page-header";
import { DownloadForm } from "@/components/admin/download-form";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { toDateInput } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { can } from "@/lib/permissions";
import { deleteDownloadAction } from "@/server/actions/downloads";
import { requireAdmin } from "@/server/auth";
import { getDownload } from "@/server/downloads";
import { NotFoundError } from "@/server/errors";

export const metadata = { title: "Edit download" };

export default async function EditDownloadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAdmin();
  if (!can(user.role, "downloads.manage")) redirect("/admin");

  let download;
  try {
    download = await getDownload((await params).id);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }

  const [documents, categories] = await Promise.all([
    prisma.mediaAsset.findMany({
      where: { mimeType: { not: { startsWith: "image/" } } },
      orderBy: { createdAt: "desc" },
      select: { id: true, filename: true, mimeType: true },
    }),
    prisma.documentCategory.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true },
    }),
  ]);
  const basePath = download.kind === "TEMPLATE" ? "/admin/templates" : "/admin/downloads";

  return (
    <div>
      <AdminPageHeader
        eyebrow="Library"
        title={download.title}
        description={`${download.downloadCount} download(s) recorded. Editing the file or metadata changes what future visitors see and receive.`}
        actions={<Link href={basePath} className="text-xs font-semibold text-green-800 hover:underline">Back to list</Link>}
      />
      <DownloadForm
        kind={download.kind}
        initial={{
          id: download.id,
          title: download.title,
          slug: download.slug,
          description: download.description,
          version: download.version ?? "",
          fileId: download.fileId,
          categoryId: download.categoryId ?? "",
          usageInstructions: download.usageInstructions,
          disclaimer: download.disclaimer ?? "",
          previewText: download.previewText ?? "",
          lastUpdatedAt: toDateInput(download.lastUpdatedAt),
          status: download.status,
        }}
        documents={documents}
        categories={categories}
        submitLabel="Save changes"
      />
      <div className="mt-6 max-w-3xl rounded-xl border border-red-200 bg-red-50/50 p-5">
        <h2 className="text-sm font-semibold text-navy-900">Delete this {download.kind === "TEMPLATE" ? "template" : "download"}</h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-600">
          The metadata and download count are removed. The underlying file stays in the media library.
        </p>
        <form action={deleteDownloadAction} className="mt-3">
          <input type="hidden" name="id" value={download.id} />
          <input type="hidden" name="returnTo" value={basePath} />
          <ConfirmSubmit message={`Delete “${download.title}” permanently?`}>Delete</ConfirmSubmit>
        </form>
      </div>
    </div>
  );
}
