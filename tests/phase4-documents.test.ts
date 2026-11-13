import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import { validateUpload } from "@/lib/media-validation";
import { prisma } from "@/lib/prisma";
import { buildDocument } from "../scripts/document-builders";
import {
  PHASE4_CATEGORIES,
  PHASE4_DOCUMENTS,
  validateDocumentCatalog,
} from "../prisma/documents";
import type { DocumentSeed } from "../prisma/documents/types";
import { createDownload, recordPublicDownload } from "@/server/downloads";
import {
  DOCUMENT_FORMAT_MIME,
  getFavoriteDocumentIds,
  getLibraryDocumentBySlug,
  listFavoriteDocuments,
  listLibraryDocuments,
  toggleDocumentFavorite,
} from "@/server/documents";
import { ValidationError } from "@/server/errors";
import { getMediaFileById, uploadMedia } from "@/server/media";
import { createTestUser, resetDatabase } from "./helpers";

beforeEach(resetDatabase);

function sample(format: DocumentSeed["format"]): DocumentSeed {
  const document = PHASE4_DOCUMENTS.find((entry) => entry.format === format);
  if (!document) throw new Error(`No ${format} document in catalog.`);
  return document;
}

async function category(name = "Board and Governance", slug = "board-governance-test") {
  return prisma.documentCategory.create({
    data: { name, slug, description: "Test category", sortOrder: 1 },
  });
}

async function file(
  uploaderId: string,
  mimeType: string = DOCUMENT_FORMAT_MIME.pdf,
) {
  return prisma.mediaAsset.create({
    data: {
      filename: mimeType === DOCUMENT_FORMAT_MIME.xlsx ? "tracker.xlsx" : "document.pdf",
      storageKey: `${randomUUID()}.${mimeType === DOCUMENT_FORMAT_MIME.xlsx ? "xlsx" : "pdf"}`,
      mimeType,
      sizeBytes: 2048,
      uploadedById: uploaderId,
    },
  });
}

function downloadInput(fileId: string, categoryId: string, title: string) {
  return {
    kind: "TEMPLATE" as const,
    title,
    slug: "",
    description: `A practical ${title.toLowerCase()} for nonprofit organizations.`,
    version: "1.0",
    fileId,
    categoryId,
    usageInstructions: "Adapt the document and have it reviewed before use.",
    disclaimer: "Educational template, not legal advice.",
    previewText: "Checklist\nFields\nInstructions",
    lastUpdatedAt: new Date("2026-11-12T00:00:00.000Z"),
    status: "PUBLISHED" as const,
  };
}

