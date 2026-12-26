import { describe, expect, it } from "vitest";
import { splitSentences } from "@/lib/read-aloud";

describe("splitSentences", () => {
  it("unisce le frasi brevi e rispetta il limite", () => {
    const t = "Prima frase. Seconda frase! Terza? " + "Parola ".repeat(60) + "fine.";
    const out = splitSentences(t, 120);
    expect(out[0]).toBe("Prima frase. Seconda frase! Terza?");
    expect(out.join(" ").replace(/\s+/g, " ")).toBe(t.replace(/\s+/g, " ").trim());
  });
  it("gestisce testo vuoto e testo senza punteggiatura", () => {
    expect(splitSentences("   ")).toEqual([]);
    expect(splitSentences("solo parole")).toEqual(["solo parole"]);
  });
});
