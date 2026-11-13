import { redirect } from "next/navigation";
import { Mail, ShieldAlert } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/format";
import { can } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/server/auth";
import { emailDeliveryConfigured } from "@/server/email";

export const metadata = { title: "Email outbox" };

function linksIn(text: string): string[] {
  const matches = text.match(/https?:\/\/[^\s<]+/g) ?? [];
  return [...new Set(matches)].slice(0, 10);
}

export default async function EmailOutboxPage() {
  const user = await requireAdmin();
  if (!can(user.role, "outbox.view")) redirect("/admin");

  const messages = await prisma.emailMessage.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  const configured = emailDeliveryConfigured();

  return (
    <div>
      <AdminPageHeader
        eyebrow="Operations"
        title="Email outbox"
        description="Local delivery records for verification, password-reset, and invitation messages. This page is restricted to the Super Administrator because its links can complete account recovery. It is not indexed."
      />

      {!configured ? (
        <div className="mb-6 flex gap-2.5 rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-sm leading-relaxed text-ink-700">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
          <div>
            <p className="font-semibold text-ink-900">No transactional email provider is configured.</p>
            <p className="mt-1">
              Messages below were queued locally instead of delivered. They can contain
              single-use verification or reset links. Treat them as account credentials:
              use them only to complete a requested local test, do not forward them, and
              clear the outbox after testing. Set{" "}
              <code className="font-mono">RESEND_API_KEY</code> and{" "}
              <code className="font-mono">EMAIL_FROM</code> to deliver mail normally;
              delivered message bodies are not retained.
            </p>
          </div>
        </div>
      ) : (
        <div className="mb-6 rounded-lg border border-green-200 bg-green-50/70 p-4 text-sm leading-relaxed text-ink-700">
          A transactional email provider is configured. Delivered messages record
          metadata only; their bodies and links are not retained here.
        </div>
      )}

      {messages.length === 0 ? (
        <EmptyState
          title="No email messages yet"
          description="Register a public account, request a password reset, or invite an organization member to create a message."
        />
      ) : (
        <ul className="space-y-4">
          {messages.map((message) => {
            const links = linksIn(message.body);
            return (
              <li key={message.id} className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-semibold text-navy-900">{message.subject}</p>
                      <p className="text-xs text-ink-600">To {message.to}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        message.status === "QUEUED"
                          ? "warning"
                          : message.status === "SENT"
                            ? "green"
                            : "neutral"
                      }
                    >
                      {message.status}
                    </Badge>
                    <span className="text-[11px] text-ink-600">{formatDateTime(message.createdAt)}</span>
                  </div>
                </div>
                <p className="mt-2 text-[11px] text-ink-600">Provider: {message.provider}</p>

                {message.body ? (
                  <>
                    <pre className="mt-3 max-h-56 overflow-auto whitespace-pre-wrap rounded-lg border border-ink-100 bg-surface-50 p-4 font-sans text-xs leading-relaxed text-ink-700">
                      {message.body}
                    </pre>
                    {links.length > 0 ? (
                      <div className="mt-3">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-600">
                          Action links
                        </p>
                        <ul className="mt-1 space-y-1">
                          {links.map((link) => (
                            <li key={link}>
                              <a
                                href={link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="break-all text-xs font-semibold text-green-800 hover:underline"
                              >
                                {link}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </>
                ) : (
                  <p className="mt-3 text-xs text-ink-600">
                    This provider-delivered message did not retain its body.
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-3 text-xs text-ink-600">Showing the latest {messages.length} message(s), maximum 50.</p>
    </div>
  );
}
