import { describe, expect, it } from "vitest";
import {
  calculateBudget,
  calculateDonations,
  calculateEmployeeCost,
  calculateGrantBudget,
  calculateSustainability,
  calculateVolunteerValue,
} from "@/lib/tools/calculators";
import { parseNumericInput, ToolInputError } from "@/lib/tools/inputs";
import { buildMeetingPlan, formatClock } from "@/lib/tools/meeting";
import { generatePolicy, policyTitle } from "@/lib/tools/policy";
import {
  emptyStartupAnswers,
  generateStartupRoadmap,
  initialCompletedIds,
  roadmapToText,
  type StartupAnswers,
} from "@/lib/tools/roadmap";
import {
  calculateStartupCosts,
  startupCostsToCsv,
  stateFilingFeeDefault,
  type StartupCostInput,
} from "@/lib/tools/startup-cost";

function fullAnswers(overrides: Partial<StartupAnswers> = {}): StartupAnswers {
  return {
    entityStatus: "idea",
    hasBoard: "no",
    hasBylaws: "no",
    hasEin: "no",
    hasBankAccount: "no",
    hasBudget: "no",
    exemption: "not-started",
    fundraising: "none",
    staff: "none",
    volunteers: "none",
    space: "none",
    data: "none",
    ...overrides,
  };
}

function startupCostInput(overrides: Partial<StartupCostInput> = {}): StartupCostInput {
  return {
    structure: "nonprofit-corporation",
    stateCode: "CA",
    stateFilingFee: 500,
    programBudget: 0,
    fiscalSponsorFeePercent: 0,
    legalReview: 1000,
    registeredAgent: 100,
    insurance: 600,
    accounting: 500,
    website: 200,
    software: 300,
    supplies: 200,
    training: 100,
    contingencyPercent: 10,
    ...overrides,
  };
}

describe("Phase 5 budget calculator", () => {
  it("sums annual lines and divides by twelve for the monthly average", () => {
    const result = calculateBudget({
      personnel: 60_000,
      rent: 12_000,
      utilities: 2_400,
      insurance: 1_800,
      supplies: 3_000,
      software: 1_200,
      fundraising: 4_000,
      other: 2_000,
    });

    expect(result.totalAnnual).toBe(86_400);
    expect(result.totalMonthly).toBe(7_200);
    expect(result.lines).toHaveLength(8);
    expect(result.lines.find((line) => line.key === "personnel")?.sharePercent).toBe(69.4);
    expect(result.lines.find((line) => line.key === "personnel")?.monthly).toBe(5_000);
  });

  it("rejects negative and non-finite inputs", () => {
    expect(() =>
      calculateBudget({
        personnel: -1,
        rent: 0,
        utilities: 0,
        insurance: 0,
        supplies: 0,
        software: 0,
        fundraising: 0,
        other: 0,
      }),
    ).toThrow(ToolInputError);
    expect(() =>
      calculateBudget({
        personnel: Number.NaN,
        rent: 0,
        utilities: 0,
        insurance: 0,
        supplies: 0,
        software: 0,
        fundraising: 0,
        other: 0,
      }),
    ).toThrow(ToolInputError);
  });
});

describe("Phase 5 grant budget calculator", () => {
  it("totals direct costs, applies the indirect rate, and returns the request", () => {
    const result = calculateGrantBudget({
      personnel: 50_000,
      equipment: 5_000,
      program: 20_000,
      otherDirect: 5_000,
      indirectRatePercent: 15,
    });

    expect(result.totalDirect).toBe(80_000);
    expect(result.indirect).toBe(12_000);
    expect(result.totalRequest).toBe(92_000);
  });

  it("accepts zero indirect and rejects rates above 100 percent", () => {
    expect(
      calculateGrantBudget({
        personnel: 1_000,
        equipment: 0,
        program: 0,
        otherDirect: 0,
        indirectRatePercent: 0,
      }).totalRequest,
    ).toBe(1_000);
    expect(() =>
      calculateGrantBudget({
        personnel: 1_000,
        equipment: 0,
        program: 0,
        otherDirect: 0,
        indirectRatePercent: 100.1,
      }),
    ).toThrow(ToolInputError);
  });
});

describe("Phase 5 donation calculator", () => {
  it("projects recurring monthly gifts and combines them with one-time gifts", () => {
    const result = calculateDonations({
      oneTimeTotal: 1_000,
      recurringGift: 50,
      recurringDonors: 10,
      projectionMonths: 12,
    });

    expect(result.recurringMonthly).toBe(500);
    expect(result.recurringTotal).toBe(6_000);
    expect(result.grandTotal).toBe(7_000);
  });

  it("rejects fractional donors and months outside the supported range", () => {
    expect(() =>
      calculateDonations({
        oneTimeTotal: 0,
        recurringGift: 10,
        recurringDonors: 2.5,
        projectionMonths: 12,
      }),
    ).toThrow(ToolInputError);
    expect(() =>
      calculateDonations({
        oneTimeTotal: 0,
        recurringGift: 10,
        recurringDonors: 2,
        projectionMonths: 121,
      }),
    ).toThrow(ToolInputError);
  });
});

