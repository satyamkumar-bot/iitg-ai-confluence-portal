"use client";

import { useState } from "react";
import { X, ExternalLink, ShieldCheck, AlertCircle, FileText, MessageCircle } from "lucide-react";
import { EventItem } from "@/types";
import { getWhatsAppGroupConfig } from "@/lib/utils";

interface RegisterModalProps {
  event: EventItem;
  isOpen: boolean;
  onClose: () => void;
}

export function RegisterModal({ event, isOpen, onClose }: RegisterModalProps) {
  const [embedView, setEmbedView] = useState(false);

  if (!isOpen) return null;

  const now = new Date();
  const deadline = new Date(event.registration_close_at);
  const isPastDeadline = deadline <= now;
  const hasFormUrl = Boolean(event.microsoft_forms_url && event.microsoft_forms_url.startsWith("http"));
  const whatsappGroup = getWhatsAppGroupConfig(event.form_mapping);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#03060c]/85 backdrop-blur-sm">
      <div className="bg-[#0e1526] text-[#e9eefc] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-[rgba(140,170,230,0.28)]">
        {/* Header */}
        <div className="p-5 border-b border-[rgba(140,170,230,0.14)] flex items-center justify-between bg-[#080e1c]">
          <div>
            <div className="font-mono text-[10px] uppercase font-bold tracking-[0.2em] text-[#16e0c4]">
              AI Confluence 2026 &bull; Registration
            </div>
            <h2 className="font-display text-base font-bold text-white line-clamp-1 mt-0.5">
              {event.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#8391b4] hover:text-white rounded-lg hover:bg-[#131c33] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm">
          {isPastDeadline ? (
            <div className="p-4 bg-[#ff5252]/10 border border-[#ff5252]/40 rounded-xl text-[#ffb3b3] flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#ff6b6b] shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-sm text-white">Registration Closed</h4>
                <p className="text-xs mt-1 text-[#b9c4e0]">
                  The official registration window for this event closed on{" "}
                  <strong className="text-white">
                    {new Date(event.registration_close_at).toLocaleString("en-IN")}
                  </strong>
                  . No further responses can be accepted.
                </p>
              </div>
            </div>
          ) : !hasFormUrl ? (
            <div className="p-4 bg-amber-500/10 border border-amber-400/40 rounded-xl text-amber-200 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-sm text-white">Registration Link Not Configured</h4>
                <p className="text-xs mt-1 text-[#b9c4e0]">
                  The organizers have not yet assigned a Microsoft Forms registration link for this event. Please check back shortly or refer to announcements.
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Registration Instructions */}
              <div className="p-4 bg-[#131c33]/80 border border-[#3aa0ff]/30 rounded-xl text-[#b9c4e0] text-xs space-y-2">
                <div className="flex items-center gap-2 font-display font-bold text-[#16e0c4]">
                  <FileText className="w-4 h-4" />
                  <span>Official Event Registration Form</span>
                </div>
                <p className="leading-relaxed">
                  1. Open the official <strong className="text-white">Microsoft Forms</strong> registration questionnaire below.
                </p>
                <p className="leading-relaxed">
                  2. Fill out all required details and submit &mdash; your response goes directly to the conference organizers for review.
                </p>
              </div>

              {/* Form Action Controls */}
              <div className="border border-[rgba(140,170,230,0.18)] rounded-xl p-4 bg-[#080e1c] space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-[#e9eefc]">
                  <span className="flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#16e0c4]" />
                    Microsoft Forms Destination:
                  </span>
                  <button
                    onClick={() => setEmbedView(!embedView)}
                    className="text-[#16e0c4] hover:underline font-mono text-[11px]"
                  >
                    {embedView ? "Switch to New Tab view" : "Switch to Embedded view"}
                  </button>
                </div>

                <div className="text-xs text-[#8391b4] font-mono break-all bg-[#060a14] p-2.5 rounded-lg border border-[rgba(140,170,230,0.14)]">
                  {event.microsoft_forms_url}
                </div>

                {!embedView ? (
                  <div className="pt-2">
                    <a
                      href={event.microsoft_forms_url!}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-full iitg-grad-bg text-[#04101f] font-mono uppercase tracking-wider font-bold text-xs shadow-lg hover:-translate-y-0.5 transition-all"
                    >
                      <span>Open Form in Microsoft Forms (New Tab)</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                    <p className="text-center text-[11px] text-[#8391b4] mt-2.5">
                      Please use your institutional IIT Guwahati email address if prompted.
                    </p>
                  </div>
                ) : (
                  <div className="w-full h-80 border border-[rgba(140,170,230,0.2)] rounded-lg overflow-hidden bg-white mt-2">
                    <iframe
                      src={event.microsoft_forms_url!}
                      className="w-full h-full border-0"
                      title="Microsoft Forms Embed"
                    />
                  </div>
                )}
              </div>

              {whatsappGroup && (
                <div className="border border-emerald-400/35 rounded-xl p-4 bg-emerald-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <div className="font-semibold text-white">Official Participant WhatsApp Group</div>
                      <p className="text-[11px] text-[#b9c4e0] mt-0.5">
                        Join the event WhatsApp group for coordination updates and quick announcements.
                      </p>
                    </div>
                  </div>
                  <a
                    href={whatsappGroup.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-[#04101f] font-mono uppercase tracking-wider font-bold text-[11px] transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{whatsappGroup.label}</span>
                  </a>
                </div>
              )}
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-[rgba(140,170,230,0.14)] flex items-center justify-between bg-[#080e1c] text-xs">
          <div className="flex items-center gap-1.5 text-[#8391b4]">
            <ShieldCheck className="w-4 h-4 text-[#16e0c4]" />
            <span>AI Confluence 2026 Registration</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#131c33] hover:bg-[#1a2644] border border-[rgba(140,170,230,0.2)] rounded-full text-[#e9eefc] font-mono text-[11px] uppercase tracking-wider transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
