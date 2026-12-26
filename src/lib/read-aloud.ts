/** Divide un testo in frasi da leggere ad alta voce, unendo le frasi brevi fino a circa `max` caratteri
 * (alcuni browser interrompono la lettura di testi troppo lunghi). */
export function splitSentences(text: string, max = 220): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const parts = clean.match(/[^.!?;:]+[.!?;:]+["'»)\]]*\s*|[^.!?;:]+$/g) ?? [clean];
  const out: string[] = [];
  let cur = "";
  for (const p of parts) {
    if (cur && (cur + p).length > max) { out.push(cur.trim()); cur = ""; }
    cur += p;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
