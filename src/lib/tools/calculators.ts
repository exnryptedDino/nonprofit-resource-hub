import { assertInteger, assertNumber, roundMoney, roundOneDecimal } from "./inputs";

export const BUDGET_LINES = [
  { key: "personnel", label: "Personnel", hint: "Salaries, wages, and employer-paid payroll costs." },
  { key: "rent", label: "Rent", hint: "Office, program space, or storage rent." },
  { key: "utilities", label: "Utilities", hint: "Electricity, water, internet, and phone." },
  { key: "insurance", label: "Insurance", hint: "General liability, property, and other coverage." },
  { key: "supplies", label: "Supplies", hint: "Program materials, office supplies, and postage." },
  { key: "software", label: "Software subscriptions", hint: "Accounting, CRM, email, and other subscriptions." },
  { key: "fundraising", label: "Fundraising expenses", hint: "Events, appeals, donor software, and outreach." },
  { key: "other", label: "Other operating costs", hint: "Travel, training, professional fees, and everything else." },
] as const;

export type BudgetLineKey = (typeof BUDGET_LINES)[number]["key"];
export type BudgetInput = Record<BudgetLineKey, number>;

export type BudgetResult = {
  totalAnnual: number;
  totalMonthly: number;
  lines: Array<{
    key: BudgetLineKey;
    label: string;
    annual: number;
    monthly: number;
    sharePercent: number;
  }>;
};

export function calculateBudget(input: BudgetInput): BudgetResult {
  let totalAnnual = 0;
  for (const line of BUDGET_LINES) {
    assertNumber(input[line.key], line.label);
    totalAnnual += input[line.key];
  }

  return {
    totalAnnual: roundMoney(totalAnnual),
    totalMonthly: roundMoney(totalAnnual / 12),
    lines: BUDGET_LINES.map((line) => ({
      key: line.key,
      label: line.label,
      annual: roundMoney(input[line.key]),
      monthly: roundMoney(input[line.key] / 12),
      sharePercent:
        totalAnnual === 0 ? 0 : roundOneDecimal((input[line.key] / totalAnnual) * 100),
    })),
  };
}

export type GrantBudgetInput = {
  personnel: number;
  equipment: number;
  program: number;
  otherDirect: number;
  indirectRatePercent: number;
};

export type GrantBudgetResult = {
  personnel: number;
  equipment: number;
  program: number;
  otherDirect: number;
  totalDirect: number;
  indirectRatePercent: number;
  indirect: number;
  totalRequest: number;
};

export function calculateGrantBudget(input: GrantBudgetInput): GrantBudgetResult {
  for (const [label, value] of [
    ["Personnel", input.personnel],
    ["Equipment", input.equipment],
    ["Program expenses", input.program],
    ["Other direct costs", input.otherDirect],
  ] as const) {
    assertNumber(value, label);
  }
  assertNumber(input.indirectRatePercent, "Indirect rate", { max: 100 });

  const totalDirect =
    input.personnel + input.equipment + input.program + input.otherDirect;
  const indirect = totalDirect * (input.indirectRatePercent / 100);

  return {
    personnel: roundMoney(input.personnel),
    equipment: roundMoney(input.equipment),
    program: roundMoney(input.program),
    otherDirect: roundMoney(input.otherDirect),
    totalDirect: roundMoney(totalDirect),
    indirectRatePercent: input.indirectRatePercent,
    indirect: roundMoney(indirect),
    totalRequest: roundMoney(totalDirect + indirect),
  };
}

export type DonationInput = {
  oneTimeTotal: number;
  recurringGift: number;
  recurringDonors: number;
  projectionMonths: number;
};

export type DonationResult = {
  oneTimeTotal: number;
  recurringMonthly: number;
  recurringTotal: number;
  grandTotal: number;
  projectionMonths: number;
};

export function calculateDonations(input: DonationInput): DonationResult {
  assertNumber(input.oneTimeTotal, "One-time donations");
  assertNumber(input.recurringGift, "Recurring gift amount");
  assertInteger(input.recurringDonors, "Number of recurring donors", {
    max: 10_000_000,
  });
  assertInteger(input.projectionMonths, "Projection months", {
    min: 1,
    max: 120,
  });

  const recurringMonthly = input.recurringGift * input.recurringDonors;
  const recurringTotal = recurringMonthly * input.projectionMonths;

  return {
    oneTimeTotal: roundMoney(input.oneTimeTotal),
    recurringMonthly: roundMoney(recurringMonthly),
    recurringTotal: roundMoney(recurringTotal),
    grandTotal: roundMoney(input.oneTimeTotal + recurringTotal),
    projectionMonths: input.projectionMonths,
  };
}

export type VolunteerValueResult = {
  hours: number;
  hourlyRate: number;
  estimatedValue: number;
};

export function calculateVolunteerValue(
  hours: number,
  hourlyRate: number,
): VolunteerValueResult {
  assertNumber(hours, "Volunteer hours", { max: 10_000_000 });
  assertNumber(hourlyRate, "Hourly valuation", { allowZero: false, max: 100_000 });

  return {
    hours,
    hourlyRate,
    estimatedValue: roundMoney(hours * hourlyRate),
  };
}

