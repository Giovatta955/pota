// Conversione della banca dati "Concorso docenti secondaria" (formato TFA: riassunto, approfondimento,
// mappa, flashcard, quiz L1-L6) nel formato del sito. Funzioni pure, senza I/O.
import { OPTION_KEYS, type MapNode, type Question } from "./schemas";

export const CONCORSO_COURSE_ID = "concorso-docenti";
const PREFIX = "cd-";

/** Ripartizione dello scritto dal bando (DDG 2865/2026): 50 quesiti. */
export const CONCORSO_AREAS = {
  pedagogico: 10,
  psicopedagogico: 15,
  "metodologico-didattico": 15,
  inglese: 5,
  "competenze digitali": 5,
} as const;
export type ConcorsoArea = keyof typeof CONCORSO_AREAS;
export const isArea = (s: unknown): s is ConcorsoArea => typeof s === "string" && s in CONCORSO_AREAS;

export type SrcMap = { label: string; children?: SrcMap[] };
export type SrcQuiz = {
  id: string;
  livello: number;
  domanda: string;
  opzioni: string[];
  corretta: number;
  spiegazione: string;
  fonte?: string;
  uso?: string;
};
export type SrcArgomento = {
  id: string; // M01-T01
  modulo: string; // "M01 · Pedagogia"
  argomento: string;
  ambito_prova: string;
  fonte?: string;
  riassunto: string;
  approfondimento: string;
  mappa: SrcMap;
  flashcard: { id: string; fronte: string; retro: string }[];
  quiz: SrcQuiz[];
  da_ricordare: string[];
};
export type SrcEsame = {
  quiz: { id: string; tipo: "ufficiale" | "originale"; ambito_esame: string; concorso?: string }[];
  prove_ufficiali: { nome: string; quesiti: string[] }[];
  simulazioni: { numero: number; quesiti: string[] }[];
};

export const topicIdOf = (modulo: string) => `${PREFIX}${modulo.slice(0, 3).toLowerCase()}`;
export const subtopicIdOf = (argomentoId: string) => `${PREFIX}${argomentoId.toLowerCase()}`;
export const questionIdOf = (quizId: string) => `${PREFIX}${quizId}`;

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** "M01 · Pedagogia" → "Pedagogia" */
export function moduleTitle(modulo: string): string {
  return modulo.replace(/^M\d+\s*[·.:-]\s*/, "").trim() || modulo;
}

export function convertMap(n: SrcMap): MapNode {
  const out: MapNode = { title: n.label.trim() };
  if (n.children?.length) out.children = n.children.map(convertMap);
  return out;
}

/** Paragrafi che iniziano con un titoletto in maiuscolo ("COMENIO: DETTAGLI DA ESAME. ...") diventano sottotitoli. */
const HEADING = /^([A-ZÀÈÉÌÒÙ0-9][A-ZÀÈÉÌÒÙ0-9'’ ,:;&/–-]{3,}(?:\s*\([^)]*\))?)\.\s+/;
export function paragraphsToMarkdown(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      const m = HEADING.exec(p);
      return m && /[A-ZÀÈÉÌÒÙ]{3}/.test(m[1]!) ? `### ${m[1]!.trim()}\n\n${p.slice(m[0].length)}` : p;
    })
    .join("\n\n");
}

export function summaryMarkdown(a: SrcArgomento): string {
  const parts = [paragraphsToMarkdown(a.riassunto), "## Approfondimento", paragraphsToMarkdown(a.approfondimento)];
  if (a.fonte) parts.push(`*Fonti: ${a.fonte}*`);
  return parts.join("\n\n");
}

