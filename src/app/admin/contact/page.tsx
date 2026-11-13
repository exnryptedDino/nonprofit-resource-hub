import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Mail } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAdmin } from "@/server/auth";
import { listContactSubmissions } from "@/server/contact";
import { markContactHandledAction } from "@/server/actions/contact";

export const metadata: Metadata = { title: "Contact inquiries" };

export default async function ContactInquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ handled?: string; error?: string }>;
}) {
  const user = await requireAdmin();
  if (!can(user.role, "users.manage")) redirect("/admin");
  const submissions = await listContactSubmissions(user);
  const query = await searchParams;

  return (
    <div>
      <AdminPageHeader
        eyebrow="Public correspondence"
        title="Contact inquiries"
        description="Messages submitted through the public contact form, newest unhandled first. The form stores the inquiry before attempting email notification, so a provider outage does not discard it."
      />

      {query.error ? (
        <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          {query.error}
        </p>
      ) : null}
      {query.handled ? (
        <p role="status" className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-900">
          Inquiry marked as handled.
        </p>
      ) : null}

      {submissions.length === 0 ? (
        <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
          <EmptyState
            title="No contact inquiries yet"
            description="Messages from the public contact form will appear here. The form is rate-limited and stores a notification even when email delivery is unavailable."
          />
        </div>
      ) : (
        <div className="space-y-4">
          {submissions.map((submission) => (
            <article key={submission.id} className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-800">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-navy-900">{submission.subject}</h2>
                    <p className="mt-1 text-xs text-ink-600">
                      {submission.name} ·{" "}
                      <a href={`mailto:${submission.email}`} className="font-medium text-green-800 underline">
                        {submission.email}
                      </a>{" "}
                      · {formatDateTime(submission.createdAt)}
                    </p>
                  </div>
                </div>
                <Badge variant={submission.status === "NEW" ? "warning" : "green"}>
                  {submission.status === "NEW" ? "New" : "Handled"}
                </Badge>
              </div>
              <p className="mt-4 whitespace-pre-wrap break-words rounded-lg bg-surface-50 p-4 text-sm leading-relaxed text-ink-700">
                {submission.message}
              </p>
              {submission.status === "NEW" ? (
                <form action={markContactHandledAction} className="mt-4">
                  <input type="hidden" name="id" value={submission.id} />
                  <button
                    type="submit"
                    className="inline-flex h-9 items-center rounded-lg border border-ink-300 bg-white px-3.5 text-xs font-semibold text-navy-900 hover:bg-surface-50"
                  >
                    Mark as handled
                  </button>
                </form>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
