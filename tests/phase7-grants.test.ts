import { beforeEach, describe, expect, it } from "vitest";
import { can } from "@/lib/permissions";
import {
  grantApplicationSchema,
  grantInputSchema,
} from "@/lib/funding/schemas";
import { prisma } from "@/lib/prisma";
import {
  clearGrantFlag,
  createGrant,
  effectiveGrantStatus,
  flagGrant,
  getGrantForAdmin,
  getGrantAdminSummary,
  getMyGrantWorkspace,
  getPublicGrantBySlug,
  listAdminGrants,
  searchPublicGrants,
  setGrantArchived,
  setGrantVerified,
  toggleGrantShortlist,
  toggleSavedGrant,
  updateGrant,
  upsertGrantApplication,
} from "@/server/grants";
import {
  createTestPublicUser,
  createTestUser,
  resetDatabase,
} from "./helpers";

function isoDate(daysFromNow: number): string {
  return new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1_000)
    .toISOString()
    .slice(0, 10);
}

function grantInput(overrides: Record<string, unknown> = {}) {
  return grantInputSchema.parse({
    title: "Community Youth Opportunity Fund",
    fundingOrganization: "Example Community Foundation",
    category: "FOUNDATION",
    description:
      "A fictional test opportunity used only to exercise the directory service. It is not a real grant listing.",
    geographicScope: "STATEWIDE",
    geographicEligibility: "Organizations serving residents of California.",
    states: ["CA"],
    eligibleOrgTypes: ["NONPROFIT_501C3", "FISCAL_SPONSORSHIP"],
    amountMin: "5000",
    amountMax: "25000",
    amountNotes: "",
    opensAt: "",
    deadline: isoDate(180),
    deadlineNotes: "",
    recurrence: "RECURRING",
    eligibilityRequirements:
      "Applicants must be a 501(c)(3) public charity or apply through a qualifying fiscal sponsor.",
    requiredDocuments: "Project narrative; budget; board list; IRS determination letter.",
    applicationUrl: "https://example.org/apply",
    sourceUrl: "https://example.org/grants/youth",
    verified: false,
    lastVerifiedAt: "",
    status: "OPEN",
    ...overrides,
  });
}

function applicationInput(overrides: Record<string, unknown> = {}) {
  return grantApplicationSchema.parse({
    status: "PREPARING",
    personalDeadline: isoDate(30),
    requestedAmount: "10000",
    awardedAmount: "",
    notes: "Drafting the narrative.",
    ...overrides,
  });
}

describe("Phase 7 grant directory search and filters", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  it("searches and filters by state, category, organization type, amount, deadline, eligibility, and status", async () => {
    const admin = await createTestUser("ADMIN");
    const nearDeadline = isoDate(10);
    const farDeadline = isoDate(120);

    const california = await createGrant(
      admin,
      grantInput({
        title: "California Youth Capacity Grant",
        deadline: nearDeadline,
        eligibilityRequirements:
          "Eligible nonprofits serving youth in California with annual budgets under one million dollars.",
      }),
    );
    const national = await createGrant(
      admin,
      grantInput({
        title: "National Rural Health Grant",
        fundingOrganization: "Example Federal Agency",
        category: "FEDERAL",
        geographicScope: "NATIONAL",
        geographicEligibility: "Organizations serving rural communities nationwide.",
        states: [],
        eligibleOrgTypes: ["NONPROFIT_501C3", "PUBLIC_ENTITY"],
        amountMin: "100000",
        amountMax: "400000",
        deadline: farDeadline,
      }),
    );
    const newYork = await createGrant(
      admin,
      grantInput({
        title: "New York Corporate Arts Sponsorship",
        fundingOrganization: "Example Company Foundation",
        category: "SPONSORSHIP",
        geographicScope: "STATEWIDE",
        geographicEligibility: "Organizations serving New York City.",
        states: ["NY"],
        eligibleOrgTypes: ["NONPROFIT_OTHER"],
        deadline: farDeadline,
      }),
    );

    const all = await searchPublicGrants();
    expect(all.filteredTotal).toBe(3);

    const state = await searchPublicGrants({ state: "CA" });
    expect(state.items.map((item) => item.id)).toEqual(
      expect.arrayContaining([california.id, national.id]),
    );
    expect(state.items.map((item) => item.id)).not.toContain(newYork.id);

    const category = await searchPublicGrants({ category: "FEDERAL" });
    expect(category.items.map((item) => item.id)).toEqual([national.id]);

    const orgType = await searchPublicGrants({ orgType: "NONPROFIT_OTHER" });
    expect(orgType.items.map((item) => item.id)).toEqual([newYork.id]);

    const amount = await searchPublicGrants({ amount: "100K_PLUS" });
    expect(amount.items.map((item) => item.id)).toEqual([national.id]);

    const near = await searchPublicGrants({ deadline: "next-30" });
    expect(near.items.map((item) => item.id)).toEqual([california.id]);

    const eligibility = await searchPublicGrants({ eligibility: "youth" });
    expect(eligibility.items.map((item) => item.id)).toEqual([california.id]);

    const search = await searchPublicGrants({ q: "Rural Health" });
    expect(search.items.map((item) => item.id)).toEqual([national.id]);

    const open = await searchPublicGrants({ status: "OPEN" });
    expect(open.filteredTotal).toBe(3);

    const coverage = await searchPublicGrants({ coverage: "NATIONAL" });
    expect(coverage.items.map((item) => item.id)).toEqual([national.id]);
  });
});

