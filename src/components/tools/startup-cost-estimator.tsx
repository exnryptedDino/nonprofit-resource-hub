"use client";

import { useState } from "react";
import { Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { US_STATES } from "@/lib/states";
import { formatCurrency } from "@/lib/tools/format";
import { parseNumericInput } from "@/lib/tools/inputs";
import {
  calculateStartupCosts,
  STARTUP_STRUCTURES,
  startupCostsToCsv,
  stateFilingFeeDefault,
  type StartupCostInput,
  type StartupCostResult,
  type StartupStructure,
} from "@/lib/tools/startup-cost";
import {
  EmptyResult,
  FormulaDetails,
  NumberField,
  ResultPanel,
  SelectField,
  Stat,
  ToolActions,
  ToolNotice,
} from "./tool-ui";

const commonCosts = [
  ["legalReview", "Legal and professional review", "Formation review, contracts, policies, and tax questions."],
  ["insurance", "Insurance", "General liability and program-specific coverage."],
  ["accounting", "Accounting setup", "Bookkeeping setup and first-year support."],
  ["website", "Website and email", "Domain, hosting, email, and basic design."],
  ["software", "Software subscriptions", "Accounting, donor, productivity, and security tools."],
  ["supplies", "Supplies and equipment", "Program materials, computers, and office supplies."],
  ["training", "Training and screening", "Board orientation, volunteer screening, and training."],
] as const;

function initialValues(): Record<string, string> {
  return {
    structure: "",
    stateCode: "",
    stateFilingFee: "",
    registeredAgent: "0",
    programBudget: "",
    fiscalSponsorFeePercent: "8",
    legalReview: "0",
    insurance: "0",
    accounting: "0",
    website: "0",
    software: "0",
    supplies: "0",
    training: "0",
    contingencyPercent: "10",
  };
}

export function StartupCostEstimator() {
  const [values, setValues] = useState<Record<string, string>>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<StartupCostResult | null>(null);

  function update(key: string, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
    setResult(null);
  }

  function updateState(value: string) {
    setValues((current) => {
      const next: Record<string, string> = { ...current, stateCode: value };
      if (next.structure === "nonprofit-corporation") {
        const defaultFee = stateFilingFeeDefault(value);
        next.stateFilingFee = defaultFee === null ? "" : String(defaultFee);
      }
      return next;
    });
    setErrors((current) => ({ ...current, stateCode: "", stateFilingFee: "" }));
    setResult(null);
  }

  function updateStructure(value: string) {
    setValues((current) => {
      const next: Record<string, string> = { ...current, structure: value };
      if (value === "nonprofit-corporation" && next.stateCode) {
        const defaultFee = stateFilingFeeDefault(next.stateCode);
        next.stateFilingFee = defaultFee === null ? "" : String(defaultFee);
      }
      return next;
    });
    setErrors((current) => ({ ...current, structure: "", stateFilingFee: "" }));
    setResult(null);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const structure = values.structure as StartupStructure | "";
    const nextErrors: Record<string, string> = {};

    if (!structure) nextErrors.structure = "Choose an organizational structure.";
    if (!values.stateCode) nextErrors.stateCode = "Choose a state.";

    let stateFilingFee = 0;
    let registeredAgent = 0;
    let programBudget = 0;
    let fiscalSponsorFeePercent = 0;

    if (structure === "nonprofit-corporation") {
      const stateFee = parseNumericInput(values.stateFilingFee, "State filing fee");
      const agent = parseNumericInput(values.registeredAgent, "Registered agent cost");
      if (stateFee.error) nextErrors.stateFilingFee = stateFee.error;
      if (agent.error) nextErrors.registeredAgent = agent.error;
      stateFilingFee = stateFee.value ?? 0;
      registeredAgent = agent.value ?? 0;
    }

    if (structure === "fiscal-sponsorship") {
      const budget = parseNumericInput(values.programBudget, "First-year program budget", {
        allowZero: false,
      });
      const fee = parseNumericInput(values.fiscalSponsorFeePercent, "Fiscal sponsor fee", {
        max: 100,
      });
      if (budget.error) nextErrors.programBudget = budget.error;
      if (fee.error) nextErrors.fiscalSponsorFeePercent = fee.error;
      programBudget = budget.value ?? 0;
      fiscalSponsorFeePercent = fee.value ?? 0;
    }

    const common: Record<string, number> = {};
    for (const [key, label] of commonCosts) {
      const check = parseNumericInput(values[key], label);
      if (check.error) nextErrors[key] = check.error;
      common[key] = check.value ?? 0;
    }
    const contingency = parseNumericInput(values.contingencyPercent, "Contingency", {
      max: 100,
    });
    if (contingency.error) nextErrors.contingencyPercent = contingency.error;

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !structure) {
      setResult(null);
      return;
    }

    const input: StartupCostInput = {
      structure,
      stateCode: values.stateCode,
      stateFilingFee,
      programBudget,
      fiscalSponsorFeePercent,
      legalReview: common.legalReview,
      registeredAgent,
      insurance: common.insurance,
      accounting: common.accounting,
      website: common.website,
      software: common.software,
      supplies: common.supplies,
      training: common.training,
      contingencyPercent: contingency.value ?? 0,
    };

    try {
      setResult(calculateStartupCosts(input));
    } catch (error) {
      setErrors({
        form: error instanceof Error ? error.message : "The estimate could not be calculated.",
      });
      setResult(null);
    }
  }

  function reset() {
    setValues(initialValues());
    setErrors({});
    setResult(null);
  }

  const stateName = US_STATES.find((state) => state.code === values.stateCode)?.name;
  const structure = values.structure as StartupStructure | "";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(340px,420px)] lg:items-start">
      <form
        onSubmit={submit}
        noValidate
        className="rounded-xl border border-ink-200 bg-white p-5 shadow-card print:hidden sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-800 ring-1 ring-inset ring-green-100">
            <Wallet className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-navy-950">Structure and state</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-600">
              Choose a structure and state, then enter the costs you want to include. State filing
              fees are prefilled from a planning snapshot and remain editable; verify the current
              fee with the official source before relying on the estimate.
            </p>
          </div>
        </div>

        {errors.form ? (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800"
          >
            {errors.form}
          </p>
        ) : null}

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="startup-structure"
            label="Organizational structure"
            value={values.structure}
            onChange={updateStructure}
            options={STARTUP_STRUCTURES.map((entry) => ({
              value: entry.value,
              label: entry.label,
            }))}
            placeholder="Choose a structure"
            hint={
              structure
                ? STARTUP_STRUCTURES.find((entry) => entry.value === structure)?.description
                : "The structure changes which formation and sponsor costs appear."
            }
            error={errors.structure}
            required
          />
          <SelectField
            id="startup-state"
            label="State"
            value={values.stateCode}
            onChange={updateState}
            options={US_STATES.map((state) => ({ value: state.code, label: state.name }))}
            placeholder="Choose a state"
            hint="Used for the state label and filing-fee line. Verify requirements with the state."
            error={errors.stateCode}
            required
          />
        </div>

        {structure === "nonprofit-corporation" ? (
          <div className="mt-4 grid gap-4 rounded-lg border border-ink-200 bg-surface-50 p-4 sm:grid-cols-2">
            <NumberField
              id="startup-state-fee"
              label={`State filing fee${stateName ? ` (${stateName})` : ""}`}
              value={values.stateFilingFee}
              onChange={(value) => update("stateFilingFee", value)}
              prefix="$"
              hint="A state planning default is filled in when you choose the state. Verify the current fee with the official filing office; edit the amount if needed."
              error={errors.stateFilingFee}
              required
            />
            <NumberField
              id="startup-registered-agent"
              label="Registered agent cost"
              value={values.registeredAgent}
              onChange={(value) => update("registeredAgent", value)}
              prefix="$"
              hint="Commercial service or eligible individual. Enter 0 if the organization handles this another way."
              error={errors.registeredAgent}
              required
            />
          </div>
        ) : null}

        {structure === "fiscal-sponsorship" ? (
          <div className="mt-4 grid gap-4 rounded-lg border border-ink-200 bg-surface-50 p-4 sm:grid-cols-2">
            <NumberField
              id="startup-program-budget"
              label="First-year program budget"
              value={values.programBudget}
              onChange={(value) => update("programBudget", value)}
              prefix="$"
              hint="The budget base the fiscal sponsor's administrative fee applies to."
              error={errors.programBudget}
              required
            />
            <NumberField
              id="startup-fiscal-fee"
              label="Fiscal sponsor fee"
              value={values.fiscalSponsorFeePercent}
              onChange={(value) => update("fiscalSponsorFeePercent", value)}
              suffix="%"
              hint="Typical agreements vary widely. Use the percentage in your actual agreement."
              error={errors.fiscalSponsorFeePercent}
              max={100}
              step="0.1"
              required
            />
          </div>
        ) : null}

        {structure === "unincorporated" ? (
          <div className="mt-4">
            <ToolNotice tone="warning">
              <p>
                <span className="font-semibold text-ink-900">No separate state filing line.</span>{" "}
                An unincorporated association may not provide limited liability or federal
                tax-exempt status. Confirm the risks and tax treatment with counsel before operating
                or fundraising.
              </p>
            </ToolNotice>
          </div>
        ) : null}

        <div className="mt-6">
          <h3 className="text-sm font-semibold text-navy-900">First-year cost lines</h3>
          <p className="mt-1 text-xs leading-relaxed text-ink-600">
            Every line starts at $0 so nothing is included unless you enter it. Use 0 for a cost you
            do not expect. The contingency is applied to the subtotal.
          </p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {commonCosts.map(([key, label, hint]) => (
              <NumberField
                key={key}
                id={`startup-${key}`}
                label={label}
                value={values[key]}
                onChange={(value) => update(key, value)}
                prefix="$"
                hint={hint}
                error={errors[key]}
                required
              />
            ))}
            <NumberField
              id="startup-contingency"
              label="Contingency"
              value={values.contingencyPercent}
              onChange={(value) => update("contingencyPercent", value)}
              suffix="%"
              hint="A planning buffer for costs you have not identified yet. Enter 0 for no buffer."
              error={errors.contingencyPercent}
              max={100}
              step="0.1"
              required
            />
          </div>
        </div>

        <div className="mt-5">
          <Button type="submit">Calculate startup costs</Button>
        </div>

        <ToolActions
          onReset={reset}
          exportName="nonprofit-startup-cost-estimate.csv"
          exportContent={result ? startupCostsToCsv(result) : null}
        />

        <FormulaDetails summary="How this estimate is calculated">
          <p>
            <strong>Line items</strong> are the costs you enter. For a corporation, the state filing
            fee and registered-agent cost are included. For a fiscal sponsorship, the administrative
            fee = first-year program budget × sponsor fee percentage. For an unincorporated
            association, no state filing or sponsor fee line is added.
          </p>
          <p>
            <strong>Subtotal</strong> = sum of all line items. <strong>Contingency</strong> = subtotal
            × contingency percentage. <strong>Estimated total</strong> = subtotal + contingency.
          </p>
          <p>
            Selecting a state pre-fills its incorporation filing fee from a 2026 planning snapshot.
            The amount is visible and editable, and the result labels it as a planning default. If
            no default is available, the field stays blank so the tool does not silently assume a
            state cost. Always verify the current fee with the official filing office.
          </p>
        </FormulaDetails>
      </form>

      <div className="space-y-4">
        {result ? (
          <>
            <ResultPanel
              title="Startup cost estimate"
              description={`${result.structureLabel} in ${result.stateName}.`}
            >
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <Stat
                  label="Estimated total"
                  value={formatCurrency(result.total)}
                  emphasis
                  detail="Subtotal + contingency."
                />
                <Stat label="Subtotal" value={formatCurrency(result.subtotal)} />
                <Stat
                  label={`Contingency (${result.contingencyPercent}%)`}
                  value={formatCurrency(result.contingency)}
                />
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[320px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-ink-200 text-[11px] uppercase tracking-[0.08em] text-ink-600">
                      <th scope="col" className="pb-2 font-bold">Cost line</th>
                      <th scope="col" className="pb-2 text-right font-bold">Estimate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.lines.map((line) => (
                      <tr key={line.key} className="border-b border-ink-100 last:border-0">
                        <th scope="row" className="py-2 pr-3 align-top font-medium text-ink-900">
                          <span className="block">{line.label}</span>
                          <span className="mt-0.5 block text-[11px] font-normal leading-relaxed text-ink-600">
                            {line.note}
                          </span>
                        </th>
                        <td className="py-2 text-right align-top tabular-nums text-ink-700">
                          {formatCurrency(line.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-ink-300 font-semibold text-navy-950">
                      <th scope="row" className="pt-2 text-left">Subtotal</th>
                      <td className="pt-2 text-right tabular-nums">
                        {formatCurrency(result.subtotal)}
                      </td>
                    </tr>
                    <tr className="text-ink-700">
                      <th scope="row" className="pt-1 text-left font-medium">
                        Contingency ({result.contingencyPercent}%)
                      </th>
                      <td className="pt-1 text-right tabular-nums">
                        {formatCurrency(result.contingency)}
                      </td>
                    </tr>
                    <tr className="text-base text-green-900">
                      <th scope="row" className="pt-1 text-left">Estimated total</th>
                      <td className="pt-1 text-right tabular-nums">
                        {formatCurrency(result.total)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <p className="mt-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs leading-relaxed text-ink-700">
                <strong>Planning estimate only.</strong> State fees, legal costs, insurance, and
                sponsor terms vary. Verify every amount with the official source or a written quote
                before committing funds.
              </p>
            </ResultPanel>
            <p className="text-xs leading-relaxed text-ink-600">
              Download the line-item CSV or print the page. Nothing is saved to your account.
            </p>
          </>
        ) : (
          <EmptyResult>
            Choose a structure and state, enter the costs you want to include, and choose{" "}
            <strong>Calculate startup costs</strong> to see the estimate.
          </EmptyResult>
        )}
      </div>
    </div>
  );
}
