import Link from "next/link";
import { config } from "@/lib/config";
import { site } from "@/lib/site";
import { createPublicClient } from "@/lib/supabase/public";
import { getTopics } from "@/lib/courses";
import { IconArrow, IconBook, IconCards, IconCheck, IconClock, IconMap, IconQuiz, IconTarget } from "@/components/icons";

export const revalidate = 3600;

export const metadata = {
  title: "Corso Concorso docenti secondaria — prova scritta, prove ufficiali PNRR2 e PNRR3",
  description: "La prova scritta del concorso docenti per la secondaria: 63 argomenti con riassunti, mappe, flashcard e quiz a 5 livelli più il livello ESAME con i quesiti ufficiali PNRR2 e PNRR3, prove ufficiali complete e simulazioni a tempo.",
};

const COURSE_ID = "concorso-docenti";
const stats = site.courses.find((c) => c.slug === COURSE_ID)!.stats;

const PROVA: [string, string][] = [
  ["10", "pedagogia"],
  ["15", "psicopedagogia e inclusione"],
  ["15", "metodologia e valutazione"],
  ["5", "inglese B2"],
  ["5", "competenze digitali"],
];

const FEATURES = [
  { icon: IconBook, title: "Riassunti e approfondimenti", text: "Ogni argomento con il riassunto, l'approfondimento da esame e i punti da ricordare." },
  { icon: IconMap, title: "Mappe concettuali", text: "Autori, norme e modelli collegati in uno schema a rami." },
  { icon: IconCards, title: "Flashcard", text: "Circa 30 carte per argomento, con ripasso spaziato." },
  { icon: IconQuiz, title: "Quiz a 5 livelli + ESAME", text: "Dalle definizioni ai casi più sottili, poi il livello ESAME con i quesiti ufficiali." },
  { icon: IconClock, title: "Prove ufficiali", text: "Le 13 prove PNRR2 e PNRR3 della secondaria, complete, a tempo come il giorno del concorso." },
  { icon: IconTarget, title: "Simulazioni come il bando", text: "50 quesiti in 100 minuti con la ripartizione 10/15/15/5/5, punteggio in centesimi e soglia 70." },
];

const btnPrimary = "inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-semibold text-white hover:bg-black";
const btnSecondary = "inline-flex items-center gap-2 rounded-full border-2 border-ink px-6 py-2.5 font-semibold text-ink hover:bg-ink hover:text-white";
const fmt = (n: number) => n.toLocaleString("it-IT");

