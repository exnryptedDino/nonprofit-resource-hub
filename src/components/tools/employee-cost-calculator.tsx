"use client";

import { useState } from "react";
import { Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  calculateEmployeeCost,
  type EmployeeCostInput,
  type EmployeeCostResult,
} from "@/lib/tools/calculators";
import { formatCurrency, formatNumber, toCsv } from "@/lib/tools/format";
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
    annualSalary: "",
    benefitsPercent: "20",
    payrollTaxPercent: "10",
    otherAnnualCosts: "0",
    paidHoursPerWeek: "40",
    paidWeeksPerYear: "52",
  };
}

export function EmployeeCostCalculator() {
  const [values, setValues] = useState<Record<string, string>>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<EmployeeCostResult | null>(null);

  function update(key: string, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
    setResult(null);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    const salary = parseNumericInput(values.annualSalary, "Annual salary", {
      allowZero: false,
    });
    const benefits = parseNumericInput(values.benefitsPercent, "Benefits rate", { max: 100 });
    const payroll = parseNumericInput(values.payrollTaxPercent, "Payroll tax rate", { max: 100 });
    const other = parseNumericInput(values.otherAnnualCosts, "Other annual costs");
    const hours = parseNumericInput(values.paidHoursPerWeek, "Paid hours per week", {
      min: 1,
      max: 168,
      allowZero: false,
    });
    const weeks = parseNumericInput(values.paidWeeksPerYear, "Paid weeks per year", {
      min: 1,
      max: 52,
      allowZero: false,
    });

    for (const [key, check] of [
      ["annualSalary", salary],
      ["benefitsPercent", benefits],
      ["payrollTaxPercent", payroll],
      ["otherAnnualCosts", other],
      ["paidHoursPerWeek", hours],
      ["paidWeeksPerYear", weeks],
    ] as const) {
      if (check.error) nextErrors[key] = check.error;
    }

    setErrors(nextErrors);
    if (
      Object.keys(nextErrors).length > 0 ||
      salary.value === null ||
      benefits.value === null ||
      payroll.value === null ||
      other.value === null ||
      hours.value === null ||
      weeks.value === null
    ) {
      setResult(null);
      return;
    }

    setResult(
      calculateEmployeeCost({
        annualSalary: salary.value,
        benefitsPercent: benefits.value,
        payrollTaxPercent: payroll.value,
        otherAnnualCosts: other.value,
        paidHoursPerWeek: hours.value,
        paidWeeksPerYear: weeks.value,
      } satisfies EmployeeCostInput),
    );
  }

  function reset() {
    setValues(initialValues());
    setErrors({});
    setResult(null);
  }

  const exportContent = result
    ? toCsv([
        ["Employee cost estimate"],
        ["Component", "Annual"],
        ["Salary", result.annualSalary.toFixed(2)],
        ["Benefits", result.benefits.toFixed(2)],
        ["Payroll taxes", result.payrollTaxes.toFixed(2)],
        ["Other annual costs", result.otherAnnualCosts.toFixed(2)],
        ["Total employment cost", result.totalAnnualCost.toFixed(2)],
        ["Monthly cost", result.monthlyCost.toFixed(2)],
        ["Paid hours per year", result.paidHoursPerYear],
        ["Loaded hourly cost", result.loadedHourlyCost.toFixed(2)],
        [],
        ["Benefits = salary x benefits rate."],
        ["Payroll taxes = salary x payroll tax rate."],
        ["Total cost = salary + benefits + payroll taxes + other annual costs."],
        ["Loaded hourly cost = total cost / (hours per week x weeks per year)."],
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
            <Users className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-navy-950">Employee and assumptions</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-600">
              Benefits and payroll tax rates start at planning values. Replace them with your actual
              rates; they are visible assumptions, not hidden defaults.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="employee-salary"
            label="Annual salary"
            value={values.annualSalary}
            onChange={(value) => update("annualSalary", value)}
            prefix="$"
            hint="Gross annual salary before employer costs."
            error={errors.annualSalary}
            required
          />
          <NumberField
            id="employee-other"
            label="Other annual costs"
            value={values.otherAnnualCosts}
            onChange={(value) => update("otherAnnualCosts", value)}
            prefix="$"
            hint="Fixed allowances, equipment, training, or other employer-paid costs."
            error={errors.otherAnnualCosts}
            required
          />
          <NumberField
            id="employee-benefits"
            label="Benefits rate"
            value={values.benefitsPercent}
            onChange={(value) => update("benefitsPercent", value)}
            suffix="%"
            hint="Employer-paid health, retirement, and other benefits as a percentage of salary."
            error={errors.benefitsPercent}
            max={100}
            step="0.1"
            required
          />
          <NumberField
            id="employee-payroll-tax"
            label="Payroll tax rate"
            value={values.payrollTaxPercent}
            onChange={(value) => update("payrollTaxPercent", value)}
            suffix="%"
            hint="Employer payroll taxes as a percentage of salary. Use your payroll provider's rate."
            error={errors.payrollTaxPercent}
            max={100}
            step="0.1"
            required
          />
          <NumberField
            id="employee-hours"
            label="Paid hours per week"
            value={values.paidHoursPerWeek}
            onChange={(value) => update("paidHoursPerWeek", value)}
            suffix="hrs"
            hint="Used only for the loaded hourly cost."
            error={errors.paidHoursPerWeek}
            min={1}
            max={168}
            step="0.5"
            required
          />
          <NumberField
            id="employee-weeks"
            label="Paid weeks per year"
            value={values.paidWeeksPerYear}
            onChange={(value) => update("paidWeeksPerYear", value)}
            suffix="weeks"
            hint="Use 52 for a full year or fewer if the role is part-year."
            error={errors.paidWeeksPerYear}
            min={1}
            max={52}
            step="1"
            required
          />
        </div>

        <div className="mt-5">
          <ToolNotice tone="warning">
            <p>
              <span className="font-semibold text-ink-900">Rates vary by state and benefit plan.</span>{" "}
              This estimate does not calculate withholding, unemployment insurance, workers&apos;
              compensation, local taxes, or employee deductions. Confirm actual costs with a payroll
              provider or accountant.
            </p>
          </ToolNotice>
        </div>

        <div className="mt-5">
          <Button type="submit">Estimate employee cost</Button>
        </div>

        <ToolActions
          onReset={reset}
          exportName="employee-cost-estimate.csv"
          exportContent={exportContent}
        />

        <FormulaDetails>
          <p>
            <strong>Benefits</strong> = annual salary × benefits rate.
          </p>
          <p>
            <strong>Payroll taxes</strong> = annual salary × payroll tax rate.
          </p>
          <p>
            <strong>Total annual employment cost</strong> = salary + benefits + payroll taxes +
            other annual costs.
          </p>
          <p>
            <strong>Loaded hourly cost</strong> = total annual cost ÷ (paid hours per week × paid
            weeks per year). Monthly cost is the annual total ÷ 12.
          </p>
        </FormulaDetails>
      </form>

      <div className="space-y-4">
        {result ? (
          <>
            <ResultPanel
              title="Employment cost estimate"
              description="Salary plus the employer costs and assumptions entered."
            >
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <Stat
                  label="Total annual cost"
                  value={formatCurrency(result.totalAnnualCost)}
                  emphasis
                  detail="Salary + benefits + payroll taxes + other costs."
                />
                <Stat
                  label="Monthly cost"
                  value={formatCurrency(result.monthlyCost)}
                  detail="Annual total ÷ 12."
                />
                <Stat
                  label="Loaded hourly cost"
                  value={`${formatCurrency(result.loadedHourlyCost)}/hr`}
                  detail={`${formatNumber(result.paidHoursPerYear)} paid hours per year.`}
                />
              </div>

              <dl className="mt-5 grid gap-2 text-sm">
                {[
                  ["Salary", result.annualSalary],
                  ["Benefits", result.benefits],
                  ["Payroll taxes", result.payrollTaxes],
                  ["Other annual costs", result.otherAnnualCosts],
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
              The CSV includes the assumptions and formula. This is an estimate, not a payroll quote
              or tax calculation.
            </p>
          </>
        ) : (
          <EmptyResult>
            Enter a salary and review the visible assumptions, then choose{" "}
            <strong>Estimate employee cost</strong> to see total and loaded hourly costs.
          </EmptyResult>
        )}
      </div>
    </div>
  );
}
