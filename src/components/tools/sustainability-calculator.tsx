"use client";

import { useState } from "react";
import { Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  calculateSustainability,
  type SustainabilityInput,
  type SustainabilityResult,
} from "@/lib/tools/calculators";
import { formatCurrency, formatMonths, toCsv } from "@/lib/tools/format";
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
    annualRevenue: "",
    annualExpenses: "",
    cashReserves: "",
    revenueChangePercent: "0",
    expenseChangePercent: "0",
    additionalAnnualFunding: "0",
  };
}

export function SustainabilityCalculator() {
  const [values, setValues] = useState<Record<string, string>>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<SustainabilityResult | null>(null);

  function update(key: string, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
    setResult(null);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    const revenue = parseNumericInput(values.annualRevenue, "Annual revenue");
    const expenses = parseNumericInput(values.annualExpenses, "Annual expenses", {
      allowZero: false,
    });
    const reserves = parseNumericInput(values.cashReserves, "Cash reserves");
    const revenueChange = parseNumericInput(values.revenueChangePercent, "Revenue change", {
      min: -100,
      max: 500,
    });
    const expenseChange = parseNumericInput(values.expenseChangePercent, "Expense change", {
      min: -100,
      max: 500,
    });
    const additional = parseNumericInput(values.additionalAnnualFunding, "Additional annual funding");

    for (const [key, check] of [
      ["annualRevenue", revenue],
      ["annualExpenses", expenses],
      ["cashReserves", reserves],
      ["revenueChangePercent", revenueChange],
      ["expenseChangePercent", expenseChange],
      ["additionalAnnualFunding", additional],
    ] as const) {
      if (check.error) nextErrors[key] = check.error;
    }

    setErrors(nextErrors);
    if (
      Object.keys(nextErrors).length > 0 ||
      revenue.value === null ||
      expenses.value === null ||
      reserves.value === null ||
      revenueChange.value === null ||
      expenseChange.value === null ||
      additional.value === null
    ) {
      setResult(null);
      return;
    }

    setResult(
      calculateSustainability({
        annualRevenue: revenue.value,
        annualExpenses: expenses.value,
        cashReserves: reserves.value,
        revenueChangePercent: revenueChange.value,
        expenseChangePercent: expenseChange.value,
        additionalAnnualFunding: additional.value,
      } satisfies SustainabilityInput),
    );
  }

  function reset() {
    setValues(initialValues());
    setErrors({});
    setResult(null);
  }

  const exportContent = result
    ? toCsv([
        ["Nonprofit sustainability projection"],
        ["Metric", "Value"],
        ["Adjusted annual revenue", result.adjustedAnnualRevenue.toFixed(2)],
        ["Adjusted annual expenses", result.adjustedAnnualExpenses.toFixed(2)],
        ["Monthly revenue", result.monthlyRevenue.toFixed(2)],
        ["Monthly expenses", result.monthlyExpenses.toFixed(2)],
        ["Monthly net", result.monthlyNet.toFixed(2)],
        ["Cash reserves", result.cashReserves.toFixed(2)],
        ["Reserve coverage months", result.reserveCoverageMonths.toFixed(1)],
        [
          "Operating runway months",
          result.runwayMonths === null ? "No depletion at this rate" : result.runwayMonths.toFixed(1),
        ],
        ["Status", result.status],
        [],
        ["Monthly net = monthly revenue - monthly expenses."],
        ["Reserve coverage = cash reserves / monthly expenses."],
        ["Runway = cash reserves / monthly deficit when expenses exceed revenue."],
        ["No depletion is shown when monthly net is zero or positive."],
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
            <Activity className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-navy-950">Revenue, expenses, and reserves</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-600">
              Use annual figures. Funding assumptions are optional and start at 0%, so the first
              result reflects only the numbers you enter.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="sustainability-revenue"
            label="Annual revenue"
            value={values.annualRevenue}
            onChange={(value) => update("annualRevenue", value)}
            prefix="$"
            hint="Total unrestricted and restricted revenue for the year."
            error={errors.annualRevenue}
            required
          />
          <NumberField
            id="sustainability-expenses"
            label="Annual expenses"
            value={values.annualExpenses}
            onChange={(value) => update("annualExpenses", value)}
            prefix="$"
            hint="Total annual operating expenses. Must be greater than 0."
            error={errors.annualExpenses}
            required
          />
          <NumberField
            id="sustainability-reserves"
            label="Cash reserves"
            value={values.cashReserves}
            onChange={(value) => update("cashReserves", value)}
            prefix="$"
            hint="Unrestricted cash available to cover operating costs. Exclude restricted funds."
            error={errors.cashReserves}
            required
          />
          <NumberField
            id="sustainability-additional"
            label="Additional annual funding"
            value={values.additionalAnnualFunding}
            onChange={(value) => update("additionalAnnualFunding", value)}
            prefix="$"
            hint="New or one-time funding not already included in annual revenue."
            error={errors.additionalAnnualFunding}
            required
          />
          <NumberField
            id="sustainability-revenue-change"
            label="Revenue change"
            value={values.revenueChangePercent}
            onChange={(value) => update("revenueChangePercent", value)}
            suffix="%"
            hint="Expected change from the annual revenue base. Use a negative number for a decline."
            error={errors.revenueChangePercent}
            min={-100}
            max={500}
            step="0.1"
            required
          />
          <NumberField
            id="sustainability-expense-change"
            label="Expense change"
            value={values.expenseChangePercent}
            onChange={(value) => update("expenseChangePercent", value)}
            suffix="%"
            hint="Expected change from the annual expense base. Use a negative number for a reduction."
            error={errors.expenseChangePercent}
            min={-100}
            max={500}
            step="0.1"
            required
          />
        </div>

        <div className="mt-5">
          <ToolNotice tone="warning">
            <p>
              <span className="font-semibold text-ink-900">Runway is not a forecast.</span> It assumes
              revenue and expenses stay at the adjusted monthly rate and that reserves are available
              without restrictions. Real cash timing, grant restrictions, and one-time costs can
              change the result substantially.
            </p>
          </ToolNotice>
        </div>

        <div className="mt-5">
          <Button type="submit">Calculate runway</Button>
        </div>

        <ToolActions
          onReset={reset}
          exportName="nonprofit-sustainability-projection.csv"
          exportContent={exportContent}
        />

        <FormulaDetails>
          <p>
            <strong>Adjusted annual revenue</strong> = annual revenue × (1 + revenue change ÷ 100) +
            additional annual funding.
          </p>
          <p>
            <strong>Adjusted annual expenses</strong> = annual expenses × (1 + expense change ÷ 100).
            Monthly amounts are each annual amount ÷ 12.
          </p>
          <p>
            <strong>Monthly net</strong> = monthly revenue − monthly expenses.
          </p>
          <p>
            <strong>Reserve coverage</strong> = cash reserves ÷ monthly expenses. This is how many
            months of expenses the reserves could cover, independent of incoming revenue.
          </p>
          <p>
            <strong>Operating runway</strong> = cash reserves ÷ monthly deficit when monthly net is
            negative. If monthly net is zero or positive, the tool reports no depletion at that rate
            rather than inventing a finite runway.
          </p>
        </FormulaDetails>
      </form>

      <div className="space-y-4">
        {result ? (
          <>
            <ResultPanel
              title="Sustainability projection"
              description="Runway and reserve coverage based on the adjusted monthly rate."
            >
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <Stat
                  label="Operating runway"
                  value={formatMonths(result.runwayMonths)}
                  emphasis
                  detail={
                    result.runwayMonths === null
                      ? "Revenue covers expenses at this rate; reserves are not being depleted."
                      : "Cash reserves ÷ monthly deficit."
                  }
                />
                <Stat
                  label="Reserve coverage"
                  value={formatMonths(result.reserveCoverageMonths)}
                  detail="Cash reserves ÷ adjusted monthly expenses."
                />
                <Stat
                  label="Monthly net"
                  value={formatCurrency(result.monthlyNet)}
                  detail={`${formatCurrency(result.monthlyRevenue)} revenue − ${formatCurrency(result.monthlyExpenses)} expenses.`}
                />
              </div>

              <dl className="mt-5 grid gap-2 text-sm">
                {[
                  ["Adjusted annual revenue", result.adjustedAnnualRevenue],
                  ["Adjusted annual expenses", result.adjustedAnnualExpenses],
                  ["Monthly revenue", result.monthlyRevenue],
                  ["Monthly expenses", result.monthlyExpenses],
                  ["Cash reserves", result.cashReserves],
                ].map(([label, value]) => (
                  <div key={label as string} className="flex items-center justify-between gap-3 border-b border-ink-100 pb-2 last:border-0">
                    <dt className="text-ink-600">{label}</dt>
                    <dd className="font-medium tabular-nums text-ink-900">
                      {formatCurrency(value as number)}
                    </dd>
                  </div>
                ))}
              </dl>

              <p className="mt-4 rounded-md border border-ink-200 bg-white px-3 py-2.5 text-xs leading-relaxed text-ink-600">
                Status:{" "}
                <strong className="text-ink-900">
                  {result.status === "surplus"
                    ? "Surplus"
                    : result.status === "deficit"
                      ? "Deficit"
                      : "Break-even"}
                </strong>
                . A surplus runway is shown as no depletion; reserve coverage still tells you how
                many months of expenses the reserves represent.
              </p>
            </ResultPanel>
            <p className="text-xs leading-relaxed text-ink-600">
              Download the projection as CSV or print the page. It is a planning estimate, not a
              cash-flow forecast.
            </p>
          </>
        ) : (
          <EmptyResult>
            Enter annual revenue, expenses, and unrestricted reserves, then choose{" "}
            <strong>Calculate runway</strong> to see operating runway and reserve coverage.
          </EmptyResult>
        )}
      </div>
    </div>
  );
}
