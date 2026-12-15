import { NextRequest, NextResponse } from "next/server";
import { getCachedAnnouncements } from "@/lib/db/cached-events";

export const revalidate = 120;

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const eventId = searchParams.get("eventId") || undefined;

    const announcements = await getCachedAnnouncements(eventId);

    return NextResponse.json(
      { success: true, announcements },
      { headers: { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600" } }
    );
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error?.message || "Failed to load announcements" }, { status: 500 });
  }
}
