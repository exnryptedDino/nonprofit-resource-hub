import { randomBytes, randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import type { OrganizationRole } from "@prisma/client";
import { auth } from "@/lib/auth";
import {
  accountReportSchema,
  invitationSchema,
  organizationProfileSchema,
  organizationResourceSchema,
  reminderSchema,
  taskSchema,
} from "@/lib/account/schemas";
import { prisma } from "@/lib/prisma";
import { MEMBER_ROLES } from "@/lib/account/constants";
import {
  createOrganizationResource,
  createOrganization,
  createOrganizationInvitation,
  createOrganizationTask,
  acceptOrganizationInvitation,
  getOrganizationWorkspace,
  removeOrganizationMember,
  updateOrganization,
  updateOrganizationMemberRole,
} from "@/server/organizations";
import {
  createAccountReport,
  createComplianceReminder,
  createPersonalTask,
  getAccountOverview,
  getRoadmapForAccount,
  listSavedArticles,
  listSavedCalculators,
  revokeOtherAccountSessions,
  saveRoadmapProgress,
  toggleContentBookmark,
  toggleLearningComplete,
  toggleSavedCalculator,
  toggleTaskCompletion,
  updateAccountProfile,
} from "@/server/account";
import { reviewAccountReport, updatePublicAccountStatus } from "@/server/public-accounts";
import {
  createTestPublicUser,
  createTestUser,
  resetDatabase,
} from "./helpers";

function profileInput(overrides: Record<string, string> = {}) {
  return organizationProfileSchema.parse({
    name: "Bright Futures Collective",
    ein: "12-3456789",
    website: "https://brightfutures.example",
    mission: "Help young people build durable futures.",
    state: "CA",
    city: "Oakland",
    type: "NONPROFIT_CORPORATION",
    taxExemptStatus: "PENDING",
    incorporationDate: "2024-02-01",
    size: "SMALL",
    annualBudgetRange: "FROM_50K_TO_250K",
    employeeCount: "3",
    volunteerCount: "18",
    ...overrides,
  });
}

async function addMember(organizationId: string, userId: string, role: OrganizationRole) {
  return prisma.organizationMember.create({
    data: { organizationId, userId, role },
  });
}

describe("Phase 6 authentication flows", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  it("signs up, creates a verification message, verifies the email, and signs in", async () => {
    const email = `verify-${randomUUID()}@example.test`;
    const password = "correct-horse-battery";
    const signedUp = await auth.api.signUpEmail({
      body: {
        name: "Verification User",
        email,
        password,
        callbackURL: "http://localhost:3000/dashboard",
      },
      headers: new Headers(),
    });
    expect(signedUp.user.email).toBe(email);

    const created = await prisma.user.findUniqueOrThrow({ where: { email } });
    expect(created.emailVerified).toBe(false);
    expect(created.accountType).toBe("PUBLIC");

    const message = await prisma.emailMessage.findFirstOrThrow({
      where: { to: email },
      orderBy: { createdAt: "desc" },
    });
    const verifyUrl = new URL(message.body.match(/https?:\/\/\S+/)?.[0] ?? "");
    const token = verifyUrl.searchParams.get("token");
    expect(token).toBeTruthy();

    await auth.api.verifyEmail({
      query: { token: token! },
      headers: new Headers(),
    });
    const verified = await prisma.user.findUniqueOrThrow({ where: { email } });
    expect(verified.emailVerified).toBe(true);

    const login = await auth.api.signInEmail({
      body: { email, password },
      headers: new Headers(),
    });
    expect(login.user.email).toBe(email);
    const sessions = await prisma.session.count({ where: { userId: verified.id } });
    expect(sessions).toBeGreaterThanOrEqual(1);
  });

  it("creates a password-reset message and accepts only the real token", async () => {
    const email = `reset-${randomUUID()}@example.test`;
    const password = "old-password-1234";
    const newPassword = "new-password-5678";
    await auth.api.signUpEmail({
      body: { name: "Reset User", email, password },
      headers: new Headers(),
    });

    const verification = await prisma.emailMessage.findFirstOrThrow({
      where: { to: email },
      orderBy: { createdAt: "desc" },
    });
    const verifyToken = new URL(
      verification.body.match(/https?:\/\/\S+/)?.[0] ?? "",
    ).searchParams.get("token");
    await auth.api.verifyEmail({
      query: { token: verifyToken! },
      headers: new Headers(),
    });
    await prisma.emailMessage.deleteMany();

    await auth.api.requestPasswordReset({
      body: {
        email,
        redirectTo: "http://localhost:3000/reset-password",
      },
      headers: new Headers(),
    });
    const resetMessage = await prisma.emailMessage.findFirstOrThrow({
      where: { to: email },
      orderBy: { createdAt: "desc" },
    });
    const resetUrl = new URL(resetMessage.body.match(/https?:\/\/\S+/)?.[0] ?? "");
    const resetToken =
      resetUrl.searchParams.get("token") ??
      resetUrl.pathname.split("/").filter(Boolean).pop() ??
      null;
    expect(resetToken).toBeTruthy();

    await expect(
      auth.api.resetPassword({
        body: { token: "not-the-token", newPassword },
        headers: new Headers(),
      }),
    ).rejects.toBeTruthy();

    await auth.api.resetPassword({
      body: { token: resetToken!, newPassword },
      headers: new Headers(),
    });
    const login = await auth.api.signInEmail({
      body: { email, password: newPassword },
      headers: new Headers(),
    });
    expect(login.user.email).toBe(email);
  });

  it("blocks a suspended account from creating a session", async () => {
    const email = `suspended-${randomUUID()}@example.test`;
    const password = "suspended-password";
    await auth.api.signUpEmail({
      body: { name: "Suspended User", email, password },
      headers: new Headers(),
    });
    const message = await prisma.emailMessage.findFirstOrThrow({
      where: { to: email },
      orderBy: { createdAt: "desc" },
    });
    const token = new URL(
      message.body.match(/https?:\/\/\S+/)?.[0] ?? "",
    ).searchParams.get("token");
    await auth.api.verifyEmail({
      query: { token: token! },
      headers: new Headers(),
    });
    await prisma.user.update({
      where: { email },
      data: { status: "SUSPENDED" },
    });

    await expect(
      auth.api.signInEmail({
        body: { email, password },
        headers: new Headers(),
      }),
    ).rejects.toBeTruthy();
  });
});