export type EmployeeCostInput = {
  annualSalary: number;
  benefitsPercent: number;
  payrollTaxPercent: number;
  otherAnnualCosts: number;
  paidHoursPerWeek: number;
  paidWeeksPerYear: number;
};

export type EmployeeCostResult = {
  annualSalary: number;
  benefits: number;
  payrollTaxes: number;
  otherAnnualCosts: number;
  totalAnnualCost: number;
  monthlyCost: number;
  paidHoursPerYear: number;
  loadedHourlyCost: number;
};

export function calculateEmployeeCost(input: EmployeeCostInput): EmployeeCostResult {
  assertNumber(input.annualSalary, "Annual salary", { allowZero: false });
  assertNumber(input.benefitsPercent, "Benefits rate", { max: 100 });
  assertNumber(input.payrollTaxPercent, "Payroll tax rate", { max: 100 });
  assertNumber(input.otherAnnualCosts, "Other annual costs");
  assertNumber(input.paidHoursPerWeek, "Paid hours per week", {
    min: 1,
    max: 168,
    allowZero: false,
  });
  assertNumber(input.paidWeeksPerYear, "Paid weeks per year", {
    min: 1,
    max: 52,
    allowZero: false,
  });

  const benefits = input.annualSalary * (input.benefitsPercent / 100);
  const payrollTaxes = input.annualSalary * (input.payrollTaxPercent / 100);
  const totalAnnualCost =
    input.annualSalary + benefits + payrollTaxes + input.otherAnnualCosts;
  const paidHoursPerYear = input.paidHoursPerWeek * input.paidWeeksPerYear;

  return {
    annualSalary: roundMoney(input.annualSalary),
    benefits: roundMoney(benefits),
    payrollTaxes: roundMoney(payrollTaxes),
    otherAnnualCosts: roundMoney(input.otherAnnualCosts),
    totalAnnualCost: roundMoney(totalAnnualCost),
    monthlyCost: roundMoney(totalAnnualCost / 12),
    paidHoursPerYear,
    loadedHourlyCost: roundMoney(totalAnnualCost / paidHoursPerYear),
  };
}

export type SustainabilityInput = {
  annualRevenue: number;
  annualExpenses: number;
  cashReserves: number;
  revenueChangePercent: number;
  expenseChangePercent: number;
  additionalAnnualFunding: number;
};

export type SustainabilityResult = {
  adjustedAnnualRevenue: number;
  adjustedAnnualExpenses: number;
  monthlyRevenue: number;
  monthlyExpenses: number;
  monthlyNet: number;
  cashReserves: number;
  reserveCoverageMonths: number;
  runwayMonths: number | null;
  status: "surplus" | "break-even" | "deficit";
};

export function calculateSustainability(input: SustainabilityInput): SustainabilityResult {
  assertNumber(input.annualRevenue, "Annual revenue");
  assertNumber(input.annualExpenses, "Annual expenses", { allowZero: false });
  assertNumber(input.cashReserves, "Cash reserves");
  assertNumber(input.revenueChangePercent, "Revenue change", {
    min: -100,
    max: 500,
  });
  assertNumber(input.expenseChangePercent, "Expense change", {
    min: -100,
    max: 500,
  });
  assertNumber(input.additionalAnnualFunding, "Additional annual funding");

  const adjustedAnnualRevenue =
    input.annualRevenue * (1 + input.revenueChangePercent / 100) +
    input.additionalAnnualFunding;
  const adjustedAnnualExpenses =
    input.annualExpenses * (1 + input.expenseChangePercent / 100);
  if (adjustedAnnualRevenue < 0) {
    throw new Error("Revenue assumptions cannot produce negative revenue.");
  }
  if (adjustedAnnualExpenses <= 0) {
    throw new Error("Expense assumptions must leave expenses greater than 0.");
  }

  const monthlyRevenue = adjustedAnnualRevenue / 12;
  const monthlyExpenses = adjustedAnnualExpenses / 12;
  const monthlyNet = monthlyRevenue - monthlyExpenses;
  const reserveCoverageMonths = input.cashReserves / monthlyExpenses;
  const runwayMonths =
    monthlyNet < 0 ? roundOneDecimal(input.cashReserves / -monthlyNet) : null;

  return {
    adjustedAnnualRevenue: roundMoney(adjustedAnnualRevenue),
    adjustedAnnualExpenses: roundMoney(adjustedAnnualExpenses),
    monthlyRevenue: roundMoney(monthlyRevenue),
    monthlyExpenses: roundMoney(monthlyExpenses),
    monthlyNet: roundMoney(monthlyNet),
    cashReserves: roundMoney(input.cashReserves),
    reserveCoverageMonths: roundOneDecimal(reserveCoverageMonths),
    runwayMonths,
    status: monthlyNet > 0 ? "surplus" : monthlyNet < 0 ? "deficit" : "break-even",
  };
}
