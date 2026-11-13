import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  Bookmark,
  Building2,
  CheckSquare,
  FileText,
  GraduationCap,
  Map,
  Plus,
} from "lucide-react";
import {
  DashboardEmpty,
  DashboardNotice,
  DashboardPageHeader,
  DashboardPanel,
  DashboardStat,
  ProgressBar,
} from "@/components/dashboard/dashboard-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MEMBER_ROLE_LABELS } from "@/lib/account/constants";
import { formatDate, formatEditorialDate } from "@/lib/format";
import { getAccountOverview } from "@/server/account";
import { getOrganizationWorkspace } from "@/server/organizations";
import { requireAccount } from "@/server/auth";

export const metadata: Metadata = { title: "Overview" };

export default async function DashboardOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ verified?: string; reset?: string }>;
}) {
  const account = await requireAccount();
  const params = await searchParams;
  const overview = await getAccountOverview(account.id);
  const workspace = overview.membership
    ? await getOrganizationWorkspace(account.id, overview.membership.organization.id)
    : null;
  const firstName = account.name.split(/\s+/)[0] || account.name;
  const now = new Date();

  return (
    <div>
      <DashboardPageHeader
        eyebrow="Overview"
        title={`Welcome, ${firstName}`}
        description="A live summary of your organization, saved resources, tasks, reminders, and progress. Nothing here is sample data."
        actions={
          <>
            <Button href="/tools" variant="outline" size="sm">
              Browse tools
            </Button>
            <Button href="/library" size="sm">
              Open the library
            </Button>
          </>
        }
      />

      <DashboardNotice
        success={
          params.verified
            ? "Email verified. Your account is ready to use."
            : params.reset
              ? "Password reset. Sign in with your new password if you are not already signed in."
              : undefined
        }
      />

      <div className="mb-6 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl border border-ink-200 bg-white px-4 py-3 shadow-card sm:flex sm:flex-wrap">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-50 text-green-800 ring-1 ring-inset ring-green-100">
          <Building2 className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-navy-900">
            {overview.membership
              ? overview.membership.organization.name
              : "No organization yet"}
          </p>
          <p className="text-xs text-ink-600">
            {overview.membership
              ? `${MEMBER_ROLE_LABELS[account.memberRole]} profile · ${overview.membership.role.toLowerCase()} organization role`
              : "Create an organization profile to unlock shared tasks and resources."}
          </p>
        </div>
        <Button
          href="/dashboard/organization"
          variant="outline"
          size="sm"
          className="col-span-2 w-full sm:ml-auto sm:w-auto"
        >
          {overview.membership ? "Open organization" : "Create organization"}
        </Button>
      </div>

      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStat
          label="Open tasks"
          value={overview.openTaskCount}
          hint={
            overview.overdueTaskCount > 0
              ? `${overview.overdueTaskCount} overdue`
              : "Personal and organization work"
          }
          href="/dashboard/tasks"
        />
        <DashboardStat
          label="Reminders due soon"
          value={overview.upcomingReminderCount}
          hint={
            overview.overdueReminderCount > 0
              ? `${overview.overdueReminderCount} past due`
              : "Next 30 days"
          }
          href="/dashboard/reminders"
        />
        <DashboardStat
          label="Saved resources"
          value={overview.bookmarkCount + overview.savedDocumentCount}
          hint={`${overview.bookmarkCount} articles · ${overview.savedDocumentCount} documents`}
          href="/dashboard/saved-articles"
        />
        <DashboardStat
          label="Roadmap progress"
          value={`${overview.roadmapProgress.percent}%`}
          hint={`${overview.roadmapProgress.completed} of ${overview.roadmapProgress.total} steps`}
          href="/dashboard/roadmap"
        />
      </dl>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <DashboardPanel
          title="Your next work"
          description="Open personal and assigned organization tasks."
          actions={
            <Link href="/dashboard/tasks" className="text-xs font-semibold text-green-800 hover:underline">
              All tasks
            </Link>
          }
        >
          {overview.openTasks.length === 0 ? (
            <DashboardEmpty
              title="No open tasks"
              description="Add a personal task or create a shared task inside your organization."
              action={
                <Button href="/dashboard/tasks" size="sm">
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add a task
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-ink-100">
              {overview.openTasks.map((task) => {
                const overdue = task.dueDate && task.dueDate < now;
                return (
                  <li key={task.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                    <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-navy-900">{task.title}</p>
                      <p className="mt-0.5 text-xs text-ink-600">
                        {task.organization?.name ?? "Personal"}
                        {task.dueDate ? ` · due ${formatEditorialDate(task.dueDate)}` : ""}
                      </p>
                    </div>
                    {overdue ? <Badge variant="warning">Overdue</Badge> : null}
                  </li>
                );
              })}
            </ul>
          )}
        </DashboardPanel>

        <DashboardPanel
          title="Roadmap and learning"
          description="Private progress you control."
        >
          <div className="space-y-5">
            <ProgressBar
              value={overview.roadmapProgress.percent}
              label="Startup roadmap"
            />
            <ProgressBar
              value={overview.learningProgress.percent}
              label="Knowledge-center guides completed"
            />
            <div className="flex flex-wrap gap-2 border-t border-ink-100 pt-4">
              <Button href="/dashboard/roadmap" variant="outline" size="sm">
                <Map className="h-3.5 w-3.5" aria-hidden="true" />
                Update roadmap
              </Button>
              <Button href="/dashboard/learning" variant="ghost" size="sm">
                <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                Learning progress
              </Button>
            </div>
          </div>
        </DashboardPanel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <DashboardPanel
          title="Organization snapshot"
          description={
            workspace
              ? "Private information visible only to verified members."
              : "Create an organization to manage members and shared work."
          }
          actions={
            workspace ? (
              <Link href="/dashboard/organization" className="text-xs font-semibold text-green-800 hover:underline">
                Open workspace
              </Link>
            ) : undefined
          }
        >
          {!workspace ? (
            <DashboardEmpty
              title="No organization profile"
              description="Create a private organization profile, become its owner, and invite colleagues when you are ready."
              action={<Button href="/dashboard/organization" size="sm">Create organization</Button>}
            />
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="green">{workspace.membership.role}</Badge>
                <Badge>{workspace.organization.state}</Badge>
                <Badge>{workspace.progress.members} member(s)</Badge>
              </div>
              <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-ink-600">Profile completeness</dt>
                  <dd className="mt-1">
                    <ProgressBar value={workspace.progress.profile} label="Organization profile" />
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-600">Shared task completion</dt>
                  <dd className="mt-1">
                    <ProgressBar value={workspace.progress.tasks.percent} label="Shared tasks" />
                  </dd>
                </div>
              </dl>
              <p className="text-xs leading-relaxed text-ink-600">
                {workspace.progress.tasks.completed} of {workspace.progress.tasks.total} shared
                tasks complete · {workspace.progress.resources} shared resource(s).
              </p>
            </div>
          )}
        </DashboardPanel>

        <DashboardPanel
          title="Recent saves"
          description="Articles and documents you kept for later."
          actions={
            <Link href="/dashboard/saved-articles" className="text-xs font-semibold text-green-800 hover:underline">
              All saved
            </Link>
          }
        >
          {overview.bookmarks.length === 0 && overview.recentSavedDocuments.length === 0 ? (
            <DashboardEmpty
              title="Nothing saved yet"
              description="Use “Save article” on a guide or “Save document” in the document library."
              action={<Button href="/library" size="sm">Browse the library</Button>}
            />
          ) : (
            <ul className="divide-y divide-ink-100">
              {overview.bookmarks.map((bookmark) => (
                <li key={bookmark.content.slug} className="py-3 first:pt-0">
                  <Link
                    href={`/library/${bookmark.content.slug}`}
                    className="flex items-start gap-2 text-sm font-semibold text-navy-900 hover:text-green-800"
                  >
                    <Bookmark className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                    {bookmark.content.title}
                  </Link>
                  <p className="ml-6 mt-0.5 text-xs text-ink-600">
                    {bookmark.content.category?.name ?? "Knowledge center"}
                  </p>
                </li>
              ))}
              {overview.recentSavedDocuments.map((document) => (
                <li key={document.slug} className="py-3">
                  <Link
                    href={`/library/downloads/${document.slug}`}
                    className="flex items-start gap-2 text-sm font-semibold text-navy-900 hover:text-green-800"
                  >
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                    {document.title}
                  </Link>
                  <p className="ml-6 mt-0.5 text-xs text-ink-600">Document template</p>
                </li>
              ))}
            </ul>
          )}
        </DashboardPanel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <DashboardPanel
          title="Upcoming reminders"
          description="Reminders you created. They are not a determination of legal deadlines."
          actions={
            <Link href="/dashboard/reminders" className="text-xs font-semibold text-green-800 hover:underline">
              Manage reminders
            </Link>
          }
        >
          {overview.reminders.length === 0 ? (
            <DashboardEmpty
              title="No reminders"
              description="Add your own dates for filings, renewals, board meetings, or internal deadlines."
              action={<Button href="/dashboard/reminders" size="sm">Add reminder</Button>}
            />
          ) : (
            <ul className="divide-y divide-ink-100">
              {overview.reminders.map((reminder) => (
                <li key={reminder.id} className="flex items-start gap-3 py-3 first:pt-0">
                  <Bell className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className={reminder.completedAt ? "text-sm font-semibold text-ink-600 line-through" : "text-sm font-semibold text-navy-900"}>
                      {reminder.title}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-600">
                      Due {formatDate(reminder.dueDate)}
                    </p>
                  </div>
                  {!reminder.completedAt && reminder.dueDate < now ? (
                    <Badge variant="warning">Past due</Badge>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </DashboardPanel>

        <DashboardPanel title="Quick links" description="Continue where you left off.">
          <div className="grid gap-2 sm:grid-cols-2">
            {[
              { href: "/dashboard/tasks", label: "My tasks", icon: CheckSquare },
              { href: "/dashboard/calculators", label: "Pinned calculators", icon: Map },
              { href: "/dashboard/saved-documents", label: "Saved documents", icon: FileText },
              { href: "/dashboard/settings", label: "Account settings", icon: Building2 },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center justify-between rounded-lg border border-ink-200 px-3 py-2.5 text-sm font-semibold text-navy-900 hover:border-green-600/40 hover:bg-green-50"
                >
                  <span className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-green-700" aria-hidden="true" />
                    {item.label}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              );
            })}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-ink-600">
            {overview.savedCalculatorCount} calculator(s) pinned. Pinning stores only the
            tool, never the numbers you enter.
          </p>
        </DashboardPanel>
      </div>
    </div>
  );
}
