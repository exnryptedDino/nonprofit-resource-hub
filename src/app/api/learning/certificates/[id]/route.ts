import { getCurrentAccount } from "@/server/auth";
import { buildCertificatePdf } from "@/lib/learning/certificate";
import { getCertificateForUser } from "@/server/learning";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const account = await getCurrentAccount();
  if (!account) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const certificate = await getCertificateForUser(account.id, (await params).id);
    const bytes = await buildCertificatePdf({
      certificateNumber: certificate.certificateNumber,
      recipientName: certificate.recipientName,
      courseTitle: certificate.courseTitle,
      issuedAt: certificate.issuedAt,
    });
    const filename = `nonprofit-resource-hub-${certificate.certificateNumber.toLowerCase()}.pdf`;
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Length": String(bytes.length),
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
