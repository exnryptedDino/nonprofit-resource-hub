import { beforeEach, describe, expect, it } from "vitest";
import { organizationProfileSchema } from "@/lib/account/schemas";
import { directoryProfileSchema } from "@/lib/directory/schemas";
import { communityDiscussionSchema } from "@/lib/community/schemas";
import { normalizeCommunityText, spamReason } from "@/lib/community/text";
import { can } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { createOrganization } from "@/server/organizations";
import {
  createCommunityReport,
  createDiscussion,
  createReply,
  getCommunityMemberProfile,
  getDiscussionForViewer,
  listCommunityReports,
  listDiscussions,
  removeDiscussion,
  restoreDiscussion,
  reviewCommunityReport,
  setCommunityUserStatus,
  toggleCategoryFollow,
  toggleDiscussionFollow,
  toggleDiscussionReaction,
  toggleDiscussionSave,
  updateDiscussion,
  updateReply,
} from "@/server/community";
import {
  getDirectoryForOrganization,
  getDirectoryLogoBySlug,
  getPublishedDirectoryProfile,
  saveDirectoryProfile,
  searchDirectoryProfiles,
} from "@/server/directory";
import {
  createTestPublicUser,
  createTestUser,
  resetDatabase,
} from "./helpers";

beforeEach(resetDatabase);

function organizationInput(name = "Riverbend Community Arts", overrides: Record<string, string> = {}) {
  return organizationProfileSchema.parse({
    name,
    ein: "12-3456789",
    website: "https://riverbend.example.org",
    mission: "Make community arts available to every neighborhood.",
    state: "PA",
    city: "Pittsburgh",
    type: "NONPROFIT_CORPORATION",
    taxExemptStatus: "APPROVED",
    incorporationDate: "2023-04-01",
    size: "SMALL",
    annualBudgetRange: "FROM_50K_TO_250K",
    employeeCount: "8",
    volunteerCount: "25",
    ...overrides,
  });
}

function directoryInput(overrides: Record<string, unknown> = {}) {
  return directoryProfileSchema.parse({
    name: "Riverbend Community Arts",
    mission: "We bring free community arts programs to neighborhoods across Pittsburgh.",
    website: "https://riverbend.example.org",
    city: "Pittsburgh",
    state: "PA",
    category: "ARTS_AND_CULTURE",
    serviceTypes: ["DIRECT_SERVICES", "COMMUNITY_OUTREACH"],
    size: "SMALL",
    showTaxStatus: true,
    taxStatus: "APPROVED",
    publicEmail: "hello@riverbend.example.org",
    publicPhone: "",
    facebookUrl: "https://facebook.com/riverbend",
    instagramUrl: "",
    linkedinUrl: "",
    xUrl: "",
    youtubeUrl: "",
    published: true,
    removeLogo: false,
    ...overrides,
  });
}

function discussionInput(overrides: Record<string, unknown> = {}) {
  return communityDiscussionSchema.parse({
    title: "How do you document volunteer hours?",
    body: "We are reorganizing our volunteer records and want a simple process that respects volunteer privacy.",
    category: "VOLUNTEER_MANAGEMENT",
    resourceUrl: "",
    ...overrides,
  });
}

