import { beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import {
  bulkPublish,
  createContent,
  getContent,
  getPublishedContentBySlug,
  listRevisions,
  publishDueContent,
  restoreRevision,
  updateContent,
} from "@/server/content";
import { ForbiddenError } from "@/server/errors";
import { contentInput, createTestUser, resetDatabase } from "./helpers";

beforeEach(resetDatabase);

describe("content workflow and revisions", () => {
  it("moves a draft through review, approval, and publication", async () => {
    const contributor = await createTestUser("CONTRIBUTOR");
    const editor = await createTestUser("EDITOR");

    const { id } = await createContent(contributor, contentInput());
    await updateContent(contributor, id, contentInput({ status: "IN_REVIEW" }));
    await updateContent(editor, id, contentInput({ status: "APPROVED" }));
    await updateContent(editor, id, contentInput({ status: "PUBLISHED" }));

    const content = await getContent(editor, id);
    expect(content.status).toBe("PUBLISHED");
    expect(content.publishedAt).not.toBeNull();

    const publicItem = await getPublishedContentBySlug(content.slug);
    expect(publicItem?.id).toBe(id);
  });

  it("stops a contributor editing after publication", async () => {
    const contributor = await createTestUser("CONTRIBUTOR");
    const editor = await createTestUser("EDITOR");

    const { id } = await createContent(contributor, contentInput());
    await updateContent(editor, id, contentInput({ status: "PUBLISHED" }));

    await expect(
      updateContent(contributor, id, contentInput({ status: "DRAFT" })),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("keeps a revision for every save and restores an earlier version", async () => {
    const contributor = await createTestUser("CONTRIBUTOR");
    const editor = await createTestUser("EDITOR");
    const manager = await createTestUser("CONTENT_MANAGER");

    const originalBody = "Original reviewed body with enough detail to publish.";
    const { id } = await createContent(
      contributor,
      contentInput({ body: originalBody }),
    );
    await updateContent(
      contributor,
      id,
      contentInput({ status: "IN_REVIEW", body: "Changed body text for review." }),
    );
    await updateContent(
      editor,
      id,
      contentInput({ status: "PUBLISHED", body: "Changed body text for review." }),
    );

    const revisions = await listRevisions(manager, id);
    expect(revisions).toHaveLength(3);
    expect(revisions[0].version).toBe(3);

    const first = revisions.find((revision) => revision.version === 1);
    expect(first).toBeDefined();

    await restoreRevision(manager, id, first!.id);

    const restored = await getContent(manager, id);
    expect(restored.body).toBe(originalBody);
    expect(restored.status).toBe("DRAFT");
    expect(restored.publishedAt).toBeNull();

    const afterRestore = await listRevisions(manager, id);
    expect(afterRestore).toHaveLength(4);
    expect(afterRestore[0].note).toContain("Restored version 1");
    expect(await getPublishedContentBySlug(restored.slug)).toBeNull();
  });

  it("requires a manager-level capability to restore", async () => {
    const contributor = await createTestUser("CONTRIBUTOR");
    const { id } = await createContent(contributor, contentInput());
    const revisions = await listRevisions(contributor, id);

    await expect(
      restoreRevision(contributor, id, revisions[0].id),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("publishes eligible drafts in bulk and skips incomplete ones", async () => {
    const editor = await createTestUser("EDITOR");
    const first = await createContent(
      editor,
      contentInput({ title: "Complete article" }),
    );
    const second = await createContent(
      editor,
      contentInput({ title: "Incomplete article", body: "" }),
    );

    const result = await bulkPublish(editor, [first.id, second.id]);
    expect(result.published).toBe(1);
    expect(result.skipped).toBe(1);

    const published = await getContent(editor, first.id);
    expect(published.status).toBe("PUBLISHED");
  });

  it("generates unique slugs for identical titles", async () => {
    const editor = await createTestUser("EDITOR");
    const first = await createContent(
      editor,
      contentInput({ title: "Board orientation" }),
    );
    const second = await createContent(
      editor,
      contentInput({ title: "Board orientation" }),
    );

    const a = await getContent(editor, first.id);
    const b = await getContent(editor, second.id);
    expect(a.slug).toBe("board-orientation");
    expect(b.slug).toBe("board-orientation-2");
  });

  it("publishes approved items whose schedule time has passed", async () => {
    const manager = await createTestUser("CONTENT_MANAGER");
    const content = await prisma.content.create({
      data: {
        type: "ARTICLE",
        title: "Scheduled publication",
        slug: "scheduled-publication",
        summary: "A scheduled item used to verify the publication sweep.",
        body: "This content is long enough to be published by the scheduled sweep.",
        status: "APPROVED",
        authorId: manager.id,
        scheduledFor: new Date(Date.now() - 60_000),
      },
    });

    const count = await publishDueContent();
    expect(count).toBe(1);

    const updated = await prisma.content.findUniqueOrThrow({
      where: { id: content.id },
    });
    expect(updated.status).toBe("PUBLISHED");
    expect(updated.scheduledFor).toBeNull();
    expect(updated.publishedAt).not.toBeNull();

    const audit = await prisma.auditLog.findFirst({
      where: { entityId: content.id, action: "content.schedule.publish" },
    });
    expect(audit).not.toBeNull();
    expect(audit?.actorName).toBe("System");
  });
});
