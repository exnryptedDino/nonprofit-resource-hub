import { beforeEach, describe, expect, it } from "vitest";
import { can } from "@/lib/permissions";
import {
  createContent,
  deleteContent,
} from "@/server/content";
import { ForbiddenError, ValidationError } from "@/server/errors";
import {
  createCategory,
  deleteCategory,
} from "@/server/taxonomy";
import { contentInput, createTestUser, resetDatabase } from "./helpers";

beforeEach(resetDatabase);

describe("role capability matrix", () => {
  it("grants publishing to editors but not contributors", () => {
    expect(can("CONTRIBUTOR", "content.publish")).toBe(false);
    expect(can("CONTRIBUTOR", "content.review")).toBe(false);
    expect(can("EDITOR", "content.publish")).toBe(true);
    expect(can("EDITOR", "content.review")).toBe(true);
  });

  it("separates content, taxonomy, and user administration", () => {
    expect(can("EDITOR", "taxonomy.manage")).toBe(false);
    expect(can("CONTENT_MANAGER", "taxonomy.manage")).toBe(true);
    expect(can("CONTENT_MANAGER", "users.manage")).toBe(false);
    expect(can("ADMIN", "users.manage")).toBe(true);
    expect(can("EDITOR", "content.delete")).toBe(false);
    expect(can("CONTENT_MANAGER", "content.delete")).toBe(true);
  });
});

describe("content permission enforcement", () => {
  it("rejects a contributor trying to publish on create", async () => {
    const contributor = await createTestUser("CONTRIBUTOR");

    await expect(
      createContent(contributor, contentInput({ status: "PUBLISHED" })),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("allows a contributor to save a draft but not delete it", async () => {
    const contributor = await createTestUser("CONTRIBUTOR");
    const { id } = await createContent(contributor, contentInput());

    await expect(deleteContent(contributor, id)).rejects.toBeInstanceOf(
      ForbiddenError,
    );
  });

  it("rejects an editor deleting content, while a manager may", async () => {
    const editor = await createTestUser("EDITOR");
    const manager = await createTestUser("CONTENT_MANAGER");
    const { id } = await createContent(editor, contentInput());

    await expect(deleteContent(editor, id)).rejects.toBeInstanceOf(
      ForbiddenError,
    );
    await deleteContent(manager, id);

    const found = await import("@/lib/prisma").then(({ prisma }) =>
      prisma.content.findUnique({ where: { id } }),
    );
    expect(found?.deletedAt).not.toBeNull();
    expect(found?.status).toBe("ARCHIVED");
  });
});

describe("taxonomy permission enforcement", () => {
  it("prevents editors from managing categories", async () => {
    const editor = await createTestUser("EDITOR");

    await expect(
      createCategory(editor, {
        name: "Finance",
        slug: "",
        description: "",
        sortOrder: 0,
      }),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("blocks deleting a category that content still uses", async () => {
    const manager = await createTestUser("CONTENT_MANAGER");
    const category = await createCategory(manager, {
      name: "Finance",
      slug: "",
      description: "",
      sortOrder: 0,
    });

    await createContent(
      manager,
      contentInput({ categoryId: category.id, title: "Budget basics" }),
    );

    await expect(deleteCategory(manager, category.id)).rejects.toBeInstanceOf(
      ValidationError,
    );
  });
});