describe("Phase 9 public directory", () => {
  it("keeps drafts private and publishes only the explicit public projection", async () => {
    const owner = await createTestPublicUser({ name: "Directory Owner" });
    const organization = await createOrganization(owner.id, organizationInput());

    const draft = await saveDirectoryProfile(owner.id, organization.id, directoryInput({ published: false }));
    expect(draft.published).toBe(false);
    await expect(getPublishedDirectoryProfile(draft.slug)).rejects.toMatchObject({
      name: "NotFoundError",
    });
    expect((await searchDirectoryProfiles({ q: "Riverbend" })).total).toBe(0);

    const published = await saveDirectoryProfile(owner.id, organization.id, directoryInput());
    expect(published.published).toBe(true);
    const profile = await getPublishedDirectoryProfile(published.slug);
    expect(profile.name).toBe("Riverbend Community Arts");
    expect(profile.mission).toContain("community arts");
    expect(profile.publicEmail).toBe("hello@riverbend.example.org");
    expect(profile.showTaxStatus).toBe(true);
    expect(profile.taxStatus).toBe("APPROVED");
    expect("ein" in profile).toBe(false);
    expect("organizationId" in profile).toBe(false);
    expect("annualBudgetRange" in profile).toBe(false);
    expect("employeeCount" in profile).toBe(false);

    const onePixelPng = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
      "base64",
    );
    await saveDirectoryProfile(
      owner.id,
      organization.id,
      directoryInput(),
      new File([onePixelPng], "logo.png", { type: "image/png" }),
    );
    const logo = await getDirectoryLogoBySlug(published.slug);
    expect(logo.asset.mimeType).toBe("image/png");
    expect(logo.data.length).toBeGreaterThan(0);

    const byName = await searchDirectoryProfiles({ q: "Riverbend" });
    expect(byName.total).toBe(1);
    const byLocation = await searchDirectoryProfiles({ q: "Pittsburgh", state: "PA" });
    expect(byLocation.total).toBe(1);
    const byCategory = await searchDirectoryProfiles({
      category: "ARTS_AND_CULTURE",
      serviceType: "COMMUNITY_OUTREACH",
      size: "SMALL",
    });
    expect(byCategory.total).toBe(1);
    expect(
      (
        await searchDirectoryProfiles({
          category: "HOUSING",
          serviceType: "COMMUNITY_OUTREACH",
        })
      ).total,
    ).toBe(0);

    await saveDirectoryProfile(owner.id, organization.id, directoryInput({ published: false }));
    expect((await searchDirectoryProfiles({ q: "Riverbend" })).total).toBe(0);
    await expect(getPublishedDirectoryProfile(published.slug)).rejects.toMatchObject({
      name: "NotFoundError",
    });
  });

  it("enforces organization edit permissions and blocks publishing an unclassified organization", async () => {
    const owner = await createTestPublicUser({ name: "Owner" });
    const staff = await createTestPublicUser({ name: "Staff" });
    const outsider = await createTestPublicUser({ name: "Outsider" });
    const organization = await createOrganization(owner.id, organizationInput());
    await prisma.organizationMember.create({
      data: { organizationId: organization.id, userId: staff.id, role: "STAFF" },
    });

    expect((await getDirectoryForOrganization(staff.id, organization.id)).publicProfile).toBeNull();
    await expect(
      saveDirectoryProfile(staff.id, organization.id, directoryInput()),
    ).rejects.toMatchObject({ name: "ForbiddenError" });
    await expect(
      saveDirectoryProfile(outsider.id, organization.id, directoryInput()),
    ).rejects.toMatchObject({ name: "NotFoundError" });

    const unclassified = await createOrganization(
      owner.id,
      organizationInput("Unclassified Group", { type: "OTHER" }),
    );
    await expect(
      saveDirectoryProfile(owner.id, unclassified.id, directoryInput({ name: "Unclassified Group" })),
    ).rejects.toMatchObject({ name: "ValidationError" });
  });

  it("validates public contact and tax disclosure at the schema boundary", () => {
    expect(() =>
      directoryProfileSchema.parse({
        ...directoryInput(),
        publicEmail: "",
        publicPhone: "",
      }),
    ).toThrow(/public contact/i);
    expect(() =>
      directoryProfileSchema.parse({
        ...directoryInput(),
        showTaxStatus: true,
        taxStatus: "",
      }),
    ).toThrow(/tax status/i);
    expect(() =>
      directoryProfileSchema.parse({
        ...directoryInput(),
        website: "javascript:alert(1)",
      }),
    ).toThrow(/http/i);
  });
});