describe("Phase 6 organizations and permissions", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  it("creates an organization, masks its EIN, and denies another account", async () => {
    const owner = await createTestPublicUser({ name: "Owner" });
    const outsider = await createTestPublicUser({
      name: "Outsider",
      memberRole: "ORG_ADMIN",
    });
    const organization = await createOrganization(owner.id, profileInput());

    const workspace = await getOrganizationWorkspace(owner.id, organization.id);
    expect(workspace?.membership.role).toBe("OWNER");
    expect(workspace?.organization.ein).toBe("12-3456789");
    expect(workspace?.organization.displayEin).toBe("••-•••6789");

    await expect(
      getOrganizationWorkspace(outsider.id, organization.id),
    ).resolves.toBeNull();
    await expect(
      updateOrganization(outsider.id, organization.id, profileInput({ name: "Hijacked" })),
    ).rejects.toMatchObject({ name: "NotFoundError" });
  });

  it("enforces organization roles and protects the last owner", async () => {
    const owner = await createTestPublicUser({ name: "Owner" });
    const admin = await createTestPublicUser({ name: "Admin" });
    const staff = await createTestPublicUser({ name: "Staff" });
    const board = await createTestPublicUser({ name: "Board" });
    const volunteer = await createTestPublicUser({ name: "Volunteer" });
    const viewer = await createTestPublicUser({ name: "Viewer" });
    const organization = await createOrganization(owner.id, profileInput());

    const adminMember = await addMember(organization.id, admin.id, "ADMIN");
    await addMember(organization.id, staff.id, "STAFF");
    await addMember(organization.id, board.id, "BOARD_MEMBER");
    await addMember(organization.id, volunteer.id, "VOLUNTEER");
    await addMember(organization.id, viewer.id, "VIEWER");

    for (const member of [owner, admin, staff, board, volunteer, viewer]) {
      const workspace = await getOrganizationWorkspace(member.id, organization.id);
      expect(workspace?.organization.id).toBe(organization.id);
    }
    const staffWorkspace = await getOrganizationWorkspace(staff.id, organization.id);
    expect(staffWorkspace?.organization.ein).toBeNull();
    expect(staffWorkspace?.organization.displayEin).toBe("••-•••6789");

    await updateOrganization(admin.id, organization.id, profileInput({ city: "Berkeley" }));
    await expect(
      updateOrganizationMemberRole(admin.id, organization.id, adminMember.id, "OWNER"),
    ).rejects.toMatchObject({ name: "ForbiddenError" });

    const staffTask = await createOrganizationTask(
      staff.id,
      organization.id,
      taskSchema.parse({ title: "Staff task", notes: "", dueDate: "" }),
    );
    await createOrganizationTask(
      board.id,
      organization.id,
      taskSchema.parse({ title: "Board task", notes: "", dueDate: "" }),
    );
    await createOrganizationTask(
      volunteer.id,
      organization.id,
      taskSchema.parse({ title: "Volunteer task", notes: "", dueDate: "" }),
    );
    await expect(
      createOrganizationTask(
        viewer.id,
        organization.id,
        taskSchema.parse({ title: "Viewer task", notes: "", dueDate: "" }),
      ),
    ).rejects.toMatchObject({ name: "ForbiddenError" });

    await expect(toggleTaskCompletion(viewer.id, staffTask.id)).rejects.toMatchObject({
      name: "ForbiddenError",
    });

    await createOrganizationResource(
      board.id,
      organization.id,
      organizationResourceSchema.parse({
        kind: "LINK",
        title: "Board resource",
        url: "https://example.org/board",
        notes: "",
      }),
    );
    await expect(
      createOrganizationResource(
        volunteer.id,
        organization.id,
        organizationResourceSchema.parse({
          kind: "LINK",
          title: "Volunteer resource",
          url: "https://example.org/volunteer",
          notes: "",
        }),
      ),
    ).rejects.toMatchObject({ name: "ForbiddenError" });

    const ownerMembership = await prisma.organizationMember.findUniqueOrThrow({
      where: {
        organizationId_userId: { organizationId: organization.id, userId: owner.id },
      },
    });
    await expect(
      removeOrganizationMember(owner.id, organization.id, ownerMembership.id),
    ).rejects.toMatchObject({ name: "ValidationError" });
  });

  it("runs the invitation lifecycle with a hashed, single-use token", async () => {
    const owner = await createTestPublicUser({ name: "Owner" });
    const inviteeEmail = `invitee-${randomUUID()}@example.test`;
    const invitee = await createTestPublicUser({ name: "Invitee", email: inviteeEmail });
    const wrongUser = await createTestPublicUser({ name: "Wrong User" });
    const organization = await createOrganization(owner.id, profileInput());

    const result = await createOrganizationInvitation(
      owner.id,
      organization.id,
      invitationSchema.parse({ email: inviteeEmail, role: "STAFF" }),
    );
    const token = result.inviteUrl.split("/").pop();
    expect(token).toBeTruthy();
    const stored = await prisma.organizationInvitation.findUniqueOrThrow({
      where: { id: result.invitation.id },
    });
    expect(stored.tokenHash).not.toBe(token);

    await expect(
      acceptOrganizationInvitation(wrongUser.id, token!),
    ).rejects.toMatchObject({ name: "ForbiddenError" });

    const accepted = await acceptOrganizationInvitation(invitee.id, token!);
    expect(accepted.id).toBe(organization.id);
    const membership = await prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId: organization.id,
          userId: invitee.id,
        },
      },
    });
    expect(membership?.role).toBe("STAFF");

    await expect(
      acceptOrganizationInvitation(invitee.id, token!),
    ).rejects.toMatchObject({ name: "ValidationError" });
  });

  it("supports all six public profile roles and personal workspace records", async () => {
    const user = await createTestPublicUser({ name: "Workspace User" });
    for (const role of MEMBER_ROLES) {
      await updateAccountProfile(user.id, { name: `Role ${role}`, memberRole: role });
      const updated = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
      expect(updated.memberRole).toBe(role);
    }

    const progress = await saveRoadmapProgress(user.id, {
      "mission-programs": { completed: true, notes: "Mission drafted" },
      "legal-structure": { completed: true, notes: "" },
      "initial-board": { completed: false, notes: "Recruiting" },
    });
    expect(progress.completed).toBe(2);
    const roadmap = await getRoadmapForAccount(user.id);
    expect(roadmap.progress.percent).toBe(17);
    expect(roadmap.steps.find((step) => step.key === "mission-programs")?.notes).toBe(
      "Mission drafted",
    );

    await createPersonalTask(
      user.id,
      taskSchema.parse({ title: "Personal task", notes: "Private", dueDate: "" }),
    );
    const taskCount = await prisma.task.count({ where: { assigneeId: user.id } });
    expect(taskCount).toBe(1);

    await createComplianceReminder(
      user.id,
      reminderSchema.parse({
        title: "Review internal deadline",
        dueDate: "2026-12-01",
        notes: "Not a legal determination",
      }),
    );
    expect(
      await prisma.complianceReminder.count({ where: { userId: user.id } }),
    ).toBe(1);

    await toggleSavedCalculator(user.id, "budget-calculator");
    expect((await listSavedCalculators(user.id))[0]?.tool.slug).toBe("budget-calculator");
    await expect(toggleSavedCalculator(user.id, "not-a-tool")).rejects.toMatchObject({
      name: "NotFoundError",
    });

    const staff = await createTestUser("ADMIN");
    const content = await prisma.content.create({
      data: {
        type: "GUIDE",
        title: "A published guide",
        slug: `phase6-guide-${randomUUID()}`,
        summary: "A published summary.",
        body: "A published body.",
        status: "PUBLISHED",
        publishedAt: new Date(),
        authorId: staff.id,
      },
    });
    await toggleContentBookmark(user.id, content.id);
    expect((await listSavedArticles(user.id)).map((item) => item.id)).toContain(
      content.id,
    );
    await toggleLearningComplete(user.id, content.id);
    const overview = await getAccountOverview(user.id);
    expect(overview.bookmarkCount).toBe(1);
    expect(overview.learningProgress.completed).toBe(1);
  });

  it("lets administrators suspend accounts but not a sole organization owner", async () => {
    const admin = await createTestUser("ADMIN");
    const owner = await createTestPublicUser({ name: "Sole Owner" });
    const organization = await createOrganization(owner.id, profileInput());

    await expect(
      updatePublicAccountStatus(admin, owner.id, "SUSPENDED"),
    ).rejects.toMatchObject({ name: "ValidationError" });

    const outsider = await createTestPublicUser({ name: "Reported User" });
    const reporter = await createTestPublicUser({ name: "Reporter" });
    const report = await createAccountReport(
      reporter.id,
      accountReportSchema.parse({
        subjectEmail: outsider.email,
        category: "ABUSE",
        details: "This report contains enough detail for an administrator to review.",
      }),
    );
    await reviewAccountReport(admin, report.id, "REVIEWED", "Reviewed and documented.");
    const reviewed = await prisma.accountReport.findUniqueOrThrow({
      where: { id: report.id },
    });
    expect(reviewed.status).toBe("REVIEWED");
    expect(reviewed.reviewedById).toBe(admin.id);
    expect(organization.id).toBeTruthy();
  });

  it("revokes other sessions without deleting the current one", async () => {
    const user = await createTestPublicUser();
    const current = await prisma.session.create({
      data: {
        id: randomBytes(8).toString("hex"),
        token: randomBytes(16).toString("hex"),
        expiresAt: new Date(Date.now() + 60_000),
        userId: user.id,
      },
    });
    await prisma.session.create({
      data: {
        id: randomBytes(8).toString("hex"),
        token: randomBytes(16).toString("hex"),
        expiresAt: new Date(Date.now() + 60_000),
        userId: user.id,
      },
    });
    const removed = await revokeOtherAccountSessions(user.id, current.id);
    expect(removed).toBe(1);
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(1);
  });
});
