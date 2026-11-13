import { beforeEach, describe, expect, it } from "vitest";
import type { OrganizationRole } from "@prisma/client";
import {
  FEDERAL_COMPLIANCE_SECTIONS,
  FEDERAL_COMPLIANCE_REVIEWED,
} from "@/content/federal-compliance";
import {
  STATE_RESOURCES,
  getStateResource,
  getStateResourceByCode,
  stateSourceList,
} from "@/content/state-resources";
import { complianceDeadlineSchema } from "@/lib/compliance/schemas";
import {
  buildMonthGrid,
  dateKey,
  dateFromKey,
  deadlineTiming,
  groupByDateKey,
  monthKeyFor,
  monthRange,
  normalizeMonthKey,
  reminderDate,
  reminderIsDue,
  shiftMonthKey,
  startOfUtcDay,
  upcomingDeadlines,
} from "@/lib/compliance/dates";
import { organizationProfileSchema, reminderSchema } from "@/lib/account/schemas";
import { prisma } from "@/lib/prisma";
import {
  createComplianceDeadline,
  deleteComplianceDeadline,
  getComplianceCalendar,
  getComplianceDeadline,
  toggleComplianceDeadline,
  updateComplianceDeadline,
} from "@/server/compliance";
import { createOrganization } from "@/server/organizations";
import { createComplianceReminder } from "@/server/account";
import {
  createTestPublicUser,
  resetDatabase,
} from "./helpers";

function organizationInput(name = "Pennsylvania Learning Fund", overrides: Record<string, string> = {}) {
  return organizationProfileSchema.parse({
    name,
    ein: "",
    website: "",
    mission: "Support community learning.",
    state: "PA",
    city: "Harrisburg",
    type: "NONPROFIT_CORPORATION",
    taxExemptStatus: "APPROVED",
    incorporationDate: "2024-01-15",
    size: "SMALL",
    annualBudgetRange: "FROM_50K_TO_250K",
    employeeCount: "2",
    volunteerCount: "10",
    ...overrides,
  });
}

function deadlineInput(overrides: Record<string, unknown> = {}) {
  return complianceDeadlineSchema.parse({
    title: "File Pennsylvania nonprofit annual report",
    type: "STATE_REPORTING",
    classification: "LEGAL_REQUIREMENT",
    dueDate: "2026-06-30",
    reminderDaysBefore: "30",
    sourceUrl:
      "https://www.pa.gov/agencies/dos/programs/business/types-of-filings-and-registrations/annual-reports.html",
    notes: "Confirm the current filing window before filing.",
    ...overrides,
  });
}

async function addMember(
  organizationId: string,
  userId: string,
  role: OrganizationRole,
) {
  return prisma.organizationMember.create({
    data: { organizationId, userId, role },
  });
}