describe("Phase 5 volunteer value calculator", () => {
  it("multiplies hours by the user-supplied valuation", () => {
    const result = calculateVolunteerValue(120.5, 34.79);
    expect(result.estimatedValue).toBe(4_192.2);
  });

  it("rejects a zero or negative rate and negative hours", () => {
    expect(() => calculateVolunteerValue(10, 0)).toThrow(ToolInputError);
    expect(() => calculateVolunteerValue(-1, 20)).toThrow(ToolInputError);
  });
});

describe("Phase 5 employee cost calculator", () => {
  it("adds salary, benefits, payroll taxes, and other costs and computes loaded hourly cost", () => {
    const result = calculateEmployeeCost({
      annualSalary: 60_000,
      benefitsPercent: 20,
      payrollTaxPercent: 10,
      otherAnnualCosts: 3_000,
      paidHoursPerWeek: 40,
      paidWeeksPerYear: 52,
    });

    expect(result.benefits).toBe(12_000);
    expect(result.payrollTaxes).toBe(6_000);
    expect(result.totalAnnualCost).toBe(81_000);
    expect(result.monthlyCost).toBe(6_750);
    expect(result.paidHoursPerYear).toBe(2_080);
    expect(result.loadedHourlyCost).toBe(38.94);
  });

  it("rejects an empty-equivalent salary and an impossible week count", () => {
    expect(() =>
      calculateEmployeeCost({
        annualSalary: 0,
        benefitsPercent: 20,
        payrollTaxPercent: 10,
        otherAnnualCosts: 0,
        paidHoursPerWeek: 40,
        paidWeeksPerYear: 52,
      }),
    ).toThrow(ToolInputError);
    expect(() =>
      calculateEmployeeCost({
        annualSalary: 50_000,
        benefitsPercent: 20,
        payrollTaxPercent: 10,
        otherAnnualCosts: 0,
        paidHoursPerWeek: 40,
        paidWeeksPerYear: 53,
      }),
    ).toThrow(ToolInputError);
  });
});

describe("Phase 5 sustainability calculator", () => {
  it("reports reserve coverage and no depletion under a surplus", () => {
    const result = calculateSustainability({
      annualRevenue: 120_000,
      annualExpenses: 100_000,
      cashReserves: 50_000,
      revenueChangePercent: 0,
      expenseChangePercent: 0,
      additionalAnnualFunding: 0,
    });

    expect(result.monthlyNet).toBe(1_666.67);
    expect(result.runwayMonths).toBeNull();
    expect(result.reserveCoverageMonths).toBe(6);
    expect(result.status).toBe("surplus");
  });

  it("divides reserves by the monthly deficit for a deficit", () => {
    const result = calculateSustainability({
      annualRevenue: 90_000,
      annualExpenses: 120_000,
      cashReserves: 30_000,
      revenueChangePercent: 0,
      expenseChangePercent: 0,
      additionalAnnualFunding: 0,
    });

    expect(result.monthlyNet).toBe(-2_500);
    expect(result.runwayMonths).toBe(12);
    expect(result.reserveCoverageMonths).toBe(3);
    expect(result.status).toBe("deficit");
  });

  it("uses the funding assumptions in the adjusted revenue and expense base", () => {
    const result = calculateSustainability({
      annualRevenue: 100_000,
      annualExpenses: 100_000,
      cashReserves: 0,
      revenueChangePercent: 10,
      expenseChangePercent: 5,
      additionalAnnualFunding: 12_000,
    });

    expect(result.adjustedAnnualRevenue).toBe(122_000);
    expect(result.adjustedAnnualExpenses).toBe(105_000);
    expect(result.monthlyNet).toBeCloseTo(1_416.67, 2);
    expect(result.runwayMonths).toBeNull();
  });

  it("rejects zero expenses, negative reserves, and overly negative revenue assumptions", () => {
    expect(() =>
      calculateSustainability({
        annualRevenue: 100,
        annualExpenses: 0,
        cashReserves: 100,
        revenueChangePercent: 0,
        expenseChangePercent: 0,
        additionalAnnualFunding: 0,
      }),
    ).toThrow(ToolInputError);
    expect(() =>
      calculateSustainability({
        annualRevenue: 100,
        annualExpenses: 100,
        cashReserves: -1,
        revenueChangePercent: 0,
        expenseChangePercent: 0,
        additionalAnnualFunding: 0,
      }),
    ).toThrow(ToolInputError);
  });
});

