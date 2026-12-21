import Link from "next/link";
import { config } from "@/lib/config";
import { site } from "@/lib/site";
import { createPublicClient } from "@/lib/supabase/public";
import { getTopics } from "@/lib/courses";
import { HeroMap } from "@/components/hero-map";
import { IconArrow, IconBook, IconCards, IconCheck, IconClock, IconMap, IconQuiz, IconTarget } from "@/components/icons";

export const revalidate = 3600;

export const metadata = {
  title: "Corso TFA Sostegno — riassunti, mappe, flashcard e quiz",
  description: "Il percorso completo per il TFA sostegno: 56 sottoargomenti con riassunti, mappe concettuali, flashcard e quiz a 5 livelli, allenatore ed esame simulato.",
};

const FEATURES = [
  { icon: IconBook, title: "Riassunti chiari", text: "Ogni argomento spiegato in modo semplice, con i punti da ricordare in evidenza." },
  { icon: IconMap, title: "Mappe concettuali", text: "Schemi a rami che si aprono con un tocco, per vedere i collegamenti a colpo d'occhio." },
  { icon: IconCards, title: "Flashcard intelligenti", text: "Ripetizione spaziata: le carte che sbagli tornano prima, quelle che sai si diradano." },
  { icon: IconQuiz, title: "Quiz a 5 livelli", text: "Dalle definizioni di base ai casi pratici e normativi più insidiosi, con spiegazione." },
  { icon: IconTarget, title: "Allenatore personale", text: "Individua i tuoi punti deboli e ti propone un ripasso mirato su quelli." },
  { icon: IconClock, title: "Esame simulato", text: "Da 30 a 50 domande a tempo, come alla prova vera, con report finale." },
];

const STEPS = [
  ["Capisci", "Riassunto e mappa: in pochi minuti hai il quadro dell'argomento e i collegamenti con gli altri."],
  ["Fissa", "Le flashcard tornano quando stai per dimenticarle: ripassi poco, ma al momento giusto."],
  ["Allenati", "Quiz dal livello 1 al 5, poi allenatore sui punti deboli ed esame simulato a tempo."],
] as const;

const TICKER = ["Normativa aggiornata al 2026", "Ogni risposta ha la sua spiegazione", "Distrattori costruiti come all'esame", "Studi anche dal telefono", "Ripasso spaziato automatico", "Esame simulato a tempo"];

const COMPARE: [string, string, string][] = [
  ["Sai cosa studiare e in che ordine", "Manuali di centinaia di pagine", "Percorso diviso in blocchi brevi"],
  ["Ripasso", "Rileggere tutto da capo", "Flashcard che tornano quando servono"],
  ["Esercitazione", "Quiz sparsi, spesso senza spiegazione", "Quiz a 5 livelli, ognuno spiegato"],
  ["Punti deboli", "Li scopri il giorno della prova", "L'allenatore te li mostra subito"],
  ["Norme recenti", "Testi che possono essere già superati", "Contenuti aggiornati alle norme 2024-2026"],
];

const FAQ = [
  ["I contenuti sono ufficiali?", "No. Sono materiali originali, scritti con parole nostre e aggiornati alle norme più recenti. Il sito non è affiliato a MUR, INDIRE o università."],
  ["Cosa posso fare gratis?", "Un argomento completo: riassunti, mappe, flashcard e quiz. Gli altri argomenti, l'allenatore e l'esame simulato richiedono un piano."],
  ["Posso disdire quando voglio?", "Sì. L'abbonamento si disdice dall'area Account con due clic, senza scrivere a nessuno."],
  ["Che differenza c'è tra mensile e pass?", config.prices.passValidUntil ? "Il mensile si rinnova ogni mese; il pass si paga una volta e vale fino alla data del concorso." : "Il mensile si rinnova ogni mese; il pass si paga una volta e vale 12 mesi, senza rinnovo."],
  ["Posso studiare dal telefono?", "Sì, il sito è pensato prima di tutto per lo smartphone: ripassi anche sul bus."],
  ["Come accedo?", "Inserisci la tua email e ricevi un link: lo apri e sei dentro. Niente password da ricordare."],
] as const;

