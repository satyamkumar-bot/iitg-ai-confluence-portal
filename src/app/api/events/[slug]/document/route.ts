import { NextRequest, NextResponse } from "next/server";
import { dataStore } from "@/lib/db/store";
import { getCurrentUser } from "@/lib/auth/session";
import { parseBase64DataUri } from "@/lib/utils";

const INLINE_SAFE_MIME = new Set([
  "application/pdf",
  "text/plain",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120) || "event-document";
}

export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const event = await dataStore.getEventDocumentBySlug(params.slug);
    if (!event || event.archived_at) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    if (event.publication_status === "DRAFT") {
      const user = await getCurrentUser();
      if (!user || user.role !== "ORGANIZER") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const detailsSection = event.form_mapping?.details_section;
    const rawDocUrl = typeof detailsSection?.document_url === "string" ? detailsSection.document_url.trim() : "";
    if (!rawDocUrl) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    if (!rawDocUrl.startsWith("data:")) {
      return NextResponse.redirect(rawDocUrl, { status: 307 });
    }

    const parsed = parseBase64DataUri(rawDocUrl);
    const mimeType = parsed ? parsed.mimeType : "application/pdf";
    if (!parsed) {
      return NextResponse.json({ error: "Invalid document payload" }, { status: 400 });
    }

    const forceDownload = req.nextUrl.searchParams.get("download") === "1";
    const safeName = sanitizeFilename(detailsSection?.document_name || `${params.slug}-document`);
    const disposition =
      !forceDownload && INLINE_SAFE_MIME.has(mimeType)
        ? `inline; filename="${safeName}"`
        : `attachment; filename="${safeName}"`;

    const cacheHeader =
      event.publication_status === "PUBLISHED"
        ? "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800"
        : "private, no-store";

    return new NextResponse(new Uint8Array(parsed.buffer), {
      status: 200,
      headers: {
        "Content-Type": mimeType,
        "Content-Length": String(parsed.buffer.length),
        "Content-Disposition": disposition,
        "Cache-Control": cacheHeader,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to load document" }, { status: 500 });
  }
}
