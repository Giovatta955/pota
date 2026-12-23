// Configurazione per pubblicare il sito su Cloudflare Workers (adattatore OpenNext).
// Cache delle pagine (ISR) su Workers KV: rientra nel piano gratuito, senza carta di credito.
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";

export default defineCloudflareConfig({
  incrementalCache: kvIncrementalCache,
});
