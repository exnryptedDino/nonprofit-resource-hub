import { recordAnalyticsEventFromRequest } from "@/server/analytics";
import { recordPublicDownload } from "@/server/downloads";
import { getMediaFileById } from "@/server/media";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const download = await recordPublicDownload((await params).id);
    try {
      await recordAnalyticsEventFromRequest(request, {
        type: "DOWNLOAD",
        path: `/library/downloads/${download.slug}`,
        label: download.title,
      });
    } catch {
      // A measurement failure must never block the download.
    }
    const { data } = await getMediaFileById(download.fileId);
    const safeName = download.file.filename.replace(/["\\\r\n]/g, "_");

    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": download.file.mimeType,
        "Content-Length": String(data.length),
        "Content-Disposition": `attachment; filename="${safeName}"`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
