import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { checkRateLimit } from "./lib/security/rate-limit";

async function getEdgeAuthSecret(): Promise<string> {
  if (process.env.NEXTAUTH_SECRET) {
    return process.env.NEXTAUTH_SECRET;
  }
  const serverSeed = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.POWER_AUTOMATE_INTEGRATION_KEY;
  if (serverSeed) {
    const encoded = new TextEncoder().encode(`iitg-nextauth:${serverSeed}`);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return "dev-secret-key-at-least-32-chars-long";
}

function applySecurityHeaders(res: NextResponse, noStore = false): NextResponse {
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "SAMEORIGIN");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.headers.set("X-DNS-Prefetch-Control", "off");
  res.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");

  if (noStore) {
    res.headers.set("Cache-Control", "private, no-store, no-cache, must-revalidate");
    res.headers.set("Pragma", "no-cache");
  }

  return res;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 1. Rate-limit credential login attempts per client IP
  if (pathname.startsWith("/api/auth/callback/credentials") && req.method === "POST") {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";
    const ipLimit = checkRateLimit(`auth_ip:${ip}`, 25, 5 * 60 * 1000);
    if (!ipLimit.allowed) {
      return applySecurityHeaders(
        NextResponse.json(
          { error: "Too many login attempts from this network. Please wait a few minutes and try again." },
          {
            status: 429,
            headers: { "Retry-After": String(ipLimit.retryAfterSeconds) },
          }
        ),
        true
      );
    }
  }

  // 2. Protect all /admin and /api/admin routes at the edge
  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");
  const isAdminApi = pathname.startsWith("/api/admin/");
  const isStudentApi = pathname.startsWith("/api/student/");

  if (isAdminPage || isAdminApi || isStudentApi) {
    const secret = await getEdgeAuthSecret();
    const token = await getToken({ req, secret });

    if (!token) {
      if (isAdminApi || isStudentApi) {
        return applySecurityHeaders(
          NextResponse.json({ success: false, error: "Authentication required" }, { status: 401 }),
          true
        );
      }
      const loginUrl = new URL("/organizer/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return applySecurityHeaders(NextResponse.redirect(loginUrl), true);
    }

    if ((isAdminPage || isAdminApi) && token.role !== "ORGANIZER") {
      if (isAdminApi) {
        return applySecurityHeaders(
          NextResponse.json({ success: false, error: "Forbidden: Organizer role required" }, { status: 403 }),
          true
        );
      }
      return applySecurityHeaders(NextResponse.redirect(new URL("/events", req.url)), true);
    }
  }

  const isAuthOrAdminPath =
    pathname.startsWith("/organizer") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/admin");

  return applySecurityHeaders(NextResponse.next(), isAuthOrAdminPath);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|images/).*)",
  ],
};
