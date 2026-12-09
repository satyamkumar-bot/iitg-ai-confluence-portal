import { dataStore } from "@/lib/db/store";
import { Bell, ExternalLink } from "lucide-react";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AnnouncementsPage() {
  const announcements = await dataStore.getAnnouncements({ activeOnly: true });

  return (
    <div className="min-h-screen bg-[#060a14] text-[#e9eefc] py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.24em] text-[#16e0c4]">
            <Bell className="w-3.5 h-3.5" />
            <span>Official Broadcasts</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Conference Announcements &amp; Circulars
          </h1>
          <p className="text-sm text-[#b9c4e0] max-w-2xl leading-relaxed">
            Centralized notifications for schedule changes, problem statements, deadline extensions, and event updates for AI Confluence 2026.
          </p>
        </div>

        {/* Announcements List */}
        <div className="space-y-4">
          {announcements.length === 0 ? (
            <div className="bg-[#0e1526] rounded-2xl border border-[rgba(140,170,230,0.16)] p-12 text-center text-[#8391b4] text-xs">
              No active announcements posted at this time.
            </div>
          ) : (
            announcements.map((ann) => {
              const isUrgent = ann.priority === "URGENT";
              const isImportant = ann.priority === "IMPORTANT";

              return (
                <div
                  key={ann.id}
                  className={`bg-gradient-to-br from-[#131c33]/80 to-[#080e1c]/90 rounded-2xl border p-6 shadow-lg space-y-3 transition-all ${
                    isUrgent
                      ? "border-[#ff5252]/50"
                      : isImportant
                      ? "border-amber-400/50"
                      : "border-[rgba(140,170,230,0.16)]"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider border ${
                          isUrgent
                            ? "bg-[#ff5252]/15 text-[#ff8585] border-[#ff5252]/40"
                            : isImportant
                            ? "bg-amber-500/15 text-amber-300 border-amber-400/40"
                            : "bg-[#16e0c4]/15 text-[#16e0c4] border-[#16e0c4]/40"
                        }`}
                      >
                        {ann.priority}
                      </span>
                      {ann.event_title && (
                        <span className="text-xs font-semibold text-[#e9eefc] bg-[#080e1c] border border-[rgba(140,170,230,0.18)] px-2.5 py-0.5 rounded-full">
                          {ann.event_title}
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-[11px] text-[#8391b4]">
                      Published: {formatDate(ann.published_at)}
                    </div>
                  </div>

                  <h3 className="font-display text-lg font-bold text-white">{ann.title}</h3>
                  <p className="text-xs sm:text-sm text-[#b9c4e0] leading-relaxed whitespace-pre-line">
                    {ann.body}
                  </p>

                  {ann.external_link && (
                    <div className="pt-3 border-t border-[rgba(140,170,230,0.14)]">
                      <a
                        href={ann.external_link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider font-semibold text-[#16e0c4] hover:underline"
                      >
                        <span>Related Resource / Link</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
