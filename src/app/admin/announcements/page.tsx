import { dataStore } from "@/lib/db/store";
import { AdminAnnouncementsClient } from "./AdminAnnouncementsClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminAnnouncementsPage() {
  const announcements = await dataStore.getAnnouncements({ activeOnly: false });
  const events = await dataStore.getEvents({ onlyPublished: false, includeArchived: false, includeBanner: false });

  return (
    <AdminAnnouncementsClient
      initialAnnouncements={announcements}
      events={events}
    />
  );
}
