import { getDirectoryLogoBySlug } from "@/server/directory";
import { NotFoundError } from "@/server/errors";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  try {
    const { asset, data } = await getDirectoryLogoBySlug(slug);
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": asset.mimeType,
        "Content-Length": String(data.length),
        "Content-Disposition": `inline; filename="${asset.filename.replace(/["\r\n]/g, "")}"`,
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof NotFoundError) {
      return new Response("Not found", { status: 404 });
    }
    throw error;
  }
}
