import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { validateUpload } from "@/lib/media-validation";
import { deleteMedia, uploadMedia } from "@/server/media";
import { prisma } from "@/lib/prisma";
import {
  createCourse,
  addCourseModule,
  getCourse,
} from "@/server/courses";
import {
  createDownload,
  recordPublicDownload,
} from "@/server/downloads";
import {
  createGlossaryTerm,
  getGlossaryTerm,
  updateGlossaryTerm,
} from "@/server/glossary";
import { ForbiddenError, ValidationError } from "@/server/errors";
import {
  createUser,
  updateUserRole,
  updateUserStatus,
} from "@/server/users";
import { createTestUser, resetDatabase } from "./helpers";

beforeEach(resetDatabase);

describe("user administration", () => {
  it("prevents administrators creating or modifying Super Administrators", async () => {
    const superAdmin = await createTestUser("SUPER_ADMIN");
    const admin = await createTestUser("ADMIN");

    await expect(
      createUser(admin, {
        name: "Second Super",
        email: "second-super@example.test",
        password: "long-enough-password",
        role: "SUPER_ADMIN",
      }),
    ).rejects.toBeInstanceOf(ForbiddenError);

    await expect(
      updateUserRole(admin, superAdmin.id, "ADMIN"),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("creates an account with a hashed password and lets a Super Administrator assign roles", async () => {
    const superAdmin = await createTestUser("SUPER_ADMIN");
    const created = await createUser(superAdmin, {
      name: "Editor Account",
      email: "new-editor@example.test",
      password: "long-enough-password",
      role: "EDITOR",
    });

    const account = await prisma.account.findFirst({
      where: { userId: created.id },
    });
    expect(account?.providerId).toBe("credential");
    expect(account?.password).toBeTruthy();

    await updateUserRole(superAdmin, created.id, "CONTENT_MANAGER");
    const updated = await prisma.user.findUniqueOrThrow({
      where: { id: created.id },
    });
    expect(updated.role).toBe("CONTENT_MANAGER");
  });

  it("ends sessions when an account is suspended", async () => {
    const admin = await createTestUser("ADMIN");
    const target = await createTestUser("EDITOR");

    await prisma.session.create({
      data: {
        id: randomUUID(),
        token: randomUUID(),
        expiresAt: new Date(Date.now() + 60_000),
        userId: target.id,
      },
    });

    await updateUserStatus(admin, target.id, "SUSPENDED");

    expect(
      await prisma.session.count({ where: { userId: target.id } }),
    ).toBe(0);
    const updated = await prisma.user.findUniqueOrThrow({
      where: { id: target.id },
    });
    expect(updated.status).toBe("SUSPENDED");
  });

  it("does not allow self-suspension or self-demotion", async () => {
    const admin = await createTestUser("ADMIN");

    await expect(
      updateUserStatus(admin, admin.id, "SUSPENDED"),
    ).rejects.toBeInstanceOf(ValidationError);
    await expect(
      updateUserRole(admin, admin.id, "EDITOR"),
    ).rejects.toBeInstanceOf(ValidationError);
  });
});

describe("downloads", () => {
  async function documentFile(uploaderId: string, mimeType = "application/pdf") {
    return prisma.mediaAsset.create({
      data: {
        filename: mimeType.startsWith("image/") ? "photo.png" : "budget.pdf",
        storageKey: `${randomUUID()}.pdf`,
        mimeType,
        sizeBytes: 1024,
        uploadedById: uploaderId,
      },
    });
  }

  it("creates a published download and increments the real counter", async () => {
    const manager = await createTestUser("CONTENT_MANAGER");
    const file = await documentFile(manager.id);

    const download = await createDownload(manager, {
      kind: "DOWNLOAD",
      title: "Annual budget worksheet",
      slug: "",
      description: "A worksheet for building and reviewing an annual budget.",
      version: "2026.1",
      fileId: file.id,
      categoryId: null,
      usageInstructions: "",
      disclaimer: "",
      previewText: "",
      lastUpdatedAt: null,
      status: "PUBLISHED",
    });

    expect(download.downloadCount).toBe(0);
    await recordPublicDownload(download.id);
    await recordPublicDownload(download.id);

    const updated = await prisma.downloadAsset.findUniqueOrThrow({
      where: { id: download.id },
    });
    expect(updated.downloadCount).toBe(2);
  });

  it("refuses an image as a download file", async () => {
    const manager = await createTestUser("CONTENT_MANAGER");
    const image = await documentFile(manager.id, "image/png");
    const category = await prisma.documentCategory.create({
      data: { name: "Board and Governance", slug: "board-test", sortOrder: 1 },
    });

    await expect(
      createDownload(manager, {
        kind: "TEMPLATE",
        title: "Bylaws template",
        slug: "",
        description: "A template for drafting organizational bylaws.",
        version: "",
        fileId: image.id,
        categoryId: category.id,
        usageInstructions: "",
        disclaimer: "",
        previewText: "",
        lastUpdatedAt: null,
        status: "DRAFT",
      }),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it("blocks editors from managing downloads", async () => {
    const editor = await createTestUser("EDITOR");
    const file = await documentFile(editor.id);

    await expect(
      createDownload(editor, {
        kind: "DOWNLOAD",
        title: "Reference document",
        slug: "",
        description: "A reference document that editors cannot publish.",
        version: "",
        fileId: file.id,
        categoryId: null,
        usageInstructions: "",
        disclaimer: "",
        previewText: "",
        lastUpdatedAt: null,
        status: "DRAFT",
      }),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });
});

describe("glossary and courses", () => {
  it("publishes glossary terms and sets a publication date", async () => {
    const manager = await createTestUser("CONTENT_MANAGER");
    const term = await createGlossaryTerm(manager, {
      term: "Fiscal sponsorship",
      slug: "",
      definition:
        "A relationship in which a tax-exempt organization provides financial and administrative oversight to a project.",
      category: "Finance",
      sourceUrl: "",
      status: "PUBLISHED",
    });

    expect(term.publishedAt).not.toBeNull();
    const fetched = await getGlossaryTerm(term.id);
    expect(fetched.term).toBe("Fiscal sponsorship");

    await updateGlossaryTerm(manager, term.id, {
      term: "Fiscal sponsorship",
      slug: "",
      definition:
        "An arrangement where an established tax-exempt organization provides financial and administrative oversight to a project.",
      category: "Finance",
      sourceUrl: "https://example.org/fiscal-sponsorship",
      status: "ARCHIVED",
    });
    const archived = await getGlossaryTerm(term.id);
    expect(archived.status).toBe("ARCHIVED");
    expect(archived.publishedAt).toBeNull();
  });

  it("adds ordered modules to a course", async () => {
    const manager = await createTestUser("CONTENT_MANAGER");
    const course = await createCourse(manager, {
      title: "Board fundamentals",
      slug: "",
      description:
        "A short course covering board roles, fiduciary duties, and effective meetings.",
      level: "BEGINNER",
      category: "NONPROFIT_GOVERNANCE",
      targetAudience: "New board members",
      learningObjectives: "Explain fiduciary duties and run an effective meeting.",
      estimatedMinutes: 30,
      certificateEnabled: false,
      status: "DRAFT",
    });

    await addCourseModule(manager, course.id, "Roles and duties", "");
    await addCourseModule(manager, course.id, "Running a meeting", "");

    const loaded = await getCourse(course.id);
    expect(loaded.modules.map((module) => module.title)).toEqual([
      "Roles and duties",
      "Running a meeting",
    ]);
    expect(loaded.modules.map((module) => module.position)).toEqual([1, 2]);
  });
});

describe("upload validation", () => {
  const png = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
  ]);

  it("accepts a real PNG signature", () => {
    const result = validateUpload({
      filename: "logo.png",
      mimeType: "image/png",
      size: png.length,
      buffer: png,
    });
    expect(result.ok).toBe(true);
  });

  it("rejects a file whose contents do not match its MIME type", () => {
    const result = validateUpload({
      filename: "fake.jpg",
      mimeType: "image/jpeg",
      size: 20,
      buffer: Buffer.from("this is not a jpeg"),
    });
    expect(result.ok).toBe(false);
  });

  it("rejects SVG and oversized images", () => {
    expect(
      validateUpload({
        filename: "logo.svg",
        mimeType: "image/svg+xml",
        size: 100,
        buffer: Buffer.from("<svg></svg>"),
      }).ok,
    ).toBe(false);

    expect(
      validateUpload({
        filename: "large.png",
        mimeType: "image/png",
        size: 11 * 1024 * 1024,
        buffer: png,
      }).ok,
    ).toBe(false);
  });

  it("stores an uploaded image and deletes it", async () => {
    const manager = await createTestUser("CONTENT_MANAGER");
    const form = new FormData();
    form.set("file", new File([new Uint8Array(png)], "pixel.png", { type: "image/png" }));
    form.set("altText", "A single pixel used by the upload test.");

    const uploaded = await uploadMedia(manager, form);
    const asset = await prisma.mediaAsset.findUniqueOrThrow({
      where: { id: uploaded.id },
    });
    expect(asset.mimeType).toBe("image/png");
    expect(asset.sizeBytes).toBe(png.length);

    const diskPath = path.resolve(
      process.env.MEDIA_STORAGE_DIR ?? "./storage/test-uploads",
      asset.storageKey,
    );
    const bytes = await readFile(diskPath);
    expect(bytes.length).toBe(png.length);

    await deleteMedia(manager, uploaded.id);
    expect(
      await prisma.mediaAsset.findUnique({ where: { id: uploaded.id } }),
    ).toBeNull();
    await expect(readFile(diskPath)).rejects.toThrow();
  });

  it("rejects binary content disguised as CSV", () => {
    const result = validateUpload({
      filename: "data.csv",
      mimeType: "text/csv",
      size: 10,
      buffer: Buffer.from([0x61, 0x00, 0x62, 0x63]),
    });
    expect(result.ok).toBe(false);
  });
});