export function convertQuestion(
  q: SrcQuiz,
  ctx: { topicId: string; subtopicId: string; area: string | null; official: boolean },
): Question & { exam_area: string | null } {
  if (q.opzioni.length !== 4) throw new Error(`${q.id}: servono 4 opzioni`);
  if (!(q.corretta >= 0 && q.corretta <= 3)) throw new Error(`${q.id}: risposta corretta fuori intervallo`);
  const correctText = q.opzioni[q.corretta]!.trim();
  let explanation = q.spiegazione.trim();
  // alcune spiegazioni sono solo un dato ("1896."): si premette la risposta esatta
  if (explanation.length < 20) explanation = `Risposta esatta: ${correctText.replace(/\.$/, "")}. ${explanation}`.trim();
  return {
    id: questionIdOf(q.id),
    topic_id: ctx.topicId,
    subtopic_id: ctx.subtopicId,
    level: q.livello,
    stem: q.domanda.trim(),
    options: q.opzioni.map((text, i) => ({ key: OPTION_KEYS[i]!, text: text.trim() })),
    correct: OPTION_KEYS[q.corretta]!,
    explanation,
    reference: q.fonte?.trim() || null,
    source_kind: ctx.official ? "official_past_exam" : "original",
    status: "published",
    exam_area: ctx.area,
  };
}

export type ConcorsoBundle = ReturnType<typeof buildConcorso>;

/** `freeSubtopic`: argomento gratuito (anteprima), di default il primo. */
export function buildConcorso(argomenti: SrcArgomento[], esame: SrcEsame, opts: { freeArgomento?: string } = {}) {
  const sorted = [...argomenti].sort((a, b) => a.id.localeCompare(b.id));
  const freeId = opts.freeArgomento ?? sorted[0]?.id;
  const esameById = new Map(esame.quiz.map((q) => [q.id, q]));

  const topics: { id: string; course_id: string; title: string; position: number; exam_weight: number }[] = [];
  for (const a of sorted) {
    const id = topicIdOf(a.modulo);
    if (!topics.some((t) => t.id === id))
      // M10 (prova orale) non entra nello scritto
      topics.push({ id, course_id: CONCORSO_COURSE_ID, title: moduleTitle(a.modulo), position: 100 + topics.length, exam_weight: a.ambito_prova.startsWith("orale") && !a.ambito_prova.includes("scritto") ? 0 : 1 });
  }

  const subtopics = sorted.map((a) => ({
    id: subtopicIdOf(a.id),
    topic_id: topicIdOf(a.modulo),
    title: a.argomento.trim(),
    position: Number(a.id.slice(-2)) || 0,
    exam_weight: 1,
    is_free: a.id === freeId,
  }));
  const summaries = sorted.map((a) => ({ subtopic_id: subtopicIdOf(a.id), markdown: summaryMarkdown(a), key_points: a.da_ricordare.slice(0, 12) }));
  const maps = sorted.map((a) => ({ subtopic_id: subtopicIdOf(a.id), tree: convertMap(a.mappa) }));
  const flashcards = sorted.flatMap((a) =>
    a.flashcard.map((f) => ({ id: `${PREFIX}${f.id}`, subtopic_id: subtopicIdOf(a.id), front: f.fronte.trim(), back: f.retro.trim() })),
  );
  const questions = sorted.flatMap((a) =>
    a.quiz.map((q) => {
      const e = esameById.get(q.id);
      const area = e && isArea(e.ambito_esame) ? e.ambito_esame : isArea(a.ambito_prova) ? a.ambito_prova : null;
      return convertQuestion(q, { topicId: topicIdOf(a.modulo), subtopicId: subtopicIdOf(a.id), area, official: e?.tipo === "ufficiale" });
    }),
  );

  const known = new Set(questions.map((q) => q.id));
  const officialTests = [
    ...esame.prove_ufficiali.map((p, i) => ({ id: `${PREFIX}${slug(p.nome)}`, kind: "ufficiale" as const, title: p.nome.replace(" - ", " · "), position: i, question_ids: p.quesiti.map(questionIdOf) })),
    ...esame.simulazioni.map((s, i) => ({ id: `${PREFIX}simulazione-${String(s.numero).padStart(2, "0")}`, kind: "simulazione" as const, title: `Simulazione ${s.numero}`, position: i, question_ids: s.quesiti.map(questionIdOf) })),
  ].map((t) => ({ ...t, course_id: CONCORSO_COURSE_ID }));
  for (const t of officialTests) {
    const missing = t.question_ids.filter((id) => !known.has(id));
    if (missing.length) throw new Error(`${t.title}: quesiti mancanti ${missing.slice(0, 5).join(", ")}`);
  }
  return { topics, subtopics, summaries, maps, flashcards, questions, officialTests };
}
