import { US_STATES } from "@/lib/states";
import {
  assertNumber,
  assertOneOf,
  roundMoney,
  ToolInputError,
} from "./inputs";
import { toCsv } from "./format";

export type StartupStructure =
  | "nonprofit-corporation"
  | "fiscal-sponsorship"
  | "unincorporated";

export const STARTUP_STRUCTURES = [
  {
    value: "nonprofit-corporation",
    label: "New nonprofit corporation",
    description:
      "Files articles with the state, adopts bylaws, seats a board, and usually pursues federal exemption.",
  },
  {
    value: "fiscal-sponsorship",
    label: "Fiscal sponsorship project",
    description:
      "Operates under another organization's legal and tax status, usually for an administrative fee.",
  },
  {
    value: "unincorporated",
    label: "Unincorporated association",
    description:
      "An informal group without a separate state entity. It may not provide limited liability; confirm the risks with counsel.",
  },
] as const;

// Planning defaults only. State fees and filing rules change; the UI labels these as
// editable assumptions and requires the user to verify the current official fee.
// Source snapshot: getalignmint.org nonprofit incorporation state guide (updated 2026-05-25).
export const STATE_FILING_FEE_DEFAULTS: Readonly<Record<string, number>> = {
  AL: 100,
  AK: 50,
  AZ: 10,
  AR: 50,
  CA: 30,
  CO: 50,
  CT: 50,
  DE: 89,
  FL: 35,
  GA: 100,
  HI: 25,
  ID: 30,
  IL: 50,
  IN: 30,
  IA: 20,
  KS: 20,
  KY: 8,
  LA: 75,
  ME: 40,
  MD: 100,
  MA: 35,
  MI: 20,
  MN: 70,
  MS: 50,
  MO: 25,
  MT: 20,
  NE: 10,
  NV: 75,
  NH: 25,
  NJ: 75,
  NM: 25,
  NY: 75,
  NC: 60,
  ND: 40,
  OH: 99,
  OK: 25,
  OR: 50,
  PA: 125,
  RI: 35,
  SC: 25,
  SD: 30,
  TN: 100,
  TX: 25,
  UT: 30,
  VT: 125,
  VA: 75,
  WA: 30,
  WV: 25,
  WI: 35,
  WY: 25,
};

export function stateFilingFeeDefault(stateCode: string): number | null {
  return STATE_FILING_FEE_DEFAULTS[stateCode] ?? null;
}

export type StartupCostInput = {
  structure: StartupStructure;
  stateCode: string;
  stateFilingFee: number;
  programBudget: number;
  fiscalSponsorFeePercent: number;
  legalReview: number;
  registeredAgent: number;
  insurance: number;
  accounting: number;
  website: number;
  software: number;
  supplies: number;
  training: number;
  contingencyPercent: number;
};

export type StartupCostLine = {
  key: string;
  label: string;
  amount: number;
  note: string;
};

export type StartupCostResult = {
  structure: StartupStructure;
  structureLabel: string;
  stateCode: string;
  stateName: string;
  lines: StartupCostLine[];
  subtotal: number;
  contingencyPercent: number;
  contingency: number;
  total: number;
};

export function startupStructureLabel(value: StartupStructure): string {
  return STARTUP_STRUCTURES.find((entry) => entry.value === value)?.label ?? "Startup";
}

