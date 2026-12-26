"use client";
// "Audiolibro": legge ad alta voce il testo che contiene, con la voce italiana del dispositivo
// (Web Speech API, gratis, niente file audio). Il testo si legge dal DOM già mostrato, frase per frase:
// così funziona con qualsiasi markdown e la frase letta si evidenzia nella pagina.
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { splitSentences } from "@/lib/read-aloud";

type Chunk = { el: Element; text: string };
type View = { playing: boolean; i: number; n: number; rate: number };
const RATES = [1, 1.25, 1.5, 0.85];
const BLOCKS = "h1,h2,h3,h4,p,li,td,th";
const noop = () => () => {};

function italianVoice(): SpeechSynthesisVoice | null {
  const v = speechSynthesis.getVoices().filter((x) => /^it/i.test(x.lang));
  return v.find((x) => /natural|premium|enhanced|neural|google|alice|federica|elsa|isabella/i.test(x.name)) ?? v[0] ?? null;
}

function collect(root: HTMLElement): Chunk[] {
  const out: Chunk[] = [];
  root.querySelectorAll(BLOCKS).forEach((el) => {
    if (el.querySelector(BLOCKS)) return; // solo i blocchi più interni: niente doppioni (es. <p> dentro <li>)
    for (const text of splitSentences(el.textContent ?? "")) out.push({ el, text });
  });
  return out;
}

export function ReadAloud({ children, label = "Ascolta" }: { children: ReactNode; label?: string }) {
  const supported = useSyncExternalStore(noop, () => "speechSynthesis" in window, () => false);
  const box = useRef<HTMLDivElement>(null);
  const eng = useRef({ chunks: [] as Chunk[], tok: 0 });
  const [v, setV] = useState<View>({ playing: false, i: 0, n: 0, rate: 1 });

  // Lettura: ogni volta che cambiano frase, velocità o stato, si (ri)parte dalla frase corrente.
  useEffect(() => {
    if (!supported) return;
    const e = eng.current;
    const tok = ++e.tok;
    speechSynthesis.cancel();
    box.current?.querySelectorAll(".reading").forEach((x) => x.classList.remove("reading"));
    const c = e.chunks[v.i];
    if (!v.playing || !c) return;
    c.el.classList.add("reading");
    const r = c.el.getBoundingClientRect();
    if (r.top < 80 || r.bottom > window.innerHeight) c.el.scrollIntoView({ block: "center", behavior: "smooth" });
    const u = new SpeechSynthesisUtterance(c.text);
    u.lang = "it-IT";
    const voice = italianVoice();
    if (voice) u.voice = voice;
    u.rate = v.rate;
    u.onend = () => { if (tok === e.tok) setV((s) => (s.i + 1 >= s.n ? { ...s, playing: false, i: 0 } : { ...s, i: s.i + 1 })); };
    u.onerror = (ev) => { if (tok === e.tok && ev.error !== "interrupted" && ev.error !== "canceled") setV((s) => ({ ...s, playing: false })); };
    speechSynthesis.speak(u);
  }, [supported, v.playing, v.i, v.rate]);

  // Uscendo dalla pagina la lettura si ferma.
  useEffect(() => {
    const e = eng.current;
    return () => { e.tok++; window.speechSynthesis?.cancel(); };
  }, []);

  function act(a: "play" | "prev" | "next" | "rate") {
    const e = eng.current;
    if (!e.chunks.length && box.current) e.chunks = collect(box.current);
    const n = e.chunks.length;
    if (!n) return;
    setV((s) => {
      if (a === "play") return { ...s, n, playing: !s.playing };
      if (a === "prev") return { ...s, n, i: Math.max(0, s.i - 1) };
      if (a === "next") return { ...s, n, i: Math.min(n - 1, s.i + 1) };
      return { ...s, n, rate: RATES[(RATES.indexOf(s.rate) + 1) % RATES.length] ?? 1 };
    });
  }

  const btn = "grid min-h-11 min-w-11 place-items-center rounded-full bg-white px-3 text-sm font-semibold text-ink hover:bg-slate-50";
  return (
    <div>
      {supported && (
        <div className="sticky top-16 z-10 mb-4 flex w-fit max-w-full flex-wrap items-center gap-2 rounded-3xl bg-brand-50 p-2 shadow-sm ring-1 ring-brand-100">
          <button type="button" onClick={() => act("play")} className="min-h-11 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700">
            {v.playing ? "⏸ Pausa" : v.i > 0 ? "▶ Riprendi" : `▶ ${label}`}
          </button>
          <button type="button" onClick={() => act("prev")} aria-label="Frase precedente" className={btn}>⏮</button>
          <button type="button" onClick={() => act("next")} aria-label="Frase successiva" className={btn}>⏭</button>
          <button type="button" onClick={() => act("rate")} aria-label="Velocità di lettura" className={btn}>{String(v.rate).replace(".", ",")}×</button>
          {v.n > 0 && <span className="px-2 text-xs text-slate-500">{Math.min(v.i + 1, v.n)}/{v.n}</span>}
        </div>
      )}
      <div ref={box} className="read-aloud">{children}</div>
    </div>
  );
}
