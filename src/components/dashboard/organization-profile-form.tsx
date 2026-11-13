import { ActionForm } from "@/components/admin/action-form";
import { Field, inputClass, selectClass, textareaClass } from "@/components/admin/form-fields";
import {
  BUDGET_RANGE_OPTIONS,
  ORGANIZATION_SIZE_OPTIONS,
  ORGANIZATION_TYPE_OPTIONS,
  TAX_EXEMPT_STATUS_OPTIONS,
} from "@/lib/account/constants";
import { toDateInput } from "@/lib/format";
import { US_STATES } from "@/lib/states";
import type { FormState } from "@/server/actions/types";

type OrganizationDefaults = {
  id: string;
  name: string;
  ein: string | null;
  website: string | null;
  mission: string;
  state: string;
  city: string | null;
  type: string;
  taxExemptStatus: string;
  incorporationDate: Date | null;
  size: string | null;
  annualBudgetRange: string | null;
  employeeCount: number | null;
  volunteerCount: number | null;
};

export function OrganizationProfileForm({
  action,
  organization,
  submitLabel,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  organization?: OrganizationDefaults;
  submitLabel: string;
}) {
  return (
    <ActionForm action={action} submitLabel={submitLabel} className="space-y-4">
      {organization ? (
        <input type="hidden" name="organizationId" value={organization.id} />
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Organization name" htmlFor="org-name" required>
          <input
            id="org-name"
            name="name"
            required
            minLength={2}
            maxLength={120}
            defaultValue={organization?.name ?? ""}
            className={inputClass}
            placeholder="Bright Futures Collective"
          />
        </Field>
        <Field
          label="EIN"
          htmlFor="org-ein"
          hint="Optional and private. Use 12-3456789. Owners and administrators can view the full value."
        >
          <input
            id="org-ein"
            name="ein"
            defaultValue={organization?.ein ?? ""}
            className={inputClass}
            placeholder="12-3456789"
            inputMode="numeric"
          />
        </Field>
      </div>

      <Field label="Mission statement" htmlFor="org-mission">
        <textarea
          id="org-mission"
          name="mission"
          rows={4}
          maxLength={2000}
          defaultValue={organization?.mission ?? ""}
          className={textareaClass}
          placeholder="What the organization does, who it serves, and what should change."
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Website" htmlFor="org-website">
          <input
            id="org-website"
            name="website"
            type="url"
            maxLength={300}
            defaultValue={organization?.website ?? ""}
            className={inputClass}
            placeholder="https://example.org"
          />
        </Field>
        <Field label="City" htmlFor="org-city">
          <input
            id="org-city"
            name="city"
            maxLength={100}
            defaultValue={organization?.city ?? ""}
            className={inputClass}
            placeholder="City or town"
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="State" htmlFor="org-state" required>
          <select
            id="org-state"
            name="state"
            required
            defaultValue={organization?.state ?? ""}
            className={selectClass}
          >
            <option value="" disabled>
              Choose a state
            </option>
            {US_STATES.map((state) => (
              <option key={state.code} value={state.code}>
                {state.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Organization type" htmlFor="org-type" required>
          <select
            id="org-type"
            name="type"
            required
            defaultValue={organization?.type ?? "NONPROFIT_CORPORATION"}
            className={selectClass}
          >
            {ORGANIZATION_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Tax-exempt status" htmlFor="org-tax-status" required>
          <select
            id="org-tax-status"
            name="taxExemptStatus"
            required
            defaultValue={organization?.taxExemptStatus ?? "UNKNOWN"}
            className={selectClass}
          >
            {TAX_EXEMPT_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label="Incorporation date"
          htmlFor="org-incorporated"
          hint="Optional. The date on the formation filing."
        >
          <input
            id="org-incorporated"
            name="incorporationDate"
            type="date"
            defaultValue={toDateInput(organization?.incorporationDate)}
            className={inputClass}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Organization size" htmlFor="org-size">
          <select
            id="org-size"
            name="size"
            defaultValue={organization?.size ?? ""}
            className={selectClass}
          >
            <option value="">Not provided</option>
            {ORGANIZATION_SIZE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Annual operating budget" htmlFor="org-budget">
          <select
            id="org-budget"
            name="annualBudgetRange"
            defaultValue={organization?.annualBudgetRange ?? ""}
            className={selectClass}
          >
            <option value="">Not provided</option>
            {BUDGET_RANGE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Number of employees"
          htmlFor="org-employees"
          hint="Leave blank if the number is unknown or not applicable."
        >
          <input
            id="org-employees"
            name="employeeCount"
            type="number"
            min={0}
            max={1_000_000}
            step={1}
            defaultValue={organization?.employeeCount ?? ""}
            className={inputClass}
          />
        </Field>
        <Field
          label="Number of volunteers"
          htmlFor="org-volunteers"
          hint="Leave blank if the number is unknown or not applicable."
        >
          <input
            id="org-volunteers"
            name="volunteerCount"
            type="number"
            min={0}
            max={1_000_000}
            step={1}
            defaultValue={organization?.volunteerCount ?? ""}
            className={inputClass}
          />
        </Field>
      </div>

      <p className="text-xs leading-relaxed text-ink-600">
        Organization details are private to members of this organization. The EIN is
        never shown on public pages and is masked for staff, board members, volunteers,
        and viewers. This profile is not a government filing.
      </p>
    </ActionForm>
  );
}
