"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  Calendar,
  Bell,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import { useState } from "react";

export function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const role = (session?.user as any)?.role;
  const isOrganizer = role === "ORGANIZER";

  const navLinks = [
    { href: "/events", label: "Events & Tracks", icon: Calendar },
    { href: "/announcements", label: "Announcements", icon: Bell },
    ...(isOrganizer
      ? [
          {
            href: "/admin",
            label: "Organizer Portal",
            icon: ShieldCheck,
            highlight: true,
          },
        ]
      : []),
  ];

  return (
    <header className="bg-[#060a14]/85 backdrop-blur-md border-b border-[rgba(140,170,230,0.14)] text-[#e9eefc] sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Official IITG + AI Confluence Brand */}
          <Link
            href={isOrganizer ? "/admin" : "/events"}
            className="flex items-center gap-3.5 group shrink-0"
          >
            <img
              src="/images/iitg-white-logo.png"
              alt="Outreach, Education & Skilling — IIT Guwahati"
              className="h-9 sm:h-10 w-auto object-contain group-hover:opacity-95 transition-opacity"
            />
            <span
              className="hidden sm:block w-px h-7 bg-[rgba(140,170,230,0.28)]"
              aria-hidden="true"
            />
            <div className="hidden sm:block">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#16e0c4] leading-tight">
                MFSDSAI &bull; OES
              </div>
              <div className="font-display text-sm font-bold tracking-tight text-white leading-tight">
                AI Confluence <span className="iitg-grad-text font-extrabold">2026</span>
              </div>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive =
                pathname === link.href ||
                (link.href !== "/" && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    link.highlight
                      ? "bg-[#16e0c4]/10 text-[#16e0c4] border border-[#16e0c4]/35 hover:bg-[#16e0c4]/20"
                      : isActive
                      ? "bg-[#131c33] text-[#16e0c4] border border-[rgba(140,170,230,0.28)]"
                      : "text-[#b9c4e0] hover:text-[#16e0c4] hover:bg-[#0e1526]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {link.label}
                </Link>
              );
            })}

            <a
              href="https://oes.iitg.ac.in/ai-confluence/"
              target="_blank"
              rel="noreferrer"
              className="ml-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[rgba(140,170,230,0.28)] text-[11px] font-mono uppercase tracking-[0.12em] text-[#e9eefc] hover:border-[#16e0c4] hover:bg-[#16e0c4]/10 transition-all"
            >
              <span>Main Site</span>
              <ExternalLink className="w-3 h-3 text-[#16e0c4]" />
            </a>
          </nav>

          {/* Right Organizer Profile (Only visible when an Organizer is logged in) */}
          {isOrganizer && session?.user && (
            <div className="hidden md:flex items-center gap-3 pl-2 border-l border-[rgba(140,170,230,0.14)]">
              <div className="text-right">
                <div className="text-xs font-semibold text-white leading-none">
                  {session.user.name}
                </div>
                <div className="font-mono text-[10px] text-[#16e0c4] uppercase mt-1">
                  Organizer
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-[#131c33] border border-[#16e0c4]/40 flex items-center justify-center font-bold text-xs text-[#16e0c4]">
                {session.user.name?.charAt(0) || "O"}
              </div>
              <button
                onClick={() => signOut({ callbackUrl: "/events" })}
                title="Sign out"
                className="p-1.5 text-[#8391b4] hover:text-white hover:bg-[#131c33] rounded-md transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
              className="p-2 rounded-xl border border-[rgba(140,170,230,0.28)] text-[#e9eefc] hover:border-[#16e0c4] focus:outline-hidden"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[rgba(140,170,230,0.14)] bg-[#060a14]/98 px-4 pt-3 pb-5 space-y-1.5">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold ${
                  isActive
                    ? "bg-[#131c33] text-[#16e0c4] border border-[rgba(140,170,230,0.28)]"
                    : "text-[#b9c4e0] hover:bg-[#0e1526]"
                }`}
              >
                <Icon className="w-4 h-4 text-[#16e0c4]" />
                {link.label}
              </Link>
            );
          })}
          <a
            href="https://oes.iitg.ac.in/ai-confluence/"
            target="_blank"
            rel="noreferrer"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-between px-3 py-2.5 rounded-xl border border-[rgba(140,170,230,0.28)] text-xs font-mono uppercase tracking-wider text-[#e9eefc]"
          >
            <span>AI Confluence 2026 Main Site</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#16e0c4]" />
          </a>

          {isOrganizer && session?.user && (
            <div className="pt-3 mt-2 border-t border-[rgba(140,170,230,0.14)] flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-white">{session.user.name}</div>
                <div className="font-mono text-[10px] text-[#16e0c4] uppercase font-semibold">
                  Organizer
                </div>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: "/events" })}
                className="px-3 py-1.5 text-xs bg-rose-950/60 text-rose-300 border border-rose-800 rounded-lg"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
