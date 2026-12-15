import { notFound } from "next/navigation";
import { EventDetailsClient } from "./EventDetailsClient";
import { getCachedAnnouncements, getCachedPublicEventBySlug } from "@/lib/db/cached-events";

export const dynamic = "force-dynamic";

export default async function EventDetailsPage({
  params,
}: {
  params: { slug: string };
}) {
  const event = await getCachedPublicEventBySlug(params.slug);
  if (!event || event.archived_at) {
    notFound();
  }

  // Fetch related announcements for this event
  const relatedAnnouncements = await getCachedAnnouncements(event.id);

  return (
    <EventDetailsClient
      event={event}
      relatedAnnouncements={relatedAnnouncements}
    />
  );
}
