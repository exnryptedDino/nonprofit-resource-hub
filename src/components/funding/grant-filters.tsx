import Link from "next/link";
import {
  GRANT_AMOUNT_OPTIONS,
  GRANT_CATEGORIES,
  GRANT_CATEGORY_LABELS,
  GRANT_COVERAGE_OPTIONS,
  GRANT_DEADLINE_OPTIONS,
  GRANT_ORGANIZATION_TYPE_OPTIONS,
  GRANT_STATUS_FILTER_OPTIONS,
} from "@/lib/funding/constants";
import { US_STATES } from "@/lib/states";

export type GrantFilterValues = {
  q?: string;
  state?: string;
  coverage?: string;
  category?: string;
  orgType?: string;
  amount?: string;
  status?: string;
  deadline?: string;
  eligibility?: string;
};

const fieldClass =
  "h-10 w-full rounded-lg border border-ink-300 bg-white px-3 text-sm text-ink-900 shadow-sm outline-none transition-colors focus:border-green-700 focus:ring-2 focus:ring-green-700/15";
const labelClass = "block text-[11px] font-bold uppercase tracking-[0.08em] text-ink-600";

export function GrantFilters({
  actionPath,
  values,
  fixedCategory,
  resetPath,
}: {
  actionPath: string;
  values: GrantFilterValues;
  fixedCategory?: string;
  resetPath: string;
}) {
  return (
    <form
      method="get"
      action={actionPath}
      className="rounded-xl border border-ink-200 bg-white p-4 shadow-card sm:p-5"
    >
      {fixedCategory ? (
        <input type="hidden" name="category" value={fixedCategory} />
      ) : null}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-navy-900">Search and filter</h2>
          <p className="mt-0.5 text-xs text-ink-600">
            Filter by place, applicant type, amount, and timing.
          </p>
        </div>
        <Link
          href={resetPath}
          className="text-xs font-semibold text-green-800 underline-offset-4 hover:underline"
        >
          Reset filters
        </Link>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <div className="md:col-span-2">
          <label htmlFor="grant-q" className={labelClass}>
            Search
          </label>
          <input
            id="grant-q"
            name="q"
            type="search"
            maxLength={120}
            defaultValue={values.q ?? ""}
            placeholder="Grant title, funder, or keywords"
            className={`${fieldClass} mt-1`}
          />
        </div>

        {!fixedCategory ? (
          <div>
            <label htmlFor="grant-category" className={labelClass}>
              Grant category
            </label>
            <select
              id="grant-category"
              name="category"
              defaultValue={values.category ?? ""}
              className={`${fieldClass} mt-1`}
            >
              <option value="">All categories</option>
              {GRANT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {GRANT_CATEGORY_LABELS[category]}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <div>
          <label htmlFor="grant-state" className={labelClass}>
            State
          </label>
          <select
            id="grant-state"
            name="state"
            defaultValue={values.state ?? ""}
            className={`${fieldClass} mt-1`}
          >
            <option value="">All states</option>
            {US_STATES.map((state) => (
              <option key={state.code} value={state.code}>
                {state.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="grant-coverage" className={labelClass}>
            Geographic coverage
          </label>
          <select
            id="grant-coverage"
            name="coverage"
            defaultValue={values.coverage ?? ""}
            className={`${fieldClass} mt-1`}
          >
            <option value="">All coverage</option>
            {GRANT_COVERAGE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="grant-org-type" className={labelClass}>
            Organization type
          </label>
          <select
            id="grant-org-type"
            name="orgType"
            defaultValue={values.orgType ?? ""}
            className={`${fieldClass} mt-1`}
          >
            <option value="">All organization types</option>
            {GRANT_ORGANIZATION_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="grant-amount" className={labelClass}>
            Funding amount
          </label>
          <select
            id="grant-amount"
            name="amount"
            defaultValue={values.amount ?? ""}
            className={`${fieldClass} mt-1`}
          >
            {GRANT_AMOUNT_OPTIONS.map((option) => (
              <option key={option.value || "any"} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="grant-status" className={labelClass}>
            Application status
          </label>
          <select
            id="grant-status"
            name="status"
            defaultValue={values.status ?? ""}
            className={`${fieldClass} mt-1`}
          >
            {GRANT_STATUS_FILTER_OPTIONS.map((option) => (
              <option key={option.value || "any"} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="grant-deadline" className={labelClass}>
            Deadline
          </label>
          <select
            id="grant-deadline"
            name="deadline"
            defaultValue={values.deadline ?? ""}
            className={`${fieldClass} mt-1`}
          >
            {GRANT_DEADLINE_OPTIONS.map((option) => (
              <option key={option.value || "any"} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="grant-eligibility" className={labelClass}>
            Eligibility keyword
          </label>
          <input
            id="grant-eligibility"
            name="eligibility"
            maxLength={120}
            defaultValue={values.eligibility ?? ""}
            placeholder="e.g. youth, rural, fiscal sponsor"
            className={`${fieldClass} mt-1`}
          />
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            className="h-10 w-full rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
          >
            Apply filters
          </button>
        </div>
      </div>
    </form>
  );
}