describe("Phase 9 community posting and privacy", () => {
  it("allows authors to post, reply, edit, react, follow, and save", async () => {
    const author = await createTestPublicUser({ name: "Public Legal Name" });
    const reader = await createTestPublicUser({ name: "Reader" });
    await prisma.user.update({
      where: { id: author.id },
      data: {
        communityDisplayName: "Riverbend Arts",
        communityBio: "Community arts organizer.",
        communityProfileVisible: true,
      },
    });

    const discussion = await createDiscussion(author.id, discussionInput());
    expect(discussion.slug).toContain("how-do-you-document");
    const reply = await createReply(reader.id, discussion.id, {
      body: "We use a simple spreadsheet with only the information we need.",
    });
    expect(reply.discussionId).toBe(discussion.id);

    const updated = await updateDiscussion(author.id, discussion.id, discussionInput({ title: "How do you track volunteer hours?" }));
    expect(updated.title).toContain("track volunteer hours");
    await updateReply(reader.id, reply.id, { body: "We use a private spreadsheet and share only aggregate totals." });
    await expect(
      updateDiscussion(reader.id, discussion.id, discussionInput()),
    ).rejects.toMatchObject({ name: "ForbiddenError" });
    await expect(
      updateReply(author.id, reply.id, { body: "Not the author." }),
    ).rejects.toMatchObject({ name: "ForbiddenError" });

    expect(await toggleDiscussionReaction(reader.id, discussion.id, "HELPFUL")).toEqual({
      active: true,
      type: "HELPFUL",
    });
    expect(await toggleDiscussionReaction(reader.id, discussion.id, "HELPFUL")).toEqual({
      active: false,
      type: "HELPFUL",
    });
    expect(await toggleDiscussionFollow(author.id, discussion.id)).toEqual({ following: true });
    expect(await toggleDiscussionSave(reader.id, discussion.id)).toEqual({ saved: true });
    expect(await toggleCategoryFollow(reader.id, "VOLUNTEER_MANAGEMENT")).toEqual({
      following: true,
    });

    const view = await getDiscussionForViewer(discussion.slug, reader.id);
    expect(view.replies).toHaveLength(1);
    expect(view.replies[0]?.viewerReaction).toBeNull();
    expect(view.viewer.saved).toBe(true);
    expect(view.viewer.following).toBe(false);

    const profile = await getCommunityMemberProfile(author.id);
    expect(profile.communityDisplayName).toBe("Riverbend Arts");
    expect(profile.communityBio).toContain("arts organizer");
    expect("name" in profile).toBe(false);
    expect("email" in profile).toBe(false);
    expect("organizationMembers" in profile).toBe(false);

    await prisma.user.update({
      where: { id: author.id },
      data: { communityProfileVisible: false },
    });
    await expect(getCommunityMemberProfile(author.id)).rejects.toMatchObject({
      name: "NotFoundError",
    });
  });

  it("rejects spam, excessive links, announcements from ordinary members, and unsafe rate-limit bypasses", async () => {
    const user = await createTestPublicUser({ name: "Poster" });
    const moderator = await createTestUser("COMMUNITY_MODERATOR");

    expect(normalizeCommunityText("  Hello\r\n\r\n\r\nworld\u0000  ")).toBe(
      "Hello\n\nworld",
    );
    expect(spamReason("https://a.test https://b.test https://c.test https://d.test")).toContain(
      "three or fewer",
    );

    await expect(
      createDiscussion(user.id, discussionInput({ category: "ANNOUNCEMENTS" })),
    ).rejects.toMatchObject({ name: "ForbiddenError" });
    const announcement = await createDiscussion(
      moderator.id,
      discussionInput({ title: "Community maintenance window", category: "ANNOUNCEMENTS" }),
    );
    expect(announcement.category).toBe("ANNOUNCEMENTS");

    for (let index = 0; index < 5; index += 1) {
      await createDiscussion(
        user.id,
        discussionInput({
          title: `Question number ${index} about volunteer onboarding`,
          body: `This is a distinct volunteer onboarding question number ${index} for a real organization.`,
        }),
      );
    }
    await expect(
      createDiscussion(
        user.id,
        discussionInput({
          title: "One question too many",
          body: "This post should be stopped by the server-side posting limit.",
        }),
      ),
    ).rejects.toMatchObject({ name: "ValidationError" });
  });

  it("filters removed content and never exposes removed discussion bodies", async () => {
    const author = await createTestPublicUser({ name: "Author" });
    const moderator = await createTestUser("COMMUNITY_MODERATOR");
    const discussion = await createDiscussion(author.id, discussionInput());

    const before = await listDiscussions({});
    expect(before.items.map((item) => item.id)).toContain(discussion.id);

    await removeDiscussion(moderator, discussion.id, {
      reason: "Contains information that breaks the community guidelines.",
    });
    await expect(getDiscussionForViewer(discussion.slug)).rejects.toMatchObject({
      name: "NotFoundError",
    });
    const after = await listDiscussions({});
    expect(after.items.map((item) => item.id)).not.toContain(discussion.id);

    await restoreDiscussion(moderator, discussion.id);
    const restored = await getDiscussionForViewer(discussion.slug);
    expect(restored.discussion.title).toBe(discussion.title);
  });
});

