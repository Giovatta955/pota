import Link from "next/link";
import { site } from "@/lib/site";
import { HeroMap } from "@/components/hero-map";
import { IconArrow, IconBook, IconCards, IconCheck, IconClock, IconMap, IconQuiz, IconTarget } from "@/components/icons";

export const revalidate = 3600;

const METHOD = [
  { icon: IconBook, title: "Riassunti chiari", text: "Ogni argomento spiegato in modo semplice, con i punti da ricordare in evidenza." },
  { icon: IconMap, title: "Mappe concettuali", text: "Schemi a rami per vedere i collegamenti a colpo d'occhio." },
  { icon: IconCards, title: "Flashcard intelligenti", text: "Ripetizione spaziata: ripassi poco, ma al momento giusto." },
  { icon: IconQuiz, title: "Quiz a livelli", text: "Dalle definizioni ai casi più insidiosi, sempre con la spiegazione; per il concorso anche il livello ESAME con i quesiti ufficiali." },
  { icon: IconTarget, title: "Allenatore personale", text: "Trova i tuoi punti deboli e ti propone un ripasso mirato." },
  { icon: IconClock, title: "Esame simulato", text: "Domande a tempo come alla prova vera, con report finale." },
];

const FAQ = [
  ["Che corsi ci sono?", "Due corsi, entrambi disponibili: TFA Sostegno e Concorso docenti per la secondaria (prova scritta), con le prove ufficiali PNRR2 e PNRR3 per allenarti. Un piano vale per tutti e due."],
  ["Posso provare gratis?", "Sì. Crei l'account con email e password, senza carta, e studi subito un argomento completo di ogni corso."],
  ["I contenuti sono ufficiali?", "Sono materiali originali, scritti con parole nostre e aggiornati alle norme più recenti. Solo il livello ESAME del concorso docenti riporta i quesiti delle prove ufficiali pubblicate dal Ministero, con la fonte e una spiegazione nostra. Il sito non è affiliato a MUR, MIM, INDIRE o università."],
  ["Posso studiare dal telefono?", "Sì, il sito è pensato prima di tutto per lo smartphone."],
  ["Posso disdire quando voglio?", "Sì. L'abbonamento si disdice dall'area Account con due clic."],
] as const;

const fmt = (n: number) => n.toLocaleString("it-IT");

export default function Home() {
  return (
    <main className="text-ink">
      {/* Apertura */}
      <section className="grid-paper bg-cream">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-[1.1fr_0.9fr] md:py-20">
          <div>
            <p className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-200">Formazione per chi insegna · aggiornato al 2026</p>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] sm:text-6xl">Preparati alla scuola, <span className="highlight">un quiz alla volta</span>.</h1>
            <p className="mt-6 max-w-xl text-lg text-slate-700">Corsi online per il TFA sostegno e per il concorso docenti, con lo stesso metodo: riassunti, mappe, flashcard e quiz a livelli, un percorso già pronto e un allenatore che ti dice dove sei debole.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#corsi" className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-semibold text-white hover:bg-black">Scegli il tuo corso <IconArrow /></Link>
              <Link href="/login?modo=registrati" className="inline-flex items-center gap-2 rounded-full border-2 border-ink px-6 py-2.5 font-semibold hover:bg-ink hover:text-white">Prova gratis</Link>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-700">
              {["Prova gratuita senza carta", "Studi anche dal telefono", "Disdici quando vuoi"].map((t) => <li key={t} className="flex items-center gap-1.5"><span className="text-brand-600"><IconCheck /></span>{t}</li>)}
            </ul>
          </div>
          <div className="mx-auto w-full max-w-md"><HeroMap /></div>
        </div>
      </section>

      {/* Corsi */}
      <section id="corsi" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16" aria-labelledby="corsi-t">
        <h2 id="corsi-t" className="text-3xl font-extrabold sm:text-4xl">I nostri <span className="highlight">corsi</span></h2>
        <p className="mt-3 max-w-2xl text-slate-600">Scegli l&apos;obiettivo: ogni corso ha il suo percorso, con lo stesso metodo di studio.</p>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {site.courses.map((c) => {
            const live = c.status === "attivo";
            return (
              <article key={c.slug} className={`flex flex-col rounded-3xl p-7 ${live ? "bg-brand-700 text-white grid-paper-dark" : "bg-cream ring-1 ring-slate-200"}`}>
                <span className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${live ? "bg-accent text-ink" : "bg-white text-slate-600 ring-1 ring-slate-300"}`}>{live ? "Disponibile" : "In arrivo"}</span>
                <h3 className="font-display mt-4 text-3xl font-extrabold">{c.title}</h3>
                <p className={`mt-2 ${live ? "text-brand-100" : "text-slate-600"}`}>{c.tagline}</p>
                {live ? (
                  <ul className="mt-5 grid grid-cols-2 gap-3 text-sm">
                    {[[fmt(c.stats.questions), "domande"], [fmt(c.stats.flashcards), "flashcard"], [String(c.stats.subtopics), "argomenti"], [String(c.stats.levels), "livelli"]].map(([n, l]) => (
                      <li key={l} className="rounded-2xl bg-white/10 px-4 py-3"><span className="font-display block text-2xl font-extrabold">{n}</span>{l}</li>
                    ))}
                  </ul>
                ) : (
                  <ul className="mt-5 space-y-2 text-sm text-slate-700">
                    {["Stesso metodo: riassunti, mappe, flashcard, quiz", "Simulazioni della prova scritta a tempo", "Chi studia per il TFA ha già una base comune"].map((t) => <li key={t} className="flex gap-2"><span className="text-brand-600"><IconCheck /></span>{t}</li>)}
                  </ul>
                )}
                <div className="mt-auto pt-7">
                  <Link href={`/${c.slug}`} className={`inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold ${live ? "bg-accent text-ink hover:brightness-95" : "border-2 border-ink hover:bg-ink hover:text-white"}`}>
                    {live ? "Vai al corso" : "Scopri il corso"} <IconArrow />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Metodo comune */}
      <section className="bg-slate-50" aria-labelledby="metodo-t">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 id="metodo-t" className="text-3xl font-extrabold sm:text-4xl">Un metodo, <span className="highlight">tutti i corsi</span></h2>
          <p className="mt-3 max-w-2xl text-slate-600">Prima capisci, poi fissi, poi ti metti alla prova. Ogni corso usa gli stessi strumenti, così impari il metodo una volta sola.</p>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {METHOD.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-3xl bg-white p-6 ring-1 ring-slate-200">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-accent text-ink"><Icon /></span>
                <h3 className="font-display mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm text-slate-600">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Guida */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid items-center gap-8 rounded-3xl bg-night p-8 text-white md:grid-cols-[1.4fr_1fr] md:p-12">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-accent">Guida gratuita</p>
            <h2 className="mt-2 text-3xl font-extrabold">Come si ragiona sui distrattori</h2>
            <p className="mt-3 text-slate-300">Vale per il TFA e per il concorso: le risposte sbagliate sono costruite per sembrare giuste. Impara a riconoscere le trappole più comuni.</p>
          </div>
          <Link href="/metodo" className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-ink hover:brightness-95">Leggi la guida <IconArrow /></Link>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 pb-16" aria-labelledby="faq-t">
        <h2 id="faq-t" className="text-center text-3xl font-extrabold sm:text-4xl">Domande frequenti</h2>
        <div className="mt-8 space-y-3">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group rounded-3xl bg-white p-5 ring-1 ring-slate-200 open:bg-cream-soft">
              <summary className="flex cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">{q}<span className="ml-4 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent text-lg transition group-open:rotate-45">+</span></summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
