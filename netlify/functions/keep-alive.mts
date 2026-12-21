// Visita automatica giornaliera del database: sul piano gratuito Supabase mette in pausa
// il progetto dopo circa 7 giorni senza attività. Una lettura al giorno lo tiene attivo.
// Usa solo valori PUBBLICI (gli stessi che finiscono nel browser), nessun segreto.
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://kyjcoscljfrqeiittagh.supabase.co";
const PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_gTS0do9EtREJQnBuXY9JwA_fEKD3JeH";

export default async function keepAlive(): Promise<Response> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/topics?select=id&limit=1`, {
      headers: { apikey: PUBLISHABLE_KEY },
      signal: AbortSignal.timeout(20_000),
    });
    console.log(`keep-alive: Supabase ha risposto ${res.status}`);
    return new Response(`ok ${res.status}`);
  } catch (err) {
    console.error("keep-alive: Supabase non raggiungibile (progetto in pausa?)", err);
    return new Response("errore", { status: 502 });
  }
}

// Ogni giorno alle 06:17 UTC.
export const config = { schedule: "17 6 * * *" };
