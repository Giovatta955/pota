import { describe, expect, it } from "vitest";
import { buildConcorso, paragraphsToMarkdown, type SrcArgomento, type SrcEsame } from "@/lib/content/concorso";
import { questionSchema } from "@/lib/content/schemas";
import { composeExam } from "@/lib/exam/compose";

const quiz = (id: string, livello: number, corretta = 1) => ({
  id, livello, domanda: `Domanda di prova ${id}?`, opzioni: ["uno", "due", "tre", "quattro"], corretta, spiegazione: "1896.", fonte: "manuale", uso: "x",
});
const arg = (id: string, modulo: string, ambito: string, q: ReturnType<typeof quiz>[]): SrcArgomento => ({
  id, modulo, argomento: `Argomento ${id}`, ambito_prova: ambito, fonte: "AA3",
  riassunto: "Testo del riassunto.\n\nSecondo paragrafo.", approfondimento: "COMENIO: DETTAGLI DA ESAME. Nasce nel 1592.\n\nAltro testo.",
  mappa: { label: "Radice", children: [{ label: "Figlio" }] },
  flashcard: [{ id: `${id}-F01`, fronte: "Fronte?", retro: "Retro." }], quiz: q, da_ricordare: ["a", "b", "c"],
});

describe("banca dati concorso docenti", () => {
  const argomenti = [
    arg("M01-T01", "M01 · Pedagogia", "pedagogico", [quiz("M01-T01-Q01", 1), quiz("M01-T01-Q81", 6, 3)]),
    arg("M07-T01", "M07 · Ordinamento", "orale (parte generale) e supporto allo scritto", [quiz("M07-T01-Q01", 2), quiz("M07-T01-Q80", 6)]),
    arg("M10-T01", "M10 · Prova orale", "orale", [quiz("M10-T01-Q01", 1)]),
  ];
  const esame: SrcEsame = {
    quiz: [
      { id: "M01-T01-Q81", tipo: "ufficiale", ambito_esame: "pedagogico" },
      { id: "M07-T01-Q80", tipo: "originale", ambito_esame: "metodologico-didattico" },
    ],
    prove_ufficiali: [{ nome: "PNRR2 - prova OR24_MMSS_T01", quesiti: ["M01-T01-Q81"] }],
    simulazioni: [{ numero: 1, quesiti: ["M01-T01-Q81", "M07-T01-Q80"] }],
  };
  const b = buildConcorso(argomenti, esame);

  it("converte moduli, argomenti e domande con id prefissati", () => {
    expect(b.topics.map((t) => [t.id, t.title, t.exam_weight])).toEqual([["cd-m01", "Pedagogia", 1], ["cd-m07", "Ordinamento", 1], ["cd-m10", "Prova orale", 0]]);
    expect(b.subtopics.filter((s) => s.is_free).map((s) => s.id)).toEqual(["cd-m01-t01"]);
    const q = b.questions.find((x) => x.id === "cd-M01-T01-Q81")!;
    expect(q).toMatchObject({ level: 6, correct: "D", source_kind: "official_past_exam", exam_area: "pedagogico", topic_id: "cd-m01" });
    expect(questionSchema.safeParse(q).success).toBe(true);
    expect(q.explanation).toBe("Risposta esatta: quattro. 1896.");
  });

  it("assegna l'ambito del bando: da esame.json per il L6, dall'argomento altrimenti", () => {
    const area = Object.fromEntries(b.questions.map((q) => [q.id, q.exam_area]));
    expect(area).toEqual({ "cd-M01-T01-Q01": "pedagogico", "cd-M01-T01-Q81": "pedagogico", "cd-M07-T01-Q01": null, "cd-M07-T01-Q80": "metodologico-didattico", "cd-M10-T01-Q01": null });
  });

  it("crea prove ufficiali e simulazioni e rifiuta quesiti mancanti", () => {
    expect(b.officialTests.map((t) => [t.id, t.kind, t.title])).toEqual([
      ["cd-pnrr2-prova-or24-mmss-t01", "ufficiale", "PNRR2 · prova OR24_MMSS_T01"],
      ["cd-simulazione-01", "simulazione", "Simulazione 1"],
    ]);
    expect(() => buildConcorso(argomenti, { ...esame, simulazioni: [{ numero: 2, quesiti: ["M99-T01-Q01"] }] })).toThrow(/mancanti/);
  });

  it("trasforma i titoletti in maiuscolo in sottotitoli e la mappa nel formato del sito", () => {
    expect(paragraphsToMarkdown("COMENIO: DETTAGLI DA ESAME. Nasce nel 1592.")).toBe("### COMENIO: DETTAGLI DA ESAME\n\nNasce nel 1592.");
    expect(paragraphsToMarkdown("Il DPR 275. Testo.")).toBe("Il DPR 275. Testo.");
    expect(b.maps[0]!.tree).toEqual({ title: "Radice", children: [{ title: "Figlio" }] });
  });
});

describe("composizione con sei livelli", () => {
  it("rispetta le quote per ambito e usa anche il livello 6", () => {
    const areas = { a: 10, b: 15, c: 15, d: 5, e: 5 };
    const pool = Object.keys(areas).flatMap((t) => [1, 2, 3, 4, 5, 6].flatMap((l) => Array.from({ length: 10 }, (_, i) => ({ id: `${t}-${l}-${i}`, topicId: t, level: l }))));
    let seed = 1;
    const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const { ids } = composeExam({ count: 50, minCount: 50, maxCount: 50, topics: Object.entries(areas).map(([topicId, weight]) => ({ topicId, weight })), pool, levelMix: [0, 0, 0.1, 0.2, 0.3, 0.4], rng });
    expect(ids).toHaveLength(50);
    expect(new Set(ids).size).toBe(50);
    for (const [t, n] of Object.entries(areas)) expect(ids.filter((id) => id.startsWith(`${t}-`))).toHaveLength(n);
    expect(ids.filter((id) => id.split("-")[1] === "6").length).toBeGreaterThan(10);
    expect(ids.some((id) => ["1", "2"].includes(id.split("-")[1]!))).toBe(false);
  });
});
