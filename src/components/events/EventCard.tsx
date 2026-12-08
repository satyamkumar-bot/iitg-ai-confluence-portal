import Link from "next/link";
import { Calendar, MapPin, Users, Clock, AlertTriangle, ArrowRight } from "lucide-react";
import { EventItem } from "@/types";
import { formatDate } from "@/lib/utils";

export function EventCard({ event }: { event: EventItem }) {
  const now = new Date();
  const deadline = new Date(event.registration_close_at);
  const isClosed = deadline <= now;
  const diffHours = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);
  const isClosingSoon = !isClosed && diffHours <= 72; // within 3 days

  return (
    <div className="bg-gradient-to-br from-[#131c33]/85 to-[#080e1c]/90 rounded-2xl border border-[rgba(140,170,230,0.16)] hover:border-[#16e0c4]/50 overflow-hidden shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col group">
      {/* Event Banner */}
      <div className="h-44 bg-[#080e1c] relative overflow-hidden">
        {event.banner_url ? (
          <img
            src={event.banner_url}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-tr from-[#060a14] via-[#131c33] to-[#1e3a5f] flex items-center justify-center p-6 text-center text-[#b9c4e0]">
            <span className="font-display font-semibold text-sm">{event.title}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080e1c] via-transparent to-black/30 pointer-events-none" />

        <div className="absolute top-3 left-3 flex gap-2">
          <span className="px-2.5 py-1 rounded-full font-mono text-[10px] uppercase tracking-[0.12em] font-semibold bg-[#060a14]/85 text-[#e9eefc] border border-[rgba(140,170,230,0.28)] backdrop-blur-xs">
            {event.category}
          </span>
        </div>

        <div className="absolute top-3 right-3">
          {isClosed ? (
            <span className="px-2.5 py-1 rounded-full font-mono text-[10px] uppercase tracking-[0.12em] font-semibold bg-[#ff5252]/15 text-[#ff8585] border border-[#ff5252]/50 backdrop-blur-xs">
              Registration Closed
            </span>
          ) : isClosingSoon ? (
            <span className="px-2.5 py-1 rounded-full font-mono text-[10px] uppercase tracking-[0.12em] font-semibold bg-amber-500/20 text-amber-300 border border-amber-400/50 backdrop-blur-xs flex items-center gap-1 animate-pulse">
              <AlertTriangle className="w-3 h-3" /> Closing Soon
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-full font-mono text-[10px] uppercase tracking-[0.12em] font-semibold bg-[#16e0c4]/15 text-[#16e0c4] border border-[#16e0c4]/50 backdrop-blur-xs">
              Open for Registration
            </span>
          )}
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-display text-base font-bold text-[#e9eefc] mb-2 line-clamp-2 group-hover:text-[#16e0c4] transition-colors">
            {event.title}
          </h3>
          <p className="text-xs text-[#8391b4] mb-4 line-clamp-2 leading-relaxed">
            {event.short_description}
          </p>

          <div className="space-y-2 text-xs text-[#b9c4e0] pt-3 border-t border-[rgba(140,170,230,0.14)]">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-[#16e0c4] shrink-0" />
              <span>{formatDate(event.event_start_at || event.registration_open_at)}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#3aa0ff] shrink-0" />
              <span className="truncate">{event.venue}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-3.5 h-3.5 text-[#8b6cff] shrink-0" />
              <span>
                {event.participation_type === "TEAM"
                  ? `Team (${event.minimum_team_size} - ${event.maximum_team_size} members)`
                  : event.participation_type === "INDIVIDUAL"
                  ? "Individual Participation"
                  : "Individual or Team"}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[#8391b4]">
              <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Deadline: {formatDate(event.registration_close_at)}</span>
            </div>
          </div>
        </div>

        <div className="pt-4 mt-4 border-t border-[rgba(140,170,230,0.14)] flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#8391b4]">
            {event.participation_mode.replace("_", " ")}
          </span>
          <Link
            href={`/events/${event.slug}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full iitg-grad-bg text-[#04101f] font-mono text-[11px] uppercase tracking-wider font-semibold shadow-md hover:shadow-[#3aa0ff]/30 hover:-translate-y-0.5 transition-all"
          >
            <span>View &amp; Register</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
