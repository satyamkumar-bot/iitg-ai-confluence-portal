import { NextRequest, NextResponse } from "next/server";
import { getCachedPublicEvents } from "@/lib/db/cached-events";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category") || undefined;
    const search = searchParams.get("search") || undefined;
    const statusFilter = searchParams.get("status") || undefined;

    let events = await getCachedPublicEvents();

    if (category && category !== "All") {
      events = events.filter((e) => e.category.toLowerCase() === category.toLowerCase());
    }
    if (search) {
      const q = search.toLowerCase();
      events = events.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          (e.short_description && e.short_description.toLowerCase().includes(q)) ||
          (e.venue && e.venue.toLowerCase().includes(q))
      );
    }
    if (statusFilter && statusFilter !== "All") {
      const now = new Date();
      if (statusFilter === "Open") {
        events = events.filter((e) => new Date(e.registration_close_at) > now);
      } else if (statusFilter === "Closing Soon") {
        const threeDays = 3 * 24 * 60 * 60 * 1000;
        events = events.filter((e) => {
          const diff = new Date(e.registration_close_at).getTime() - now.getTime();
          return diff > 0 && diff <= threeDays;
        });
      } else if (statusFilter === "Closed") {
        events = events.filter((e) => new Date(e.registration_close_at) <= now);
      }
    }

    return NextResponse.json(
      { success: true, events },
      {
        headers: {
          "Cache-Control": "private, no-cache, no-store, max-age=0, must-revalidate",
        },
      }
    );
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error?.message || "Failed to fetch events" }, { status: 500 });
  }
}
