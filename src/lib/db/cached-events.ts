import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { Announcement, EventItem } from "@/types";
import { dataStore } from "./store";

function rewriteBannerUrl(slug: string, bannerUrl?: string | null, updatedAt?: string | null): string | null | undefined {
  if (!bannerUrl) return bannerUrl;
  if (bannerUrl.startsWith("data:")) {
    const version = encodeURIComponent(updatedAt || "1");
    return `/api/events/${encodeURIComponent(slug)}/banner?v=${version}`;
  }
  return bannerUrl;
}

export function stripDataUrisForEventListItem(event: EventItem): EventItem {
  return {
    ...event,
    banner_url: rewriteBannerUrl(event.slug, event.banner_url, event.updated_at),
  };
}

export function stripDataUrisForPublicEvent(event: EventItem): EventItem {
  const detailsSection = event.form_mapping?.details_section;
  const rawDocUrl = detailsSection?.document_url;
  const rewrittenDocUrl =
    typeof rawDocUrl === "string" && rawDocUrl.startsWith("data:")
      ? `/api/events/${encodeURIComponent(event.slug)}/document?v=${encodeURIComponent(event.updated_at || "1")}`
      : rawDocUrl;

  return {
    ...event,
    banner_url: rewriteBannerUrl(event.slug, event.banner_url, event.updated_at),
    form_mapping: detailsSection
      ? {
          ...event.form_mapping,
          details_section: {
            ...detailsSection,
            document_url: rewrittenDocUrl,
          },
        }
      : event.form_mapping,
  };
}

const fetchCachedPublicEvents = unstable_cache(
  async (): Promise<EventItem[]> => {
    const events = await dataStore.getEvents({
      onlyPublished: true,
      includeArchived: false,
      includeBanner: true,
    });
    return events.map(stripDataUrisForEventListItem);
  },
  ["public-events-list-v1"],
  { revalidate: 3600, tags: ["events"] }
);

export async function getCachedPublicEvents(): Promise<EventItem[]> {
  if (process.env.VITEST || process.env.NODE_ENV === "test") {
    const events = await dataStore.getEvents({
      onlyPublished: true,
      includeArchived: false,
      includeBanner: true,
    });
    return events.map(stripDataUrisForEventListItem);
  }
  return fetchCachedPublicEvents();
}

export async function getCachedPublicEventBySlug(slug: string): Promise<EventItem | null> {
  if (process.env.VITEST || process.env.NODE_ENV === "test") {
    const event = await dataStore.getEventBySlug(slug);
    return event ? stripDataUrisForPublicEvent(event) : null;
  }

  const fetchBySlug = unstable_cache(
    async (): Promise<EventItem | null> => {
      const event = await dataStore.getEventBySlug(slug);
      if (!event) return null;
      return stripDataUrisForPublicEvent(event);
    },
    [`public-event-by-slug-v1:${slug}`],
    { revalidate: 3600, tags: ["events", `event-${slug}`] }
  );

  return fetchBySlug();
}

export async function getCachedAnnouncements(eventId?: string): Promise<Announcement[]> {
  if (process.env.VITEST || process.env.NODE_ENV === "test") {
    return dataStore.getAnnouncements({ eventId, activeOnly: true });
  }

  const fetchAnnouncements = unstable_cache(
    async (): Promise<Announcement[]> => {
      return dataStore.getAnnouncements({ eventId, activeOnly: true });
    },
    [`public-announcements-v1:${eventId || "all"}`],
    { revalidate: 300, tags: ["announcements"] }
  );

  return fetchAnnouncements();
}

export function invalidateEventsCache(slug?: string, previousSlug?: string): void {
  try {
    revalidateTag("events");
    if (slug) {
      revalidateTag(`event-${slug}`);
      revalidatePath(`/events/${slug}`);
    }
    if (previousSlug && previousSlug !== slug) {
      revalidateTag(`event-${previousSlug}`);
      revalidatePath(`/events/${previousSlug}`);
    }
    revalidatePath("/events");
    revalidatePath("/admin/events");
    revalidatePath("/admin");
  } catch {
    // Ignore outside Next.js request context (e.g. unit tests)
  }
}

export function invalidateAnnouncementsCache(): void {
  try {
    revalidateTag("announcements");
    revalidatePath("/announcements");
    revalidatePath("/admin/announcements");
  } catch {
    // Ignore outside Next.js request context (e.g. unit tests)
  }
}
