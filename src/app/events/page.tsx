"use client";

import { useState, useEffect, useMemo } from "react";
import { EventItem } from "@/types";
import { EventCard } from "@/components/events/EventCard";
import {
  Search,
  Calendar,
  Loader2,
  ExternalLink,
  CheckCircle2,
  Clock,
  Layers,
} from "lucide-react";

export default function BrowseEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL"); // ALL, OPEN, CLOSING_SOON, CLOSED
  const [sortBy, setSortBy] = useState<"date" | "deadline" | "title">("date");

  useEffect(() => {
    async function loadEvents() {
      try {
        setLoading(true);
        const res = await fetch("/api/events", { cache: "no-store" });
        const data = await res.json();
        if (data.success) {
          setEvents(data.events);
        }
      } catch (err) {
        console.error("Failed to load events", err);
      } finally {
        setLoading(false);
      }
    }
    loadEvents();
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    events.forEach((e) => set.add(e.category));
    return ["ALL", ...Array.from(set)];
  }, [events]);

  const registrationStats = useMemo(() => {
    const now = new Date();
    const openCount = events.filter((e) => new Date(e.registration_close_at) > now).length;
    const closingSoonCount = events.filter((e) => {
      const diffHours = (new Date(e.registration_close_at).getTime() - now.getTime()) / (1000 * 60 * 60);
      return diffHours > 0 && diffHours <= 72;
    }).length;
    return {
      total: events.length,
      open: openCount,
      closingSoon: closingSoonCount,
    };
  }, [events]);

  const filteredEvents = useMemo(() => {
    const now = new Date();
    return events
      .filter((evt) => {
        const q = search.toLowerCase().trim();
        const matchesSearch =
          !q ||
          evt.title.toLowerCase().includes(q) ||
          evt.short_description.toLowerCase().includes(q) ||
          evt.venue.toLowerCase().includes(q);

        const matchesCategory =
          selectedCategory === "ALL" ||
          evt.category.toLowerCase() === selectedCategory.toLowerCase();

        const deadline = new Date(evt.registration_close_at);
        const diffHours = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);
        let matchesStatus = true;

        if (statusFilter === "OPEN") {
          matchesStatus = deadline > now;
        } else if (statusFilter === "CLOSING_SOON") {
          matchesStatus = deadline > now && diffHours <= 72;
        } else if (statusFilter === "CLOSED") {
          matchesStatus = deadline <= now;
        }

        return matchesSearch && matchesCategory && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === "date") {
          return (
            new Date(a.event_start_at || a.registration_open_at).getTime() -
            new Date(b.event_start_at || b.registration_open_at).getTime()
          );
        } else if (sortBy === "deadline") {
          return new Date(a.registration_close_at).getTime() - new Date(b.registration_close_at).getTime();
        } else {
          return a.title.localeCompare(b.title);
        }
      });
  }, [events, search, selectedCategory, statusFilter, sortBy]);

  return (
    <div className="relative min-h-[calc(100vh-8rem)] bg-[#060a14] text-[#e9eefc]">
      {/* Subtle Ambient Glow */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(60% 40% at 15% 5%, rgba(22, 224, 196, 0.07), transparent 60%), radial-gradient(50% 40% at 85% 10%, rgba(58, 160, 255, 0.09), transparent 60%)",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        {/* Compact Event Registration Portal Header */}
        <div className="bg-gradient-to-br from-[#0e1526]/95 to-[#080e1c]/95 border border-[rgba(140,170,230,0.18)] rounded-3xl p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.22em] text-[#8391b4]">
                <img
                  src="/images/iitg-crest.png"
                  alt="IIT Guwahati Crest"
                  className="w-5 h-5 object-contain"
                />
                <span className="w-2 h-2 rounded-full bg-[#16e0c4] shadow-[0_0_10px_#16e0c4] animate-pulse" />
                <span>IIT Guwahati &bull; Event Registration Portal</span>
              </div>

              <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                AI Confluence 2026{" "}
                <span className="iitg-grad-text">Event Registrations</span>
              </h1>

              <p className="text-xs sm:text-sm text-[#b9c4e0] leading-relaxed">
                Browse official tracks, competitions, and workshops. Select any event below to review eligibility, deadlines, and submit your registration form.
              </p>
            </div>

            {/* Quick Registration Summary Pills */}
            <div className="flex flex-wrap sm:flex-nowrap items-stretch gap-3 shrink-0">
              <div className="px-4 py-3 rounded-2xl bg-[#060a14]/80 border border-[rgba(140,170,230,0.16)] min-w-[110px] flex flex-col justify-between">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#8391b4]">
                  <Layers className="w-3.5 h-3.5 text-[#3aa0ff]" />
                  <span>Total Events</span>
                </div>
                <div className="font-display text-2xl font-extrabold text-white mt-1">
                  {loading ? "--" : registrationStats.total}
                </div>
              </div>

              <div className="px-4 py-3 rounded-2xl bg-[#060a14]/80 border border-[#16e0c4]/30 min-w-[115px] flex flex-col justify-between">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#16e0c4]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Open Now</span>
                </div>
                <div className="font-display text-2xl font-extrabold text-[#16e0c4] mt-1">
                  {loading ? "--" : registrationStats.open}
                </div>
              </div>

              <div className="px-4 py-3 rounded-2xl bg-[#060a14]/80 border border-[rgba(140,170,230,0.16)] min-w-[125px] flex flex-col justify-between">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-amber-300">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Closing Soon</span>
                </div>
                <div className="font-display text-2xl font-extrabold text-white mt-1">
                  {loading ? "--" : registrationStats.closingSoon}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Search & Filters Bar */}
        <div className="bg-[#0e1526]/90 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-[rgba(140,170,230,0.18)] shadow-lg space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#8391b4] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by event title, description, or venue..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-[rgba(140,170,230,0.22)] focus:outline-hidden focus:border-[#16e0c4] bg-[#080e1c] text-[#e9eefc] placeholder:text-[#5b688a]"
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#8391b4] whitespace-nowrap">
                Status:
              </span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2.5 text-xs rounded-xl border border-[rgba(140,170,230,0.22)] bg-[#080e1c] text-[#e9eefc] focus:outline-hidden focus:border-[#16e0c4]"
              >
                <option value="ALL">All Statuses</option>
                <option value="OPEN">Open for Registration</option>
                <option value="CLOSING_SOON">Closing Soon (≤ 72h)</option>
                <option value="CLOSED">Registration Closed</option>
              </select>
            </div>

            {/* Sort By */}
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#8391b4] whitespace-nowrap">
                Sort:
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-2.5 text-xs rounded-xl border border-[rgba(140,170,230,0.22)] bg-[#080e1c] text-[#e9eefc] focus:outline-hidden focus:border-[#16e0c4]"
              >
                <option value="date">Event Date (Earliest)</option>
                <option value="deadline">Registration Deadline</option>
                <option value="title">Event Title (A-Z)</option>
              </select>
            </div>
          </div>

          {/* Category Pills & Main Site Link */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#8391b4] shrink-0">
                Track:
              </span>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedCategory === cat
                      ? "iitg-grad-bg text-[#04101f] shadow-md"
                      : "bg-[#131c33] hover:bg-[#1a2644] text-[#b9c4e0] border border-[rgba(140,170,230,0.16)]"
                  }`}
                >
                  {cat === "ALL" ? "All Categories" : cat}
                </button>
              ))}
            </div>

            <a
              href="https://oes.iitg.ac.in/ai-confluence/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#16e0c4] hover:underline shrink-0"
            >
              <span>AI Confluence 2026 Main Site</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Events Grid */}
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center space-y-3">
            <Loader2 className="w-8 h-8 text-[#16e0c4] animate-spin" />
            <p className="font-mono text-xs text-[#8391b4]">
              Loading AI Confluence 2026 events...
            </p>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="bg-[#0e1526] rounded-2xl border border-[rgba(140,170,230,0.16)] p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#131c33] text-[#16e0c4] flex items-center justify-center mx-auto border border-[rgba(140,170,230,0.2)]">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-white text-base">No Matching Events Found</h3>
            <p className="text-xs text-[#8391b4] max-w-sm mx-auto">
              Try adjusting your search keywords, status filter, or track category.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setSelectedCategory("ALL");
                setStatusFilter("ALL");
              }}
              className="px-4 py-2 bg-[#131c33] hover:bg-[#1a2644] border border-[rgba(140,170,230,0.28)] rounded-full text-xs font-mono uppercase tracking-wider text-[#16e0c4] transition-colors"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((evt) => (
              <EventCard key={evt.id} event={evt} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
