"use client";

import { useState, useEffect, useMemo } from "react";
import { EventItem } from "@/types";
import { EventCard } from "@/components/events/EventCard";
import {
  Search,
  Calendar,
  Loader2,
  ExternalLink,
  MapPin,
  ArrowDown,
  X,
  ZoomIn,
} from "lucide-react";

const TARGET_DATE = new Date("2026-12-26T09:00:00+05:30").getTime();

export default function BrowseEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL"); // ALL, OPEN, CLOSING_SOON, CLOSED
  const [sortBy, setSortBy] = useState<"date" | "deadline" | "title">("date");
  const [posterOpen, setPosterOpen] = useState(false);

  const [countdown, setCountdown] = useState({
    days: "--",
    hours: "--",
    minutes: "--",
    seconds: "--",
  });

  useEffect(() => {
    const updateTimer = () => {
      const diff = Math.max(0, TARGET_DATE - Date.now());
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setCountdown({
        days: String(days).padStart(2, "0"),
        hours: String(hours).padStart(2, "0"),
        minutes: String(minutes).padStart(2, "0"),
        seconds: String(seconds).padStart(2, "0"),
      });
    };
    updateTimer();
    const timerId = setInterval(updateTimer, 1000);
    return () => clearInterval(timerId);
  }, []);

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

  const tickerItems = [
    "AI Confluence 2026",
    "IIT Guwahati",
    "26–27 December 2026",
    "Workshops & Hackathon",
    "Plenary Talks",
    "Poster Sessions",
    "Cultural Evenings",
    "MFSDSAI & OES",
  ];

  return (
    <div className="relative bg-[#060a14] text-[#e9eefc]">
      {/* Ambient Hero Glow Background */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(65% 50% at 20% 10%, rgba(22, 224, 196, 0.08), transparent 60%), radial-gradient(55% 45% at 85% 20%, rgba(58, 160, 255, 0.11), transparent 60%), radial-gradient(45% 45% at 60% 75%, rgba(139, 108, 255, 0.07), transparent 60%)",
        }}
      />

      {/* HERO SECTION (Inspired by oes.iitg.ac.in/ai-confluence/) */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy & Countdown */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-3 font-mono text-[11px] sm:text-xs uppercase tracking-[0.24em] text-[#8391b4]">
              <span className="w-2 h-2 rounded-full bg-[#16e0c4] shadow-[0_0_12px_#16e0c4] animate-pulse" />
              <span>The Third Edition &bull; Event Portal</span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-center lg:justify-start gap-2.5">
                <img
                  src="/images/iitg-crest.png"
                  alt="IIT Guwahati Crest"
                  className="w-7 h-7 object-contain"
                />
                <p className="font-display text-base sm:text-lg text-[#8fa3a8] tracking-wide">
                  Indian Institute of Technology Guwahati
                </p>
              </div>
              <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-[54px] leading-[1.02] tracking-tight text-[#e9eefc]">
                Artificial Intelligence Confluence
                <span className="block text-5xl sm:text-6xl lg:text-7xl mt-1 iitg-grad-text drop-shadow-[0_6px_36px_rgba(58,160,255,0.3)]">
                  2026
                </span>
              </h1>
            </div>

            <div className="space-y-1">
              <p className="font-display font-bold italic text-lg sm:text-xl text-[#e9eefc]">
                26&ndash;27 December 2026
              </p>
              <p className="text-xs sm:text-sm text-[#b9c4e0]">
                Organized by Mehta Family School of Data Science &amp; AI and Outreach, Education &amp; Skilling
              </p>
            </div>

            {/* Live Countdown Grid */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-3 pt-1">
              {[
                { val: countdown.days, label: "Days" },
                { val: countdown.hours, label: "Hours" },
                { val: countdown.minutes, label: "Minutes" },
                { val: countdown.seconds, label: "Seconds" },
              ].map((cell) => (
                <div
                  key={cell.label}
                  className="min-w-[74px] sm:min-w-[88px] rounded-2xl border border-[rgba(140,170,230,0.18)] bg-gradient-to-br from-[#131c33]/80 to-[#080e1c]/80 backdrop-blur-md px-3 py-3.5 flex flex-col items-center gap-1 shadow-lg"
                >
                  <span className="font-display font-extrabold text-2xl sm:text-3xl text-white tabular-nums leading-none">
                    {cell.val}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8391b4]">
                    {cell.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Hero Actions */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-3 pt-2">
              <a
                href="#events-directory"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full iitg-grad-bg text-[#04101f] font-mono text-xs uppercase tracking-[0.1em] font-semibold shadow-[0_8px_30px_rgba(58,160,255,0.3)] hover:-translate-y-0.5 transition-all"
              >
                <span>Browse Events</span>
                <ArrowDown className="w-4 h-4" />
              </a>
              <a
                href="https://oes.iitg.ac.in/ai-confluence/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[rgba(140,170,230,0.28)] bg-[#060a14]/50 text-[#e9eefc] font-mono text-xs uppercase tracking-[0.1em] hover:border-[#16e0c4] hover:bg-[#16e0c4]/10 transition-all"
              >
                <span>Official 2026 Site</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#16e0c4]" />
              </a>
            </div>
          </div>

          {/* Right Official Poster Stage */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-[330px] sm:max-w-[370px]">
              <div
                className="absolute -inset-6 rounded-[40px] blur-3xl opacity-70 pointer-events-none"
                style={{
                  background:
                    "radial-gradient(closest-side, rgba(58, 160, 255, 0.35), rgba(139, 108, 255, 0.2) 60%, transparent)",
                }}
              />
              <button
                type="button"
                onClick={() => setPosterOpen(true)}
                aria-label="View AI Confluence 2026 poster full size"
                className="relative block w-full rounded-2xl overflow-hidden rotate-2 hover:rotate-0 hover:scale-[1.02] transition-all duration-500 shadow-[0_30px_80px_rgba(0,0,0,0.65)] ring-1 ring-white/10 group cursor-zoom-in"
              >
                <img
                  src="/images/poster-2026.jpg"
                  alt="AI Confluence 2026 Official Poster - IIT Guwahati"
                  className="w-full h-auto object-cover"
                />
                <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-[#060a14]/80 border border-white/15 text-[10px] font-mono uppercase tracking-wider text-white flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ZoomIn className="w-3 h-3 text-[#16e0c4]" />
                  <span>Expand</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE TICKER */}
      <div className="relative z-10 border-y border-[rgba(140,170,230,0.14)] bg-[#080e1c]/85 overflow-hidden py-3.5">
        <div className="animate-confluence-ticker">
          {[...tickerItems, ...tickerItems].map((item, i) => (
            <span
              key={i}
              className="font-mono text-xs uppercase tracking-[0.26em] text-[#b9c4e0] px-5 inline-flex items-center gap-10 whitespace-nowrap"
            >
              {item}
              <span className="text-[#16e0c4] text-[10px]">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* EVENTS DIRECTORY SECTION */}
      <section
        id="events-directory"
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6"
      >
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-[#8391b4]">
            <span className="w-6 h-px bg-[rgba(140,170,230,0.28)]" />
            <span>Conference Directory</span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight">
            Browse 2026 events &amp; tracks.
          </h2>
          <p className="text-sm text-[#b9c4e0] leading-relaxed">
            Explore all official tracks, competitions, workshops, and cultural showcases for AI Confluence 2026.
            Select an event to review guidelines and access its official registration form.
          </p>
        </div>

        {/* Nocturnal Search & Filters Bar */}
        <div className="bg-[#0e1526]/90 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-[rgba(140,170,230,0.18)] shadow-xl space-y-4">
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

          {/* Category Pills */}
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
        </div>

        {/* Events Grid */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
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
      </section>

      {/* VENUE CARD SECTION (Inspired by oes.iitg.ac.in/ai-confluence/) */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl border border-[rgba(140,170,230,0.18)] overflow-hidden bg-[#0e1526] shadow-2xl">
          <div className="lg:col-span-7 relative min-h-[240px]">
            <img
              src="/images/iitg-campus.jpg"
              alt="IIT Guwahati campus buildings reflected in the lake at sunset"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-center space-y-4">
            <div className="inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-[#8391b4]">
              <span className="w-5 h-px bg-[rgba(140,170,230,0.28)]" />
              <span>Venue</span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              Indian Institute of Technology Guwahati
            </h3>
            <p className="text-sm text-[#b9c4e0] leading-relaxed">
              North Guwahati, Assam 781039, India. A 700-acre campus on the north bank of the Brahmaputra.
            </p>
            <div className="pt-2">
              <a
                href="https://maps.google.com/?q=IIT+Guwahati"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[rgba(140,170,230,0.28)] text-xs font-mono uppercase tracking-[0.12em] text-[#e9eefc] hover:border-[#16e0c4] hover:bg-[#16e0c4]/10 transition-all"
              >
                <MapPin className="w-3.5 h-3.5 text-[#16e0c4]" />
                <span>Open in Maps</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Poster Lightbox Modal */}
      {posterOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#03060c]/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setPosterOpen(false)}
        >
          <button
            onClick={() => setPosterOpen(false)}
            aria-label="Close poster"
            className="fixed top-5 right-5 w-11 h-11 rounded-full border border-[rgba(140,170,230,0.3)] bg-[#060a14]/85 text-white flex items-center justify-center hover:border-[#16e0c4] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src="/images/poster-2026.jpg"
            alt="AI Confluence 2026 Poster Full Size"
            className="max-h-[88vh] max-w-[92vw] w-auto object-contain rounded-xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
