"use client";

import { signIn, useSession } from "next-auth/react";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, LogIn, AlertCircle, ArrowLeft } from "lucide-react";

function OrganizerLoginForm() {
  const { data: session } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if ((session?.user as any)?.role === "ORGANIZER") {
      router.replace(callbackUrl);
    }
  }, [session, router, callbackUrl]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const res = await signIn("credentials", {
      email: email.trim(),
      password,
      redirect: false,
    });

    if (res?.error) {
      setErrorMsg(res.error || "Invalid organizer credentials.");
      setLoading(false);
    } else {
      router.push(callbackUrl);
      router.refresh();
    }
  };

  return (
    <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-iitg-navy-950 to-iitg-navy-850 p-6 text-white text-center">
        <div className="w-12 h-12 mx-auto rounded-xl bg-cyan-600/30 border border-cyan-400/40 flex items-center justify-center mb-3">
          <ShieldCheck className="w-6 h-6 text-cyan-300" />
        </div>
        <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
          IIT Guwahati &bull; MFSDSAI
        </div>
        <h1 className="text-xl font-bold tracking-tight text-white mt-1">
          Organizer Portal Login
        </h1>
        <p className="text-xs text-slate-300 mt-1">
          Restricted access for AI Confluence event organizers
        </p>
      </div>

      {/* Form */}
      <div className="p-6 space-y-5">
        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Organizer Email ID</label>
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="organizer@op.iitg.ac.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-hidden focus:ring-2 focus:ring-cyan-500 font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Password</label>
            <input
              type="password"
              required
              autoComplete="current-password"
              placeholder="Enter organizer password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-hidden focus:ring-2 focus:ring-cyan-500 font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-iitg-navy-900 hover:bg-cyan-700 disabled:opacity-60 text-white font-semibold text-xs shadow-xs transition-colors"
          >
            <LogIn className="w-4 h-4" />
            <span>{loading ? "Verifying..." : "Sign In to Organizer Portal"}</span>
          </button>
        </form>

        <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <Link
            href="/events"
            className="inline-flex items-center gap-1 text-cyan-700 hover:underline font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Event Portal</span>
          </Link>
          <span className="text-[11px] text-slate-400">DB-verified organizer access</span>
        </div>
      </div>
    </div>
  );
}

export default function OrganizerLoginPage() {
  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center p-4 bg-slate-100/60">
      <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">Loading organizer login...</div>}>
        <OrganizerLoginForm />
      </Suspense>
    </div>
  );
}
