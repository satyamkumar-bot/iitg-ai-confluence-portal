"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  UserCheck,
  Activity,
  Workflow,
  BellRing,
  ScrollText,
  ExternalLink,
  PanelLeftOpen,
  X,
} from "lucide-react";

export function AdminSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { href: "/admin", label: "Dashboard Overview", icon: LayoutDashboard },
    { href: "/admin/events", label: "Event Management", icon: CalendarDays },
    { href: "/admin/registrations", label: "Centralized Registrations", icon: UserCheck },
    { href: "/admin/monitoring", label: "Participation Monitor", icon: Activity },
    { href: "/admin/integrations", label: "MS Forms & Power Automate", icon: Workflow },
    { href: "/admin/announcements", label: "Announcements", icon: BellRing },
    { href: "/admin/audit-logs", label: "Audit Logs", icon: ScrollText },
  ];

  const activeLink = links.find((l) => l.href === pathname) || links[0];

  const sidebarContent = (onNavigate?: () => void) => (
    <>
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div>
          <div className="text-[10px] uppercase font-bold tracking-wider text-cyan-400">
            Organizer Portal
          </div>
          <div className="text-sm font-semibold text-white">AI Confluence Admin</div>
        </div>
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close admin menu"
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onNavigate}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-md text-xs font-medium transition-colors ${
                isActive
                  ? "bg-cyan-500/20 text-cyan-300 font-semibold border-l-4 border-cyan-400"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-cyan-400" : "text-slate-400"}`} />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-800 text-[11px] text-slate-400">
        <Link
          href="/events"
          target="_blank"
          onClick={onNavigate}
          className="flex items-center justify-between p-2 rounded hover:bg-slate-800 text-slate-300 transition-colors"
        >
          <span>Preview Student View</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile / Tablet Admin Top Navigation Bar */}
      <div className="lg:hidden bg-slate-900 border-b border-slate-800 px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[10px] uppercase font-bold tracking-wider text-cyan-400">
            Organizer Portal
          </div>
          <div className="text-xs font-semibold text-white truncate">{activeLink.label}</div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-cyan-300 shrink-0"
        >
          <PanelLeftOpen className="w-4 h-4" />
          <span>Admin Menu</span>
        </button>
      </div>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-slate-900 border-r border-slate-800 flex flex-col min-h-full shadow-2xl">
            {sidebarContent(() => setMobileOpen(false))}
          </aside>
        </div>
      )}

      {/* Desktop Fixed Sidebar (unchanged) */}
      <aside className="hidden lg:flex w-64 bg-slate-900 border-r border-slate-800 flex-col shrink-0 min-h-[calc(100vh-4rem)]">
        {sidebarContent()}
      </aside>
    </>
  );
}
