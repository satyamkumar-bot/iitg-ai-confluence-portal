"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { EventItem } from "@/types";
import {
  Save,
  ArrowLeft,
  AlertTriangle,
  Plus,
  Trash2,
  Calendar,
  MapPin,
  Clock,
  Sparkles,
  Upload,
  Image as ImageIcon,
  FileText,
  MessageCircle,
} from "lucide-react";
import Link from "next/link";

interface EventFormProps {
  initialEvent?: EventItem;
  isEdit?: boolean;
}

function toLocalDateTimeInput(isoOrMs: string | number): string {
  const d = new Date(isoOrMs);
  if (isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function EventForm({ initialEvent, isEdit = false }: EventFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState(initialEvent?.title || "");
  const [slug, setSlug] = useState(initialEvent?.slug || "");
  const [category, setCategory] = useState(initialEvent?.category || "Hackathon");
  const [shortDescription, setShortDescription] = useState(initialEvent?.short_description || "");
  const [fullDescription, setFullDescription] = useState(initialEvent?.full_description || "");
  const [bannerUrl, setBannerUrl] = useState(initialEvent?.banner_url || "");
  const [timezone, setTimezone] = useState(initialEvent?.timezone || "Asia/Kolkata");
  const [venue, setVenue] = useState(initialEvent?.venue || "Auditorium, IIT Guwahati");
  const [participationMode, setParticipationMode] = useState<any>(initialEvent?.participation_mode || "IN_PERSON");
  const [regCloseAt, setRegCloseAt] = useState(
    initialEvent?.registration_close_at
      ? toLocalDateTimeInput(initialEvent.registration_close_at)
      : toLocalDateTimeInput(Date.now() + 14 * 24 * 60 * 60 * 1000)
  );
  const [eligibility, setEligibility] = useState(initialEvent?.eligibility || "Open to all enrolled university students.");
  const [participationType, setParticipationType] = useState<any>(initialEvent?.participation_type || "INDIVIDUAL");
  const [minTeamSize, setMinTeamSize] = useState<number>(initialEvent?.minimum_team_size ?? 1);
  const [maxTeamSize, setMaxTeamSize] = useState<number>(initialEvent?.maximum_team_size ?? 1);
  const [prerequisites, setPrerequisites] = useState(initialEvent?.prerequisites || "");
  const [selectionCriteria, setSelectionCriteria] = useState(initialEvent?.selection_criteria || "");
  const [certificateInfo, setCertificateInfo] = useState(initialEvent?.certificate_information || "");
  const [msFormsUrl, setMsFormsUrl] = useState(initialEvent?.microsoft_forms_url || "");
  const [publicationStatus, setPublicationStatus] = useState<any>(initialEvent?.publication_status || "PUBLISHED");

  // Dynamic lists
  const [rules, setRules] = useState<string[]>(initialEvent?.rules || ["All submissions must adhere to academic integrity guidelines."]);
  const [agenda, setAgenda] = useState(initialEvent?.agenda || []);
  const [prizes, setPrizes] = useState(initialEvent?.prizes || []);
  const [coordinators, setCoordinators] = useState(
    initialEvent?.coordinator_information || [{ name: "Satyam Kumar", role: "Lead Organizer", email: "k.satyam@op.iitg.ac.in", phone: "+91-9876543210" }]
  );
  const [faqs, setFaqs] = useState<Array<{ question: string; answer: string }>>(
    Array.isArray(initialEvent?.faq) ? initialEvent.faq : []
  );

  // Optional Details / Themes / Judging Criteria / Attached Document Section
  const initialDetailsSection = initialEvent?.form_mapping?.details_section;
  const [detailsSectionEnabled, setDetailsSectionEnabled] = useState<boolean>(
    Boolean(initialDetailsSection?.enabled)
  );
  const [detailsSectionTitle, setDetailsSectionTitle] = useState<string>(
    initialDetailsSection?.section_title || "Event Details, Themes & Judging Criteria"
  );
  const [detailsThemes, setDetailsThemes] = useState<string>(
    initialDetailsSection?.themes || ""
  );
  const [detailsJudgingCriteria, setDetailsJudgingCriteria] = useState<string>(
    initialDetailsSection?.judging_criteria || initialEvent?.selection_criteria || ""
  );
  const [detailsText, setDetailsText] = useState<string>(
    initialDetailsSection?.details_text || ""
  );
  const [detailsDocUrl, setDetailsDocUrl] = useState<string>(
    initialDetailsSection?.document_url || ""
  );
  const [detailsDocName, setDetailsDocName] = useState<string>(
    initialDetailsSection?.document_name || ""
  );
  const [detailsDocBtnLabel, setDetailsDocBtnLabel] = useState<string>(
    initialDetailsSection?.document_button_label || "Open Event Document"
  );
  const [showThemes, setShowThemes] = useState<boolean>(
    initialDetailsSection?.show_themes !== undefined ? Boolean(initialDetailsSection.show_themes) : true
  );
  const [showJudgingCriteria, setShowJudgingCriteria] = useState<boolean>(
    initialDetailsSection?.show_judging_criteria !== undefined
      ? Boolean(initialDetailsSection.show_judging_criteria)
      : true
  );
  const [showDetailsText, setShowDetailsText] = useState<boolean>(
    initialDetailsSection?.show_details_text !== undefined ? Boolean(initialDetailsSection.show_details_text) : true
  );
  const [showDocument, setShowDocument] = useState<boolean>(
    initialDetailsSection?.show_document !== undefined ? Boolean(initialDetailsSection.show_document) : true
  );

  // Optional WhatsApp Group Invite Toggle & Link
  const initialWhatsappGroup = initialEvent?.form_mapping?.whatsapp_group;
  const [whatsappEnabled, setWhatsappEnabled] = useState<boolean>(
    Boolean(initialWhatsappGroup?.enabled)
  );
  const [whatsappUrl, setWhatsappUrl] = useState<string>(
    initialWhatsappGroup?.url || ""
  );
  const [whatsappLabel, setWhatsappLabel] = useState<string>(
    initialWhatsappGroup?.label || "Join WhatsApp Group"
  );

  const handleDocumentFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Keep under ~2.5 MB to avoid exceeding serverless 4.5 MB JSON payload limits
    if (file.size > 2.5 * 1024 * 1024) {
      setErrorMsg("Attached document exceeds 2.5MB. For larger PDFs/files, please paste a Google Drive or OneDrive link instead.");
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => setErrorMsg("Failed to read document file.");
    reader.onload = (ev) => {
      setErrorMsg(null);
      setDetailsDocUrl(ev.target?.result as string);
      setDetailsDocName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!isEdit && !slug) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
      );
    }
  };

  const resizeImageToDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = (e) => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const maxWidth = 1200;
          const maxHeight = 630;
          let width = img.width;
          let height = img.height;

          if (width > maxWidth || height > maxHeight) {
            const ratio = Math.min(maxWidth / width, maxHeight / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }

          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(e.target?.result as string);
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL("image/jpeg", 0.82);
          resolve(compressed);
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg("Image size exceeds 15MB. Please choose a smaller image.");
      return;
    }

    try {
      setErrorMsg(null);
      const optimized = await resizeImageToDataUrl(file);
      setBannerUrl(optimized);
    } catch {
      setErrorMsg("Failed to process image. Please try another image file.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const trimmedWhatsappUrl = whatsappUrl.trim();
    if (whatsappEnabled) {
      let validWhatsapp = false;
      try {
        const parsed = new URL(trimmedWhatsappUrl);
        validWhatsapp = parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        validWhatsapp = false;
      }
      if (!validWhatsapp) {
        setErrorMsg("Please enter a valid WhatsApp group invite URL (https://chat.whatsapp.com/...) or turn OFF the WhatsApp Group toggle.");
        setLoading(false);
        return;
      }
    }

    const defaultOpenAt = initialEvent?.registration_open_at
      ? new Date(initialEvent.registration_open_at).toISOString()
      : new Date().toISOString();
    const defaultStartAt = initialEvent?.event_start_at
      ? new Date(initialEvent.event_start_at).toISOString()
      : defaultOpenAt;

    const payload = {
      title,
      slug,
      category,
      short_description: shortDescription,
      full_description: fullDescription,
      banner_url: bannerUrl || undefined,
      event_start_at: defaultStartAt,
      event_end_at: new Date(regCloseAt).toISOString(),
      timezone,
      venue,
      participation_mode: participationMode,
      registration_open_at: defaultOpenAt,
      registration_close_at: new Date(regCloseAt).toISOString(),
      eligibility,
      participation_type: participationType,
      minimum_team_size: participationType === "INDIVIDUAL" ? 1 : Math.max(1, Number(minTeamSize) || 1),
      maximum_team_size:
        participationType === "INDIVIDUAL"
          ? 1
          : Math.max(Math.max(1, Number(minTeamSize) || 1), Number(maxTeamSize) || 1),
      rules,
      agenda,
      prerequisites: prerequisites || null,
      selection_criteria:
        detailsSectionEnabled && showJudgingCriteria
          ? detailsJudgingCriteria || selectionCriteria || null
          : null,
      prizes,
      certificate_information: certificateInfo || null,
      coordinator_information: coordinators,
      faq: faqs
        .map((f) => ({ question: f.question.trim(), answer: f.answer.trim() }))
        .filter((f) => f.question.length > 0 && f.answer.length > 0),
      microsoft_forms_url: msFormsUrl || null,
      form_mapping: {
        ...(initialEvent?.form_mapping || {}),
        details_section: {
          enabled: detailsSectionEnabled,
          section_title: detailsSectionTitle.trim() || "Event Details, Themes & Judging Criteria",
          show_themes: showThemes,
          themes: detailsThemes,
          show_judging_criteria: showJudgingCriteria,
          judging_criteria: detailsJudgingCriteria,
          show_details_text: showDetailsText,
          details_text: detailsText,
          show_document: showDocument,
          document_url: detailsDocUrl.trim(),
          document_name: detailsDocName.trim(),
          document_button_label: detailsDocBtnLabel.trim() || "Open Event Document",
        },
        whatsapp_group: {
          enabled: whatsappEnabled,
          url: trimmedWhatsappUrl,
          label: whatsappLabel.trim() || "Join WhatsApp Group",
        },
      },
      publication_status: publicationStatus,
    };

    try {
      const url = isEdit ? `/api/admin/events/${initialEvent!.id}` : "/api/admin/events";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        if (res.status === 413) {
          throw new Error("Payload or banner image exceeds maximum allowed size. Please upload a smaller image.");
        }
        let serverError = `Error (${res.status})`;
        try {
          const errData = await res.json();
          const firstIssue = Array.isArray(errData.details) && errData.details[0]
            ? ` (${errData.details[0].path?.join(".") || "field"}: ${errData.details[0].message})`
            : "";
          serverError = (errData.error || serverError) + firstIssue;
        } catch {
          const text = await res.text();
          if (text) serverError = text.slice(0, 120);
        }
        throw new Error(serverError);
      }

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || "Failed to save event");
      }

      window.location.assign("/admin/events");
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <Link
            href="/admin/events"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-cyan-700 transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Event Management</span>
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">
            {isEdit ? "Edit Conference Event" : "Create New Conference Event"}
          </h1>
          <p className="text-xs text-slate-500">
            Configure event guidelines, schedule, registration deadlines, and Microsoft Forms links.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/admin/events")}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-iitg-navy-900 hover:bg-cyan-700 rounded-lg shadow-sm transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{loading ? "Saving..." : isEdit ? "Update Event" : "Save Event"}</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Warning if no Microsoft Forms link is provided */}
      {!msFormsUrl && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>Missing Microsoft Forms Link:</strong> You can save or draft this event, but students will not be able to register until you provide a verified Microsoft Forms URL.
          </div>
        </div>
      )}

      {/* Basic Info Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
          General Details
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="sm:col-span-2 space-y-1">
            <label className="font-semibold text-slate-700">Event Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g. Inventathon 2026 — 36-Hour AI Hackathon"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-700">URL Slug *</label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="inventathon-2026"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-700">Track / Category *</label>
            <input
              type="text"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Hackathon, Keynote Talk, Research Colloquium..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          {/* Banner Upload (Replacing image URL) */}
          <div className="sm:col-span-2 space-y-2">
            <label className="font-semibold text-slate-700 flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-cyan-600" />
              <span>Event Banner Image Upload</span>
            </label>
            {bannerUrl ? (
              <div className="relative rounded-xl overflow-hidden border border-slate-200 group bg-slate-900 max-h-56">
                <img
                  src={bannerUrl}
                  alt="Banner preview"
                  className="w-full h-48 object-cover opacity-90 group-hover:opacity-60 transition-opacity"
                />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => setBannerUrl("")}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs shadow-md transition-colors flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove Banner</span>
                  </button>
                </div>
              </div>
            ) : (
              <label className="border-2 border-dashed border-slate-300 hover:border-cyan-500 rounded-xl p-6 text-center cursor-pointer bg-slate-50 hover:bg-cyan-50/40 transition-colors block">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="hidden"
                />
                <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-700">Click to upload banner image</p>
                <p className="text-[11px] text-slate-400 mt-0.5">PNG, JPG, WebP up to 5MB</p>
              </label>
            )}
          </div>

          <div className="sm:col-span-2 space-y-1">
            <label className="font-semibold text-slate-700">Short Description (for cards) *</label>
            <textarea
              required
              rows={2}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Concise 1-2 sentence overview shown in event directory cards..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div className="sm:col-span-2 space-y-1">
            <label className="font-semibold text-slate-700">Full Description *</label>
            <textarea
              required
              rows={5}
              value={fullDescription}
              onChange={(e) => setFullDescription(e.target.value)}
              placeholder="Comprehensive event details, objectives, background..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-cyan-500"
            />
          </div>
        </div>
      </div>

      {/* Registration Timeline & Venue */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
          Registration Timeline & Venue
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1">
            <label className="font-semibold text-slate-700">Registration Closes At (Deadline) *</label>
            <input
              type="datetime-local"
              required
              value={regCloseAt}
              onChange={(e) => setRegCloseAt(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-700">Venue *</label>
            <input
              type="text"
              required
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="e.g. Dr. Bhupen Hazarika Auditorium, IIT Guwahati"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-700">Participation Mode</label>
            <select
              value={participationMode}
              onChange={(e) => setParticipationMode(e.target.value as any)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-cyan-500"
            >
              <option value="IN_PERSON">In-Person Only</option>
              <option value="HYBRID">Hybrid (In-Person + Online)</option>
              <option value="ONLINE">Online Virtual Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Microsoft Forms Link & Eligibility */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
          Microsoft Forms Link & Eligibility
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="sm:col-span-2 space-y-1">
            <label className="font-semibold text-slate-700">Microsoft Forms Registration URL</label>
            <input
              type="url"
              value={msFormsUrl}
              onChange={(e) => setMsFormsUrl(e.target.value)}
              placeholder="https://forms.office.com/pages/responsepage.aspx?id=..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-cyan-500"
            />
            <p className="text-[11px] text-slate-500">
              Students submit their responses in this Microsoft Form. Responses synchronize automatically to their accounts.
            </p>
          </div>

          {/* Optional WhatsApp Group Link Toggle */}
          <div className="sm:col-span-2 p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <MessageCircle className="w-4 h-4 text-emerald-600" />
                  <span>WhatsApp Group Link (Optional)</span>
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Toggle ON to display a &ldquo;Join WhatsApp Group&rdquo; button to participants on the event page and registration modal.
                </p>
              </div>
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none shrink-0">
                <input
                  type="checkbox"
                  checked={whatsappEnabled}
                  onChange={(e) => setWhatsappEnabled(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all relative peer-checked:bg-emerald-600" />
                <span className="text-[11px] font-bold text-slate-700">
                  {whatsappEnabled ? "Show (ON)" : "Hide (OFF)"}
                </span>
              </label>
            </div>

            {whatsappEnabled ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">WhatsApp Group Invite Link *</label>
                  <input
                    type="url"
                    value={whatsappUrl}
                    onChange={(e) => setWhatsappUrl(e.target.value)}
                    placeholder="https://chat.whatsapp.com/..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono bg-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Button Label</label>
                  <input
                    type="text"
                    value={whatsappLabel}
                    onChange={(e) => setWhatsappLabel(e.target.value)}
                    placeholder="Join WhatsApp Group"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-slate-500 italic">
                Hidden on event page (toggle ON if this event requires participants to join a WhatsApp group).
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-700">Participation Format</label>
            <select
              value={participationType}
              onChange={(e) => {
                const nextType = e.target.value;
                setParticipationType(nextType);
                if (nextType === "INDIVIDUAL") {
                  setMinTeamSize(1);
                  setMaxTeamSize(1);
                } else if (maxTeamSize <= 1) {
                  setMaxTeamSize(4);
                }
              }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-cyan-500"
            >
              <option value="INDIVIDUAL">Individual</option>
              <option value="TEAM">Team Participation</option>
              <option value="EITHER">Individual or Team</option>
            </select>
          </div>

          {participationType !== "INDIVIDUAL" && (
            <>
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Minimum Team Size</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={minTeamSize}
                  onChange={(e) => setMinTeamSize(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-cyan-500"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Maximum Team Size</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={maxTeamSize}
                  onChange={(e) => setMaxTeamSize(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-cyan-500"
                />
              </div>
            </>
          )}

          <div className="space-y-1">
            <label className="font-semibold text-slate-700">Publication Status</label>
            <select
              value={publicationStatus}
              onChange={(e) => setPublicationStatus(e.target.value as any)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold focus:ring-2 focus:ring-cyan-500 bg-slate-50"
            >
              <option value="DRAFT">Draft (Organizers Only)</option>
              <option value="PUBLISHED">Published (Visible to All Students)</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>

          <div className="sm:col-span-2 space-y-1">
            <label className="font-semibold text-slate-700">Eligibility Criteria *</label>
            <textarea
              required
              rows={5}
              value={eligibility}
              onChange={(e) => setEligibility(e.target.value)}
              placeholder="Who is eligible? (UG/PG/PhD students, team size, requirements — line breaks and spacing are preserved)..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-cyan-500"
            />
          </div>
        </div>
      </div>

      {/* Rules */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h3 className="text-sm font-bold text-slate-900">Event Rules & Guidelines</h3>
          <button
            type="button"
            onClick={() => setRules([...rules, ""])}
            className="flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:text-cyan-800"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Rule</span>
          </button>
        </div>

        <div className="space-y-2 text-xs">
          {rules.map((rule, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="font-bold text-slate-400 w-5">{idx + 1}.</span>
              <input
                type="text"
                value={rule}
                onChange={(e) => {
                  const copy = [...rules];
                  copy[idx] = e.target.value;
                  setRules(copy);
                }}
                className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-cyan-500"
              />
              <button
                type="button"
                onClick={() => setRules(rules.filter((_, i) => i !== idx))}
                className="p-2 text-slate-400 hover:text-rose-600 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Coordinators */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h3 className="text-sm font-bold text-slate-900">Student & Faculty Coordinators</h3>
          <button
            type="button"
            onClick={() =>
              setCoordinators([
                ...coordinators,
                { name: "", role: "Coordinator", email: "", phone: "" },
              ])
            }
            className="flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:text-cyan-800"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Coordinator</span>
          </button>
        </div>

        <div className="space-y-3 text-xs">
          {coordinators.map((c, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200 relative">
              <input
                type="text"
                placeholder="Name"
                value={c.name}
                onChange={(e) => {
                  const copy = [...coordinators];
                  copy[idx].name = e.target.value;
                  setCoordinators(copy);
                }}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
              />
              <input
                type="text"
                placeholder="Role (e.g. Lead Coordinator)"
                value={c.role}
                onChange={(e) => {
                  const copy = [...coordinators];
                  copy[idx].role = e.target.value;
                  setCoordinators(copy);
                }}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
              />
              <input
                type="email"
                placeholder="Email (@iitg.ac.in)"
                value={c.email}
                onChange={(e) => {
                  const copy = [...coordinators];
                  copy[idx].email = e.target.value;
                  setCoordinators(copy);
                }}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
              />
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Phone"
                  value={c.phone || ""}
                  onChange={(e) => {
                    const copy = [...coordinators];
                    copy[idx].phone = e.target.value;
                    setCoordinators(copy);
                  }}
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                />
                <button
                  type="button"
                  onClick={() => setCoordinators(coordinators.filter((_, i) => i !== idx))}
                  className="p-1.5 text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Frequently Asked Questions (FAQ) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Frequently Asked Questions (FAQ)</h3>
            <p className="text-[11px] text-slate-500">
              Add questions and answers displayed to participants on the event page.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFaqs([...faqs, { question: "", answer: "" }])}
            className="flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:text-cyan-800 shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add FAQ</span>
          </button>
        </div>

        {faqs.length === 0 ? (
          <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center text-xs text-slate-500">
            No FAQs added yet. Click <strong>+ Add FAQ</strong> to add a question and answer.
          </div>
        ) : (
          <div className="space-y-3 text-xs">
            {faqs.map((item, idx) => (
              <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-500 uppercase text-[10px]">
                    FAQ #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => setFaqs(faqs.filter((_, i) => i !== idx))}
                    className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                    title="Remove FAQ"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Question</label>
                  <input
                    type="text"
                    placeholder="e.g. Who is eligible to participate?"
                    value={item.question}
                    onChange={(e) => {
                      const copy = [...faqs];
                      copy[idx] = { ...copy[idx], question: e.target.value };
                      setFaqs(copy);
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Answer</label>
                  <textarea
                    rows={2}
                    placeholder="Provide a clear answer for participants..."
                    value={item.answer}
                    onChange={(e) => {
                      const copy = [...faqs];
                      copy[idx] = { ...copy[idx], answer: e.target.value };
                      setFaqs(copy);
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Optional Event Details, Themes, Judging Criteria & Document Section */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Event Details, Themes, Judging Criteria &amp; Document (Optional)
            </h3>
            <p className="text-[11px] text-slate-500">
              Toggle this ON to display a dedicated section for event themes, judging criteria, extra details, and an attached rulebook/brochure document.
            </p>
          </div>
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none shrink-0">
            <input
              type="checkbox"
              checked={detailsSectionEnabled}
              onChange={(e) => setDetailsSectionEnabled(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all relative peer-checked:bg-cyan-600" />
            <span className="text-xs font-bold text-slate-700">
              {detailsSectionEnabled ? "Enabled (ON)" : "Disabled (OFF)"}
            </span>
          </label>
        </div>

        {detailsSectionEnabled && (
          <div className="space-y-4 text-xs pt-1">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Section Heading</label>
              <input
                type="text"
                value={detailsSectionTitle}
                onChange={(e) => setDetailsSectionTitle(e.target.value)}
                placeholder="e.g. Event Details, Themes & Judging Criteria"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="font-semibold text-slate-800">Event Themes / Tracks</label>
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showThemes}
                    onChange={(e) => setShowThemes(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-300 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all relative peer-checked:bg-cyan-600" />
                  <span className="text-[11px] font-bold text-slate-600">
                    {showThemes ? "Show" : "Hide"}
                  </span>
                </label>
              </div>
              {showThemes ? (
                <textarea
                  rows={4}
                  value={detailsThemes}
                  onChange={(e) => setDetailsThemes(e.target.value)}
                  placeholder="List event themes or tracks (exact spacing and line breaks are preserved)..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white focus:ring-2 focus:ring-cyan-500"
                />
              ) : (
                <p className="text-[11px] text-slate-400 italic">
                  Hidden on event page (toggle Show to edit or display).
                </p>
              )}
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="font-semibold text-slate-800">Judging &amp; Evaluation Criteria</label>
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showJudgingCriteria}
                    onChange={(e) => setShowJudgingCriteria(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-300 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all relative peer-checked:bg-cyan-600" />
                  <span className="text-[11px] font-bold text-slate-600">
                    {showJudgingCriteria ? "Show" : "Hide"}
                  </span>
                </label>
              </div>
              {showJudgingCriteria ? (
                <textarea
                  rows={4}
                  value={detailsJudgingCriteria}
                  onChange={(e) => setDetailsJudgingCriteria(e.target.value)}
                  placeholder="Mention scoring rubric, innovation weightage, presentation criteria..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white focus:ring-2 focus:ring-cyan-500"
                />
              ) : (
                <p className="text-[11px] text-slate-400 italic">
                  Hidden on event page (toggle Show to edit or display).
                </p>
              )}
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="font-semibold text-slate-800">Additional Event Details / Guidelines</label>
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showDetailsText}
                    onChange={(e) => setShowDetailsText(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-300 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all relative peer-checked:bg-cyan-600" />
                  <span className="text-[11px] font-bold text-slate-600">
                    {showDetailsText ? "Show" : "Hide"}
                  </span>
                </label>
              </div>
              {showDetailsText ? (
                <textarea
                  rows={4}
                  value={detailsText}
                  onChange={(e) => setDetailsText(e.target.value)}
                  placeholder="Any detailed instructions, submission format, or stage breakdown..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white focus:ring-2 focus:ring-cyan-500"
                />
              ) : (
                <p className="text-[11px] text-slate-400 italic">
                  Hidden on event page (toggle Show to edit or display).
                </p>
              )}
            </div>

            {/* Attached Document (Upload PDF/Doc OR External Drive Link) */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-cyan-600" />
                  <span>Attach Event Document / Rulebook / Brochure</span>
                </div>
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showDocument}
                    onChange={(e) => setShowDocument(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-300 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all relative peer-checked:bg-cyan-600" />
                  <span className="text-[11px] font-bold text-slate-600">
                    {showDocument ? "Show" : "Hide"}
                  </span>
                </label>
              </div>

              {!showDocument ? (
                <p className="text-[11px] text-slate-400 italic">
                  Attached document is hidden on the event page (toggle Show to display or edit).
                </p>
              ) : (
                <>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Document Link (Drive / PDF URL)</label>
                  <input
                    type="text"
                    value={detailsDocUrl.startsWith("data:") ? "" : detailsDocUrl}
                    onChange={(e) => {
                      setDetailsDocUrl(e.target.value);
                      if (!detailsDocName) setDetailsDocName("Event Document");
                    }}
                    placeholder="https://drive.google.com/... or https://.../rulebook.pdf"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono bg-white focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Button Label</label>
                  <input
                    type="text"
                    value={detailsDocBtnLabel}
                    onChange={(e) => setDetailsDocBtnLabel(e.target.value)}
                    placeholder="Open Event Document"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-cyan-50 hover:border-cyan-400 text-xs font-semibold text-slate-700 cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5 text-cyan-600" />
                  <span>Or Upload Document (PDF / DOC, max 2.5MB)</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.txt,application/pdf"
                    onChange={handleDocumentFileChange}
                    className="hidden"
                  />
                </label>

                {detailsDocUrl && (
                  <div className="flex items-center gap-2 bg-cyan-50 border border-cyan-200 text-cyan-900 px-3 py-1.5 rounded-lg text-xs">
                    <FileText className="w-3.5 h-3.5 text-cyan-700 shrink-0" />
                    <span className="font-medium truncate max-w-[220px]">
                      {detailsDocName || (detailsDocUrl.startsWith("data:") ? "Uploaded Document" : "External Document Link")}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDetailsDocUrl("");
                        setDetailsDocName("");
                      }}
                      className="text-rose-600 hover:text-rose-800 font-bold ml-1"
                      title="Remove document"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
