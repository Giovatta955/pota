// Worker di Cloudflare: il sito Next.js (generato da OpenNext) più un'attività pianificata.
// L'attività "scheduled" visita il database ogni giorno: sul piano gratuito Supabase
// mette in pausa il progetto dopo circa 7 giorni senza attività. Solo valori PUBBLICI, nessun segreto.
// @ts-expect-error: file generato da `opennextjs-cloudflare build`
import { default as handler } from "../.open-next/worker.js";

type Env = { NEXT_PUBLIC_SUPABASE_URL?: string; NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?: string };

const worker = {
  fetch: handler.fetch,

  async scheduled(_event: unknown, env: Env) {
    const url = env.NEXT_PUBLIC_SUPABASE_URL;
    const key = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) return console.error("keep-alive: variabili Supabase mancanti");
    const res = await fetch(`${url}/rest/v1/topics?select=id&limit=1`, { headers: { apikey: key } });
    console.log(`keep-alive: Supabase ha risposto ${res.status}`);
  },
};

export default worker;

// Necessari a OpenNext (cache e code di rivalidazione).
// @ts-expect-error: file generato da `opennextjs-cloudflare build`
export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "../.open-next/worker.js";
