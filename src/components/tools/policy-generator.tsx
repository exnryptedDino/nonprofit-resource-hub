"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  generatePolicy,
  POLICY_TYPES,
  policyTitle,
  REVIEW_FREQUENCIES,
  type PolicyType,
} from "@/lib/tools/policy";
import { ToolInputError } from "@/lib/tools/inputs";
import {
  EmptyResult,
  FormulaDetails,
  ResultPanel,
  SelectField,
  TextAreaField,
  TextField,
  ToolActions,
  ToolNotice,
} from "./tool-ui";

export function PolicyGenerator() {
  const [policyType, setPolicyType] = useState<PolicyType>("conflict-of-interest");
  const [organizationName, setOrganizationName] = useState("");
  const [title, setTitle] = useState(policyTitle("conflict-of-interest"));
  const [effectiveDate, setEffectiveDate] = useState("");
  const [revisionDate, setRevisionDate] = useState("");
  const [approvedBy, setApprovedBy] = useState("Board of Directors");
  const [responsibleRole, setResponsibleRole] = useState("Executive Director");
  const [reviewFrequency, setReviewFrequency] = useState("Annual");
  const [scope, setScope] = useState("");
  const [localDetails, setLocalDetails] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [policyText, setPolicyText] = useState<string | null>(null);

  function clearGenerated() {
    setPolicyText(null);
    setFormError("");
  }

  function changeType(value: string) {
    const next = value as PolicyType;
    setPolicyType(next);
    setTitle(policyTitle(next));
    setErrors((current) => ({ ...current, policyType: "" }));
    clearGenerated();
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!organizationName.trim()) nextErrors.organizationName = "Enter the organization name.";
    if (!title.trim()) nextErrors.title = "Enter a document title.";
    if (!effectiveDate) nextErrors.effectiveDate = "Choose an effective date.";
    if (!revisionDate) nextErrors.revisionDate = "Choose a revision date.";
    if (!approvedBy.trim()) nextErrors.approvedBy = "Enter the approval body.";
    if (!responsibleRole.trim()) nextErrors.responsibleRole = "Enter the responsible role.";
    if (!scope.trim()) nextErrors.scope = "Describe who and what the policy covers.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setPolicyText(null);
      setFormError("Complete the required fields before generating a draft.");
      return;
    }

    try {
      const generated = generatePolicy({
        policyType,
        organizationName,
        title,
        effectiveDate,
        revisionDate,
        approvedBy,
        responsibleRole,
        reviewFrequency,
        scope,
        localDetails,
      });
      setPolicyText(generated);
      setFormError("");
    } catch (error) {
      setFormError(
        error instanceof ToolInputError
          ? error.message
          : "The policy draft could not be generated.",
      );
      setPolicyText(null);
    }
  }

  function reset() {
    setPolicyType("conflict-of-interest");
    setOrganizationName("");
    setTitle(policyTitle("conflict-of-interest"));
    setEffectiveDate("");
    setRevisionDate("");
    setApprovedBy("Board of Directors");
    setResponsibleRole("Executive Director");
    setReviewFrequency("Annual");
    setScope("");
    setLocalDetails("");
    setErrors({});
    setFormError("");
    setPolicyText(null);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(340px,460px)] lg:items-start">
      <form
        onSubmit={submit}
        noValidate
        className="rounded-xl border border-ink-200 bg-white p-5 shadow-card print:hidden sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-800 ring-1 ring-inset ring-green-100">
            <FileText className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-navy-950">Policy details</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-600">
              Every field marked required is used in the draft. The result is editable before you
              download or print it.
            </p>
          </div>
        </div>

        {formError ? (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800"
          >
            {formError}
          </p>
        ) : null}

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="policy-type"
            label="Policy type"
            value={policyType}
            onChange={changeType}
            options={POLICY_TYPES.map((entry) => ({ value: entry.value, label: entry.label }))}
            hint={
              POLICY_TYPES.find((entry) => entry.value === policyType)?.description ??
              "Choose the policy you want to draft."
            }
            required
          />
          <TextField
            id="policy-organization"
            label="Organization name"
            value={organizationName}
            onChange={(value) => {
              setOrganizationName(value);
              setErrors((current) => ({ ...current, organizationName: "" }));
              clearGenerated();
            }}
            placeholder="e.g. Riverbend Community Arts"
            error={errors.organizationName}
            required
          />
          <TextField
            id="policy-title"
            label="Document title"
            value={title}
            onChange={(value) => {
              setTitle(value);
              setErrors((current) => ({ ...current, title: "" }));
              clearGenerated();
            }}
            error={errors.title}
            required
          />
          <TextField
            id="policy-approved-by"
            label="Approval body"
            value={approvedBy}
            onChange={(value) => {
              setApprovedBy(value);
              setErrors((current) => ({ ...current, approvedBy: "" }));
              clearGenerated();
            }}
            hint="The board, committee, or role with authority to adopt the policy."
            error={errors.approvedBy}
            required
          />
          <TextField
            id="policy-effective"
            label="Effective date"
            type="date"
            value={effectiveDate}
            onChange={(value) => {
              setEffectiveDate(value);
              setErrors((current) => ({ ...current, effectiveDate: "" }));
              clearGenerated();
            }}
            error={errors.effectiveDate}
            required
          />
          <TextField
            id="policy-revision"
            label="Revision date"
            type="date"
            value={revisionDate}
            onChange={(value) => {
              setRevisionDate(value);
              setErrors((current) => ({ ...current, revisionDate: "" }));
              clearGenerated();
            }}
            hint="The date this draft was last revised. It cannot be earlier than the effective date."
            error={errors.revisionDate}
            required
          />
          <TextField
            id="policy-responsible"
            label="Responsible role"
            value={responsibleRole}
            onChange={(value) => {
              setResponsibleRole(value);
              setErrors((current) => ({ ...current, responsibleRole: "" }));
              clearGenerated();
            }}
            hint="The person or role who maintains the policy and related records."
            error={errors.responsibleRole}
            required
          />
          <SelectField
            id="policy-review"
            label="Review frequency"
            value={reviewFrequency}
            onChange={(value) => {
              setReviewFrequency(value);
              clearGenerated();
            }}
            options={REVIEW_FREQUENCIES}
            required
          />
          <div className="sm:col-span-2">
            <TextAreaField
              id="policy-scope"
              label="Scope"
              value={scope}
              onChange={(value) => {
                setScope(value);
                setErrors((current) => ({ ...current, scope: "" }));
                clearGenerated();
              }}
              rows={3}
              hint="Who and what does this policy cover? Be specific about board members, staff, volunteers, contractors, programs, or records."
              placeholder="This policy applies to all directors, officers, employees, volunteers, and contractors acting for the organization."
              error={errors.scope}
              required
            />
          </div>
          <div className="sm:col-span-2">
            <TextAreaField
              id="policy-local-details"
              label="Organization-specific practices (optional)"
              value={localDetails}
              onChange={(value) => {
                setLocalDetails(value);
                clearGenerated();
              }}
              rows={4}
              hint="Add approval thresholds, form names, reporting lines, or procedures that are specific to your organization."
              placeholder="Example: The finance committee reviews the policy each January and reports exceptions to the full board."
            />
          </div>
        </div>

        <div className="mt-5">
          <ToolNotice tone="warning">
            <p>
              <span className="font-semibold text-ink-900">Draft only.</span> Generated text is a
              starting point for organizational review, not a legal guarantee or a substitute for
              counsel. Adapt it to your bylaws, funder terms, and applicable law before adoption.
            </p>
          </ToolNotice>
        </div>

        <div className="mt-5">
          <Button type="submit">Generate draft policy</Button>
        </div>

        <ToolActions
          onReset={reset}
          exportName="draft-policy.txt"
          exportContent={policyText}
          mimeType="text/plain;charset=utf-8"
          exportLabel="Download draft"
        />

        <FormulaDetails summary="How this draft is generated">
          <p>
            The selected policy type supplies the purpose and policy statements. Your organization
            name, title, effective date, revision date, approval body, responsible role, review
            frequency, scope, and local practices are inserted into the draft.
          </p>
          <p>
            The approval section is always included. The draft is labeled as a draft and includes a
            review reminder; no legal guarantee is generated.
          </p>
        </FormulaDetails>
      </form>

      <div className="space-y-4">
        {policyText ? (
          <>
            <ResultPanel
              title="Draft policy"
              description="Edit the text directly before downloading or printing. Changes are not saved."
            >
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <Badge variant="warning">Draft — requires review</Badge>
                <span className="text-xs text-ink-600">Editable content</span>
              </div>
              <label htmlFor="policy-output" className="sr-only">
                Editable generated policy
              </label>
              <textarea
                id="policy-output"
                value={policyText}
                onChange={(event) => setPolicyText(event.target.value)}
                rows={28}
                spellCheck
                className="w-full rounded-lg border border-ink-300 bg-white p-3 font-mono text-xs leading-relaxed text-ink-900 shadow-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-700/15"
              />
            </ResultPanel>
            <p className="text-xs leading-relaxed text-ink-600">
              Download includes the edited text. Have the final version reviewed and approved by the
              appropriate body.
            </p>
          </>
        ) : (
          <EmptyResult>
            Complete the required fields and choose <strong>Generate draft policy</strong> to create
            an editable draft with your organization details and approval section.
          </EmptyResult>
        )}
      </div>
    </div>
  );
}
