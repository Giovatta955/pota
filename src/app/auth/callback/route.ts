import { siteOrigin } from "@/lib/site-origin";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/auth-redirect";

// Ritorno da Google/Facebook (OAuth) e dai link email nel formato PKCE.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const origin = siteOrigin(request);
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }
  const reason = searchParams.get("error_description") ? "social" : "link";
  return NextResponse.redirect(`${origin}/login?errore=${reason}`);
}
