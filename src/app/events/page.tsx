import { getCachedPublicEvents } from "@/lib/db/cached-events";
import { BrowseEventsClient } from "./BrowseEventsClient";

export const dynamic = "force-dynamic";

export default async function BrowseEventsPage() {
  const events = await getCachedPublicEvents();
  return <BrowseEventsClient initialEvents={events} />;
}
