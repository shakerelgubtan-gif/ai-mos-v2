import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  const supabase = await import("@/lib/supabase/server").then((m) => m.createClient());

  // OAuth provider callback (Google, etc.)
  if (searchParams.get("access_token") || searchParams.get("refresh_token")) {
    await supabase.auth.setSession({
      access_token: searchParams.get("access_token")!,
      refresh_token: searchParams.get("refresh_token")!,
    });
    return NextResponse.redirect(`${origin}${next}`);
  }

  // PKCE flow (email/password)
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // Fall back to dashboard even on error — the middleware will handle auth state.
  return NextResponse.redirect(`${origin}/dashboard`);
}
