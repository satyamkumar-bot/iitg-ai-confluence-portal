import { NextRequest, NextResponse } from "next/server";
import { dataStore } from "@/lib/db/store";
import { getCurrentUser } from "@/lib/auth/session";
import { parseBase64DataUri } from "@/lib/utils";

const ALLOWED_IMAGE_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const event = await dataStore.getEventBannerBySlug(params.slug);
    if (!event || event.archived_at || !event.banner_url) {
      return NextResponse.json({ error: "Banner not found" }, { status: 404 });
    }

    if (event.publication_status === "DRAFT") {
      const user = await getCurrentUser();
      if (!user || user.role !== "ORGANIZER") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const bannerUrl = event.banner_url.trim();
    if (!bannerUrl.startsWith("data:")) {
      return NextResponse.redirect(bannerUrl, { status: 307 });
    }

    const parsed = parseBase64DataUri(bannerUrl);
    if (!parsed || !ALLOWED_IMAGE_MIME.has(parsed.mimeType)) {
      return NextResponse.json({ error: "Unsupported banner format" }, { status: 415 });
    }

    const cacheHeader =
      event.publication_status === "PUBLISHED"
        ? "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800"
        : "private, no-store";

    return new NextResponse(new Uint8Array(parsed.buffer), {
      status: 200,
      headers: {
        "Content-Type": parsed.mimeType,
        "Content-Length": String(parsed.buffer.length),
        "Cache-Control": cacheHeader,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to load banner" }, { status: 500 });
  }
}
