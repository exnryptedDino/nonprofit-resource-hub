import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, ShieldCheck } from "lucide-react";
import { PrintButton } from "@/components/learning/print-button";
import { Badge } from "@/components/ui/badge";
import { formatEditorialDate } from "@/lib/format";
import { CERTIFICATE_STATEMENT } from "@/lib/learning/constants";
import { requireAccount } from "@/server/auth";
import { getCertificateForUser } from "@/server/learning";
import { NotFoundError } from "@/server/errors";

export const metadata: Metadata = {
  title: "Completion certificate",
  robots: { index: false, follow: false },
};

export default async function CertificatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const account = await requireAccount();
  let certificate;
  try {
    certificate = await getCertificateForUser(account.id, (await params).id);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href="/dashboard/learning"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-800 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to learning dashboard
        </Link>
        <div className="flex flex-wrap gap-2">
          <PrintButton />
          <a
            href={`/api/learning/certificates/${certificate.id}`}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-green-700 px-4 text-sm font-semibold text-white hover:bg-green-800"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download PDF
          </a>
        </div>
      </div>

      <article className="mx-auto max-w-4xl rounded-2xl border-2 border-green-800 bg-[#f7faf8] p-6 shadow-card print:max-w-none print:border-green-800 print:shadow-none sm:p-10">
        <div className="border border-green-200 p-6 sm:p-10">
          <p className="text-center text-[11px] font-bold uppercase tracking-[0.25em] text-green-800">
            Nonprofit Resource Hub
          </p>
          <h1 className="mt-5 text-center text-3xl font-bold tracking-[-0.02em] text-navy-950 sm:text-4xl">
            Certificate of Completion
          </h1>
          <p className="mt-6 text-center text-sm italic text-ink-600">
            This certificate is presented to
          </p>
          <p className="mt-2 text-center text-3xl font-semibold text-navy-900 sm:text-4xl">
            {certificate.recipientName}
          </p>
          <div className="mx-auto mt-5 max-w-md border-t border-green-200 pt-5 text-center">
            <p className="text-sm italic text-ink-600">for completing the course</p>
            <h2 className="mt-2 text-xl font-semibold text-green-900">
              {certificate.courseTitle}
            </h2>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-2 text-center text-xs text-ink-600">
            <span>Issued {formatEditorialDate(certificate.issuedAt)}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{certificate.certificateNumber}</span>
            <Badge variant="green">Educational completion</Badge>
          </div>

          <div className="mt-8 rounded-lg border border-green-200 bg-white/70 p-4">
            <div className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-green-800" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-ink-700">
                {CERTIFICATE_STATEMENT}
              </p>
            </div>
          </div>
        </div>
      </article>

      <p className="mx-auto mt-4 max-w-4xl text-center text-xs leading-relaxed text-ink-600 print:hidden">
        This certificate is tied to your account and is not a public credential.
        Anyone with access to your signed-in session can download it; do not treat
        the PDF as a substitute for a license or accreditation.
      </p>
    </div>
  );
}
