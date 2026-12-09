// Quali accessi social sono attivi in Supabase: letto dalle impostazioni pubbliche di Auth (cache 5 minuti),
// così i pulsanti si attivano da soli quando configuri Google o Facebook nel pannello di Supabase.
export type SocialProviders = { google: boolean; facebook: boolean };

export async function getSocialProviders(): Promise<SocialProviders> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return { google: false, facebook: false };
  try {
    const res = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key }, next: { revalidate: 300 } });
    if (!res.ok) return { google: false, facebook: false };
    const data = (await res.json()) as { external?: Record<string, boolean> };
    return { google: !!data.external?.google, facebook: !!data.external?.facebook };
  } catch {
    return { google: false, facebook: false };
  }
}