export function calculateStartupCosts(input: StartupCostInput): StartupCostResult {
  const allowedStructures = STARTUP_STRUCTURES.map((entry) => entry.value);
  const structure = assertOneOf(input.structure, allowedStructures, "Organizational structure");
  const stateCode = assertOneOf(
    input.stateCode,
    US_STATES.map((state) => state.code),
    "State",
  );
  const stateName = US_STATES.find((state) => state.code === stateCode)?.name ?? stateCode;

  for (const [label, value] of [
    ["Legal and professional review", input.legalReview],
    ["Insurance", input.insurance],
    ["Accounting setup", input.accounting],
    ["Website and email", input.website],
    ["Software", input.software],
    ["Supplies and equipment", input.supplies],
    ["Training and screening", input.training],
  ] as const) {
    assertNumber(value, label);
  }
  assertNumber(input.contingencyPercent, "Contingency", { max: 100 });

  const lines: StartupCostLine[] = [];

  if (structure === "nonprofit-corporation") {
    assertNumber(input.stateFilingFee, "State filing fee");
    assertNumber(input.registeredAgent, "Registered agent cost");
    lines.push({
      key: "state-filing",
      label: `${stateName} filing fee`,
      amount: roundMoney(input.stateFilingFee),
      note: "Planning default from a 2026 state fee snapshot. Verify the current fee with the state's official filing office.",
    });
    lines.push({
      key: "registered-agent",
      label: "Registered agent",
      amount: roundMoney(input.registeredAgent),
      note: "A commercial service or an eligible individual; requirements vary by state.",
    });
  }

  if (structure === "fiscal-sponsorship") {
    assertNumber(input.programBudget, "First-year program budget", {
      allowZero: false,
    });
    assertNumber(input.fiscalSponsorFeePercent, "Fiscal sponsor fee", { max: 100 });
    const fee = input.programBudget * (input.fiscalSponsorFeePercent / 100);
    lines.push({
      key: "fiscal-fee",
      label: "Fiscal sponsor administrative fee",
      amount: roundMoney(fee),
      note: `${input.fiscalSponsorFeePercent}% of a ${roundMoney(input.programBudget).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })} program budget. Confirm the actual agreement.`,
    });
  }

  const common: Array<[string, string, number, string]> = [
    [
      "legal",
      "Legal and professional review",
      input.legalReview,
      "Formation documents, contracts, policies, and tax questions. Ask for a scope and estimate.",
    ],
    [
      "insurance",
      "Insurance",
      input.insurance,
      "General liability and any program-specific coverage. Confirm limits with a broker.",
    ],
    [
      "accounting",
      "Accounting setup",
      input.accounting,
      "Bookkeeping setup, chart of accounts, and first-year support.",
    ],
    [
      "website",
      "Website and email",
      input.website,
      "Domain, hosting, email, and basic accessibility or design work.",
    ],
    [
      "software",
      "Software subscriptions",
      input.software,
      "Accounting, donor, productivity, and security tools for the first year.",
    ],
    [
      "supplies",
      "Supplies and equipment",
      input.supplies,
      "Program materials, computer equipment, and office supplies.",
    ],
    [
      "training",
      "Training and screening",
      input.training,
      "Board orientation, volunteer screening, and role-specific training.",
    ],
  ];

  for (const [key, label, amount, note] of common) {
    lines.push({ key, label, amount: roundMoney(amount), note });
  }

  const subtotal = roundMoney(lines.reduce((total, line) => total + line.amount, 0));
  const contingency = roundMoney(subtotal * (input.contingencyPercent / 100));

  if (subtotal <= 0) {
    throw new ToolInputError("Enter at least one startup cost greater than 0.");
  }

  return {
    structure,
    structureLabel: startupStructureLabel(structure),
    stateCode,
    stateName,
    lines,
    subtotal,
    contingencyPercent: input.contingencyPercent,
    contingency,
    total: roundMoney(subtotal + contingency),
  };
}

export function startupCostsToCsv(result: StartupCostResult): string {
  const rows: Array<Array<string | number>> = [
    ["Nonprofit startup cost estimate"],
    ["Structure", result.structureLabel],
    ["State", result.stateName],
    [],
    ["Line item", "Amount", "Note"],
    ...result.lines.map((line) => [line.label, line.amount.toFixed(2), line.note]),
    [],
    ["Subtotal", result.subtotal.toFixed(2)],
    [`Contingency (${result.contingencyPercent}%)`, result.contingency.toFixed(2)],
    ["Estimated total", result.total.toFixed(2)],
    [],
    ["This is a planning estimate, not a quote or legal advice."],
  ];
  return toCsv(rows);
}
