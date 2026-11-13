import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckSquare,
  ExternalLink,
  FileText,
  Link2,
  LockKeyhole,
  Trash2,
  Users,
} from "lucide-react";
import { ActionForm, SubmitButton } from "@/components/admin/action-form";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { Field, inputClass, selectClass, textareaClass } from "@/components/admin/form-fields";
import {
  DashboardNotice,
  DashboardPageHeader,
  DashboardPanel,
  DashboardStat,
  ProgressBar,
} from "@/components/dashboard/dashboard-ui";
import { InviteMemberForm } from "@/components/dashboard/invite-member-form";
import { OrganizationProfileForm } from "@/components/dashboard/organization-profile-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  MEMBER_ROLE_LABELS,
  ORGANIZATION_ROLE_DESCRIPTIONS,
  ORGANIZATION_ROLE_LABELS,
  ORGANIZATION_ROLES,
  type MemberRoleValue,
  type OrganizationRoleValue,
} from "@/lib/account/constants";
import { formatDate, formatEditorialDate } from "@/lib/format";
import { requireAccount } from "@/server/auth";
import {
  addOrganizationTaskAction,
  createOrganizationAction,
  deleteOrganizationResourceAction,
  deleteOrganizationTaskAction,
  inviteOrganizationMemberAction,
  cancelOrganizationInvitationAction,
  removeOrganizationMemberAction,
  shareOrganizationResourceAction,
  toggleTaskAction,
  updateOrganizationAction,
  updateOrganizationMemberRoleAction,
} from "@/server/actions/account";
import {
  getOrganizationWorkspace,
  listShareableDocuments,
} from "@/server/organizations";

export const metadata: Metadata = { title: "My organization" };

function roleBadgeVariant(role: OrganizationRoleValue): "green" | "navy" | "neutral" {
  if (role === "OWNER") return "green";
  if (role === "ADMIN") return "navy";
  return "neutral";
}

