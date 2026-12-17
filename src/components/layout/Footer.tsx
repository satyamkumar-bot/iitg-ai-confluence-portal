import Link from "next/link";
import { ExternalLink, Mail, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#080e1c] text-[#b9c4e0] border-t border-[rgba(140,170,230,0.14)] text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

          {/* Column 1: Official IITG Logo & Info */}
          <div className="space-y-3">
            <img
              src="/images/iitg-white-logo.png"
              alt="Outreach, Education & Skilling, IIT Guwahati"
              className="h-11 w-auto object-contain"
            />
            <p className="text-[#8391b4] leading-relaxed">
              IIT Guwahati Artificial Intelligence Confluence 2026 &bull; 26&ndash;27 December 2026.
              Event registration &amp; track portal.
            </p>
            <div className="flex items-center gap-1.5 text-[#8391b4]">
              <MapPin className="w-3.5 h-3.5 text-[#16e0c4] shrink-0" />
              <span>North Guwahati, Assam 781039</span>
            </div>
          </div>

          {/* Column 2: Portal Navigation */}
          <div className="space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#5b688a]">
              Portal
            </div>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/events" className="hover:text-[#16e0c4] transition-colors">
                  Browse All Events
                </Link>
              </li>
              <li>
                <Link href="/announcements" className="hover:text-[#16e0c4] transition-colors">
                  Announcements &amp; Circulars
                </Link>
              </li>
              <li>
                <a
                  href="https://oes.iitg.ac.in/ai-confluence/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#16e0c4] transition-colors"
                >
                  AI Confluence 2026 Site <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Organizers */}
          <div className="space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#5b688a]">
              Organizers
            </div>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="https://iitg.ac.in/oes/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#16e0c4] transition-colors"
                >
                  Outreach, Education &amp; Skilling <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.iitg.ac.in/dsai/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#16e0c4] transition-colors"
                >
                  Mehta Family School of DS &amp; AI <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://iitg.ac.in/oes/odp/bsc"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#16e0c4] transition-colors"
                >
                  BSc (Hons) Online Degree <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Past Editions */}
          <div className="space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#5b688a]">
              Contact &amp; Editions
            </div>
            <div className="space-y-2 text-sm">
              <a
                href="mailto:k.satyam@op.iitg.ac.in"
                className="flex items-center gap-1.5 text-[#16e0c4] hover:underline"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span>k.satyam@op.iitg.ac.in</span>
              </a>
              <a
                href="mailto:s.vanshi@op.iitg.ac.in"
                className="flex items-center gap-1.5 text-[#16e0c4] hover:underline"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span>s.vanshi@op.iitg.ac.in</span>
              </a>
              <a
                href="mailto:amarjeet.kumar@op.iitg.ac.in"
                className="flex items-center gap-1.5 text-[#16e0c4] hover:underline"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span>amarjeet.kumar@op.iitg.ac.in</span>
              </a>
              <div className="pt-1 flex flex-wrap gap-3 text-xs font-mono uppercase tracking-wider text-[#8391b4]">
                <a
                  href="https://oes.iitg.ac.in/ai-confluence/2025"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#16e0c4]"
                >
                  2025 Edition
                </a>
                <a
                  href="https://oes.iitg.ac.in/ai-confluence/event-photos/2024"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#16e0c4]"
                >
                  2024 Photos
                </a>
              </div>
            </div>
          </div>

        </div>

        <div className="border-t border-[rgba(140,170,230,0.14)] mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between font-mono text-[11px] uppercase tracking-[0.08em] text-[#5b688a] gap-2">
          <div>
            &copy; {new Date().getFullYear()} AI Confluence &bull; Indian Institute of Technology Guwahati
          </div>
          <div>
            MFSDSAI &amp; Outreach, Education and Skilling
          </div>
        </div>
      </div>
    </footer>
  );
}
