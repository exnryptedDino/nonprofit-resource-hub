"use client";

import { useState } from "react";
import { Landmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  calculateGrantBudget,
  type GrantBudgetInput,
  type GrantBudgetResult,
} from "@/lib/tools/calculators";
import { formatCurrency, formatPercent, toCsv } from "@/lib/tools/format";
import { parseNumericInput } from "@/lib/tools/inputs";
import {
  EmptyResult,
  FormulaDetails,
  NumberField,
  ResultPanel,
  Stat,
  ToolActions,
  ToolNotice,
} from "./tool-ui";

function initialValues(): Record<string, string> {
  return {
    personnel: "0",
    equipment: "0",
    program: "0",
    otherDirect: "0",
    indirectRatePercent: "15",
  };
}

export function GrantBudgetCalculator() {
  const [values, setValues] = useState<Record<string, string>>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<GrantBudgetResult | null>(null);

  function update(key: string, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
    setResult(null);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    const parsed: Partial<GrantBudgetInput> = {};

    const fields = [
      ["personnel", "Personnel", {}],
      ["equipment", "Equipment", {}],
      ["program", "Program expenses", {}],
      ["otherDirect", "Other direct costs", {}],
      ["indirectRatePercent", "Indirect rate", { max: 100 }],
    ] as const;

    for (const [key, label, rules] of fields) {
      const check = parseNumericInput(values[key] ?? "", label, rules);
      if (check.error || check.value === null) {
        nextErrors[key] = check.error ?? `Enter ${label.toLowerCase()}.`;
      } else {
        parsed[key] = check.value;
      }
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setResult(null);
      return;
    }
    setResult(calculateGrantBudget(parsed as GrantBudgetInput));
  }

  function reset() {
    setValues(initialValues());
    setErrors({});
    setResult(null);
  }

  const exportContent = result
    ? toCsv([
        ["Grant budget summary"],
        ["Line item", "Amount"],
        ["Personnel", result.personnel.toFixed(2)],
        ["Equipment", result.equipment.toFixed(2)],
        ["Program expenses", result.program.toFixed(2)],
        ["Other direct costs", result.otherDirect.toFixed(2)],
        ["Total direct costs", result.totalDirect.toFixed(2)],
        [`Indirect costs (${result.indirectRatePercent}%)`, result.indirect.toFixed(2)],
        ["Total grant request", result.totalRequest.toFixed(2)],
        [],
        ["Direct costs = personnel + equipment + program + other direct costs."],
        ["Indirect costs = total direct costs x indirect rate."],
        ["Total request = total direct costs + indirect costs."],
      ])
    : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,390px)] lg:items-start">
      <form
        onSubmit={submit}
        noValidate
        className="rounded-xl border border-ink-200 bg-white p-5 shadow-card print:hidden sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-800 ring-1 ring-inset ring-green-100">
            <Landmark className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-navy-950">Grant cost categories</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-600">
              Enter the amounts for this grant period. The indirect rate is a planning default; use
              the rate your funder allows.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="grant-personnel"
            label="Personnel"
            value={values.personnel}
            onChange={(value) => update("personnel", value)}
            prefix="$"
            hint="Salaries, wages, and fringe for staff working on the grant."
            error={errors.personnel}
            required
          />
          <NumberField
            id="grant-equipment"
            label="Equipment"
            value={values.equipment}
            onChange={(value) => update("equipment", value)}
            prefix="$"
            hint="Items above your funder's equipment threshold."
            error={errors.equipment}
            required
          />
          <NumberField
            id="grant-program"
            label="Program expenses"
            value={values.program}
            onChange={(value) => update("program", value)}
            prefix="$"
            hint="Supplies, participant support, travel, and direct program delivery."
            error={errors.program}
            required
          />
          <NumberField
            id="grant-other-direct"
            label="Other direct costs"
            value={values.otherDirect}
            onChange={(value) => update("otherDirect", value)}
            prefix="$"
            hint="Contractors, printing, evaluation, or other direct items."
            error={errors.otherDirect}
            required
          />
          <NumberField
            id="grant-indirect-rate"
            label="Indirect rate"
            value={values.indirectRatePercent}
            onChange={(value) => update("indirectRatePercent", value)}
            suffix="%"
            hint="Applied to total direct costs. Confirm the funder's allowed base and rate."
            error={errors.indirectRatePercent}
            max={100}
            step="0.1"
            required
          />
        </div>

        <div className="mt-5">
          <ToolNotice tone="warning">
            <p>
              <span className="font-semibold text-ink-900">Indirect costs are not universal.</span>{" "}
              Some funders cap the rate, exclude equipment, or require a negotiated rate agreement.
              Change the rate and check the funder&apos;s instructions before submitting a budget.
            </p>
          </ToolNotice>
        </div>

        <div className="mt-5">
          <Button type="submit">Calculate grant request</Button>
        </div>

        <ToolActions
          onReset={reset}
          exportName="grant-budget-summary.csv"
          exportContent={exportContent}
        />

        <FormulaDetails>
          <p>
            <strong>Total direct costs</strong> = personnel + equipment + program expenses + other
            direct costs.
          </p>
          <p>
            <strong>Indirect costs</strong> = total direct costs × (indirect rate ÷ 100).
          </p>
          <p>
            <strong>Total grant request</strong> = total direct costs + indirect costs. This model
            applies the rate to the entire direct-cost total; if a funder excludes equipment or
            another line from the base, enter that excluded line separately or calculate the
            allowed base before using this tool.
          </p>
        </FormulaDetails>
      </form>

      <div className="space-y-4">
        {result ? (
          <>
            <ResultPanel
              title="Grant request"
              description="Direct costs, indirect costs, and the total request for this grant period."
            >
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <Stat
                  label="Total direct costs"
                  value={formatCurrency(result.totalDirect)}
                  detail="Personnel + equipment + program + other direct."
                />
                <Stat
                  label={`Indirect (${formatPercent(result.indirectRatePercent)})`}
                  value={formatCurrency(result.indirect)}
                  detail="Applied to total direct costs."
                />
                <Stat
                  label="Total grant request"
                  value={formatCurrency(result.totalRequest)}
                  emphasis
                  detail="Direct costs + indirect costs."
                />
              </div>

              <dl className="mt-5 grid gap-2 text-sm">
                {[
                  ["Personnel", result.personnel],
                  ["Equipment", result.equipment],
                  ["Program expenses", result.program],
                  ["Other direct costs", result.otherDirect],
                ].map(([label, value]) => (
                  <div key={label as string} className="flex items-center justify-between gap-3 border-b border-ink-100 pb-2 last:border-0">
                    <dt className="text-ink-600">{label}</dt>
                    <dd className="font-medium tabular-nums text-ink-900">
                      {formatCurrency(value as number)}
                    </dd>
                  </div>
                ))}
              </dl>
            </ResultPanel>
            <p className="text-xs leading-relaxed text-ink-600">
              The CSV includes every category and the formula used. This is a planning estimate, not
              a funder-approved budget.
            </p>
          </>
        ) : (
          <EmptyResult>
            Enter the grant period costs and choose <strong>Calculate grant request</strong> to see
            direct costs, indirect costs, and the total request.
          </EmptyResult>
        )}
      </div>
    </div>
  );
}
