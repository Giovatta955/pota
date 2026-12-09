/** Accetta solo percorsi interni (es. "/reimposta-password"), per evitare redirect verso altri siti. */
export function safeNext(next: string | null | undefined, fallback = "/dashboard"): string {
  return next && /^\/(?!\/)[\w\-/]*$/.test(next) ? next : fallback;
}