describe("Phase 7 expiration and public visibility", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  it("derives closed status when a stale record has a passed deadline and never returns it as open", async () => {
    const admin = await createTestUser("ADMIN");
    const grant = await createGrant(
      admin,
      grantInput({ title: "Stale Deadline Test Grant" }),
    );
    await prisma.grantOpportunity.update({
      where: { id: grant.id },
      data: { status: "OPEN", deadline: new Date(`${isoDate(-5)}T00:00:00.000Z`) },
    });

    const stored = await prisma.grantOpportunity.findUniqueOrThrow({
      where: { id: grant.id },
    });
    expect(stored.status).toBe("OPEN");
    expect(effectiveGrantStatus(stored)).toBe("CLOSED");

    const openResults = await searchPublicGrants({ status: "OPEN", q: "Stale Deadline" });
    expect(openResults.filteredTotal).toBe(0);
    const closedResults = await searchPublicGrants({
      status: "CLOSED",
      q: "Stale Deadline",
    });
    expect(closedResults.items[0]?.id).toBe(grant.id);
    const detail = await getPublicGrantBySlug(grant.slug);
    expect(detail?.effectiveStatus).toBe("CLOSED");
  });

  it("hides archived and flagged records from the public directory while retaining admin history", async () => {
    const admin = await createTestUser("ADMIN");
    const grant = await createGrant(
      admin,
      grantInput({ title: "Archive and Flag Visibility Grant" }),
    );

    await flagGrant(admin, grant.id, "The deadline changed and needs verification.");
    expect(await getPublicGrantBySlug(grant.slug)).toBeNull();
    const flaggedSearch = await searchPublicGrants({ q: "Archive and Flag" });
    expect(flaggedSearch.filteredTotal).toBe(0);
    expect(await getGrantForAdmin(admin, grant.id)).not.toBeNull();

    await clearGrantFlag(admin, grant.id);
    expect(await getPublicGrantBySlug(grant.slug)).not.toBeNull();

    await setGrantArchived(admin, grant.id, true);
    expect(await getPublicGrantBySlug(grant.slug)).toBeNull();
    const adminRecords = await listAdminGrants(admin, { status: "ARCHIVED" });
    expect(adminRecords.map((record) => record.id)).toContain(grant.id);

    await setGrantArchived(admin, grant.id, false);
    expect(await getPublicGrantBySlug(grant.slug)).not.toBeNull();
  });

  it("rejects invalid or unsafe grant records", () => {
    expect(() =>
      grantInput({ verified: true, lastVerifiedAt: "" }),
    ).toThrow();
    expect(() =>
      grantInput({ deadline: isoDate(-1), status: "OPEN" }),
    ).toThrow();
    expect(() => grantInput({ sourceUrl: "" })).toThrow();
    expect(() =>
      grantInput({ geographicScope: "MULTISTATE", states: ["CA"] }),
    ).toThrow();
  });
});

