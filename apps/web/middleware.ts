import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const defaultLocale = "en";

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Skip auth for E2E tests
  const isE2ETest = request.headers.get("x-e2e-test") === "true";

  // Auth session refresh (skip for E2E tests)
  const { response: authResponse, user } = isE2ETest
    ? { response: NextResponse.next(), user: null }
    : await updateSession(request);

  // Auth-guarded routes (apply to all locale prefixes) - skip for E2E tests
  const protectedPaths = ["/dashboard", "/onboarding"];
  const isProtected = protectedPaths.some((p) => pathname.includes(p));

  // Redirect unauthenticated users to /login (skip for E2E tests)
  if (!isE2ETest && isProtected && !user) {
    const locale = pathname.split("/")[1] || defaultLocale;
    const loginUrl = new URL(`/${locale}/login`, request.url);
    loginUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect already-logged-in users away from /login (skip for E2E tests)
  // Only redirect if not on auth callback
  if (!isE2ETest && user && pathname.includes("/login") && !pathname.includes("/auth/callback")) {
    const locale = pathname.split("/")[1] || defaultLocale;
    const redirectTo = request.nextUrl.searchParams.get("redirectTo") || `/${locale}/dashboard`;
    return NextResponse.redirect(new URL(redirectTo, request.url));
  }

  return authResponse;
}

export const config = {
  matcher: [
    // Match all pathnames except for
    // - … if they start with `/api`, `/_next` or `/_vercel`
    // - … the ones containing a dot (e.g. `favicon.ico`)
    "/((?!api|_next|_vercel|.*\\..*).*)",
  ],
};
