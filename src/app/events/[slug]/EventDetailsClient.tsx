"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Calendar,
  MapPin,
  Users,
  Clock,
  ShieldCheck,
  HelpCircle,
  Mail,
  Phone,
  ArrowLeft,
  ExternalLink,
  CheckCircle2,
  Bell,
} from "lucide-react";
import { EventItem, Announcement } from "@/types";
import { formatDate, formatDateTime } from "@/lib/utils";
import { RegisterModal } from "@/components/events/RegisterModal";

export function EventDetailsClient({
  event,
  relatedAnnouncements,
}: {
  event: EventItem;
  relatedAnnouncements: Announcement[];
}) {
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "rules" | "faq">("overview");

  const rules = Array.isArray(event.rules)
    ? event.rules
    : typeof event.rules === "string" && (event.rules as string).trim()
    ? [event.rules]
    : [];
  const coordinators = Array.isArray(event.coordinator_information)
    ? event.coordinator_information
    : [];
  const faq = Array.isArray(event.faq) ? event.faq : [];

  const now = new Date();
  const deadline = new Date(event.registration_close_at);
  const isPastDeadline = deadline <= now;
  const diffHours = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);
  const isClosingSoon = !isPastDeadline && diffHours <= 72;

  return (
    <div className="min-h-screen bg-[#060a14] text-[#e9eefc] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Breadcrumb & Navigation */}
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#b9c4e0] hover:text-[#16e0c4] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Events</span>
          </Link>
          <span className="font-mono text-[11px] text-[#5b688a]">ID: {event.id}</span>
        </div>

        {/* Hero Card */}
        <div className="bg-gradient-to-br from-[#131c33]/80 to-[#080e1c]/90 rounded-3xl border border-[rgba(140,170,230,0.18)] overflow-hidden shadow-2xl">
          {event.banner_url && (
            <div className="h-64 sm:h-80 w-full overflow-hidden relative bg-[#080e1c]">
              <img
                src={event.banner_url}
                alt={event.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080e1c] via-[#080e1c]/30 to-transparent" />
              <div className="absolute top-4 left-4 flex gap-2">
                <span className="px-3.5 py-1 rounded-full font-mono text-[11px] uppercase tracking-wider font-semibold bg-[#060a14]/85 text-[#16e0c4] border border-[#16e0c4]/40 backdrop-blur-xs">
                  {event.category}
                </span>
              </div>
            </div>
          )}

          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-[rgba(140,170,230,0.14)] pb-6">
              <div className="space-y-2.5 max-w-3xl">
                {!event.banner_url && (
                  <span className="inline-block px-3 py-1 rounded-full font-mono text-[11px] uppercase tracking-wider font-semibold bg-[#16e0c4]/15 text-[#16e0c4] border border-[#16e0c4]/30">
                    {event.category}
                  </span>
                )}
                <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                  {event.title}
                </h1>
                <p className="text-sm text-[#b9c4e0] leading-relaxed">
                  {event.short_description}
                </p>
              </div>

              {/* Action Box */}
              <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-3 min-w-[260px]">
                {isPastDeadline ? (
                  <div className="p-3.5 bg-[#ff5252]/10 border border-[#ff5252]/40 rounded-2xl text-center">
                    <span className="font-mono text-xs font-bold text-[#ff8585] uppercase tracking-wider block">
                      Registration Closed
                    </span>
                    <span className="text-[11px] text-[#b9c4e0] block mt-1">
                      Deadline passed: {formatDate(event.registration_close_at)}
                    </span>
                  </div>
                ) : (
                  <button
                    onClick={() => setIsRegisterOpen(true)}
                    className="w-full py-3.5 px-6 rounded-full iitg-grad-bg text-[#04101f] font-mono uppercase tracking-wider font-bold text-xs shadow-[0_8px_30px_rgba(58,160,255,0.3)] hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 group"
                  >
                    <span>Register Now via MS Forms</span>
                    <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                )}

                <div className="text-center text-[11px] text-[#8391b4]">
                  <span className="font-semibold text-[#e9eefc]">Deadline:</span>{" "}
                  {formatDateTime(event.registration_close_at)}
                </div>
              </div>
            </div>

            {/* Event Key Highlights Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-1 text-xs">
              <div className="p-4 rounded-2xl bg-[#080e1c]/80 border border-[rgba(140,170,230,0.14)] space-y-1">
                <span className="font-mono text-[#8391b4] font-semibold uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#16e0c4]" /> Date &amp; Time
                </span>
                <div className="font-display font-bold text-white">
                  {formatDate(event.event_start_at || event.registration_open_at)}
                </div>
                <div className="text-[#8391b4] text-[11px]">
                  Starts {formatDateTime(event.event_start_at || event.registration_open_at)}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#080e1c]/80 border border-[rgba(140,170,230,0.14)] space-y-1">
                <span className="font-mono text-[#8391b4] font-semibold uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#3aa0ff]" /> Venue &amp; Mode
                </span>
                <div className="font-display font-bold text-white truncate">{event.venue}</div>
                <div className="text-[#8391b4] text-[11px]">
                  {event.participation_mode.replace("_", " ")}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#080e1c]/80 border border-[rgba(140,170,230,0.14)] space-y-1">
                <span className="font-mono text-[#8391b4] font-semibold uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#8b6cff]" /> Team Format
                </span>
                <div className="font-display font-bold text-white">
                  {event.participation_type === "TEAM"
                    ? `${event.minimum_team_size} - ${event.maximum_team_size} Members`
                    : event.participation_type === "INDIVIDUAL"
                    ? "Individual"
                    : "Individual or Team"}
                </div>
                <div className="text-[#8391b4] text-[11px]">{event.participation_type}</div>
              </div>

              <div className="p-4 rounded-2xl bg-[#080e1c]/80 border border-[rgba(140,170,230,0.14)] space-y-1">
                <span className="font-mono text-[#8391b4] font-semibold uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-400" /> Status
                </span>
                <div className="font-display font-bold text-white">
                  {isPastDeadline ? "Closed" : isClosingSoon ? "Closing Soon" : "Open"}
                </div>
                <div className="text-[#8391b4] text-[11px]">
                  {isPastDeadline
                    ? "Window ended"
                    : isClosingSoon
                    ? "Less than 72 hours remaining"
                    : "Accepting submissions"}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Content Tabs Navigation */}
        <div className="flex border-b border-[rgba(140,170,230,0.14)] gap-2 overflow-x-auto font-mono text-xs uppercase tracking-wider">
          {[
            { id: "overview", label: "Overview & Objectives" },
            { id: "rules", label: "Eligibility & Rules" },
            { id: "faq", label: "Coordinators & FAQs" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-3 px-4 transition-colors border-b-2 whitespace-nowrap ${
                activeTab === tab.id
                  ? "border-[#16e0c4] text-[#16e0c4] font-semibold"
                  : "border-transparent text-[#8391b4] hover:text-[#e9eefc]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Tab Content (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            {activeTab === "overview" && (
              <div className="bg-[#0e1526] p-6 sm:p-8 rounded-2xl border border-[rgba(140,170,230,0.16)] shadow-lg space-y-6">
                <div>
                  <h3 className="font-display text-lg font-bold text-white mb-3">
                    Event Description
                  </h3>
                  <div className="text-xs sm:text-sm text-[#b9c4e0] leading-relaxed whitespace-pre-line">
                    {event.full_description}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "rules" && (
              <div className="bg-[#0e1526] p-6 sm:p-8 rounded-2xl border border-[rgba(140,170,230,0.16)] shadow-lg space-y-6">
                <div>
                  <h3 className="font-display text-base font-bold text-white mb-2">
                    Eligibility Criteria
                  </h3>
                  <div className="p-4 bg-[#080e1c] border border-[rgba(140,170,230,0.14)] rounded-xl text-xs text-[#b9c4e0] leading-relaxed">
                    {event.eligibility}
                  </div>
                </div>

                {event.prerequisites && (
                  <div>
                    <h3 className="font-display text-base font-bold text-white mb-2">
                      Prerequisites &amp; Recommended Background
                    </h3>
                    <div className="p-4 bg-[#080e1c] border border-[rgba(140,170,230,0.14)] rounded-xl text-xs text-[#b9c4e0] leading-relaxed">
                      {event.prerequisites}
                    </div>
                  </div>
                )}

                {event.selection_criteria && (
                  <div>
                    <h3 className="font-display text-base font-bold text-white mb-2">
                      Selection &amp; Evaluation Criteria
                    </h3>
                    <div className="p-4 bg-[#080e1c] border border-[rgba(140,170,230,0.14)] rounded-xl text-xs text-[#b9c4e0] leading-relaxed">
                      {event.selection_criteria}
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="font-display text-base font-bold text-white mb-3">
                    Rules &amp; Regulations
                  </h3>
                  {rules.length === 0 ? (
                    <p className="text-xs text-[#8391b4]">
                      Standard conference code of conduct applies.
                    </p>
                  ) : (
                    <ul className="space-y-2.5 text-xs text-[#b9c4e0]">
                      {rules.map((rule, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-[#16e0c4] shrink-0 mt-0.5" />
                          <span>{rule}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {activeTab === "faq" && (
              <div className="bg-[#0e1526] p-6 sm:p-8 rounded-2xl border border-[rgba(140,170,230,0.16)] shadow-lg space-y-6">
                <div>
                  <h3 className="font-display text-base font-bold text-white mb-3">
                    Event Coordinators
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {coordinators.map((coord, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-[#080e1c] border border-[rgba(140,170,230,0.14)] space-y-2 text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-[#16e0c4]/15 border border-[#16e0c4]/40 text-[#16e0c4] font-bold flex items-center justify-center">
                            {coord.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-white">{coord.name}</div>
                            <div className="text-[#8391b4] text-[11px]">{coord.role}</div>
                          </div>
                        </div>
                        <div className="pt-1 space-y-1 text-[#b9c4e0]">
                          <div className="flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-[#16e0c4] shrink-0" />
                            <a
                              href={`mailto:${coord.email}`}
                              className="text-[#16e0c4] hover:underline"
                            >
                              {coord.email}
                            </a>
                          </div>
                          {coord.phone && (
                            <div className="flex items-center gap-1.5">
                              <Phone className="w-3.5 h-3.5 text-[#3aa0ff] shrink-0" />
                              <span>{coord.phone}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-base font-bold text-white mb-3">
                    Frequently Asked Questions
                  </h3>
                  {faq.length === 0 ? (
                    <p className="text-xs text-[#8391b4]">
                      No FAQs posted yet for this event.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {faq.map((item, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-xl bg-[#080e1c] border border-[rgba(140,170,230,0.14)] space-y-1.5 text-xs"
                        >
                          <div className="font-bold text-white flex items-start gap-2">
                            <HelpCircle className="w-4 h-4 text-[#16e0c4] shrink-0 mt-0.5" />
                            <span>{item.question}</span>
                          </div>
                          <div className="text-[#b9c4e0] pl-6 leading-relaxed">
                            {item.answer}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Related Announcements */}
            <div className="bg-[#0e1526] p-5 rounded-2xl border border-[rgba(140,170,230,0.16)] shadow-lg space-y-3">
              <h3 className="font-display font-bold text-sm text-white flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#16e0c4]" />
                <span>Related Announcements</span>
              </h3>

              {relatedAnnouncements.length === 0 ? (
                <p className="text-xs text-[#8391b4]">
                  No specific updates posted for this event yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {relatedAnnouncements.map((ann) => (
                    <div
                      key={ann.id}
                      className="p-3 rounded-xl bg-[#080e1c] border border-[rgba(140,170,230,0.14)] text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/30">
                          {ann.priority}
                        </span>
                        <span className="text-[#5b688a] text-[10px]">
                          {formatDate(ann.published_at)}
                        </span>
                      </div>
                      <h4 className="font-semibold text-white">{ann.title}</h4>
                      <p className="text-[#8391b4] line-clamp-3">{ann.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Official Microsoft Forms Box */}
            <div className="bg-gradient-to-br from-[#131c33] to-[#080e1c] border border-[#16e0c4]/25 rounded-2xl p-5 text-xs text-[#e9eefc] space-y-3">
              <div className="flex items-center gap-2 font-display font-bold text-[#16e0c4]">
                <ShieldCheck className="w-4 h-4" />
                <span>Official Microsoft Forms</span>
              </div>
              <p className="text-[#b9c4e0] leading-relaxed text-[11px]">
                Registrations are submitted directly via the official Microsoft Forms questionnaire and reviewed by the event organizers.
              </p>
              <div className="text-[11px] text-[#8391b4] pt-2 border-t border-[rgba(140,170,230,0.14)]">
                Need help? Contact{" "}
                <a
                  href="mailto:aiconfluence@iitg.ac.in"
                  className="text-[#16e0c4] hover:underline"
                >
                  aiconfluence@iitg.ac.in
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Registration Modal Dialog */}
      <RegisterModal
        event={event}
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
      />
    </div>
  );
}
