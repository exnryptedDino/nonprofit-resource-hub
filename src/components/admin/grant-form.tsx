import type { GrantOpportunity, GrantOrganizationType } from "@prisma/client";
import {
  AdminPanel,
  Field,
  inputClass,
  selectClass,
  textareaClass,
} from "@/components/admin/form-fields";
import {
  GRANT_CATEGORIES,
  GRANT_CATEGORY_LABELS,
  GRANT_COVERAGE_OPTIONS,
  GRANT_ORGANIZATION_TYPE_OPTIONS,
  GRANT_STATUS_LABELS,
  GRANT_RECURRENCES,
  GRANT_RECURRENCE_LABELS,
} from "@/lib/funding/constants";
import { US_STATES } from "@/lib/states";

export type GrantFormRecord = GrantOpportunity & {
  states: { stateCode: string }[];
  audiences: { orgType: GrantOrganizationType }[];
};

function dateInput(value: Date | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export function GrantForm({ grant }: { grant?: GrantFormRecord }) {
  const selectedStates = new Set(grant?.states.map((state) => state.stateCode) ?? []);
  const selectedOrgTypes = new Set(
    grant?.audiences.map((audience) => audience.orgType) ?? [],
  );

  return (
    <div className="space-y-5">
      <AdminPanel
        title="Opportunity basics"
        description="Use the funder's own name and program title. Do not paraphrase the official program into a different opportunity."
      >
        <div className="grid gap-4">
          <Field label="Grant title" htmlFor="title" required>
            <input
              id="title"
              name="title"
              required
              minLength={3}
              maxLength={180}
              defaultValue={grant?.title ?? ""}
              className={inputClass}
              placeholder="Official program or opportunity name"
            />
          </Field>
          <Field
            label="Funding organization"
            htmlFor="fundingOrganization"
            required
          >
            <input
              id="fundingOrganization"
              name="fundingOrganization"
              required
              minLength={2}
              maxLength={180}
              defaultValue={grant?.fundingOrganization ?? ""}
              className={inputClass}
              placeholder="Agency, foundation, corporation, or intermediary"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category" htmlFor="category" required>
              <select
                id="category"
                name="category"
                required
                defaultValue={grant?.category ?? "FOUNDATION"}
                className={selectClass}
              >
                {GRANT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {GRANT_CATEGORY_LABELS[category]}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              label="Listing status"
              htmlFor="status"
              required
              hint="A passed deadline is automatically displayed as closed. Use Archived to remove an expired listing from the public directory."
            >
              <select
                id="status"
                name="status"
                required
                defaultValue={grant?.status ?? "OPEN"}
                className={selectClass}
              >
                {(["OPEN", "UPCOMING", "CLOSED", "ARCHIVED"] as const).map(
                  (status) => (
                    <option key={status} value={status}>
                      {GRANT_STATUS_LABELS[status]}
                    </option>
                  ),
                )}
              </select>
            </Field>
          </div>
          <Field
            label="Description"
            htmlFor="description"
            required
            hint="Explain what the funder supports, who it serves, and any important limits. Keep this factual."
          >
            <textarea
              id="description"
              name="description"
              required
              minLength={30}
              maxLength={6000}
              rows={5}
              defaultValue={grant?.description ?? ""}
              className={textareaClass}
              placeholder="A factual summary of the opportunity, copied or closely paraphrased from the official source."
            />
          </Field>
        </div>
      </AdminPanel>

      <AdminPanel
        title="Funding amount and timing"
        description="Leave amounts blank when the funder does not publish a range. Do not estimate an award."
      >
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Minimum award (USD)" htmlFor="amountMin">
              <input
                id="amountMin"
                name="amountMin"
                type="number"
                min={0}
                step={1}
                defaultValue={grant?.amountMin ?? ""}
                className={inputClass}
                placeholder="10000"
              />
            </Field>
            <Field label="Maximum award (USD)" htmlFor="amountMax">
              <input
                id="amountMax"
                name="amountMax"
                type="number"
                min={0}
                step={1}
                defaultValue={grant?.amountMax ?? ""}
                className={inputClass}
                placeholder="50000"
              />
            </Field>
            <Field label="Recurrence" htmlFor="recurrence" required>
              <select
                id="recurrence"
                name="recurrence"
                required
                defaultValue={grant?.recurrence ?? "ONE_TIME"}
                className={selectClass}
              >
                {GRANT_RECURRENCES.map((recurrence) => (
                  <option key={recurrence} value={recurrence}>
                    {GRANT_RECURRENCE_LABELS[recurrence]}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field
            label="Funding note"
            htmlFor="amountNotes"
            hint="Optional context such as average award, total program budget, or matching requirement."
          >
            <input
              id="amountNotes"
              name="amountNotes"
              maxLength={300}
              defaultValue={grant?.amountNotes ?? ""}
              className={inputClass}
              placeholder="Awards vary by project scope; cost sharing may be required."
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Application opens" htmlFor="opensAt">
              <input
                id="opensAt"
                name="opensAt"
                type="date"
                defaultValue={dateInput(grant?.opensAt)}
                className={inputClass}
              />
            </Field>
            <Field label="Application deadline" htmlFor="deadline">
              <input
                id="deadline"
                name="deadline"
                type="date"
                defaultValue={dateInput(grant?.deadline)}
                className={inputClass}
              />
            </Field>
          </div>
          <Field
            label="Deadline note"
            htmlFor="deadlineNotes"
            hint="Use this for rolling review, a letter-of-inquiry deadline, or a time zone."
          >
            <input
              id="deadlineNotes"
              name="deadlineNotes"
              maxLength={300}
              defaultValue={grant?.deadlineNotes ?? ""}
              className={inputClass}
              placeholder="Applications accepted on a rolling basis until funds are exhausted."
            />
          </Field>
          <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-4">
            <div className="flex items-start gap-2.5">
              <input
                id="verified"
                name="verified"
                type="checkbox"
                defaultChecked={grant?.verified ?? false}
                className="mt-0.5 h-4 w-4 rounded border-ink-300 text-green-700 focus:ring-green-700"
              />
              <div className="flex-1">
                <label
                  htmlFor="verified"
                  className="text-sm font-semibold text-navy-900"
                >
                  Mark this listing verified
                </label>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-600">
                  Only check this after opening the official source and confirming the
                  title, funder, amount, eligibility, and deadline. A verification date
                  is required.
                </p>
              </div>
            </div>
            <div className="mt-3 max-w-xs">
              <Field label="Last verified date" htmlFor="lastVerifiedAt">
                <input
                  id="lastVerifiedAt"
                  name="lastVerifiedAt"
                  type="date"
                  defaultValue={dateInput(grant?.lastVerifiedAt)}
                  className={inputClass}
                />
              </Field>
            </div>
          </div>
        </div>
      </AdminPanel>

      <AdminPanel
        title="Geography and eligibility"
        description="Select the places an applicant may come from, not merely where the funder is headquartered."
      >
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Geographic coverage" htmlFor="geographicScope" required>
              <select
                id="geographicScope"
                name="geographicScope"
                required
                defaultValue={grant?.geographicScope ?? "NATIONAL"}
                className={selectClass}
              >
                {GRANT_COVERAGE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              label="Governmental coverage statement"
              htmlFor="geographicEligibility"
              required
              hint="State the exact service area or residency requirement."
            >
              <input
                id="geographicEligibility"
                name="geographicEligibility"
                required
                minLength={5}
                maxLength={1000}
                defaultValue={grant?.geographicEligibility ?? ""}
                className={inputClass}
                placeholder="Organizations serving residents of the five-county region."
              />
            </Field>
          </div>

          <fieldset>
            <legend className="text-sm font-semibold text-navy-900">
              Eligible states
            </legend>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-600">
              Choose every state an applicant may serve. Statewide coverage uses one
              state; multi-state coverage requires at least two.
            </p>
            <div className="mt-2 grid max-h-56 grid-cols-2 gap-x-4 gap-y-1 overflow-y-auto rounded-lg border border-ink-200 p-3 sm:grid-cols-3 lg:grid-cols-4">
              {US_STATES.map((state) => (
                <label
                  key={state.code}
                  className="flex items-center gap-2 text-xs text-ink-700"
                >
                  <input
                    type="checkbox"
                    name="states"
                    value={state.code}
                    defaultChecked={selectedStates.has(state.code)}
                    className="h-3.5 w-3.5 rounded border-ink-300 text-green-700 focus:ring-green-700"
                  />
                  {state.name}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-semibold text-navy-900">
              Eligible organization types
            </legend>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-600">
              Select at least one. Use the funder&apos;s actual eligibility language.
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {GRANT_ORGANIZATION_TYPE_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className="flex items-start gap-2 rounded-lg border border-ink-200 p-3 text-xs text-ink-700"
                >
                  <input
                    type="checkbox"
                    name="eligibleOrgTypes"
                    value={option.value}
                    defaultChecked={selectedOrgTypes.has(option.value)}
                    className="mt-0.5 h-3.5 w-3.5 rounded border-ink-300 text-green-700 focus:ring-green-700"
                  />
                  <span>
                    <span className="block font-semibold text-navy-900">
                      {option.label}
                    </span>
                    <span className="block leading-relaxed text-ink-600">
                      {option.description}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <Field
            label="Eligibility requirements"
            htmlFor="eligibilityRequirements"
            required
            hint="Include legal status, years in operation, service area, use restrictions, and any exclusions."
          >
            <textarea
              id="eligibilityRequirements"
              name="eligibilityRequirements"
              required
              minLength={10}
              maxLength={5000}
              rows={5}
              defaultValue={grant?.eligibilityRequirements ?? ""}
              className={textareaClass}
              placeholder="Applicants must be a 501(c)(3) public charity..."
            />
          </Field>
        </div>
      </AdminPanel>

      <AdminPanel
        title="Documents and official links"
        description="The source URL is required. It must open the funder's own page describing this opportunity."
      >
        <div className="grid gap-4">
          <Field
            label="Required documents"
            htmlFor="requiredDocuments"
            required
            hint="List each document from the official guidelines. State when the funder requires none."
          >
            <textarea
              id="requiredDocuments"
              name="requiredDocuments"
              required
              minLength={3}
              maxLength={3000}
              rows={4}
              defaultValue={grant?.requiredDocuments ?? ""}
              className={textareaClass}
              placeholder="Project narrative; budget; board list; IRS determination letter; most recent financial statement."
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Official application URL"
              htmlFor="applicationUrl"
              hint="Optional. Leave blank if the funder directs applicants through its main page."
            >
              <input
                id="applicationUrl"
                name="applicationUrl"
                type="url"
                maxLength={500}
                defaultValue={grant?.applicationUrl ?? ""}
                className={inputClass}
                placeholder="https://..."
              />
            </Field>
            <Field
              label="Official source URL"
              htmlFor="sourceUrl"
              required
              hint="Required. Use the official program, agency, foundation, or corporate page."
            >
              <input
                id="sourceUrl"
                name="sourceUrl"
                type="url"
                required
                maxLength={500}
                defaultValue={grant?.sourceUrl ?? ""}
                className={inputClass}
                placeholder="https://..."
              />
            </Field>
          </div>
          <div className="rounded-lg border border-ink-200 bg-surface-50 p-4 text-xs leading-relaxed text-ink-600">
            <p className="font-semibold text-ink-900">Data-quality check</p>
            <p className="mt-1">
              Do not add an opportunity that you have not read on the funder&apos;s
              official page. Do not fabricate a deadline, amount, eligibility rule, or
              application link. If the listing becomes inaccurate, flag it for review so
              it is removed from public results until corrected.
            </p>
          </div>
        </div>
      </AdminPanel>
    </div>
  );
}