const fmt = (n: number) => n.toLocaleString("it-IT");
const btnPrimary = "inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-semibold text-white hover:bg-black";
const btnSecondary = "inline-flex items-center gap-2 rounded-full border-2 border-ink px-6 py-2.5 font-semibold text-ink hover:bg-ink hover:text-white";

export default async function TfaSostegno() {
  const db = createPublicClient();
  const [allTopics, { data: subs }] = db
    ? await Promise.all([getTopics(db), db.from("subtopics").select("topic_id,is_free")])
    : [[], { data: [] }];
  const topics = allTopics.filter((t) => t.course_id === "tfa-sostegno");
  const countOf = new Map<string, { n: number; free: boolean }>();
  for (const s of subs ?? []) {
    const k = s.topic_id as string; const c = countOf.get(k) ?? { n: 0, free: false };
    countOf.set(k, { n: c.n + 1, free: c.free || !!s.is_free });
  }
  const month = config.prices.monthlyEur.toFixed(2).replace(".", ",");
  const passLabel = config.prices.passValidUntil ? "fino al concorso" : "12 mesi";

  return (
    <main className="text-ink">
      {/* Apertura */}
      <section className="grid-paper bg-cream">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-[1.1fr_0.9fr] md:py-20">
          <div>
            <p className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-200">TFA e concorsi sostegno · aggiornato al 2026</p>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] sm:text-6xl">Il TFA sostegno è una gara a punti. <span className="highlight">Allenati</span> per vincerla.</h1>
            <p className="mt-6 max-w-xl text-lg text-slate-700">Riassunti, mappe, flashcard e quiz a cinque livelli con un percorso già pronto: sai sempre cosa studiare, in che ordine e dove sei debole.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/login?modo=registrati" className={btnPrimary}>Inizia gratis <IconArrow /></Link>
              <Link href="#come-funziona" className={btnSecondary}>Scopri il metodo</Link>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-700">
              {["Un argomento completo gratis", "Nessuna carta richiesta", "Disdici quando vuoi"].map((t) => <li key={t} className="flex items-center gap-1.5"><span className="text-brand-600"><IconCheck /></span>{t}</li>)}
            </ul>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <HeroMap />
            <div className="absolute -bottom-12 -left-4 w-60 rounded-3xl bg-white p-4 shadow-xl ring-1 ring-slate-200 sm:-left-16">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">Quiz · livello 3</p>
              <p className="mt-1 text-sm font-semibold">Entro quando il GLO approva, di norma, il PEI definitivo?</p>
              <p className="mt-2 rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-800 ring-1 ring-brand-200">✓ Entro il 31 ottobre</p>
            </div>
          </div>
        </div>
      </section>

      {/* Numeri */}
      <section className="bg-white">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-10 text-center sm:grid-cols-4">
          {[[fmt(site.stats.questions), "domande con spiegazione"], [fmt(site.stats.flashcards), "flashcard"], [fmt(site.stats.subtopics), "sottoargomenti"], [String(site.stats.levels), "livelli di difficoltà"]].map(([n, l]) => (
            <div key={l}><dt className="sr-only">{l}</dt><dd><span className="font-display block text-4xl font-extrabold text-brand-700">{n}</span><span className="text-sm text-slate-600">{l}</span></dd></div>
          ))}
        </dl>
      </section>

      {/* Striscia che scorre */}
      <section className="overflow-hidden bg-night py-4 text-white" aria-label="In breve">
        <div className="flex w-max animate-[ticker_40s_linear_infinite] gap-10 whitespace-nowrap text-sm font-semibold motion-reduce:animate-none">
          {[...TICKER, ...TICKER].map((t, i) => <span key={i} className="flex items-center gap-10">{t}<span className="text-accent" aria-hidden="true">✦</span></span>)}
        </div>
      </section>

      {/* Metodo */}
      <section id="come-funziona" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16">
        <h2 className="text-3xl font-extrabold sm:text-4xl">Un metodo in <span className="highlight">tre passi</span></h2>
        <p className="mt-3 max-w-2xl text-slate-600">Prima capisci, poi fissi, poi ti metti alla prova. Ogni sottoargomento segue sempre lo stesso schema, così non perdi tempo a organizzarti.</p>
        <ol className="mt-8 grid gap-5 md:grid-cols-3">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="rounded-3xl bg-cream p-6">
              <span className="font-display text-5xl font-extrabold text-brand-600">{i + 1}</span>
              <h3 className="font-display mt-2 text-xl font-bold">{t}</h3>
              <p className="mt-1 text-sm text-slate-700">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Funzionalità */}
      <section className="grid-paper-dark bg-brand-700 text-white" aria-labelledby="funz">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 id="funz" className="text-3xl font-extrabold sm:text-4xl">Tutto quello che serve, <span className="highlight-block">in un solo posto</span></h2>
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

      {/* Confronto */}
      <section className="mx-auto max-w-5xl px-4 py-16" aria-labelledby="confronto">
        <h2 id="confronto" className="text-center text-3xl font-extrabold sm:text-4xl">Studiare da soli o <span className="highlight">con un metodo</span></h2>
        <div className="mt-8 overflow-hidden rounded-3xl ring-1 ring-slate-200">
          <table className="w-full text-left text-sm">
            <thead><tr className="bg-slate-50"><th className="p-4 font-semibold"><span className="sr-only">Aspetto</span></th><th className="p-4 font-semibold text-slate-500">Da soli</th><th className="bg-cream p-4 font-semibold text-brand-800">Con {site.name}</th></tr></thead>
            <tbody>
              {COMPARE.map(([a, b, c]) => (
                <tr key={a} className="border-t border-slate-200">
                  <th scope="row" className="p-4 font-semibold">{a}</th>
                  <td className="p-4 text-slate-500"><span className="mr-1 text-rose-500" aria-hidden="true">✕</span>{b}</td>
                  <td className="bg-cream p-4"><span className="mr-1 text-brand-600" aria-hidden="true">✓</span>{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Argomenti come percorso */}
      {(topics ?? []).length > 0 && (
        <section id="argomenti" className="grid-paper scroll-mt-20 bg-cream-soft">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <h2 className="text-3xl font-extrabold sm:text-4xl">Il percorso, <span className="highlight">argomento per argomento</span></h2>
            <p className="mt-3 max-w-2xl text-slate-600">Segui l&apos;ordine consigliato o salta dove ti serve. Quelli con l&apos;etichetta verde puoi studiarli subito, gratis.</p>
            <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(topics ?? []).map((t, i) => {
                const c = countOf.get(t.id as string);
                return (
                  <li key={t.id as string}>
                    <Link href={`/argomenti/${t.id}`} className="group flex h-full items-start gap-4 rounded-3xl bg-white p-5 ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-lg hover:ring-brand-300">
                      <span className="font-display grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-600 text-lg font-bold text-white">{i + 1}</span>
                      <span className="flex-1">
                        <span className="block font-semibold group-hover:text-brand-700">{t.title as string}</span>
                        <span className="mt-1 flex items-center gap-2 text-sm text-slate-500">{c?.n ?? 0} sottoargomenti{c?.free && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">Gratis</span>}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      )}

      {/* Strategia */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid items-center gap-8 rounded-3xl bg-night p-8 text-white md:grid-cols-[1.4fr_1fr] md:p-12">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-accent">Guida gratuita</p>
            <h2 className="mt-2 text-3xl font-extrabold">Come si ragiona sui distrattori</h2>
            <p className="mt-3 text-slate-300">All&apos;esame le risposte sbagliate sono costruite per sembrare giuste. Impara a riconoscere le trappole più comuni: concetti vicini, date scambiate, relazioni invertite.</p>
          </div>
          <Link href="/metodo" className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-ink hover:brightness-95">Leggi la guida <IconArrow /></Link>
        </div>
      </section>

      {/* Prezzi */}
      <section id="prezzi" className="scroll-mt-20 bg-slate-50" aria-labelledby="prezzi-t">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 id="prezzi-t" className="text-center text-3xl font-extrabold sm:text-4xl">Prezzi <span className="highlight">semplici</span></h2>
          <p className="mt-3 text-center text-slate-600">Inizi gratis; quando vuoi tutto, scegli il piano che fa per te.</p>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            <Plan name="Gratis" price="0 €" note="per sempre" items={["Un argomento completo", "Riassunti, mappe, flashcard e quiz"]} excluded={["Tutti gli altri argomenti", "Allenatore ed esame simulato"]} cta="Inizia gratis" />
            <Plan name="Mensile" price={`${month} €`} note="al mese" items={["Tutti gli argomenti", "Allenatore sui punti deboli", "Esami simulati illimitati", "Disdici quando vuoi"]} cta="Scegli il mensile" />
            <Plan highlight name={`Pass ${passLabel}`} price={`${config.prices.passEur} €`} note="una tantum" items={["Tutto quello del mensile", "Un solo pagamento, nessun rinnovo", "Conviene se studi per più di 4 mesi"]} cta="Scegli il pass" />
          </div>
          <p className="mt-6 text-center text-xs text-slate-500">Prezzi IVA inclusa. Pagamenti sicuri con Stripe, che agisce come venditore ed emette la ricevuta.</p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-16" aria-labelledby="faq-t">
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

      {/* Chiusura */}
      <section className="px-4 pb-16">
        <div className="grid-paper-dark mx-auto max-w-6xl rounded-3xl bg-brand-700 px-6 py-14 text-center text-white">
          <h2 className="text-3xl font-extrabold sm:text-4xl">Inizia oggi, <span className="highlight-block">un quiz alla volta</span></h2>
          <p className="mx-auto mt-4 max-w-xl text-brand-100">Crea l&apos;account in 30 secondi e prova gratis un argomento completo.</p>
          <Link href="/login?modo=registrati" className="mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3 font-semibold text-ink hover:brightness-95">Prova gratis <IconArrow /></Link>
        </div>
      </section>
    </main>
  );
}

function Plan({ name, price, note, items, excluded = [], cta, highlight = false }: { name: string; price: string; note: string; items: string[]; excluded?: string[]; cta: string; highlight?: boolean }) {
  return (
    <div className={`relative flex flex-col rounded-3xl p-7 ${highlight ? "bg-cream ring-2 ring-ink" : "bg-white ring-1 ring-slate-200"}`}>
      {highlight && <span className="absolute -top-3 left-7 rounded-full bg-accent px-3 py-0.5 text-xs font-bold text-ink ring-1 ring-ink">Il più conveniente</span>}
      <h3 className="font-display text-xl font-bold">{name}</h3>
      <p className="mt-3"><span className="font-display text-5xl font-extrabold">{price}</span> <span className="text-sm text-slate-500">{note}</span></p>
      <ul className="mt-6 space-y-2 text-sm">
        {items.map((i) => <li key={i} className="flex gap-2"><span className="mt-0.5 text-brand-600"><IconCheck /></span>{i}</li>)}
        {excluded.map((i) => <li key={i} className="flex gap-2 text-slate-400 line-through"><span className="mt-0.5 w-5 text-center no-underline" aria-hidden="true">✕</span>{i}</li>)}
      </ul>
      <Link href="/login?modo=registrati" className={`mt-auto pt-6`}><span className={`block rounded-full px-4 py-3 text-center font-semibold ${highlight ? "bg-ink text-white hover:bg-black" : "border-2 border-ink hover:bg-ink hover:text-white"}`}>{cta}</span></Link>
    </div>
  );
}
