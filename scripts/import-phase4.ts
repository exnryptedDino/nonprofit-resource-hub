import "dotenv/config";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { validateUpload } from "../src/lib/media-validation";
import { buildDocument } from "./document-builders";
import { PHASE4_CATEGORIES, PHASE4_DOCUMENTS, validateDocumentCatalog } from "../prisma/documents";
import type { DocumentSeed } from "../prisma/documents/types";

const prisma = new PrismaClient();
const storageRoot = path.resolve(process.env.MEDIA_STORAGE_DIR ?? "./storage/uploads");
const PUBLISHED_AT = new Date("2026-11-12T00:00:00.000Z");
const LAST_UPDATED_AT = new Date("2026-11-12T00:00:00.000Z");
const MIME_BY_FORMAT: Record<DocumentSeed["format"], string> = {
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  pdf: "application/pdf",
};

function absolutePath(storageKey: string): string {
  const resolved = path.resolve(storageRoot, storageKey);
  if (!resolved.startsWith(`${storageRoot}${path.sep}`)) {
    throw new Error(`Unsafe storage key: ${storageKey}`);
  }
  return resolved;
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    const data = await readFile(filePath);
    return data.length > 0;
  } catch {
    return false;
  }
}

async function main() {
  const errors = validateDocumentCatalog();
  if (errors.length > 0) {
    throw new Error(`Document catalog is invalid:\n- ${errors.join("\n- ")}`);
  }

  const actor = await prisma.user.findFirst({
    where: { role: "SUPER_ADMIN", status: "ACTIVE" },
    orderBy: { createdAt: "asc" },
  });
  if (!actor) {
    throw new Error("No active SUPER_ADMIN exists. Run npm run db:seed first.");
  }

  const force = process.argv.includes("--force");
  const categoryIds = new Map<string, string>();
  let categoriesCreated = 0;
  let categoriesUpdated = 0;

  for (const category of PHASE4_CATEGORIES) {
    const existing = await prisma.documentCategory.findUnique({
      where: { slug: category.slug },
    });
    const record = await prisma.documentCategory.upsert({
      where: { slug: category.slug },
      create: {
        name: category.name,
        slug: category.slug,
        description: category.description,
        sortOrder: category.sortOrder,
      },
      update: {
        name: category.name,
        description: category.description,
        sortOrder: category.sortOrder,
      },
    });
    categoryIds.set(category.slug, record.id);
    if (existing) categoriesUpdated += 1;
    else categoriesCreated += 1;
  }

  let created = 0;
  let updated = 0;
  let unchanged = 0;
  let filesWritten = 0;
  let filesReused = 0;

  for (const document of PHASE4_DOCUMENTS) {
    const categoryId = categoryIds.get(document.category);
    if (!categoryId) throw new Error(`Missing category: ${document.category}`);

    const extension = document.format;
    const storageKey = `phase4/${document.slug}.${extension}`;
    const mediaPath = absolutePath(storageKey);
    const filename = `${document.title}.${extension}`;
    let asset = await prisma.mediaAsset.findUnique({ where: { storageKey } });
    const shouldWrite = force || !asset || !(await fileExists(mediaPath));

    if (shouldWrite) {
      const buffer = await buildDocument(document);
      const validation = validateUpload({
        filename,
        mimeType: MIME_BY_FORMAT[document.format],
        size: buffer.length,
        buffer,
      });
      if (!validation.ok) {
        throw new Error(`${document.slug}: generated file failed validation: ${validation.error}`);
      }
      await mkdir(path.dirname(mediaPath), { recursive: true });
      await writeFile(mediaPath, buffer);
      if (asset) {
        asset = await prisma.mediaAsset.update({
          where: { id: asset.id },
          data: {
            filename,
            mimeType: validation.format.mimeType,
            sizeBytes: buffer.length,
            altText: document.description.slice(0, 300),
          },
        });
      } else {
        asset = await prisma.mediaAsset.create({
          data: {
            filename,
            storageKey,
            mimeType: validation.format.mimeType,
            sizeBytes: buffer.length,
            altText: document.description.slice(0, 300),
            uploadedById: actor.id,
          },
        });
      }
      filesWritten += 1;
    } else {
      filesReused += 1;
    }
    if (!asset) throw new Error(`No media asset for ${document.slug}`);

    const existing = await prisma.downloadAsset.findUnique({
      where: { slug: document.slug },
    });
    const data = {
      kind: "TEMPLATE" as const,
      title: document.title,
      description: document.description,
      version: document.version,
      fileId: asset.id,
      categoryId,
      usageInstructions: document.usageInstructions,
      disclaimer:
        document.disclaimer ??
        "Educational template. Not legal, tax, financial, or accounting advice. Adapt it to your organization and consult a qualified professional.",
      previewText: document.previewText,
      lastUpdatedAt: LAST_UPDATED_AT,
      status: "PUBLISHED" as const,
      publishedAt: existing?.publishedAt ?? PUBLISHED_AT,
    };

    const isUnchanged =
      existing !== null &&
      existing.kind === data.kind &&
      existing.title === data.title &&
      existing.description === data.description &&
      existing.version === data.version &&
      existing.fileId === data.fileId &&
      existing.categoryId === data.categoryId &&
      existing.usageInstructions === data.usageInstructions &&
      existing.disclaimer === data.disclaimer &&
      existing.previewText === data.previewText &&
      existing.status === "PUBLISHED" &&
      existing.lastUpdatedAt?.getTime() === LAST_UPDATED_AT.getTime();

    if (isUnchanged) {
      unchanged += 1;
      continue;
    }

    if (existing) {
      await prisma.downloadAsset.update({ where: { id: existing.id }, data });
      await prisma.auditLog.create({
        data: {
          actorId: actor.id,
          actorName: actor.name,
          actorEmail: actor.email,
          action: "download.import.update",
          entityType: "DownloadAsset",
          entityId: existing.id,
          summary: `Refreshed imported template “${document.title}” (${document.format.toUpperCase()}, v${document.version}).`,
        },
      });
      updated += 1;
    } else {
      const download = await prisma.downloadAsset.create({
        data: { ...data, slug: document.slug, createdById: actor.id },
      });
      await prisma.auditLog.create({
        data: {
          actorId: actor.id,
          actorName: actor.name,
          actorEmail: actor.email,
          action: "download.import",
          entityType: "DownloadAsset",
          entityId: download.id,
          summary: `Imported template “${document.title}” (${document.format.toUpperCase()}, v${document.version}).`,
        },
      });
      created += 1;
    }
  }

  const published = await prisma.downloadAsset.count({
    where: { kind: "TEMPLATE", status: "PUBLISHED", categoryId: { not: null } },
  });

  console.log("Phase 4 document library import complete.");
  console.log(
    `Categories: ${PHASE4_CATEGORIES.length} (${categoriesCreated} created, ${categoriesUpdated} refreshed).`,
  );
  console.log(
    `Documents: ${PHASE4_DOCUMENTS.length} (${created} created, ${updated} updated, ${unchanged} unchanged).`,
  );
  console.log(`Files: ${filesWritten} written, ${filesReused} reused.`);
  console.log(`Published library templates in database: ${published}.`);
  if (published !== 50) {
    throw new Error(`Expected 50 published library templates, found ${published}.`);
  }
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