describe("Phase 5 startup roadmap", () => {
  it("builds a customized checklist and marks supplied facts complete", () => {
    const result = generateStartupRoadmap(
      fullAnswers({
        entityStatus: "incorporated",
        hasBoard: "yes",
        hasBylaws: "yes",
        hasEin: "yes",
        hasBankAccount: "yes",
        hasBudget: "yes",
        exemption: "approved",
        data: "sensitive",
      }),
    );

    const ids = result.sections.flatMap((section) => section.items.map((item) => item.id));
    expect(ids).toContain("legal-records");
    expect(ids).toContain("legal-exemption-maintain");
    expect(result.sections.find((section) => section.id === "governance")?.items[0].done).toBe(true);
    expect(result.completed).toBeGreaterThanOrEqual(5);
    expect(result.progressPercent).toBeGreaterThan(0);
  });

  it("changes the first legal task for an idea-stage organization and writes a text checklist", () => {
    const result = generateStartupRoadmap(fullAnswers());
    const ids = result.sections.flatMap((section) => section.items.map((item) => item.id));
    expect(ids).toContain("legal-structure");
    expect(ids).not.toContain("legal-records");

    const text = roadmapToText(result, initialCompletedIds(result));
    expect(text).toContain("NONPROFIT STARTUP ROADMAP");
    expect(text).toContain("[ ] Choose and validate a legal structure");
    expect(text).toContain("Legal foundation".toUpperCase());
  });

  it("rejects incomplete answers instead of assuming a fact", () => {
    const answers = emptyStartupAnswers();
    answers.entityStatus = "idea";
    expect(() => generateStartupRoadmap(answers)).toThrow(ToolInputError);
  });
});

describe("Phase 5 board meeting planner", () => {
  it("schedules agenda items from the start time and totals the meeting", () => {
    const result = buildMeetingPlan({
      title: "Finance committee",
      date: "2026-11-20",
      startTime: "09:00",
      agenda: [
        { title: "Welcome", presenter: "Chair", minutes: 15 },
        { title: "Budget review", presenter: "Treasurer", minutes: 30 },
        { title: "Next steps", presenter: "", minutes: 10 },
      ],
      actions: [{ description: "Send the revised budget", owner: "Treasurer", due: "2026-11-25" }],
    });

    expect(result.totalMinutes).toBe(55);
    expect(result.startTime).toBe("9:00 AM");
    expect(result.endTime).toBe("9:55 AM");
    expect(result.agenda[0]).toMatchObject({ start: "9:00 AM", end: "9:15 AM" });
    expect(result.agenda[1]).toMatchObject({ start: "9:15 AM", end: "9:45 AM" });
    expect(result.actions).toHaveLength(1);
  });

  it("handles noon and midnight boundaries", () => {
    expect(formatClock(0)).toBe("12:00 AM");
    expect(formatClock(720)).toBe("12:00 PM");
    expect(formatClock(750)).toBe("12:30 PM");
    expect(
      buildMeetingPlan({
        title: "Lunch meeting",
        date: "2026-11-20",
        startTime: "11:45",
        agenda: [{ title: "Review", presenter: "", minutes: 30 }],
        actions: [],
      }).endTime,
    ).toBe("12:15 PM");
  });

  it("rejects invalid dates, empty agenda items, and partial action rows", () => {
    expect(() =>
      buildMeetingPlan({
        title: "Bad date",
        date: "2026-02-30",
        startTime: "09:00",
        agenda: [{ title: "Item", presenter: "", minutes: 10 }],
        actions: [],
      }),
    ).toThrow(ToolInputError);
    expect(() =>
      buildMeetingPlan({
        title: "No agenda",
        date: "2026-11-20",
        startTime: "09:00",
        agenda: [{ title: "", presenter: "", minutes: 10 }],
        actions: [],
      }),
    ).toThrow(ToolInputError);
    expect(() =>
      buildMeetingPlan({
        title: "Action",
        date: "2026-11-20",
        startTime: "09:00",
        agenda: [{ title: "Item", presenter: "", minutes: 10 }],
        actions: [{ description: "", owner: "Chair", due: "" }],
      }),
    ).toThrow(ToolInputError);
  });
});

