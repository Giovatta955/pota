import Link from "next/link";
import { IconArrow, IconCheck } from "@/components/icons";

export const metadata = {
  title: "Corso Concorso docenti — in preparazione",
  description: "Il corso per la prova scritta del concorso docenti è in preparazione: pedagogia, psicologia, didattica, normativa scolastica, inglese e competenze digitali, con quiz a 5 livelli e simulazioni a tempo.",
};

const AREAS: [string, string][] = [
  ["Pedagogia e psicologia", "Teorie dello sviluppo e dell'apprendimento, autori, motivazione, inclusione."],
  ["Didattica e metodologie", "Progettazione, valutazione, metodologie attive, UDA, didattica digitale."],
  ["Normativa scolastica", "Autonomia, organi collegiali, ordinamenti, inclusione, stato giuridico del docente."],
  ["Inglese", "Comprensione di testi e quiz di livello B2."],
  ["Competenze digitali", "Strumenti e ambienti digitali per la didattica."],
];

export default function ConcorsoDocenti() {
  return (
    <main className="text-ink">
      <section className="grid-paper bg-cream">
        <div className="mx-auto max-w-4xl px-4 py-14 md:py-20">
          <nav className="text-sm text-slate-500" aria-label="Percorso"><Link href="/" className="hover:text-brand-700">Home</Link> <span aria-hidden="true">/</span> Concorso docenti</nav>
          <span className="mt-5 inline-flex rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600 ring-1 ring-slate-300">In arrivo</span>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.1] sm:text-6xl">Concorso docenti: <span className="highlight">la prova scritta</span>, passo dopo passo.</h1>
          <p className="mt-6 max-w-2xl text-lg text-slate-700">Stiamo preparando il corso per il concorso docenti con lo stesso metodo del corso TFA: un percorso già pronto, quiz a cinque livelli con spiegazione e simulazioni a tempo della prova scritta.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/login?modo=registrati" className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-semibold text-white hover:bg-black">Crea l&apos;account gratis <IconArrow /></Link>
            <Link href="/tfa-sostegno" className="inline-flex items-center gap-2 rounded-full border-2 border-ink px-6 py-2.5 font-semibold hover:bg-ink hover:text-white">Intanto guarda il corso TFA</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-16">
        <h2 className="text-3xl font-extrabold">Cosa conterrà</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {AREAS.map(([t, d]) => (
            <li key={t} className="rounded-3xl bg-white p-6 ring-1 ring-slate-200">
              <h3 className="font-display text-lg font-bold">{t}</h3>
              <p className="mt-2 text-sm text-slate-600">{d}</p>
            </li>
          ))}
        </ul>
        <div className="mt-10 rounded-3xl bg-brand-700 p-8 text-white grid-paper-dark">
          <h2 className="text-2xl font-extrabold">Puoi già iniziare</h2>
          <ul className="mt-4 space-y-2 text-brand-50">
            {["Normativa, pedagogia, psicologia e didattica del corso TFA servono anche al concorso.", "La guida ai distrattori vale per qualsiasi prova a scelta multipla.", "Con l'account gratuito studi subito un argomento completo."].map((t) => <li key={t} className="flex gap-2"><span className="text-accent"><IconCheck /></span>{t}</li>)}
          </ul>
          <Link href="/metodo" className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-ink hover:brightness-95">Leggi la guida ai quiz <IconArrow /></Link>
        </div>
      </section>
    </main>
  );
}
