import { getPublishedDocumentFile } from "@/server/documents";
import { getMediaFileById } from "@/server/media";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const download = await getPublishedDocumentFile((await params).id);
    if (download.file.mimeType !== "application/pdf") {
      return new Response("Preview is only available for PDF files.", { status: 404 });
    }
    const { data } = await getMediaFileById(download.fileId);
    const safeName = download.file.filename.replace(/["\\\r\n]/g, "_");

    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": download.file.mimeType,
        "Content-Length": String(data.length),
        "Content-Disposition": `inline; filename="${safeName}"`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; frame-ancestors 'self'",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