describe("Phase 9 moderation and permissions", () => {
  it("separates community moderation from ordinary member capabilities", async () => {
    expect(can("COMMUNITY_MODERATOR", "community.moderate")).toBe(true);
    expect(can("COMMUNITY_MODERATOR", "users.manage")).toBe(false);
    expect(can("ADMIN", "community.moderate")).toBe(true);
    expect(can("CONTRIBUTOR", "community.moderate")).toBe(false);
    expect(can("COMMUNITY_MODERATOR", "audit.view")).toBe(false);
  });

  it("creates reports, prevents duplicate and self reports, and records a moderator decision", async () => {
    const author = await createTestPublicUser({ name: "Reported Author" });
    const reporter = await createTestPublicUser({ name: "Reporter" });
    const moderator = await createTestUser("COMMUNITY_MODERATOR");
    const discussion = await createDiscussion(author.id, discussionInput());

    const report = await createCommunityReport(reporter.id, { type: "discussion", id: discussion.id }, {
      category: "SPAM",
      details: "This post looks like an advertisement rather than a real question.",
    });
    expect(report.status).toBe("OPEN");
    await expect(
      createCommunityReport(reporter.id, { type: "discussion", id: discussion.id }, {
        category: "SPAM",
        details: "A duplicate report should not be accepted.",
      }),
    ).rejects.toMatchObject({ name: "ValidationError" });
    await expect(
      createCommunityReport(author.id, { type: "discussion", id: discussion.id }, {
        category: "OTHER",
        details: "A self report should not be accepted.",
      }),
    ).rejects.toMatchObject({ name: "ValidationError" });

    await expect(listCommunityReports(reporter, "OPEN")).rejects.toMatchObject({
      name: "ForbiddenError",
    });
    const queue = await listCommunityReports(moderator, "OPEN");
    expect(queue.map((item) => item.id)).toContain(report.id);
    expect(queue[0]?.reporter.communityDisplayName).toBeNull();

    await reviewCommunityReport(moderator, report.id, "REVIEWED", "Reviewed the post and left it in place.");
    const resolved = await prisma.communityReport.findUniqueOrThrow({ where: { id: report.id } });
    expect(resolved.status).toBe("REVIEWED");
    expect(resolved.reviewedById).toBe(moderator.id);
    expect(resolved.resolutionNote).toContain("left it in place");
  });

  it("suspends public accounts and restores access while leaving staff accounts outside community moderation", async () => {
    const member = await createTestPublicUser({ name: "Suspended Member" });
    const moderator = await createTestUser("COMMUNITY_MODERATOR");
    const staff = await createTestUser("CONTRIBUTOR");
    const soleOwner = await createTestPublicUser({ name: "Sole Owner" });
    await createOrganization(soleOwner.id, organizationInput());

    await expect(
      setCommunityUserStatus(
        moderator,
        soleOwner.id,
        "SUSPENDED",
        "Testing the sole-owner protection.",
      ),
    ).rejects.toMatchObject({ name: "ValidationError" });
    expect(
      await prisma.user.findUnique({ where: { id: soleOwner.id } }),
    ).toMatchObject({ status: "ACTIVE" });

    await setCommunityUserStatus(moderator, member.id, "SUSPENDED", "Repeated spam reports.");
    expect(await prisma.user.findUnique({ where: { id: member.id } })).toMatchObject({
      status: "SUSPENDED",
    });
    await expect(
      createDiscussion(member.id, discussionInput({ title: "A post after suspension" })),
    ).rejects.toMatchObject({ name: "ForbiddenError" });

    await setCommunityUserStatus(moderator, member.id, "ACTIVE", "Appeal accepted.");
    expect(await prisma.user.findUnique({ where: { id: member.id } })).toMatchObject({
      status: "ACTIVE",
    });
    await expect(
      setCommunityUserStatus(moderator, staff.id, "SUSPENDED", "Not a public account."),
    ).rejects.toMatchObject({ name: "ForbiddenError" });
  });
});