describe("Phase 8 state and federal resource content", () => {
  it("covers all 50 states plus DC with unique routes and the required sections", () => {
    expect(STATE_RESOURCES).toHaveLength(51);
    expect(new Set(STATE_RESOURCES.map((state) => state.code)).size).toBe(51);
    expect(new Set(STATE_RESOURCES.map((state) => state.slug)).size).toBe(51);
    expect(STATE_RESOURCES.some((state) => state.code === "DC")).toBe(true);
    expect(STATE_RESOURCES.filter((state) => state.code !== "DC")).toHaveLength(50);

    for (const state of STATE_RESOURCES) {
      expect(state.sections).toHaveLength(7);
      expect(state.lastReviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(state.jurisdiction).toBeTruthy();
      expect(getStateResource(state.slug)?.code).toBe(state.code);
      expect(getStateResourceByCode(state.code.toLowerCase())?.slug).toBe(
        state.slug,
      );
      for (const section of state.sections) {
        expect(section.whoItAppliesTo.length).toBeGreaterThan(20);
        expect(section.summary.length).toBeGreaterThan(40);
        expect(section.links.length).toBeGreaterThan(0);
        for (const source of section.links) {
          expect(source.url).toMatch(/^https?:\/\//);
          expect(source.label.length).toBeGreaterThan(3);
        }
      }
      expect(stateSourceList(state).length).toBeGreaterThan(0);
    }
  });

  it("keeps non-Pennsylvania profiles directory-level and Pennsylvania detailed and sourced", () => {
    const pennsylvania = getStateResource("pennsylvania");
    expect(pennsylvania?.coverage).toBe("DETAILED");
    expect(pennsylvania?.fees.map((fee) => fee.amount)).toEqual(
      expect.arrayContaining(["$125", "$0", "$15–$250"]),
    );
    expect(
      pennsylvania?.sections.every((section) => section.verification === "VERIFIED"),
    ).toBe(true);
    expect(
      pennsylvania?.sections.map((section) => section.summary).join(" "),
    ).toContain("BCO-10");
    expect(
      pennsylvania?.sections
        .map((section) => `${section.summary} ${(section.details ?? []).join(" ")}`)
        .join(" "),
    ).toContain("REV-72");
    expect(
      pennsylvania?.sections.map((section) => section.summary).join(" "),
    ).toContain("June 30");
    expect(
      pennsylvania?.sections.map((section) => section.summary).join(" "),
    ).toContain("30 days");

    const california = getStateResource("california");
    expect(california?.coverage).toBe("OFFICIAL_LINKS");
    expect(california?.fees).toHaveLength(0);
    expect(
      california?.sections.every(
        (section) => section.verification === "DIRECTORY_ONLY",
      ),
    ).toBe(true);
    expect(
      california?.sections.map((section) => section.summary).join(" "),
    ).toContain("has not independently summarized");

    expect(getStateResource("district-of-columbia")?.fees[0]?.amount).toContain(
      "$99",
    );
  });

  it("provides eleven federal sections with requirements, practices, and official sources", () => {
    expect(FEDERAL_COMPLIANCE_SECTIONS).toHaveLength(11);
    expect(new Set(FEDERAL_COMPLIANCE_SECTIONS.map((section) => section.slug)).size).toBe(
      11,
    );
    for (const section of FEDERAL_COMPLIANCE_SECTIONS) {
      expect(section.requirements.length).toBeGreaterThan(0);
      expect(section.practices.length).toBeGreaterThan(0);
      expect(section.whoItAppliesTo.length).toBeGreaterThan(20);
      expect(section.sources.length).toBeGreaterThan(0);
      for (const source of section.sources) {
        expect(source.url).toMatch(/^https:\/\//);
      }
    }
    expect(FEDERAL_COMPLIANCE_REVIEWED).toBe("2026-11-12");
  });
});

describe("Phase 8 calendar date calculations", () => {
  it("builds UTC month ranges and six-week grids without timezone drift", () => {
    const december = monthRange("2026-12");
    expect(december.start.toISOString()).toBe("2026-12-01T00:00:00.000Z");
    expect(december.endExclusive.toISOString()).toBe("2027-01-01T00:00:00.000Z");
    expect(shiftMonthKey("2026-12", 1)).toBe("2027-01");
    expect(shiftMonthKey("2026-01", -1)).toBe("2025-12");
    expect(normalizeMonthKey("not-a-month", new Date("2026-11-12T00:00:00Z"))).toBe(
      "2026-11",
    );

    const grid = buildMonthGrid("2026-11", new Date("2026-11-12T12:00:00Z"));
    expect(grid).toHaveLength(42);
    expect(grid[0]?.date.getUTCDay()).toBe(0);
    expect(grid[0]?.key).toBe("2026-11-01");
    expect(grid[41]?.key).toBe("2026-12-12");
    expect(grid.find((day) => day.isToday)?.key).toBe("2026-11-12");
    expect(grid.filter((day) => day.inMonth)).toHaveLength(30);

    const leap = buildMonthGrid("2028-02");
    expect(leap.some((day) => day.key === "2028-02-29")).toBe(true);
    expect(dateKey(dateFromKey("2028-02-29"))).toBe("2028-02-29");
    expect(() => dateFromKey("2026-02-30")).toThrow();
  });

  it("classifies due dates and calculates reminders", () => {
    const now = new Date("2026-11-12T18:30:00Z");
    expect(deadlineTiming("2026-11-10", null, now)).toEqual({
      status: "OVERDUE",
      daysUntil: -2,
    });
    expect(deadlineTiming("2026-11-12", null, now)).toEqual({
      status: "TODAY",
      daysUntil: 0,
    });
    expect(deadlineTiming("2026-11-17", null, now)).toEqual({
      status: "UPCOMING",
      daysUntil: 5,
    });
    expect(deadlineTiming("2026-11-01", new Date(), now)).toEqual({
      status: "COMPLETED",
      daysUntil: null,
    });

    expect(dateKey(reminderDate("2026-11-20", 7)!) ).toBe("2026-11-13");
    expect(reminderDate("2026-11-20", null)).toBeNull();
    expect(reminderIsDue("2026-11-20", 7, null, new Date("2026-11-12T23:00:00Z"))).toBe(
      false,
    );
    expect(reminderIsDue("2026-11-20", 7, null, new Date("2026-11-13T01:00:00Z"))).toBe(
      true,
    );
    expect(
      reminderIsDue(
        "2026-11-20",
        7,
        new Date("2026-11-12T00:00:00Z"),
        new Date("2026-11-13T01:00:00Z"),
      ),
    ).toBe(false);
  });

  it("shows open overdue and upcoming dates while excluding completed and distant items", () => {
    const now = new Date("2026-11-12T00:00:00Z");
    const items = [
      { id: "overdue", dueDate: new Date("2026-11-01T00:00:00Z"), completedAt: null },
      { id: "soon", dueDate: new Date("2026-12-01T00:00:00Z"), completedAt: null },
      { id: "far", dueDate: new Date("2027-03-01T00:00:00Z"), completedAt: null },
      { id: "done", dueDate: new Date("2026-11-15T00:00:00Z"), completedAt: new Date() },
    ];
    expect(upcomingDeadlines(items, now).map((item) => item.id)).toEqual([
      "overdue",
      "soon",
    ]);
    const grouped = groupByDateKey(items);
    expect(grouped.get("2026-12-01")?.map((item) => item.id)).toEqual(["soon"]);
    expect(startOfUtcDay("2026-11-12T23:59:59Z").toISOString()).toBe(
      "2026-11-12T00:00:00.000Z",
    );
  });
});

describe("Phase 8 organization compliance calendar", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  it("starts empty, records explicit deadlines, and never assigns obligations automatically", async () => {
    const owner = await createTestPublicUser({ name: "Owner" });
    const organization = await createOrganization(owner.id, organizationInput());
    const now = new Date();
    const dueDate = dateKey(
      new Date(startOfUtcDay(now).getTime() + 10 * 24 * 60 * 60 * 1000),
    );
    const monthKey = monthKeyFor(dueDate);

    const empty = await getComplianceCalendar(owner.id, organization.id, monthKey);
    expect(empty.monthDeadlines).toHaveLength(0);
    expect(empty.upcoming).toHaveLength(0);
    expect(empty.stats.open).toBe(0);

    const deadline = await createComplianceDeadline(
      owner.id,
      organization.id,
      deadlineInput({
        dueDate,
        title: "Review grant reporting package",
        type: "GRANT_REPORTING",
        classification: "ORGANIZATIONAL",
        sourceUrl: "",
        reminderDaysBefore: "7",
      }),
    );
    expect(deadline.organizationId).toBe(organization.id);
    expect(deadline.createdById).toBe(owner.id);

    const calendar = await getComplianceCalendar(owner.id, organization.id, monthKey);
    expect(calendar.monthDeadlines.map((item) => item.id)).toContain(deadline.id);
    expect(calendar.upcoming.map((item) => item.id)).toContain(deadline.id);
    expect(calendar.stats.open).toBe(1);

    const updated = await updateComplianceDeadline(
      owner.id,
      deadline.id,
      deadlineInput({
        dueDate,
        title: "Review grant reporting package and submit",
        type: "GRANT_REPORTING",
        classification: "RECOMMENDED_PRACTICE",
        sourceUrl: "",
        reminderDaysBefore: "14",
      }),
    );
    expect(updated.title).toContain("submit");
    expect(updated.reminderDaysBefore).toBe(14);

    const completed = await toggleComplianceDeadline(owner.id, deadline.id);
    expect(completed.completedAt).not.toBeNull();
    const afterComplete = await getComplianceCalendar(
      owner.id,
      organization.id,
      monthKey,
    );
    expect(afterComplete.stats.open).toBe(0);
    expect(afterComplete.stats.completed).toBe(1);
    expect(afterComplete.upcoming.map((item) => item.id)).not.toContain(deadline.id);

    const reopened = await toggleComplianceDeadline(owner.id, deadline.id);
    expect(reopened.completedAt).toBeNull();

    await deleteComplianceDeadline(owner.id, deadline.id);
    await expect(
      getComplianceDeadline(owner.id, deadline.id),
    ).rejects.toMatchObject({ name: "NotFoundError" });
    expect(await prisma.auditLog.count()).toBeGreaterThanOrEqual(4);
  });

  it("filters by organization and prevents cross-organization access", async () => {
    const owner = await createTestPublicUser({ name: "Owner" });
    const otherOwner = await createTestPublicUser({ name: "Other Owner" });
    const first = await createOrganization(owner.id, organizationInput("First PA Org"));
    const second = await createOrganization(owner.id, organizationInput("Second PA Org"));
    const outsiderOrg = await createOrganization(
      otherOwner.id,
      organizationInput("Outsider Org"),
    );

    const firstDeadline = await createComplianceDeadline(
      owner.id,
      first.id,
      deadlineInput({ title: "First organization filing" }),
    );
    const secondDeadline = await createComplianceDeadline(
      owner.id,
      second.id,
      deadlineInput({ title: "Second organization filing" }),
    );

    const firstCalendar = await getComplianceCalendar(owner.id, first.id, "2026-06");
    const secondCalendar = await getComplianceCalendar(owner.id, second.id, "2026-06");
    expect(firstCalendar.organization.name).toBe("First PA Org");
    expect(firstCalendar.monthDeadlines.map((item) => item.id)).toEqual([
      firstDeadline.id,
    ]);
    expect(secondCalendar.monthDeadlines.map((item) => item.id)).toEqual([
      secondDeadline.id,
    ]);

    await expect(
      getComplianceCalendar(owner.id, outsiderOrg.id, "2026-06"),
    ).rejects.toMatchObject({ name: "NotFoundError" });
    await expect(
      getComplianceDeadline(owner.id, firstDeadline.id).then(() =>
        getComplianceDeadline(otherOwner.id, firstDeadline.id),
      ),
    ).rejects.toMatchObject({ name: "NotFoundError" });
    await expect(
      createComplianceDeadline(
        otherOwner.id,
        first.id,
        deadlineInput({ title: "Unauthorized deadline" }),
      ),
    ).rejects.toMatchObject({ name: "NotFoundError" });
  });

  it("enforces reminder and calendar management permissions by organization role", async () => {
    const owner = await createTestPublicUser({ name: "Owner" });
    const staff = await createTestPublicUser({ name: "Staff" });
    const board = await createTestPublicUser({ name: "Board" });
    const volunteer = await createTestPublicUser({ name: "Volunteer" });
    const viewer = await createTestPublicUser({ name: "Viewer" });
    const outsider = await createTestPublicUser({ name: "Outsider" });
    const organization = await createOrganization(owner.id, organizationInput());

    await addMember(organization.id, staff.id, "STAFF");
    await addMember(organization.id, board.id, "BOARD_MEMBER");
    await addMember(organization.id, volunteer.id, "VOLUNTEER");
    await addMember(organization.id, viewer.id, "VIEWER");

    const staffDeadline = await createComplianceDeadline(
      staff.id,
      organization.id,
      deadlineInput({ title: "Staff-managed filing" }),
    );
    expect(staffDeadline.createdById).toBe(staff.id);

    for (const viewerAccount of [board, volunteer, viewer]) {
      const calendar = await getComplianceCalendar(
        viewerAccount.id,
        organization.id,
        "2026-06",
      );
      expect(calendar.canManage).toBe(false);
      await expect(
        createComplianceDeadline(
          viewerAccount.id,
          organization.id,
          deadlineInput({ title: "Not allowed" }),
        ),
      ).rejects.toMatchObject({ name: "ForbiddenError" });
      await expect(
        updateComplianceDeadline(
          viewerAccount.id,
          staffDeadline.id,
          deadlineInput({ title: "Not allowed update" }),
        ),
      ).rejects.toMatchObject({ name: "ForbiddenError" });
      await expect(
        toggleComplianceDeadline(viewerAccount.id, staffDeadline.id),
      ).rejects.toMatchObject({ name: "ForbiddenError" });
      await expect(
        deleteComplianceDeadline(viewerAccount.id, staffDeadline.id),
      ).rejects.toMatchObject({ name: "ForbiddenError" });
    }

    const staffCalendar = await getComplianceCalendar(
      staff.id,
      organization.id,
      "2026-06",
    );
    expect(staffCalendar.canManage).toBe(true);
    await expect(
      getComplianceCalendar(outsider.id, organization.id, "2026-06"),
    ).rejects.toMatchObject({ name: "NotFoundError" });
  });

  it("requires an official source for legal requirements and validates dates and reminders", () => {
    expect(() =>
      complianceDeadlineSchema.parse({
        title: "Legal deadline",
        type: "FEDERAL_TAX",
        classification: "LEGAL_REQUIREMENT",
        dueDate: "2026-11-20",
        reminderDaysBefore: "7",
        sourceUrl: "",
        notes: "",
      }),
    ).toThrow(/official source/i);

    expect(
      complianceDeadlineSchema.parse({
        title: "Internal review",
        type: "POLICY_REVIEW",
        classification: "RECOMMENDED_PRACTICE",
        dueDate: "2026-11-20",
        reminderDaysBefore: "",
        sourceUrl: "",
        notes: "",
      }).reminderDaysBefore,
    ).toBeNull();

    expect(() =>
      complianceDeadlineSchema.parse({
        title: "Bad date",
        type: "OTHER",
        classification: "ORGANIZATIONAL",
        dueDate: "2026-02-30",
        reminderDaysBefore: "",
        sourceUrl: "",
        notes: "",
      }),
    ).toThrow(/date/i);

    expect(() =>
      complianceDeadlineSchema.parse({
        title: "Bad reminder",
        type: "OTHER",
        classification: "ORGANIZATIONAL",
        dueDate: "2026-11-20",
        reminderDaysBefore: "500",
        sourceUrl: "",
        notes: "",
      }),
    ).toThrow(/365/);
  });

  it("keeps the existing personal reminder service separate from the organization calendar", async () => {
    const user = await createTestPublicUser({ name: "Reminder user" });
    const organization = await createOrganization(user.id, organizationInput());
    const reminder = await createComplianceReminder(
      user.id,
      reminderSchema.parse({
        title: "Personal reminder",
        dueDate: "2026-12-01",
        notes: "Private to this account.",
      }),
    );
    expect(reminder.userId).toBe(user.id);
    expect(await prisma.complianceReminder.count({ where: { userId: user.id } })).toBe(
      1,
    );
    expect(
      await prisma.complianceDeadline.count({
        where: { organizationId: organization.id },
      }),
    ).toBe(0);
  });
});