export default async function ConcorsoDocenti() {
  const db = createPublicClient();
  const [allTopics, { data: subs }] = db ? await Promise.all([getTopics(db), db.from("subtopics").select("topic_id,is_free")]) : [[], { data: [] }];
  const topics = allTopics.filter((t) => t.course_id === COURSE_ID);
  const countOf = new Map<string, { n: number; free: boolean }>();
  for (const s of subs ?? []) {
    const k = s.topic_id as string;
    const c = countOf.get(k) ?? { n: 0, free: false };
    countOf.set(k, { n: c.n + 1, free: c.free || !!s.is_free });
  }

  return (
    <main className="text-ink">
      <section className="grid-paper bg-cream">
        <div className="mx-auto max-w-5xl px-4 py-14 md:py-20">
          <nav className="text-sm text-slate-500" aria-label="Percorso"><Link href="/" className="hover:text-brand-700">Home</Link> <span aria-hidden="true">/</span> Concorso docenti</nav>
          <span className="mt-5 inline-flex rounded-full bg-accent px-3 py-1 text-xs font-bold text-ink">Disponibile</span>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.1] sm:text-6xl">Concorso docenti: <span className="highlight">la prova scritta</span>, passo dopo passo.</h1>
          <p className="mt-6 max-w-2xl text-lg text-slate-700">Il percorso per lo scritto del concorso ordinario della secondaria (posto comune): tutti gli argomenti del programma, quiz a cinque livelli con spiegazione e, alla fine, il livello ESAME con i quesiti veri delle prove PNRR2 e PNRR3.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/login?modo=registrati" className={btnPrimary}>Inizia gratis <IconArrow /></Link>
            <Link href="#argomenti" className={btnSecondary}>Vedi gli argomenti</Link>
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-700">
            {["Un argomento completo gratis", "Nessuna carta richiesta", "Un piano vale per tutti i corsi"].map((t) => <li key={t} className="flex items-center gap-1.5"><span className="text-brand-600"><IconCheck /></span>{t}</li>)}
          </ul>
        </div>
      </section>

      <section className="bg-white">
        <dl className="mx-auto grid max-w-5xl grid-cols-2 gap-6 px-4 py-10 text-center sm:grid-cols-4">
          {[[fmt(stats.questions), "domande con spiegazione"], [fmt(stats.flashcards), "flashcard"], [String(stats.subtopics), "argomenti"], ["13", "prove ufficiali complete"]].map(([n, l]) => (
            <div key={l}><dt className="sr-only">{l}</dt><dd><span className="font-display block text-4xl font-extrabold text-brand-700">{n}</span><span className="text-sm text-slate-600">{l}</span></dd></div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-16" aria-labelledby="prova-t">
        <h2 id="prova-t" className="text-3xl font-extrabold sm:text-4xl">Com&apos;è fatta <span className="highlight">la prova</span></h2>
        <p className="mt-3 max-w-2xl text-slate-600">50 quesiti a risposta multipla in 100 minuti, 2 punti per risposta esatta, nessuna penalità. Si passa con almeno 70/100. Le simulazioni del corso seguono la stessa ripartizione.</p>
        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-5">
          {PROVA.map(([n, l]) => (
            <li key={l} className="rounded-3xl bg-cream p-5 text-center"><span className="font-display block text-4xl font-extrabold text-brand-700">{n}</span><span className="text-sm text-slate-700">{l}</span></li>
          ))}
        </ul>
      </section>

      <section className="grid-paper-dark bg-brand-700 text-white" aria-labelledby="funz">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 id="funz" className="text-3xl font-extrabold sm:text-4xl">Dal riassunto <span className="highlight-block">alla prova vera</span></h2>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-3xl bg-white p-6 text-ink">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-accent text-ink"><Icon /></span>
                <h3 className="font-display mt-4 text-lg font-bold">{title}</h3>
                <div className="mt-2 h-px bg-slate-200" />
                <p className="mt-3 text-sm text-slate-600">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {topics.length > 0 && (
        <section id="argomenti" className="grid-paper scroll-mt-20 bg-cream-soft">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <h2 className="text-3xl font-extrabold sm:text-4xl">Il percorso, <span className="highlight">modulo per modulo</span></h2>
            <p className="mt-3 max-w-2xl text-slate-600">Segui l&apos;ordine consigliato o salta dove ti serve. Quelli con l&apos;etichetta verde puoi studiarli subito, gratis.</p>
            <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {topics.map((t, i) => {
                const c = countOf.get(t.id);
                return (
                  <li key={t.id}>
                    <Link href={`/argomenti/${t.id}`} className="group flex h-full items-start gap-4 rounded-3xl bg-white p-5 ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-lg hover:ring-brand-300">
                      <span className="font-display grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-600 text-lg font-bold text-white">{i + 1}</span>
                      <span className="flex-1">
                        <span className="block font-semibold group-hover:text-brand-700">{t.title}</span>
                        <span className="mt-1 flex items-center gap-2 text-sm text-slate-500">{c?.n ?? 0} argomenti{c?.free && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">Gratis</span>}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      )}

      <section id="prezzi" className="scroll-mt-20 px-4 py-16">
        <div className="grid-paper-dark mx-auto max-w-6xl rounded-3xl bg-brand-700 px-6 py-14 text-center text-white">
          <h2 className="text-3xl font-extrabold sm:text-4xl">Inizia oggi, <span className="highlight-block">un quiz alla volta</span></h2>
          <p className="mx-auto mt-4 max-w-xl text-brand-100">Prova gratis un argomento completo. Con il piano mensile ({config.prices.monthlyEur.toFixed(2).replace(".", ",")} €) o il pass ({config.prices.passEur} €) sblocchi tutto, prove ufficiali comprese, per entrambi i corsi.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/login?modo=registrati" className="inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3 font-semibold text-ink hover:brightness-95">Prova gratis <IconArrow /></Link>
            <Link href="/tfa-sostegno#prezzi" className="inline-flex items-center gap-2 rounded-full border-2 border-white px-7 py-2.5 font-semibold text-white hover:bg-white hover:text-ink">Confronta i piani</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
