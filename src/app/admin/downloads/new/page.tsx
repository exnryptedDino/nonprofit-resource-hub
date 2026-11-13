import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/page-header";
import { DownloadForm } from "@/components/admin/download-form";
import { prisma } from "@/lib/prisma";
import { can } from "@/lib/permissions";
import { requireAdmin } from "@/server/auth";

export const metadata = { title: "New download" };

export default async function NewDownloadPage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string }>;
}) {
  const user = await requireAdmin();
  if (!can(user.role, "downloads.manage")) redirect("/admin");

  const params = await searchParams;
  const kind = params.kind === "TEMPLATE" ? "TEMPLATE" : "DOWNLOAD";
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
  const label = kind === "TEMPLATE" ? "template" : "download";

  return (
    <div>
      <AdminPageHeader
        eyebrow="Library"
        title={`New ${label}`}
        description="Upload a real document or attach one from the media library, add the library metadata, and publish it. Downloads are counted only when a file is served."
        actions={
          <Link href={kind === "TEMPLATE" ? "/admin/templates" : "/admin/downloads"} className="text-xs font-semibold text-green-800 hover:underline">
            Back to {label}s
          </Link>
        }
      />
      <DownloadForm
        kind={kind}
        initial={{
          title: "",
          slug: "",
          description: "",
          version: "1.0",
          fileId: "",
          categoryId: "",
          usageInstructions: "",
          disclaimer: "",
          previewText: "",
          lastUpdatedAt: "2026-11-12",
          status: "DRAFT",
        }}
        documents={documents}
        categories={categories}
        submitLabel={`Create ${label}`}
      />
    </div>
  );
}