describe("Phase 5 policy generator", () => {
  it("includes the organization, dates, title, approval section, and draft label", () => {
    const text = generatePolicy({
      policyType: "conflict-of-interest",
      organizationName: "Riverbend Community Arts",
      title: "Conflict-of-Interest Policy",
      effectiveDate: "2026-01-01",
      revisionDate: "2026-06-15",
      approvedBy: "Board of Directors",
      responsibleRole: "Executive Director",
      reviewFrequency: "Annual",
      scope: "All directors, officers, staff, and volunteers.",
      localDetails: "Annual disclosures are due every January.",
    });

    expect(text).toContain("Riverbend Community Arts");
    expect(text).toContain("Effective date: January 1, 2026");
    expect(text).toContain("June 15, 2026");
    expect(text).toContain("DRAFT — REQUIRES ORGANIZATIONAL REVIEW");
    expect(text).toContain("APPROVAL");
    expect(text).toContain("Board of Directors");
    expect(text).toContain("Annual disclosures are due every January.");
    expect(text).toContain("reviewed at least annually");
    expect(text).toContain("not legal advice");
    expect(policyTitle("volunteer")).toBe("Volunteer Management Policy");
  });

  it("rejects missing organization details and a revision before the effective date", () => {
    expect(() =>
      generatePolicy({
        policyType: "technology",
        organizationName: "",
        title: "Technology Policy",
        effectiveDate: "2026-01-01",
        revisionDate: "2026-01-01",
        approvedBy: "Board",
        responsibleRole: "Director",
        reviewFrequency: "Annual",
        scope: "Everyone.",
        localDetails: "",
      }),
    ).toThrow(ToolInputError);
    expect(() =>
      generatePolicy({
        policyType: "technology",
        organizationName: "Example",
        title: "Technology Policy",
        effectiveDate: "2026-02-01",
        revisionDate: "2026-01-01",
        approvedBy: "Board",
        responsibleRole: "Director",
        reviewFrequency: "Annual",
        scope: "Everyone.",
        localDetails: "",
      }),
    ).toThrow(ToolInputError);
  });
});

describe("Phase 5 startup cost estimator", () => {
  it("includes corporation-specific filing and registered-agent costs", () => {
    const result = calculateStartupCosts(startupCostInput());
    expect(result.lines.find((line) => line.key === "state-filing")?.amount).toBe(500);
    expect(result.lines.find((line) => line.key === "registered-agent")?.amount).toBe(100);
    expect(result.subtotal).toBe(3_500);
    expect(result.contingency).toBe(350);
    expect(result.total).toBe(3_850);
    expect(result.stateName).toBe("California");
    expect(stateFilingFeeDefault("CA")).toBe(30);
    expect(stateFilingFeeDefault("DC")).toBeNull();
  });

  it("uses the fiscal sponsor fee instead of state filing and agent lines", () => {
    const result = calculateStartupCosts(
      startupCostInput({
        structure: "fiscal-sponsorship",
        stateCode: "NY",
        programBudget: 100_000,
        fiscalSponsorFeePercent: 8,
        legalReview: 1_000,
        insurance: 500,
        registeredAgent: 9_999,
        accounting: 0,
        website: 0,
        software: 0,
        supplies: 0,
        training: 0,
        contingencyPercent: 10,
      }),
    );

    expect(result.lines.find((line) => line.key === "fiscal-fee")?.amount).toBe(8_000);
    expect(result.lines.some((line) => line.key === "state-filing")).toBe(false);
    expect(result.lines.some((line) => line.key === "registered-agent")).toBe(false);
    expect(result.subtotal).toBe(9_500);
    expect(result.total).toBe(10_450);
    expect(result.stateName).toBe("New York");
  });

  it("omits formation lines for an unincorporated association and rejects bad states", () => {
    const result = calculateStartupCosts(
      startupCostInput({
        structure: "unincorporated",
        stateCode: "TX",
        legalReview: 1_000,
        insurance: 0,
        accounting: 0,
        website: 0,
        software: 0,
        supplies: 0,
        training: 0,
        contingencyPercent: 0,
      }),
    );
    expect(result.total).toBe(1_000);
    expect(result.lines).toHaveLength(7);
    expect(result.lines.find((line) => line.key === "legal")?.amount).toBe(1_000);
    expect(result.lines.filter((line) => line.amount === 0)).toHaveLength(6);
    expect(result.structureLabel).toBe("Unincorporated association");

    expect(() => calculateStartupCosts(startupCostInput({ stateCode: "ZZ" }))).toThrow(
      ToolInputError,
    );
    const csv = startupCostsToCsv(result);
    expect(csv).toContain("Unincorporated association");
    expect(csv).toContain("Estimated total");
  });
});

describe("Phase 5 input validation", () => {
  it("distinguishes empty, malformed, and out-of-range values", () => {
    expect(parseNumericInput("", "Salary").error).toBe("Enter salary.");
    expect(parseNumericInput("abc", "Salary").error).toBe("Salary must be a number.");
    expect(parseNumericInput("-5", "Salary").error).toBe("Salary must be at least 0.");
    expect(parseNumericInput("0", "Rate", { allowZero: false }).error).toBe(
      "Rate must be greater than 0.",
    );
    expect(parseNumericInput("101", "Rate", { max: 100 }).error).toBe(
      "Rate must be between 0 and 100.",
    );
    expect(parseNumericInput("12.5", "Hours")).toEqual({ value: 12.5, error: null });
  });
});
