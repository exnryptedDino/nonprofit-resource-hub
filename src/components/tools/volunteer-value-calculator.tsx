"use client";

import { useState } from "react";
import { HeartHandshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  calculateVolunteerValue,
  type VolunteerValueResult,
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

export function VolunteerValueCalculator() {
  const [hours, setHours] = useState("");
  const [rate, setRate] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<VolunteerValueResult | null>(null);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const hourCheck = parseNumericInput(hours, "Volunteer hours", { max: 10_000_000 });
    const rateCheck = parseNumericInput(rate, "Hourly valuation", {
      allowZero: false,
      max: 100_000,
    });
    const nextErrors: Record<string, string> = {};
    if (hourCheck.error) nextErrors.hours = hourCheck.error;
    if (rateCheck.error) nextErrors.rate = rateCheck.error;
    setErrors(nextErrors);
    if (nextErrors.hours || nextErrors.rate || hourCheck.value === null || rateCheck.value === null) {
      setResult(null);
      return;
    }
    setResult(calculateVolunteerValue(hourCheck.value, rateCheck.value));
  }

  function reset() {
    setHours("");
    setRate("");
    setErrors({});
    setResult(null);
  }

  const exportContent = result
    ? toCsv([
        ["Volunteer value estimate"],
        ["Volunteer hours", result.hours],
        ["Hourly valuation", result.hourlyRate.toFixed(2)],
        ["Estimated value", result.estimatedValue.toFixed(2)],
        [],
        ["Estimated value = volunteer hours x hourly valuation."],
        ["This is an estimate of service value, not cash income or a promise of funding."],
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
            <HeartHandshake className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-navy-950">Volunteer hours and rate</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-600">
              Enter your own hourly valuation. The tool does not assign a national value or imply
              that volunteer time can be spent like cash.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="volunteer-hours"
            label="Volunteer hours"
            value={hours}
            onChange={(value) => {
              setHours(value);
              setErrors((current) => ({ ...current, hours: "" }));
              setResult(null);
            }}
            suffix="hours"
            hint="Total hours across the period you are describing. Decimals are allowed."
            error={errors.hours}
            min={0}
            required
          />
          <NumberField
            id="volunteer-rate"
            label="Hourly valuation"
            value={rate}
            onChange={(value) => {
              setRate(value);
              setErrors((current) => ({ ...current, rate: "" }));
              setResult(null);
            }}
            prefix="$"
            suffix="/hr"
            hint="Use a documented rate, such as a local wage study, a funder's rate, or your own replacement-cost assumption."
            error={errors.rate}
            min={0}
            required
          />
        </div>

        <div className="mt-5">
          <ToolNotice tone="warning">
            <p>
              <span className="font-semibold text-ink-900">Estimate, not income.</span> Volunteer
              value is a way to describe contributed service. It is not cash revenue, cannot be
              used to pay expenses, and is not automatically deductible or matchable. Label it as
              an estimate in any report.
            </p>
          </ToolNotice>
        </div>

        <div className="mt-5">
          <Button type="submit">Estimate volunteer value</Button>
        </div>

        <ToolActions
          onReset={reset}
          exportName="volunteer-value-estimate.csv"
          exportContent={exportContent}
        />

        <FormulaDetails>
          <p>
            <strong>Estimated value</strong> = volunteer hours × hourly valuation.
          </p>
          <p>
            The result is a gross estimate of contributed service value. It does not account for
            volunteer recruitment, training, supervision, reimbursement, or the difference between
            volunteer and paid labor.
          </p>
        </FormulaDetails>
      </form>

      <div className="space-y-4">
        {result ? (
          <>
            <ResultPanel
              title="Estimated volunteer value"
              description="An estimate of contributed service value, not cash income."
            >
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <Stat
                  label="Hours entered"
                  value={formatNumber(result.hours)}
                  detail="From your input."
                />
                <Stat
                  label="Hourly valuation"
                  value={`${formatCurrency(result.hourlyRate)}/hr`}
                  detail="The rate you supplied."
                />
                <Stat
                  label="Estimated value"
                  value={formatCurrency(result.estimatedValue)}
                  emphasis
                  detail="Hours × hourly valuation."
                />
              </div>
              <p className="mt-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs leading-relaxed text-ink-700">
                <strong>Not cash income.</strong> Do not record this amount as revenue or use it to
                imply available funds.
              </p>
            </ResultPanel>
            <p className="text-xs leading-relaxed text-ink-600">
              Download the estimate as CSV or print the page for a grant or annual-report appendix.
            </p>
          </>
        ) : (
          <EmptyResult>
            Enter volunteer hours and the hourly valuation you want to use, then choose{" "}
            <strong>Estimate volunteer value</strong>.
          </EmptyResult>
        )}
      </div>
    </div>
  );
}
