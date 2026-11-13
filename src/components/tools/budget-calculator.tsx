"use client";

import { useState } from "react";
import { Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  BUDGET_LINES,
  calculateBudget,
  type BudgetInput,
  type BudgetResult,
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
  return Object.fromEntries(BUDGET_LINES.map((line) => [line.key, "0"]));
}

export function BudgetCalculator() {
  const [values, setValues] = useState<Record<string, string>>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<BudgetResult | null>(null);

  function update(key: string, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
    setResult(null);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    const parsed: Partial<BudgetInput> = {};

    for (const line of BUDGET_LINES) {
      const check = parseNumericInput(values[line.key] ?? "", line.label);
      if (check.error || check.value === null) {
        nextErrors[line.key] = check.error ?? `Enter ${line.label.toLowerCase()}.`;
      } else {
        parsed[line.key] = check.value;
      }
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setResult(null);
      return;
    }
    setResult(calculateBudget(parsed as BudgetInput));
  }

  function reset() {
    setValues(initialValues());
    setErrors({});
    setResult(null);
  }

  const exportContent = result
    ? toCsv([
        ["Nonprofit annual budget summary"],
        ["Line item", "Annual", "Monthly", "Share of total"],
        ...result.lines.map((line) => [
          line.label,
          line.annual.toFixed(2),
          line.monthly.toFixed(2),
          `${line.sharePercent.toFixed(1)}%`,
        ]),
        ["Total", result.totalAnnual.toFixed(2), result.totalMonthly.toFixed(2), "100.0%"],
        [],
        ["Annual total = sum of all line items. Monthly = annual total / 12."],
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
            <Calculator className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-navy-950">Annual operating costs</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-600">
              Enter the full-year amount for each line. Every field starts at $0 so nothing is
              assumed; use 0 for costs that do not apply.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {BUDGET_LINES.map((line) => (
            <NumberField
              key={line.key}
              id={`budget-${line.key}`}
              label={line.label}
              value={values[line.key] ?? "0"}
              onChange={(value) => update(line.key, value)}
              prefix="$"
              hint={line.hint}
              error={errors[line.key]}
              min={0}
              required
            />
          ))}
        </div>

        <div className="mt-5">
          <ToolNotice>
            <p>
              <span className="font-semibold text-ink-900">No inflation or hidden lines.</span> The
              annual total is the sum of the eight amounts you enter. Add shared costs, in-kind
              support, or a contingency to the relevant line if you want them included.
            </p>
          </ToolNotice>
        </div>

        <div className="mt-5">
          <Button type="submit">Calculate budget</Button>
        </div>

        <ToolActions
          onReset={reset}
          exportName="nonprofit-annual-budget.csv"
          exportContent={exportContent}
        />

        <FormulaDetails>
          <p>
            <strong>Annual total</strong> = personnel + rent + utilities + insurance + supplies +
            software subscriptions + fundraising expenses + other operating costs.
          </p>
          <p>
            <strong>Monthly average</strong> = annual total ÷ 12. Each line&apos;s monthly amount is
            its annual amount ÷ 12.
          </p>
          <p>
            <strong>Share of total</strong> = line annual amount ÷ annual total × 100. Shares display
            one decimal place and may not add to exactly 100% because of rounding.
          </p>
        </FormulaDetails>
      </form>

      <div className="space-y-4">
        {result ? (
          <>
            <ResultPanel
              title="Annual budget summary"
              description="The total and monthly average are based only on the amounts entered."
            >
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <Stat
                  label="Annual total"
                  value={formatCurrency(result.totalAnnual)}
                  emphasis
                  detail="Sum of all eight annual line items."
                />
                <Stat
                  label="Monthly average"
                  value={formatCurrency(result.totalMonthly)}
                  detail="Annual total ÷ 12."
                />
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[360px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-ink-200 text-[11px] uppercase tracking-[0.08em] text-ink-600">
                      <th scope="col" className="pb-2 font-bold">Line</th>
                      <th scope="col" className="pb-2 text-right font-bold">Annual</th>
                      <th scope="col" className="pb-2 text-right font-bold">Monthly</th>
                      <th scope="col" className="pb-2 text-right font-bold">Share</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.lines.map((line) => (
                      <tr key={line.key} className="border-b border-ink-100 last:border-0">
                        <th scope="row" className="py-2 pr-2 font-medium text-ink-900">
                          {line.label}
                        </th>
                        <td className="py-2 text-right tabular-nums text-ink-700">
                          {formatCurrency(line.annual)}
                        </td>
                        <td className="py-2 text-right tabular-nums text-ink-700">
                          {formatCurrency(line.monthly)}
                        </td>
                        <td className="py-2 text-right tabular-nums text-ink-600">
                          {formatPercent(line.sharePercent)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-ink-300 font-semibold text-navy-950">
                      <th scope="row" className="pt-2 text-left">Total</th>
                      <td className="pt-2 text-right tabular-nums">
                        {formatCurrency(result.totalAnnual)}
                      </td>
                      <td className="pt-2 text-right tabular-nums">
                        {formatCurrency(result.totalMonthly)}
                      </td>
                      <td className="pt-2 text-right">{result.totalAnnual === 0 ? "—" : "100%"}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </ResultPanel>
            <p className="text-xs leading-relaxed text-ink-600">
              Download the summary as CSV or print this page to keep a copy. Results are not saved
              to your account.
            </p>
          </>
        ) : (
          <EmptyResult>
            Enter annual amounts and choose <strong>Calculate budget</strong> to see the total,
            monthly average, and line-item shares.
          </EmptyResult>
        )}
      </div>
    </div>
  );
}