export default async function OrganizationPage({
  searchParams,
}: {
  searchParams: Promise<{
    organization?: string;
    created?: string;
    saved?: string;
    joined?: string;
    member?: string;
    invitation?: string;
    deleted?: string;
    error?: string;
  }>;
}) {
  const account = await requireAccount();
  const params = await searchParams;

  let workspace;
  try {
    workspace = await getOrganizationWorkspace(account.id, params.organization);
  } catch {
    notFound();
  }

  if (!workspace) {
    return (
      <div>
        <DashboardPageHeader
          eyebrow="My organization"
          title="Create your organization profile"
          description="A private record for your mission, formation details, team, tasks, and shared resources. Only people you invite can see it."
          actions={
            <Button href="/dashboard" variant="outline" size="sm">
              Back to overview
            </Button>
          }
        />
        <DashboardNotice
          error={params.error}
          success={params.created ? "Organization created. You are the owner." : undefined}
        />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
          <DashboardPanel
            title="Organization details"
            description="You can edit all of this later. Unknown fields can stay blank."
          >
            <OrganizationProfileForm
              action={createOrganizationAction}
              submitLabel="Create organization"
            />
          </DashboardPanel>
          <aside className="space-y-4">
            <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                <LockKeyhole className="h-4 w-4 text-green-700" aria-hidden="true" />
                Private by design
              </h2>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-700">
                No organization profile is published publicly. The EIN is optional,
                stored privately, and masked for members without owner or administrator
                access.
              </p>
            </div>
            <div className="rounded-xl border border-ink-200 bg-surface-50 p-5">
              <h2 className="text-sm font-semibold text-navy-900">What becomes available</h2>
              <ul className="mt-2 space-y-2 text-[13px] leading-relaxed text-ink-700">
                <li>Shared tasks assigned to organization members.</li>
                <li>A shared resource shelf for links and published templates.</li>
                <li>Member roles with server-enforced permissions.</li>
                <li>Organization profile and task-completion progress.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  const organization = workspace.organization;
  const isOwner = workspace.membership.role === "OWNER";
  const shareableDocuments = workspace.can.shareResources
    ? await listShareableDocuments()
    : [];

  return (
    <div>
      <DashboardPageHeader
        eyebrow="My organization"
        title={organization.name}
        description="Organization information, members, shared tasks, and resources. Access is checked against your membership on every request."
        actions={
          <>
            <Button href="/dashboard" variant="outline" size="sm">
              Back to overview
            </Button>
            <Button href="#members" variant="secondary" size="sm">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              Manage team
            </Button>
          </>
        }
      />

      <DashboardNotice
        error={params.error}
        success={
          params.created
            ? "Organization created. You are the owner."
            : params.joined
              ? "Invitation accepted. You now have access to this organization."
              : params.saved
                ? "Organization updated."
                : params.member === "updated"
                  ? "Member role updated."
                  : params.member === "removed"
                    ? "Member removed."
                    : params.invitation === "cancelled"
                      ? "Invitation cancelled."
                      : params.deleted
                        ? "Item removed."
                        : undefined
        }
      />

      {workspace.memberships.length > 1 ? (
        <div className="mb-5 rounded-xl border border-ink-200 bg-white p-3 shadow-card">
          <label htmlFor="org-switcher" className="mr-2 text-xs font-semibold text-ink-600">
            Your organizations
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            {workspace.memberships.map((membership) => (
              <Link
                key={membership.organization.id}
                href={`/dashboard/organization?organization=${membership.organization.id}`}
                className={
                  membership.organization.id === organization.id
                    ? "rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white"
                    : "rounded-lg border border-ink-200 px-3 py-1.5 text-xs font-semibold text-ink-700 hover:border-green-600/40 hover:text-green-800"
                }
              >
                {membership.organization.name}
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      <dl className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStat
          label="Your role"
          value={ORGANIZATION_ROLE_LABELS[workspace.membership.role as OrganizationRoleValue]}
          hint={ORGANIZATION_ROLE_DESCRIPTIONS[workspace.membership.role as OrganizationRoleValue]}
        />
        <DashboardStat
          label="Profile"
          value={`${workspace.progress.profile}%`}
          hint="Complete fields help the team rely on one record."
        />
        <DashboardStat
          label="Shared tasks"
          value={`${workspace.progress.tasks.percent}%`}
          hint={`${workspace.progress.tasks.completed} of ${workspace.progress.tasks.total} complete`}
        />
        <DashboardStat
          label="Team and resources"
          value={`${workspace.progress.members} / ${workspace.progress.resources}`}
          hint="Members / shared resources"
        />
      </dl>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
        <div className="space-y-6">
          <DashboardPanel
            title="Organization profile"
            description="Private information visible only to signed-in members of this organization."
            actions={
              workspace.can.edit ? (
                <span className="text-xs font-semibold text-green-800">You can edit</span>
              ) : (
                <span className="text-xs text-ink-600">Read only</span>
              )
            }
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-600">Mission</p>
                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink-700">
                  {organization.mission || "Not provided."}
                </p>
              </div>
              <dl className="space-y-2.5 text-sm">
                <div>
                  <dt className="text-xs text-ink-600">EIN</dt>
                  <dd className="font-medium text-navy-900">
                    {organization.ein ?? organization.displayEin}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-600">Website</dt>
                  <dd className="font-medium text-navy-900">
                    {organization.website ? (
                      <a
                        href={organization.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-green-800 hover:underline"
                      >
                        {organization.website}
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    ) : (
                      "Not provided"
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-600">Location</dt>
                  <dd className="font-medium text-navy-900">
                    {[organization.city, organization.state].filter(Boolean).join(", ") || "Not provided"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-600">Type and tax status</dt>
                  <dd className="font-medium text-navy-900">
                    {organization.type.replaceAll("_", " ").toLowerCase()} ·{" "}
                    {organization.taxExemptStatus.replaceAll("_", " ").toLowerCase()}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-600">Incorporated</dt>
                  <dd className="font-medium text-navy-900">
                    {organization.incorporationDate
                      ? formatEditorialDate(organization.incorporationDate)
                      : "Not provided"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-600">Size and budget</dt>
                  <dd className="font-medium text-navy-900">
                    {organization.size
                      ? organization.size.toLowerCase()
                      : "Size not provided"}
                    {" · "}
                    {organization.annualBudgetRange
                      ? organization.annualBudgetRange.replaceAll("_", " ").toLowerCase()
                      : "Budget not provided"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-600">People</dt>
                  <dd className="font-medium text-navy-900">
                    {organization.employeeCount ?? "—"} employees ·{" "}
                    {organization.volunteerCount ?? "—"} volunteers
                  </dd>
                </div>
              </dl>
            </div>

            {workspace.can.edit ? (
              <details className="mt-5 rounded-lg border border-ink-200 bg-surface-50 p-4">
                <summary className="cursor-pointer text-sm font-semibold text-navy-900">
                  Edit organization profile
                </summary>
                <div className="mt-4">
                  <OrganizationProfileForm
                    action={updateOrganizationAction}
                    organization={{
                      id: organization.id,
                      name: organization.name,
                      ein: organization.ein,
                      website: organization.website,
                      mission: organization.mission,
                      state: organization.state,
                      city: organization.city,
                      type: organization.type,
                      taxExemptStatus: organization.taxExemptStatus,
                      incorporationDate: organization.incorporationDate,
                      size: organization.size,
                      annualBudgetRange: organization.annualBudgetRange,
                      employeeCount: organization.employeeCount,
                      volunteerCount: organization.volunteerCount,
                    }}
                    submitLabel="Save organization"
                  />
                </div>
              </details>
            ) : null}
          </DashboardPanel>

          <DashboardPanel
            id="tasks"
            title="Shared tasks"
            description="Work visible to organization members. Assignments are checked against membership."
            actions={
              workspace.can.createTasks ? (
                <Badge variant="green">You can add tasks</Badge>
              ) : (
                <Badge>Read only</Badge>
              )
            }
          >
            {workspace.can.createTasks ? (
              <div className="mb-6 rounded-lg border border-ink-200 bg-surface-50 p-4">
                <h3 className="text-sm font-semibold text-navy-900">Add a shared task</h3>
                <ActionForm
                  action={addOrganizationTaskAction}
                  submitLabel="Add shared task"
                  className="mt-3 space-y-3"
                >
                  <input type="hidden" name="organizationId" value={organization.id} />
                  <Field label="Task title" htmlFor="org-task-title" required>
                    <input
                      id="org-task-title"
                      name="title"
                      required
                      minLength={2}
                      maxLength={200}
                      className={inputClass}
                      placeholder="Draft the board finance update"
                    />
                  </Field>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Assign to" htmlFor="org-task-assignee" required>
                      <select
                        id="org-task-assignee"
                        name="assigneeId"
                        defaultValue={account.id}
                        className={selectClass}
                      >
                        {workspace.members.map((membership) => (
                          <option key={membership.user.id} value={membership.user.id}>
                            {membership.user.name} ({ORGANIZATION_ROLE_LABELS[membership.role as OrganizationRoleValue]})
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Due date" htmlFor="org-task-due">
                      <input
                        id="org-task-due"
                        name="dueDate"
                        type="date"
                        className={inputClass}
                      />
                    </Field>
                  </div>
                  <Field label="Notes" htmlFor="org-task-notes">
                    <textarea
                      id="org-task-notes"
                      name="notes"
                      rows={2}
                      maxLength={2000}
                      className={textareaClass}
                      placeholder="Context, decisions needed, or links."
                    />
                  </Field>
                </ActionForm>
              </div>
            ) : null}

            {workspace.tasks.length === 0 ? (
              <p className="rounded-lg border border-dashed border-ink-300 bg-surface-50 p-5 text-sm text-ink-600">
                No shared tasks yet. {workspace.can.createTasks ? "Add the first task above." : "An authorized member can add one."}
              </p>
            ) : (
              <ul className="divide-y divide-ink-100">
                {workspace.tasks.map((task) => {
                  const complete = Boolean(task.completedAt);
                  return (
                    <li key={task.id} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-start gap-3">
                        {workspace.can.createTasks ? (
                          <form action={toggleTaskAction}>
                            <input type="hidden" name="id" value={task.id} />
                            <input
                              type="hidden"
                              name="returnTo"
                              value={`/dashboard/organization?organization=${organization.id}`}
                            />
                            <button
                              type="submit"
                              className="mt-0.5 rounded p-0.5 text-green-700 hover:text-green-900 focus-visible:outline focus-visible:outline-2"
                              aria-label={
                                complete
                                  ? `Reopen ${task.title}`
                                  : `Mark ${task.title} complete`
                              }
                            >
                              <CheckSquare className={complete ? "h-5 w-5 fill-current" : "h-5 w-5"} aria-hidden="true" />
                            </button>
                          </form>
                        ) : (
                          <CheckSquare className="mt-0.5 h-5 w-5 text-ink-300" aria-hidden="true" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className={complete ? "text-sm font-semibold text-ink-600 line-through" : "text-sm font-semibold text-navy-900"}>
                            {task.title}
                          </p>
                          <p className="mt-0.5 text-xs text-ink-600">
                            {task.assignee.name} · {complete ? "Complete" : "Open"}
                            {task.dueDate ? ` · due ${formatEditorialDate(task.dueDate)}` : ""}
                          </p>
                          {task.notes ? (
                            <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-ink-600">
                              {task.notes}
                            </p>
                          ) : null}
                        </div>
                        {workspace.can.manageTasks || task.createdById === account.id ? (
                          <form action={deleteOrganizationTaskAction}>
                            <input type="hidden" name="organizationId" value={organization.id} />
                            <input type="hidden" name="id" value={task.id} />
                            <input
                              type="hidden"
                              name="returnTo"
                              value={`/dashboard/organization?organization=${organization.id}`}
                            />
                            <ConfirmSubmit
                              variant="danger"
                              message={`Delete the shared task “${task.title}”?`}
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Delete
                            </ConfirmSubmit>
                          </form>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </DashboardPanel>

          <DashboardPanel
            id="resources"
            title="Shared resources"
            description="Links and published templates your team wants to find quickly."
          >
            {workspace.can.shareResources ? (
              <div className="mb-6 rounded-lg border border-ink-200 bg-surface-50 p-4">
                <h3 className="text-sm font-semibold text-navy-900">Share a resource</h3>
                <ActionForm
                  action={shareOrganizationResourceAction}
                  submitLabel="Share resource"
                  className="mt-3 space-y-3"
                >
                  <input type="hidden" name="organizationId" value={organization.id} />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Resource type" htmlFor="resource-kind" required>
                      <select id="resource-kind" name="kind" defaultValue="LINK" className={selectClass}>
                        <option value="LINK">External link</option>
                        <option value="DOCUMENT">Library document</option>
                      </select>
                    </Field>
                    <Field label="Title" htmlFor="resource-title" required>
                      <input
                        id="resource-title"
                        name="title"
                        required
                        minLength={2}
                        maxLength={200}
                        className={inputClass}
                        placeholder="Board finance template"
                      />
                    </Field>
                  </div>
                  <Field
                    label="Link"
                    htmlFor="resource-url"
                    hint="Required for an external link. Must start with http:// or https://."
                  >
                    <input
                      id="resource-url"
                      name="url"
                      type="url"
                      maxLength={500}
                      className={inputClass}
                      placeholder="https://example.org/resource"
                    />
                  </Field>
                  <Field
                    label="Library document"
                    htmlFor="resource-document"
                    hint="Required for a library document."
                  >
                    <select id="resource-document" name="downloadId" defaultValue="" className={selectClass}>
                      <option value="">Choose a published document</option>
                      {shareableDocuments.map((document) => (
                        <option key={document.id} value={document.id}>
                          {document.title}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Notes" htmlFor="resource-notes">
                    <textarea
                      id="resource-notes"
                      name="notes"
                      rows={2}
                      maxLength={1000}
                      className={textareaClass}
                      placeholder="Why this is useful or who should use it."
                    />
                  </Field>
                </ActionForm>
              </div>
            ) : null}

            {workspace.resources.length === 0 ? (
              <p className="rounded-lg border border-dashed border-ink-300 bg-surface-50 p-5 text-sm text-ink-600">
                No shared resources yet. {workspace.can.shareResources ? "Add a link or document above." : "An authorized member can share one."}
              </p>
            ) : (
              <ul className="divide-y divide-ink-100">
                {workspace.resources.map((resource) => (
                  <li key={resource.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-800 ring-1 ring-inset ring-green-100">
                      {resource.kind === "DOCUMENT" ? (
                        <FileText className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Link2 className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-navy-900">
                        {resource.kind === "DOCUMENT" && resource.download ? (
                          <Link
                            href={`/library/downloads/${resource.download.slug}`}
                            className="hover:text-green-800 hover:underline"
                          >
                            {resource.title}
                          </Link>
                        ) : resource.url ? (
                          <a
                            href={resource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 hover:text-green-800 hover:underline"
                          >
                            {resource.title}
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            <span className="sr-only">(opens in a new tab)</span>
                          </a>
                        ) : (
                          resource.title
                        )}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-600">
                        Shared by {resource.createdBy.name} · {formatDate(resource.createdAt)}
                      </p>
                      {resource.notes ? (
                        <p className="mt-1 text-xs leading-relaxed text-ink-600">{resource.notes}</p>
                      ) : null}
                    </div>
                    {workspace.can.manageResources || resource.createdById === account.id ? (
                      <form action={deleteOrganizationResourceAction}>
                        <input type="hidden" name="organizationId" value={organization.id} />
                        <input type="hidden" name="id" value={resource.id} />
                        <input
                          type="hidden"
                          name="returnTo"
                          value={`/dashboard/organization?organization=${organization.id}`}
                        />
                        <ConfirmSubmit
                          variant="danger"
                          message={`Remove “${resource.title}” from shared resources?`}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Remove
                        </ConfirmSubmit>
                      </form>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </DashboardPanel>
        </div>

        <aside className="space-y-5">
          <DashboardPanel title="Team" description="Members of this organization.">
            <ul className="space-y-2.5">
              {workspace.members.map((membership) => (
                <li key={membership.id} className="rounded-lg border border-ink-100 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-navy-900">
                        {membership.user.name}
                        {membership.user.id === account.id ? (
                          <span className="ml-1 text-[10px] uppercase text-green-800">You</span>
                        ) : null}
                      </p>
                      <p className="truncate text-[11px] text-ink-600">{membership.user.email}</p>
                      <p className="mt-0.5 text-[11px] text-ink-600">
                        {MEMBER_ROLE_LABELS[membership.user.memberRole as MemberRoleValue]} profile
                      </p>
                    </div>
                    <Badge variant={roleBadgeVariant(membership.role as OrganizationRoleValue)}>
                      {ORGANIZATION_ROLE_LABELS[membership.role as OrganizationRoleValue]}
                    </Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-ink-600">
                    Joined {formatDate(membership.joinedAt)}
                  </p>
                  {isOwner ? (
                    <div className="mt-2 space-y-2 border-t border-ink-100 pt-2">
                      <form action={updateOrganizationMemberRoleAction} className="flex items-center gap-2">
                        <input type="hidden" name="organizationId" value={organization.id} />
                        <input type="hidden" name="memberId" value={membership.id} />
                        <label htmlFor={`role-${membership.id}`} className="sr-only">
                          Role for {membership.user.name}
                        </label>
                        <select
                          id={`role-${membership.id}`}
                          name="role"
                          defaultValue={membership.role}
                          className={`${inputClass} h-8 text-xs`}
                        >
                          {ORGANIZATION_ROLES.map((role) => (
                            <option key={role} value={role}>
                              {ORGANIZATION_ROLE_LABELS[role]}
                            </option>
                          ))}
                        </select>
                        <SubmitButton>Save</SubmitButton>
                      </form>
                      <form action={removeOrganizationMemberAction}>
                        <input type="hidden" name="organizationId" value={organization.id} />
                        <input type="hidden" name="memberId" value={membership.id} />
                        <ConfirmSubmit
                          variant="danger"
                          message={`Remove ${membership.user.name} from ${organization.name}? They will lose access immediately.`}
                        >
                          Remove from organization
                        </ConfirmSubmit>
                      </form>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] leading-relaxed text-ink-600">
              An organization must keep at least one owner. Only owners can change roles
              or remove members.
            </p>
          </DashboardPanel>

          <DashboardPanel
            id="members"
            title="Invite a member"
            description="Invitations expire after seven days and work once."
          >
            {workspace.can.inviteMembers ? (
              <InviteMemberForm
                action={inviteOrganizationMemberAction}
                organizationId={organization.id}
              />
            ) : (
              <p className="text-sm leading-relaxed text-ink-600">
                Your role can view the team but cannot invite or manage members.
              </p>
            )}

            {workspace.can.inviteMembers && workspace.invitations.length > 0 ? (
              <div className="mt-5 border-t border-ink-100 pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-600">
                  Pending invitations
                </h3>
                <ul className="mt-2 space-y-2">
                  {workspace.invitations.map((invitation) => (
                    <li key={invitation.id} className="rounded-lg border border-ink-100 p-2.5">
                      <p className="truncate text-xs font-semibold text-navy-900">{invitation.email}</p>
                      <p className="text-[11px] text-ink-600">
                        {ORGANIZATION_ROLE_LABELS[invitation.role as OrganizationRoleValue]} · expires{" "}
                        {formatDate(invitation.expiresAt)}
                      </p>
                      <form action={cancelOrganizationInvitationAction} className="mt-1.5">
                        <input type="hidden" name="organizationId" value={organization.id} />
                        <input type="hidden" name="invitationId" value={invitation.id} />
                        <SubmitButton variant="danger">Cancel invitation</SubmitButton>
                      </form>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </DashboardPanel>

          <DashboardPanel title="Progress" description="Derived from the profile and shared work.">
            <div className="space-y-4">
              <ProgressBar value={workspace.progress.profile} label="Profile completeness" />
              <ProgressBar value={workspace.progress.tasks.percent} label="Shared task completion" />
              <div className="flex items-center justify-between border-t border-ink-100 pt-3 text-xs">
                <span className="text-ink-600">Members</span>
                <span className="font-semibold tabular-nums text-navy-900">{workspace.progress.members}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-ink-600">Shared resources</span>
                <span className="font-semibold tabular-nums text-navy-900">{workspace.progress.resources}</span>
              </div>
            </div>
          </DashboardPanel>
        </aside>
      </div>
    </div>
  );
}

