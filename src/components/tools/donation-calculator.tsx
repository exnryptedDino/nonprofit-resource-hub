"use client";

import { useState } from "react";
import { Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  calculateDonations,
  type DonationInput,
  type DonationResult,
} from "@/lib/tools/calculators";
import { formatCurrency, toCsv } from "@/lib/tools/format";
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
    oneTimeTotal: "0",
    recurringGift: "0",
    recurringDonors: "0",
    projectionMonths: "12",
  };
}

export function DonationCalculator() {
  const [values, setValues] = useState<Record<string, string>>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<DonationResult | null>(null);

  function update(key: string, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
    setResult(null);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    const oneTime = parseNumericInput(values.oneTimeTotal, "One-time donations");
    const recurring = parseNumericInput(values.recurringGift, "Recurring gift amount");
    const donors = parseNumericInput(values.recurringDonors, "Number of recurring donors", {
      max: 10_000_000,
    });
    const months = parseNumericInput(values.projectionMonths, "Projection months", {
      min: 1,
      max: 120,
    });

    for (const [key, check] of [
      ["oneTimeTotal", oneTime],
      ["recurringGift", recurring],
      ["recurringDonors", donors],
      ["projectionMonths", months],
    ] as const) {
      if (check.error) nextErrors[key] = check.error;
    }
    if (donors.value !== null && !Number.isInteger(donors.value)) {
      nextErrors.recurringDonors = "Use a whole number of donors.";
    }
    if (months.value !== null && !Number.isInteger(months.value)) {
      nextErrors.projectionMonths = "Use a whole number of months.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || oneTime.value === null || recurring.value === null || donors.value === null || months.value === null) {
      setResult(null);
      return;
    }

    setResult(
      calculateDonations({
        oneTimeTotal: oneTime.value,
        recurringGift: recurring.value,
        recurringDonors: donors.value,
        projectionMonths: months.value,
      } satisfies DonationInput),
    );
  }

  function reset() {
    setValues(initialValues());
    setErrors({});
    setResult(null);
  }

  const exportContent = result
    ? toCsv([
        ["Donation projection"],
        ["Input", "Value"],
        ["One-time donations", result.oneTimeTotal.toFixed(2)],
        ["Recurring monthly total", result.recurringMonthly.toFixed(2)],
        ["Projection months", result.projectionMonths],
        [],
        ["Result", "Amount"],
        ["One-time donations", result.oneTimeTotal.toFixed(2)],
        ["Recurring donations over projection", result.recurringTotal.toFixed(2)],
        ["Combined total", result.grandTotal.toFixed(2)],
        [],
        ["Recurring monthly = recurring gift x number of recurring donors."],
        ["Recurring total = recurring monthly x projection months."],
        ["Combined total = one-time donations + recurring total."],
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
            <Gift className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-navy-950">Donation inputs</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-600">
              Combine one-time gifts with a simple recurring-donor projection. Use 0 for any input
              that does not apply.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="donation-one-time"
            label="One-time donations"
            value={values.oneTimeTotal}
            onChange={(value) => update("oneTimeTotal", value)}
            prefix="$"
            hint="Total one-time gifts in the period, before any fees."
            error={errors.oneTimeTotal}
            required
          />
          <NumberField
            id="donation-recurring-gift"
            label="Average recurring gift"
            value={values.recurringGift}
            onChange={(value) => update("recurringGift", value)}
            prefix="$"
            suffix="/mo"
            hint="Average monthly amount per recurring donor."
            error={errors.recurringGift}
            required
          />
          <NumberField
            id="donation-recurring-donors"
            label="Number of recurring donors"
            value={values.recurringDonors}
            onChange={(value) => update("recurringDonors", value)}
            hint="Use a whole number. Enter 0 if there are none."
            error={errors.recurringDonors}
            min={0}
            step="1"
            required
          />
          <NumberField
            id="donation-months"
            label="Projection period"
            value={values.projectionMonths}
            onChange={(value) => update("projectionMonths", value)}
            suffix="months"
            hint="How many months of recurring gifts to project (1–120)."
            error={errors.projectionMonths}
            min={1}
            max={120}
            step="1"
            required
          />
        </div>

        <div className="mt-5">
          <ToolNotice>
            <p>
              <span className="font-semibold text-ink-900">This projects gross gifts.</span> It does
              not subtract payment-processing fees, refunds, pledge losses, or staff time. Enter a
              net gift amount if you want a net result.
            </p>
          </ToolNotice>
        </div>

        <div className="mt-5">
          <Button type="submit">Calculate donations</Button>
        </div>

        <ToolActions
          onReset={reset}
          exportName="donation-projection.csv"
          exportContent={exportContent}
        />

        <FormulaDetails>
          <p>
            <strong>Recurring monthly total</strong> = average recurring gift × number of recurring
            donors.
          </p>
          <p>
            <strong>Recurring projection</strong> = recurring monthly total × projection months.
          </p>
          <p>
            <strong>Combined total</strong> = one-time donations + recurring projection. The model
            assumes every recurring donor gives the same average gift for every month in the
            period; it does not model churn, increases, fees, or refunds.
          </p>
        </FormulaDetails>
      </form>

      <div className="space-y-4">
        {result ? (
          <>
            <ResultPanel
              title="Donation projection"
              description={`One-time gifts plus recurring gifts over ${result.projectionMonths} month${result.projectionMonths === 1 ? "" : "s"}.`}
            >
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <Stat
                  label="One-time donations"
                  value={formatCurrency(result.oneTimeTotal)}
                  detail="Included once in the combined total."
                />
                <Stat
                  label="Recurring monthly"
                  value={formatCurrency(result.recurringMonthly)}
                  detail="Average gift × recurring donors."
                />
                <Stat
                  label={`Recurring over ${result.projectionMonths} months`}
                  value={formatCurrency(result.recurringTotal)}
                  detail="Monthly recurring total × projection months."
                />
                <Stat
                  label="Combined total"
                  value={formatCurrency(result.grandTotal)}
                  emphasis
                  detail="One-time gifts + recurring projection."
                />
              </div>
            </ResultPanel>
            <p className="text-xs leading-relaxed text-ink-600">
              Gross projection only. Download the CSV or print the page for a planning record.
            </p>
          </>
        ) : (
          <EmptyResult>
            Enter one-time and recurring gift assumptions, then choose{" "}
            <strong>Calculate donations</strong> to see monthly and projected totals.
          </EmptyResult>
        )}
      </div>
    </div>
  );
}