describe("Phase 4 document catalog", () => {
  it("contains fifty unique documents across ten non-empty categories", () => {
    expect(validateDocumentCatalog()).toEqual([]);
    expect(PHASE4_DOCUMENTS).toHaveLength(50);
    expect(PHASE4_CATEGORIES).toHaveLength(10);
    expect(new Set(PHASE4_DOCUMENTS.map((entry) => entry.slug)).size).toBe(50);
    expect(new Set(PHASE4_DOCUMENTS.map((entry) => entry.title)).size).toBe(50);
    for (const entry of PHASE4_CATEGORIES) {
      expect(
        PHASE4_DOCUMENTS.filter((document) => document.category === entry.slug).length,
      ).toBeGreaterThan(0);
    }
  });

  it("generates real DOCX, XLSX, and PDF files that pass magic-byte validation", async () => {
    for (const format of ["docx", "xlsx", "pdf"] as const) {
      const document = sample(format);
      const buffer = await buildDocument(document);
      expect(buffer.length).toBeGreaterThan(500);
      const validation = validateUpload({
        filename: `${document.slug}.${format}`,
        mimeType: DOCUMENT_FORMAT_MIME[format],
        size: buffer.length,
        buffer,
      });
      expect(validation.ok, `${format} failed validation`).toBe(true);
      if (format === "pdf") {
        expect(buffer.subarray(0, 5).toString("ascii")).toBe("%PDF-");
      } else {
        expect(buffer.subarray(0, 4)).toEqual(Buffer.from([0x50, 0x4b, 0x03, 0x04]));
      }
    }
  });

  it("uploads a generated file and serves the same bytes through the download path", async () => {
    const manager = await createTestUser("CONTENT_MANAGER");
    const document = sample("docx");
    const buffer = await buildDocument(document);
    const form = new FormData();
    form.set(
      "file",
      new File([new Uint8Array(buffer)], `${document.slug}.docx`, {
        type: DOCUMENT_FORMAT_MIME.docx,
      }),
    );
    form.set("altText", "Generated Phase 4 document used by the test suite.");

    const uploaded = await uploadMedia(manager, form);
    const asset = await prisma.mediaAsset.findUniqueOrThrow({
      where: { id: uploaded.id },
    });
    expect(asset.mimeType).toBe(DOCUMENT_FORMAT_MIME.docx);

    const board = await category();
    const record = await createDownload(
      manager,
      downloadInput(asset.id, board.id, document.title),
    );
    expect(record.status).toBe("PUBLISHED");
    expect(record.categoryId).toBe(board.id);

    const served = await recordPublicDownload(record.id);
    const { data } = await getMediaFileById(served.fileId);
    expect(data.subarray(0, 4)).toEqual(Buffer.from([0x50, 0x4b, 0x03, 0x04]));
    expect(data.length).toBe(buffer.length);

    const published = await getLibraryDocumentBySlug(record.slug);
    expect(published?.category?.name).toBe(board.name);
    expect(published?.usageInstructions).toContain("Adapt");
  });

  it("searches, filters by category and format, and excludes unpublished documents", async () => {
    const manager = await createTestUser("CONTENT_MANAGER");
    const board = await category();
    const finance = await category("Finance and Accounting", "finance-test");
    const pdfFile = await file(manager.id, DOCUMENT_FORMAT_MIME.pdf);
    const xlsxFile = await file(manager.id, DOCUMENT_FORMAT_MIME.xlsx);

    const agenda = await createDownload(
      manager,
      downloadInput(pdfFile.id, board.id, "Board meeting agenda"),
    );
    const budget = await createDownload(
      manager,
      downloadInput(xlsxFile.id, finance.id, "Annual budget workbook"),
    );
    await createDownload(manager, {
      ...downloadInput(pdfFile.id, board.id, "Draft board policy"),
      status: "DRAFT",
    });

    const all = await listLibraryDocuments();
    expect(all.items.map((entry) => entry.id).sort()).toEqual(
      [agenda.id, budget.id].sort(),
    );
    expect(all.categories).toHaveLength(2);
    expect(all.categories.find((entry) => entry.slug === board.slug)?.count).toBe(1);

    const search = await listLibraryDocuments({ q: "budget" });
    expect(search.items.map((entry) => entry.id)).toEqual([budget.id]);

    const byCategory = await listLibraryDocuments({ category: board.slug });
    expect(byCategory.items.map((entry) => entry.id)).toEqual([agenda.id]);

    const byFormat = await listLibraryDocuments({ format: "xlsx" });
    expect(byFormat.items.map((entry) => entry.id)).toEqual([budget.id]);

    expect(await getLibraryDocumentBySlug("draft-board-policy")).toBeNull();
  });

  it("saves favorites per account and returns them in saved order", async () => {
    const manager = await createTestUser("CONTENT_MANAGER");
    const other = await createTestUser("EDITOR");
    const board = await category();
    const pdfFile = await file(manager.id);
    const record = await createDownload(
      manager,
      downloadInput(pdfFile.id, board.id, "Board member application"),
    );

    const saved = await toggleDocumentFavorite(manager, record.id);
    expect(saved.saved).toBe(true);
    expect([...(await getFavoriteDocumentIds(manager.id))]).toEqual([record.id]);
    expect((await listFavoriteDocuments(manager.id)).map((entry) => entry.id)).toEqual([
      record.id,
    ]);
    expect(await listFavoriteDocuments(other.id)).toEqual([]);

    const removed = await toggleDocumentFavorite(manager, record.id);
    expect(removed.saved).toBe(false);
    expect((await listFavoriteDocuments(manager.id))).toEqual([]);
  });

  it("requires a category for templates and rejects favorites for unpublished documents", async () => {
    const manager = await createTestUser("CONTENT_MANAGER");
    const pdfFile = await file(manager.id);
    const board = await category();

    await expect(
      createDownload(manager, {
        ...downloadInput(pdfFile.id, board.id, "Uncategorized template"),
        categoryId: null,
      }),
    ).rejects.toBeInstanceOf(ValidationError);

    const draft = await createDownload(manager, {
      ...downloadInput(pdfFile.id, board.id, "Unpublished template"),
      status: "DRAFT",
    });
    await expect(toggleDocumentFavorite(manager, draft.id)).rejects.toThrow(
      "not available",
    );
  });
});
