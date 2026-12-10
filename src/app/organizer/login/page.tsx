"use client";

import { signIn, useSession } from "next-auth/react";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { LogIn, AlertCircle, ArrowLeft, ShieldCheck } from "lucide-react";

function sanitizeCallbackUrl(rawUrl: string | null): string {
  if (!rawUrl) return "/admin";
  const trimmed = rawUrl.trim();
  // Prevent open redirects to external domains
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  return "/admin";
}

function OrganizerLoginForm() {
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();
  const callbackUrl = sanitizeCallbackUrl(searchParams.get("callbackUrl"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (status === "authenticated" && (session?.user as any)?.role === "ORGANIZER") {
      window.location.assign(callbackUrl);
    }
  }, [status, session, callbackUrl]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await signIn("credentials", {
        email: email.trim(),
        password,
        redirect: false,
        callbackUrl,
      });

      if (!res || res.error || !res.ok) {
        setErrorMsg(
          res?.error ||
            "Unable to verify credentials. If you are on an office network, check that cookies and HTTPS requests to this portal are allowed."
        );
        setLoading(false);
        return;
      }

      // Use full navigation so fresh HttpOnly session cookie is sent cleanly without Next.js Router Cache bounce
      window.location.assign(callbackUrl);
    } catch {
      setErrorMsg(
        "Network or firewall blocked the login request. Please check your office proxy/firewall settings or try a personal network."
      );
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full bg-[#0e1526] rounded-3xl border border-[rgba(140,170,230,0.22)] shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-br from-[#131c33] to-[#080e1c] border-b border-[rgba(140,170,230,0.14)] p-7 text-center">
        <img
          src="/images/iitg-crest.png"
          alt="IIT Guwahati Crest"
          className="w-12 h-12 mx-auto object-contain mb-3"
        />
        <div className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#16e0c4]">
          IIT Guwahati &bull; AI Confluence 2026
        </div>
        <h1 className="font-display text-xl font-bold tracking-tight text-white mt-1.5">
          Organizer Portal Login
        </h1>
        <p className="text-xs text-[#8391b4] mt-1">
          Restricted access for registered event organizers
        </p>
      </div>

      {/* Form */}
      <div className="p-6 sm:p-7 space-y-5">
        {errorMsg && (
          <div className="p-3 bg-[#ff5252]/10 border border-[#ff5252]/40 rounded-xl text-xs text-[#ffb3b3] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-[#ff6b6b] shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="font-mono text-[11px] uppercase tracking-wider font-semibold text-[#b9c4e0]">
              Organizer Email ID
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="organizer@op.iitg.ac.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[rgba(140,170,230,0.22)] bg-[#080e1c] text-white placeholder:text-[#5b688a] focus:outline-hidden focus:border-[#16e0c4] font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-[11px] uppercase tracking-wider font-semibold text-[#b9c4e0]">
              Password
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              placeholder="Enter organizer password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[rgba(140,170,230,0.22)] bg-[#080e1c] text-white placeholder:text-[#5b688a] focus:outline-hidden focus:border-[#16e0c4] font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-full iitg-grad-bg disabled:opacity-60 text-[#04101f] font-mono uppercase tracking-wider font-bold text-xs shadow-lg hover:-translate-y-0.5 transition-all"
          >
            <LogIn className="w-4 h-4" />
            <span>{loading ? "Verifying..." : "Sign In to Organizer Portal"}</span>
          </button>
        </form>

        <div className="pt-3 border-t border-[rgba(140,170,230,0.14)] flex items-center justify-between text-xs text-[#8391b4]">
          <Link
            href="/events"
            className="inline-flex items-center gap-1 text-[#16e0c4] hover:underline font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Event Portal</span>
          </Link>
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#5b688a]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#16e0c4]" />
            <span>Protected login</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function OrganizerLoginPage() {
  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center p-4 bg-[#060a14]">
      <Suspense fallback={<div className="p-8 text-center text-xs text-[#8391b4]">Loading organizer login...</div>}>
        <OrganizerLoginForm />
      </Suspense>
    </div>
  );
}
