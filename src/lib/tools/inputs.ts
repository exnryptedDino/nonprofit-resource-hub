export class ToolInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ToolInputError";
  }
}

export type NumberRules = {
  min?: number;
  max?: number;
  allowZero?: boolean;
};

const MAX_SAFE_AMOUNT = 1_000_000_000_000;

export function assertNumber(value: number, label: string, rules: NumberRules = {}): number {
  if (!Number.isFinite(value)) {
    throw new ToolInputError(`${label} must be a valid number.`);
  }
  const min = rules.min ?? 0;
  const max = rules.max ?? MAX_SAFE_AMOUNT;
  if (rules.allowZero === false && value === 0) {
    throw new ToolInputError(`${label} must be greater than 0.`);
  }
  if (value < min) {
    if (rules.max !== undefined) {
      throw new ToolInputError(`${label} must be between ${min} and ${max}.`);
    }
    throw new ToolInputError(`${label} must be at least ${min}.`);
  }
  if (value > max) {
    if (rules.max !== undefined) {
      throw new ToolInputError(`${label} must be between ${min} and ${max}.`);
    }
    throw new ToolInputError(`${label} must be at most ${max}.`);
  }
  return value;
}

export function parseNumericInput(
  raw: string,
  label: string,
  rules: NumberRules = {},
): { value: number | null; error: string | null } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { value: null, error: `Enter ${label.toLowerCase()}.` };
  }
  if (!/^-?(?:\d+\.?\d*|\.\d+)$/.test(trimmed)) {
    return { value: null, error: `${label} must be a number.` };
  }
  const value = Number(trimmed);
  if (!Number.isFinite(value)) {
    return { value: null, error: `${label} must be a valid number.` };
  }
  try {
    assertNumber(value, label, rules);
    return { value, error: null };
  } catch (error) {
    return {
      value: null,
      error: error instanceof Error ? error.message : `${label} is invalid.`,
    };
  }
}

export function assertText(value: string, label: string, maxLength = 200): string {
  const trimmed = value.trim();
  if (!trimmed) throw new ToolInputError(`Enter ${label.toLowerCase()}.`);
  if (trimmed.length > maxLength) {
    throw new ToolInputError(`${label} must be ${maxLength} characters or fewer.`);
  }
  return trimmed;
}

export function assertDate(value: string, label: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new ToolInputError(`${label} must use the YYYY-MM-DD format.`);
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new ToolInputError(`${label} must be a real calendar date.`);
  }
  return value;
}

export function assertTime(value: string, label: string): string {
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    throw new ToolInputError(`${label} must use the HH:MM format.`);
  }
  return value;
}

export function assertOneOf<T extends string>(
  value: string,
  allowed: readonly T[],
  label: string,
): T {
  if (!(allowed as readonly string[]).includes(value)) {
    throw new ToolInputError(`Choose ${label.toLowerCase()}.`);
  }
  return value as T;
}

export function assertInteger(value: number, label: string, rules: NumberRules = {}): number {
  assertNumber(value, label, rules);
  if (!Number.isInteger(value)) {
    throw new ToolInputError(`${label} must be a whole number.`);
  }
  return value;
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function roundOneDecimal(value: number): number {
  return Math.round((value + Number.EPSILON) * 10) / 10;
}
