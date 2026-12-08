import { getCurrentUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/layout/AdminSidebar";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  // Strict server-side organizer authorization check
  if (!user) {
    redirect("/organizer/login?callbackUrl=/admin");
  }

  if (user.role !== "ORGANIZER") {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center p-4 bg-slate-100">
        <div className="max-w-md w-full bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-4 shadow-lg">
          <div className="w-14 h-14 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Organizer Privileges Required</h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            Access to the administration portal is restricted strictly to authorized conference organizers.
          </p>
          <div className="pt-2">
            <Link
              href="/events"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-iitg-navy-900 text-white rounded-lg text-xs font-semibold hover:bg-cyan-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Events Dashboard</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row min-h-[calc(100vh-4rem)] bg-slate-100 text-slate-900">
      <AdminSidebar />
      <div className="flex-1 min-w-0 overflow-x-hidden p-4 sm:p-6 lg:p-8">{children}</div>
    </div>
  );
}
