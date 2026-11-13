import Link from "next/link";
import { Bookmark, ListChecks, LockKeyhole, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  GRANT_APPLICATION_STATUS_LABELS,
  GRANT_APPLICATION_STATUS_OPTIONS,
} from "@/lib/funding/constants";
import { formatDate } from "@/lib/format";
import type { GrantDetail } from "@/server/grants";
import {
  toggleGrantSaveAction,
  toggleGrantShortlistAction,
  updateGrantApplicationAction,
} from "@/server/actions/grants";

function dateInput(value: Date | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

const fieldClass =
  "h-10 w-full rounded-lg border border-ink-300 bg-white px-3 text-sm text-ink-900 shadow-sm outline-none transition-colors placeholder:text-ink-600/60 focus:border-green-700 focus:ring-2 focus:ring-green-700/15";
const areaClass =
  "w-full rounded-lg border border-ink-300 bg-white px-3 py-2.5 text-sm leading-relaxed text-ink-900 shadow-sm outline-none transition-colors placeholder:text-ink-600/60 focus:border-green-700 focus:ring-2 focus:ring-green-700/15";

export function GrantTrackingPanel({
  grant,
  returnTo,
  signedIn,
}: {
  grant: GrantDetail;
  returnTo: string;
  signedIn: boolean;
}) {
  if (!signedIn) {
    return (
      <section className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
        <div className="flex items-center gap-2">
          <LockKeyhole className="h-4 w-4 text-green-700" aria-hidden="true" />
          <h2 className="text-base font-semibold text-navy-900">
            Save and track this grant
          </h2>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-ink-600">
          A free account gives you a private shortlist, application statuses, personal
          deadlines, notes, and records of requested and awarded funding.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href={`/sign-in?next=${encodeURIComponent(`/funding/opportunity/${grant.slug}`)}`}
            className="inline-flex h-9 items-center rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-800"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="inline-flex h-9 items-center rounded-lg border border-ink-300 bg-white px-4 text-sm font-semibold text-navy-900 hover:border-green-700/40"
          >
            Create account
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section
      id="track"
      className="scroll-mt-24 rounded-xl border border-ink-200 bg-white p-5 shadow-card"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ListChecks className="h-4 w-4 text-green-700" aria-hidden="true" />
            <h2 className="text-base font-semibold text-navy-900">
              Your grant workspace
            </h2>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-ink-600">
            Private to your account. Organization members do not see these notes.
          </p>
        </div>
        <Link
          href="/dashboard/grants"
          className="text-xs font-semibold text-green-800 hover:underline"
        >
          Open grant workspace
        </Link>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <form action={toggleGrantSaveAction}>
          <input type="hidden" name="grantId" value={grant.id} />
          <input type="hidden" name="slug" value={grant.slug} />
          <input type="hidden" name="returnTo" value={returnTo} />
          <button
            type="submit"
            aria-pressed={grant.saved}
            className={
              grant.saved
                ? "inline-flex h-9 items-center gap-1.5 rounded-lg border border-green-700/35 bg-green-50 px-3 text-xs font-semibold text-green-900 hover:bg-green-100"
                : "inline-flex h-9 items-center gap-1.5 rounded-lg border border-ink-300 bg-white px-3 text-xs font-semibold text-navy-900 hover:border-green-700/40 hover:text-green-800"
            }
          >
            <Bookmark
              className={grant.saved ? "h-3.5 w-3.5 fill-current" : "h-3.5 w-3.5"}
              aria-hidden="true"
            />
            {grant.saved ? "Saved" : "Save grant"}
          </button>
        </form>
        <form action={toggleGrantShortlistAction}>
          <input type="hidden" name="grantId" value={grant.id} />
          <input type="hidden" name="slug" value={grant.slug} />
          <input type="hidden" name="returnTo" value={returnTo} />
          <button
            type="submit"
            aria-pressed={grant.shortlisted}
            className={
              grant.shortlisted
                ? "inline-flex h-9 items-center gap-1.5 rounded-lg border border-green-700/35 bg-green-50 px-3 text-xs font-semibold text-green-900 hover:bg-green-100"
                : "inline-flex h-9 items-center gap-1.5 rounded-lg border border-ink-300 bg-white px-3 text-xs font-semibold text-navy-900 hover:border-green-700/40 hover:text-green-800"
            }
          >
            <Star
              className={grant.shortlisted ? "h-3.5 w-3.5 fill-current" : "h-3.5 w-3.5"}
              aria-hidden="true"
            />
            {grant.shortlisted ? "On your shortlist" : "Add to shortlist"}
          </button>
        </form>
      </div>

      <div className="mt-5 border-t border-ink-100 pt-5">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-semibold text-navy-900">Application tracker</h3>
          {grant.application ? (
            <Badge variant="navy">
              {GRANT_APPLICATION_STATUS_LABELS[grant.application.status]}
            </Badge>
          ) : (
            <Badge>Not tracked yet</Badge>
          )}
        </div>
        {grant.application ? (
          <p className="mt-1 text-xs text-ink-600">
            Last updated {formatDate(grant.application.updatedAt)}
          </p>
        ) : null}

        <form action={updateGrantApplicationAction} className="mt-4 space-y-3">
          <input type="hidden" name="grantId" value={grant.id} />
          <input type="hidden" name="slug" value={grant.slug} />
          <input type="hidden" name="returnTo" value={returnTo} />

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="application-status"
                className="block text-xs font-semibold text-ink-700"
              >
                Status
              </label>
              <select
                id="application-status"
                name="status"
                defaultValue={grant.application?.status ?? "RESEARCHING"}
                className={`${fieldClass} mt-1`}
              >
                {GRANT_APPLICATION_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="application-deadline"
                className="block text-xs font-semibold text-ink-700"
              >
                Your deadline
              </label>
              <input
                id="application-deadline"
                name="personalDeadline"
                type="date"
                defaultValue={dateInput(grant.application?.personalDeadline)}
                className={`${fieldClass} mt-1`}
              />
            </div>
            <div>
              <label
                htmlFor="application-requested"
                className="block text-xs font-semibold text-ink-700"
              >
                Requested funding (USD)
              </label>
              <input
                id="application-requested"
                name="requestedAmount"
                type="number"
                min={0}
                step={1}
                defaultValue={grant.application?.requestedAmount ?? ""}
                placeholder="25000"
                className={`${fieldClass} mt-1`}
              />
            </div>
            <div>
              <label
                htmlFor="application-awarded"
                className="block text-xs font-semibold text-ink-700"
              >
                Awarded funding (USD)
              </label>
              <input
                id="application-awarded"
                name="awardedAmount"
                type="number"
                min={0}
                step={1}
                defaultValue={grant.application?.awardedAmount ?? ""}
                placeholder="0"
                className={`${fieldClass} mt-1`}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="application-notes"
              className="block text-xs font-semibold text-ink-700"
            >
              Private notes
            </label>
            <textarea
              id="application-notes"
              name="notes"
              rows={3}
              maxLength={5000}
              defaultValue={grant.application?.notes ?? ""}
              placeholder="Contacts, submission confirmation, next steps, or questions to resolve."
              className={`${areaClass} mt-1`}
            />
          </div>

          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center rounded-lg bg-green-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-green-800"
          >
            Save application
          </button>
        </form>
      </div>
    </section>
  );
}