describe("Phase 7 saving, shortlist, and application tracking", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  it("saves, shortlists, and isolates each account's grant records", async () => {
    const admin = await createTestUser("ADMIN");
    const owner = await createTestPublicUser({ name: "Grant Owner" });
    const outsider = await createTestPublicUser({ name: "Grant Outsider" });
    const grant = await createGrant(
      admin,
      grantInput({ title: "Account Isolation Grant" }),
    );

    await toggleSavedGrant(owner.id, grant.id);
    await toggleGrantShortlist(owner.id, grant.id);
    const workspace = await getMyGrantWorkspace(owner.id);
    expect(workspace.savedCount).toBe(1);
    expect(workspace.shortlistCount).toBe(1);
    expect(workspace.items[0]?.grant.id).toBe(grant.id);
    expect(workspace.items[0]?.shortlisted).toBe(true);

    const outsiderWorkspace = await getMyGrantWorkspace(outsider.id);
    expect(outsiderWorkspace.items).toHaveLength(0);

    const detail = await getPublicGrantBySlug(grant.slug, owner.id);
    expect(detail?.saved).toBe(true);
    expect(detail?.shortlisted).toBe(true);
    const outsiderDetail = await getPublicGrantBySlug(grant.slug, outsider.id);
    expect(outsiderDetail?.saved).toBe(false);
    expect(outsiderDetail?.application).toBeNull();
  });

  it("tracks every application status, deadlines, notes, requested funding, and awarded funding", async () => {
    const admin = await createTestUser("ADMIN");
    const user = await createTestPublicUser({ name: "Applicant" });
    const grant = await createGrant(
      admin,
      grantInput({ title: "Application Tracking Grant" }),
    );

    let application = await upsertGrantApplication(
      user.id,
      grant.id,
      applicationInput(),
    );
    expect(application.status).toBe("PREPARING");
    expect(application.notes).toBe("Drafting the narrative.");
    expect(application.requestedAmount).toBe(10000);

    application = await upsertGrantApplication(
      user.id,
      grant.id,
      applicationInput({
        status: "SUBMITTED",
        notes: "Submission confirmation received.",
      }),
    );
    expect(application.submittedAt).not.toBeNull();

    for (const status of [
      "RESEARCHING",
      "UNDER_REVIEW",
      "AWARDED",
      "DECLINED",
      "WITHDRAWN",
    ] as const) {
      application = await upsertGrantApplication(
        user.id,
        grant.id,
        applicationInput({ status }),
      );
      expect(application.status).toBe(status);
    }

    application = await upsertGrantApplication(
      user.id,
      grant.id,
      applicationInput({
        status: "AWARDED",
        requestedAmount: "25000",
        awardedAmount: "18000",
        personalDeadline: isoDate(45),
        notes: "Award letter received; reporting due next year.",
      }),
    );
    expect(application.awardedAmount).toBe(18000);
    expect(application.decisionAt).not.toBeNull();

    const workspace = await getMyGrantWorkspace(user.id);
    expect(workspace.applicationCount).toBe(1);
    expect(workspace.requestedTotal).toBe(25000);
    expect(workspace.awardedTotal).toBe(18000);
    expect(workspace.items[0]?.application?.status).toBe("AWARDED");
    expect(workspace.nextDeadline?.grantSlug).toBe(grant.slug);

    const otherUser = await createTestPublicUser();
    const otherWorkspace = await getMyGrantWorkspace(otherUser.id);
    expect(otherWorkspace.applicationCount).toBe(0);
    expect(
      await prisma.grantApplication.count({
        where: { grantId: grant.id, userId: otherUser.id },
      }),
    ).toBe(0);
  });

  it("keeps an application visible after a saved grant is removed from the saved list", async () => {
    const admin = await createTestUser("ADMIN");
    const user = await createTestPublicUser();
    const grant = await createGrant(
      admin,
      grantInput({ title: "Tracking Without Saved Grant" }),
    );

    await upsertGrantApplication(user.id, grant.id, applicationInput());
    await toggleSavedGrant(user.id, grant.id);
    const workspace = await getMyGrantWorkspace(user.id);
    expect(workspace.items[0]?.saved).toBe(false);
    expect(workspace.items[0]?.application?.status).toBe("PREPARING");
  });
});

describe("Phase 7 grant administration and permissions", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  it("restricts grant management to administrators with the capability", async () => {
    const manager = await createTestUser("CONTENT_MANAGER");
    const editor = await createTestUser("EDITOR");
    const admin = await createTestUser("ADMIN");

    expect(can(manager.role, "grants.manage")).toBe(false);
    expect(can(editor.role, "grants.manage")).toBe(false);
    expect(can(admin.role, "grants.manage")).toBe(true);

    await expect(createGrant(manager, grantInput())).rejects.toMatchObject({
      name: "ForbiddenError",
    });
    await expect(listAdminGrants(editor)).rejects.toMatchObject({
      name: "ForbiddenError",
    });
    await expect(
      setGrantVerified(manager, "missing", true),
    ).rejects.toMatchObject({ name: "ForbiddenError" });
  });

  it("creates, updates, verifies, flags, archives, and audits grant records", async () => {
    const admin = await createTestUser("ADMIN", { name: "Grant Administrator" });
    const grant = await createGrant(
      admin,
      grantInput({ title: "Administration Lifecycle Grant" }),
    );
    expect(grant.verified).toBe(false);
    expect(grant.lastVerifiedAt).toBeNull();

    const updated = await updateGrant(
      admin,
      grant.id,
      grantInput({
        title: "Administration Lifecycle Grant",
        deadline: isoDate(240),
        deadlineNotes: "Updated after checking the official source.",
      }),
    );
    expect(updated.deadlineNotes).toBe(
      "Updated after checking the official source.",
    );

    const verified = await setGrantVerified(admin, grant.id, true);
    expect(verified.verified).toBe(true);
    expect(verified.lastVerifiedAt).not.toBeNull();

    const flagged = await flagGrant(
      admin,
      grant.id,
      "The official page changed the maximum award.",
    );
    expect(flagged.needsReview).toBe(true);
    expect(await getPublicGrantBySlug(grant.slug)).toBeNull();

    const reverified = await setGrantVerified(admin, grant.id, true);
    expect(reverified.needsReview).toBe(false);
    expect(reverified.reviewNote).toBeNull();

    const summary = await getGrantAdminSummary(admin);
    expect(summary.total).toBe(1);
    expect(summary.verified).toBe(1);

    const audits = await prisma.auditLog.findMany({
      where: { entityType: "GrantOpportunity", entityId: grant.id },
    });
    expect(audits.map((audit) => audit.action)).toEqual(
      expect.arrayContaining([
        "grant.create",
        "grant.update",
        "grant.verify",
        "grant.flag",
      ]),
    );
  });
});
