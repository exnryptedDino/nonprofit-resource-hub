import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ActionForm } from "@/components/admin/action-form";
import { GrantForm } from "@/components/admin/grant-form";
import { AdminPageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { can } from "@/lib/permissions";
import { createGrantAction } from "@/server/actions/grants";
import { requireAdmin } from "@/server/auth";

export const metadata = { title: "Add grant" };

export default async function NewGrantPage() {
  const user = await requireAdmin();
  if (!can(user.role, "grants.manage")) redirect("/admin");

  return (
    <div>
      <AdminPageHeader
        eyebrow="Funding"
        title="Add a grant opportunity"
        description="Add an opportunity only after reading it on the funding organization's official page. Every public record needs a source URL, eligibility, required documents, and an accurate status."
        actions={
          <Button href="/admin/grants" variant="outline" size="sm">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to directory
          </Button>
        }
      />

      <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50/70 px-4 py-3 text-sm leading-relaxed text-ink-700">
        <p className="font-semibold text-ink-900">Do not invent a funding opportunity.</p>
        <p className="mt-1">
          If you cannot verify a detail, leave it blank or omit the listing. Do not
          guess at a deadline, award amount, eligibility rule, or application URL. New
          records are unverified unless you complete the verification fields after
          checking the source.
        </p>
      </div>

      <ActionForm
        action={createGrantAction}
        submitLabel="Create grant listing"
        className="space-y-5"
        footer={
          <Link
            href="/admin/grants"
            className="text-sm font-semibold text-ink-600 hover:text-navy-900"
          >
            Cancel
          </Link>
        }
      >
        <GrantForm />
      </ActionForm>
    </div>
  );
}
