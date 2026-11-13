import type { Metadata } from "next";
import Link from "next/link";
import { Building2, ExternalLink, ImagePlus, ShieldCheck } from "lucide-react";
import { ActionForm } from "@/components/admin/action-form";
import {
  Field,
  inputClass,
  selectClass,
  textareaClass,
} from "@/components/admin/form-fields";
import {
  DashboardEmpty,
  DashboardNotice,
  DashboardPageHeader,
  DashboardPanel,
} from "@/components/dashboard/dashboard-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DIRECTORY_SIZE_OPTIONS,
  ORGANIZATION_CATEGORY_OPTIONS,
  PUBLIC_TAX_STATUS_OPTIONS,
  SERVICE_TYPE_OPTIONS,
} from "@/lib/directory/constants";
import { US_STATES } from "@/lib/states";
import { getCurrentAccount } from "@/server/auth";
import {
  getDirectoryForOrganization,
  listDirectoryOrganizations,
} from "@/server/directory";
import { saveDirectoryProfileAction } from "@/server/actions/directory";

export const metadata: Metadata = { title: "Public directory profile" };

export default async function DashboardDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ organization?: string; error?: string }>;
}) {
  const account = await getCurrentAccount();
  if (!account) return null;
  const params = await searchParams;
  const organizations = await listDirectoryOrganizations(account.id);

  if (organizations.length === 0) {
    return (
      <div>
        <DashboardPageHeader
          eyebrow="Public directory"
          title="Publish a nonprofit profile"
          description="Create or join an organization workspace first. The public directory only accepts profiles managed by an organization owner or administrator."
        />
        <DashboardEmpty
          title="No organization workspace yet"
          description="Your public profile is managed from an organization workspace. Create one or ask an owner to invite you."
          action={<Button href="/dashboard/organization">Open my organization</Button>}
        />
      </div>
    );
  }

  const selected =
    organizations.find((entry) => entry.organization.id === params.organization) ??
    organizations[0];
  const canEdit = selected.canEdit;

  const workspace = await getDirectoryForOrganization(
    account.id,
    selected.organization.id,
  );
  const profile = workspace.publicProfile;

  const serviceTypes = profile?.serviceTypes
    ? profile.serviceTypes.split(",").filter(Boolean)
    : [];
  const currentOrg = selected.organization;

  return (
    <div>
      <DashboardPageHeader
        eyebrow="Public directory"
        title="A public profile you control"
        description="Publish only the information you choose. EINs, budgets, employee counts, internal notes, and membership records are never included in the directory."
        actions={
          profile?.published ? (
            <Button href={`/directory/${profile.slug}`} variant="outline">
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              View public profile
            </Button>
          ) : undefined
        }
      />

      <DashboardNotice error={params.error} />

      {organizations.length > 1 ? (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-600">
            Organization
          </span>
          {organizations.map((entry) => (
            <Link
              key={entry.organization.id}
              href={`/dashboard/directory?organization=${entry.organization.id}`}
              className={
                entry.organization.id === selected.organization.id
                  ? "rounded-full bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white"
                  : "rounded-full border border-ink-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-700 hover:border-green-600/40"
              }
            >
              {entry.organization.name}
            </Link>
          ))}
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
        <div className="space-y-6">
          <DashboardPanel
            title={profile ? "Edit public profile" : "Create public profile"}
            description={
              canEdit
                ? "The form below contains only public directory fields. Saving a draft does not make it visible."
                : "Only an organization owner or administrator can edit this profile."
            }
          >
            {!canEdit ? (
              <div className="rounded-lg border border-ink-200 bg-surface-50 p-4 text-sm leading-relaxed text-ink-700">
                <p className="font-semibold text-navy-900">Read-only access</p>
                <p className="mt-1">
                  You can view this organization&apos;s membership, but your role does not allow
                  editing its public directory profile. Ask an owner or administrator to make
                  the change.
                </p>
                {profile?.published ? (
                  <Button
                    href={`/directory/${profile.slug}`}
                    variant="outline"
                    size="sm"
                    className="mt-3"
                  >
                    View published profile
                  </Button>
                ) : null}
              </div>
            ) : (
              <ActionForm
                action={saveDirectoryProfileAction}
                submitLabel={profile?.published ? "Save public profile" : "Save profile"}
                className="space-y-5"
              >
                <input type="hidden" name="organizationId" value={currentOrg.id} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Public organization name" htmlFor="directory-name" required>
                    <input
                      id="directory-name"
                      name="name"
                      required
                      maxLength={120}
                      defaultValue={profile?.name ?? currentOrg.name}
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Directory category" htmlFor="directory-category" required>
                    <select
                      id="directory-category"
                      name="category"
                      required
                      defaultValue={profile?.category ?? "HUMAN_SERVICES"}
                      className={selectClass}
                    >
                      {ORGANIZATION_CATEGORY_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <Field
                  label="Mission statement"
                  htmlFor="directory-mission"
                  required
                  hint="This is public. Keep private program details out of the mission."
                >
                  <textarea
                    id="directory-mission"
                    name="mission"
                    rows={5}
                    required
                    minLength={20}
                    maxLength={2000}
                    defaultValue={profile?.mission ?? ""}
                    className={textareaClass}
                    placeholder="What does the organization do, for whom, and why?"
                  />
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Website" htmlFor="directory-website">
                    <input
                      id="directory-website"
                      name="website"
                      type="url"
                      maxLength={300}
                      defaultValue={profile?.website ?? ""}
                      className={inputClass}
                      placeholder="https://example.org"
                    />
                  </Field>
                  <Field label="City" htmlFor="directory-city">
                    <input
                      id="directory-city"
                      name="city"
                      maxLength={100}
                      defaultValue={profile?.city ?? ""}
                      className={inputClass}
                    />
                  </Field>
                  <Field label="State" htmlFor="directory-state" required>
                    <select
                      id="directory-state"
                      name="state"
                      required
                      defaultValue={profile?.state ?? currentOrg.state}
                      className={selectClass}
                    >
                      {US_STATES.map((state) => (
                        <option key={state.code} value={state.code}>
                          {state.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field
                    label="Organization size"
                    htmlFor="directory-size"
                    hint="Optional and shown only when you choose a size."
                  >
                    <select
                      id="directory-size"
                      name="size"
                      defaultValue={profile?.size ?? ""}
                      className={selectClass}
                    >
                      <option value="">Do not show a size</option>
                      {DIRECTORY_SIZE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <fieldset>
                  <legend className="text-sm font-semibold text-navy-900">Service types</legend>
                  <p className="mt-1 text-xs leading-relaxed text-ink-600">
                    Choose up to four that describe the work. These are searchable.
                  </p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {SERVICE_TYPE_OPTIONS.map((option) => (
                      <label
                        key={option.value}
                        className="flex items-center gap-2 rounded-lg border border-ink-200 px-3 py-2 text-sm text-ink-700"
                      >
                        <input
                          type="checkbox"
                          name="serviceTypes"
                          value={option.value}
                          defaultChecked={serviceTypes.includes(option.value)}
                          className="h-4 w-4 rounded border-ink-300"
                        />
                        {option.label}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="rounded-lg border border-ink-200 bg-surface-50 p-4">
                  <h3 className="text-sm font-semibold text-navy-900">Public contact</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-600">
                    Use an organizational inbox or phone line, not a personal home address.
                    Add at least one method before publishing.
                  </p>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <Field label="Public email" htmlFor="directory-email">
                      <input
                        id="directory-email"
                        name="publicEmail"
                        type="email"
                        maxLength={200}
                        defaultValue={profile?.publicEmail ?? ""}
                        className={inputClass}
                        placeholder="hello@example.org"
                      />
                    </Field>
                    <Field label="Public phone" htmlFor="directory-phone">
                      <input
                        id="directory-phone"
                        name="publicPhone"
                        type="tel"
                        maxLength={40}
                        defaultValue={profile?.publicPhone ?? ""}
                        className={inputClass}
                      />
                    </Field>
                  </div>
                </div>

                <div className="rounded-lg border border-ink-200 bg-surface-50 p-4">
                  <h3 className="text-sm font-semibold text-navy-900">Social media</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-600">
                    Optional public profile links. Leave a field blank to keep it off the directory.
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {[
                      { name: "facebookUrl", label: "Facebook", id: "facebook" },
                      { name: "instagramUrl", label: "Instagram", id: "instagram" },
                      { name: "linkedinUrl", label: "LinkedIn", id: "linkedin" },
                      { name: "xUrl", label: "X", id: "x" },
                      { name: "youtubeUrl", label: "YouTube", id: "youtube" },
                    ].map((social) => (
                      <Field key={social.name} label={social.label} htmlFor={`directory-${social.id}`}>
                        <input
                          id={`directory-${social.id}`}
                          name={social.name}
                          type="url"
                          maxLength={300}
                          defaultValue={
                            profile
                              ? (profile[
                                  social.name as keyof typeof profile
                                ] as string | null) ?? ""
                              : ""
                          }
                          className={inputClass}
                          placeholder="https://"
                        />
                      </Field>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border border-ink-200 bg-surface-50 p-4">
                  <h3 className="text-sm font-semibold text-navy-900">Tax-exempt disclosure</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-600">
                    Disclosure is optional. The directory never publishes an EIN or financial
                    information. Only the status you choose is shown.
                  </p>
                  <label className="mt-3 flex items-start gap-2 text-sm text-ink-700">
                    <input
                      type="checkbox"
                      name="showTaxStatus"
                      defaultChecked={profile?.showTaxStatus ?? false}
                      className="mt-0.5 h-4 w-4 rounded border-ink-300"
                    />
                    <span>Show a publicly disclosed tax-exempt status on my profile</span>
                  </label>
                  <div className="mt-3">
                    <Field label="Status to disclose" htmlFor="directory-tax-status">
                      <select
                        id="directory-tax-status"
                        name="taxStatus"
                        defaultValue={profile?.taxStatus ?? ""}
                        className={selectClass}
                      >
                        <option value="">Do not disclose</option>
                        {PUBLIC_TAX_STATUS_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>
                </div>

                <div className="rounded-lg border border-ink-200 bg-white p-4">
                  <h3 className="text-sm font-semibold text-navy-900">Logo</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-600">
                    Optional JPG, PNG, WebP, or GIF up to 10 MB. Use an image you have permission
                    to publish.
                  </p>
                  {profile?.logoMediaId ? (
                    <div className="mt-3 flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/api/directory/${profile.slug}/logo`}
                        alt={`${profile.name} logo`}
                        loading="lazy"
                        decoding="async"
                        className="h-16 w-16 rounded-lg border border-ink-200 bg-white object-contain"
                      />
                      <label className="flex items-center gap-2 text-xs text-ink-700">
                        <input
                          type="checkbox"
                          name="removeLogo"
                          className="h-4 w-4 rounded border-ink-300"
                        />
                        Remove the current logo
                      </label>
                    </div>
                  ) : null}
                  <label className="mt-3 flex items-center gap-2 text-sm font-semibold text-green-800">
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    Upload a logo
                  </label>
                  <input
                    type="file"
                    name="logo"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="mt-2 block w-full rounded-lg border border-ink-300 bg-white px-3 py-2 text-sm text-ink-700 file:mr-3 file:rounded-md file:border-0 file:bg-green-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-green-800"
                  />
                </div>

                <div className="rounded-lg border border-green-200 bg-green-50/60 p-4">
                  <label className="flex items-start gap-2 text-sm text-ink-800">
                    <input
                      type="checkbox"
                      name="published"
                      defaultChecked={profile?.published ?? false}
                      className="mt-0.5 h-4 w-4 rounded border-green-300"
                    />
                    <span>
                      <span className="font-semibold text-green-900">Publish this profile in the public directory</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-ink-700">
                        Publishing makes these fields publicly searchable. Uncheck to return the
                        profile to a private draft. Private organization records are unaffected.
                      </span>
                    </span>
                  </label>
                  <p className="mt-2 text-xs text-ink-600">
                    A published profile requires a mission, city, category, and at least one public
                    contact method.
                  </p>
                </div>

                {profile?.published ? (
                  <p className="text-xs text-ink-600">
                    Public URL:{" "}
                    <Link href={`/directory/${profile.slug}`} className="font-semibold text-green-800 hover:underline">
                      /directory/{profile.slug}
                    </Link>
                  </p>
                ) : null}
              </ActionForm>
            )}
          </DashboardPanel>
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-navy-900">
              <ShieldCheck className="h-4 w-4 text-green-700" aria-hidden="true" />
              What stays private
            </h2>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink-700">
              <li>EIN and tax identification details</li>
              <li>Annual budget, employee count, and volunteer count</li>
              <li>Incorporation date and internal compliance records</li>
              <li>Member names, invitations, tasks, and shared files</li>
              <li>Your account email and organization memberships</li>
            </ul>
            <p className="mt-3 border-t border-ink-100 pt-3 text-[11px] leading-relaxed text-ink-600">
              The public profile is a separate record. Editing it does not change private
              organization data, and removing a profile does not delete the organization.
            </p>
          </div>

          <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-navy-900">
              <Building2 className="h-4 w-4 text-green-700" aria-hidden="true" />
              Profile status
            </h2>
            <div className="mt-3">
              {profile?.published ? (
                <Badge variant="green">Published</Badge>
              ) : (
                <Badge variant="neutral">Not published</Badge>
              )}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink-600">
              {profile?.published
                ? "This profile is visible to anyone and may appear in search engines."
                : "Only organization members with the appropriate role can see this draft status."}
            </p>
          </div>

          <div className="rounded-xl border border-green-200 bg-green-50/60 p-5">
            <h2 className="text-sm font-semibold text-green-900">Meet other organizations</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-700">
              Browse public profiles or join the moderated community to ask a question.
            </p>
            <Button href="/directory" variant="secondary" size="sm" className="mt-3">
              Browse the directory
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
