import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Archive,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { ActionForm, SubmitButton } from "@/components/admin/action-form";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { GrantForm } from "@/components/admin/grant-form";
import { Notice } from "@/components/admin/notice";
import { AdminPageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/format";
import { can } from "@/lib/permissions";
import { safeAdminPath } from "@/server/action-utils";
import { requireAdmin } from "@/server/auth";
import {
  archiveGrantAction,
  clearGrantFlagAction,
  flagGrantAction,
  updateGrantAction,
  verifyGrantAction,
} from "@/server/actions/grants";
import { getGrantForAdmin } from "@/server/grants";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{
  saved?: string;
  error?: string;
  returnTo?: string;
}>;

export const metadata = { title: "Edit grant" };

export default async function EditGrantPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const user = await requireAdmin();
  if (!can(user.role, "grants.manage")) redirect("/admin");
  const { id } = await params;
  const query = await searchParams;
  const grant = await getGrantForAdmin(user, id);
  if (!grant) notFound();

  const returnTo = safeAdminPath(query.returnTo, `/admin/grants/${grant.id}`);
  const isArchived = grant.status === "ARCHIVED";

  return (
    <div>
      <AdminPageHeader
        eyebrow="Funding"
        title={grant.title}
        description={`${grant.fundingOrganization} · ${grant.states.map((state) => state.stateCode).join(", ") || "National or unspecified coverage"}`}
        actions={
          <>
            <Button href={returnTo} variant="outline" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to directory
            </Button>
            <Button
              href={`/funding/opportunity/${grant.slug}`}
              variant="outline"
              size="sm"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              View public page
            </Button>
          </>
        }
      />

      <Notice
        error={query.error}
        success={query.saved ? "Grant listing updated." : undefined}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
        <ActionForm
          action={updateGrantAction}
          submitLabel="Save grant listing"
          className="space-y-5"
          footer={
            <Link
              href={returnTo}
              className="text-sm font-semibold text-ink-600 hover:text-navy-900"
            >
              Cancel
            </Link>
          }
        >
          <input type="hidden" name="grantId" value={grant.id} />
          <GrantForm grant={grant} />
        </ActionForm>

        <aside className="space-y-4 xl:sticky xl:top-24">
          <section className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
            <h2 className="text-base font-semibold text-navy-900">Verification</h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {grant.verified ? (
                <Badge variant="green">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  Verified
                </Badge>
              ) : (
                <Badge variant="warning">Unverified</Badge>
              )}
              {grant.lastVerifiedAt ? (
                <span className="text-xs text-ink-600">
                  Last checked {formatDateTime(grant.lastVerifiedAt)}
                </span>
              ) : (
                <span className="text-xs text-ink-600">No verification date</span>
              )}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink-600">
              Use this quick action only after confirming the listing against the official
              source. Verifying records today as the last-checked date and clears any
              review flag.
            </p>
            <form action={verifyGrantAction} className="mt-3">
              <input type="hidden" name="grantId" value={grant.id} />
              <input type="hidden" name="returnTo" value={returnTo} />
              <input
                type="hidden"
                name="verified"
                value={grant.verified ? "false" : "true"}
              />
              <ConfirmSubmit
                variant={grant.verified ? "quiet" : "danger"}
                message={
                  grant.verified
                    ? "Remove verification from this listing?"
                    : "Confirm that you checked the official source and want to mark this listing verified today?"
                }
              >
                {grant.verified ? "Remove verification" : "Mark verified today"}
              </ConfirmSubmit>
            </form>
          </section>

          <section
            className={
              grant.needsReview
                ? "rounded-xl border border-amber-300 bg-amber-50 p-5"
                : "rounded-xl border border-ink-200 bg-white p-5 shadow-card"
            }
          >
            <h2 className="flex items-center gap-2 text-base font-semibold text-navy-900">
              {grant.needsReview ? (
                <AlertTriangle className="h-4 w-4 text-warning" aria-hidden="true" />
              ) : null}
              Information review
            </h2>
            {grant.needsReview ? (
              <>
                <p className="mt-2 text-xs font-semibold text-amber-900">
                  This listing is withheld from the public directory until the flag is
                  cleared.
                </p>
                {grant.reviewNote ? (
                  <p className="mt-2 rounded-lg border border-amber-200 bg-white/70 p-3 text-xs leading-relaxed text-ink-700">
                    {grant.reviewNote}
                  </p>
                ) : null}
                {grant.flaggedAt ? (
                  <p className="mt-2 text-[11px] text-amber-800">
                    Flagged {formatDateTime(grant.flaggedAt)}
                  </p>
                ) : null}
                <form action={clearGrantFlagAction} className="mt-3">
                  <input type="hidden" name="grantId" value={grant.id} />
                  <input type="hidden" name="returnTo" value={returnTo} />
                  <SubmitButton variant="quiet" pendingLabel="Clearing…">
                    Clear review flag
                  </SubmitButton>
                </form>
                <form
                  action={flagGrantAction}
                  className="mt-4 space-y-2 border-t border-amber-200 pt-4"
                >
                  <input type="hidden" name="grantId" value={grant.id} />
                  <input type="hidden" name="returnTo" value={returnTo} />
                  <label
                    htmlFor="flag-note"
                    className="block text-xs font-semibold text-ink-700"
                  >
                    Update the review note
                  </label>
                  <textarea
                    id="flag-note"
                    name="note"
                    required
                    minLength={5}
                    maxLength={2000}
                    rows={3}
                    defaultValue={grant.reviewNote ?? ""}
                    className="w-full rounded-lg border border-ink-300 bg-white px-3 py-2 text-xs leading-relaxed text-ink-900"
                    placeholder="What is incorrect or unconfirmed?"
                  />
                  <SubmitButton variant="quiet" pendingLabel="Updating…">
                    Update flag
                  </SubmitButton>
                </form>
              </>
            ) : (
              <>
                <p className="mt-2 text-xs leading-relaxed text-ink-600">
                  Flag this record if a deadline, amount, eligibility rule, or link is
                  wrong or unconfirmed. A flagged record is hidden from public search
                  until an administrator clears the flag.
                </p>
                <form action={flagGrantAction} className="mt-3 space-y-2">
                  <input type="hidden" name="grantId" value={grant.id} />
                  <input type="hidden" name="returnTo" value={returnTo} />
                  <label
                    htmlFor="flag-note"
                    className="block text-xs font-semibold text-ink-700"
                  >
                    What needs to be checked?
                  </label>
                  <textarea
                    id="flag-note"
                    name="note"
                    required
                    minLength={5}
                    maxLength={2000}
                    rows={3}
                    className="w-full rounded-lg border border-ink-300 bg-white px-3 py-2 text-xs leading-relaxed text-ink-900"
                    placeholder="The funder updated its deadline and the record no longer matches."
                  />
                  <SubmitButton variant="danger" pendingLabel="Flagging…">
                    Flag incorrect information
                  </SubmitButton>
                </form>
              </>
            )}
          </section>

          <section className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
            <h2 className="flex items-center gap-2 text-base font-semibold text-navy-900">
              <Archive className="h-4 w-4" aria-hidden="true" />
              Archive
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-ink-600">
              Archiving removes a record from the public directory while retaining it for
              administrative history. Use it when a cycle ends and the opportunity should
              no longer be discoverable.
            </p>
            <form action={archiveGrantAction} className="mt-3">
              <input type="hidden" name="grantId" value={grant.id} />
              <input type="hidden" name="returnTo" value={returnTo} />
              <input
                type="hidden"
                name="archived"
                value={isArchived ? "false" : "true"}
              />
              <ConfirmSubmit
                variant={isArchived ? "quiet" : "danger"}
                message={
                  isArchived
                    ? "Restore this listing to the public directory?"
                    : "Archive this listing? It will disappear from public search and detail pages."
                }
              >
                {isArchived ? "Restore listing" : "Archive listing"}
              </ConfirmSubmit>
            </form>
            {isArchived && grant.archivedAt ? (
              <p className="mt-2 text-[11px] text-ink-600">
                Archived {formatDateTime(grant.archivedAt)}
              </p>
            ) : null}
          </section>

          <section className="rounded-xl border border-ink-200 bg-surface-50 p-4 text-xs leading-relaxed text-ink-600">
            <p className="font-semibold text-ink-900">Record details</p>
            <p className="mt-1">Created {formatDateTime(grant.createdAt)}</p>
            <p>Last updated {formatDateTime(grant.updatedAt)}</p>
            <p className="mt-2 break-all">Slug: {grant.slug}</p>
            <a
              href={grant.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 font-semibold text-green-800 hover:underline"
            >
              Open official source
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </section>
        </aside>
      </div>
    </div>
  );
}
