import Link from "next/link";
import { config } from "@/lib/config";
import { site } from "@/lib/site";
import { createPublicClient } from "@/lib/supabase/public";
import { IconArrow, IconBook, IconCards, IconCheck, IconClock, IconMap, IconQuiz, IconTarget } from "@/components/icons";

export const revalidate = 3600;

const FEATURES = [
  { icon: IconBook, title: "Riassunti chiari", text: "Ogni argomento spiegato in modo semplice, con i punti da ricordare in evidenza." },
  { icon: IconMap, title: "Mappe concettuali", text: "Schemi a rami che si aprono con un tocco, per vedere i collegamenti a colpo d'occhio." },
  { icon: IconCards, title: "Flashcard intelligenti", text: "Ripetizione spaziata: le carte che sbagli tornano prima, quelle che sai si diradano." },
  { icon: IconQuiz, title: "Quiz a 5 livelli", text: "Dalle definizioni di base ai casi pratici e normativi più insidiosi, con spiegazione." },
  { icon: IconTarget, title: "Allenatore personale", text: "Individua i tuoi punti deboli e ti propone un ripasso mirato su quelli." },
  { icon: IconClock, title: "Esame simulato", text: "Da 30 a 50 domande a tempo, come alla prova vera, con report finale." },
];

const STEPS = [
  ["Prova gratis", "Crei l'account con la tua email, senza password e senza carta, e studi subito un argomento completo."],
  ["Studia e ripassa", "Leggi il riassunto, guarda la mappa, ripassa con le flashcard e mettiti alla prova con i quiz."],
  ["Allenati sui punti deboli", "L'allenatore ti mostra dove sbagli di più; l'esame simulato ti dice se sei pronto."],
] as const;

const FAQ = [
  ["I contenuti sono ufficiali?", "No. Sono materiali originali, scritti con parole nostre e aggiornati alle norme più recenti. Il sito non è affiliato a MUR, INDIRE o università."],
  ["Cosa posso fare gratis?", "Un argomento completo: riassunti, mappe, flashcard e quiz. Gli altri argomenti, l'allenatore e l'esame simulato richiedono un piano."],
  ["Posso disdire quando voglio?", "Sì. L'abbonamento si disdice dall'area Account con due clic, senza scrivere a nessuno."],
  ["Che differenza c'è tra mensile e pass?", config.prices.passValidUntil ? "Il mensile si rinnova ogni mese; il pass si paga una volta e vale fino alla data del concorso." : "Il mensile si rinnova ogni mese; il pass si paga una volta e vale 12 mesi, senza rinnovo."],
  ["Posso studiare dal telefono?", "Sì, il sito è pensato prima di tutto per lo smartphone: ripassi anche sul bus."],
  ["Come accedo?", "Inserisci la tua email e ricevi un link: lo apri e sei dentro. Niente password da ricordare."],
] as const;

const fmt = (n: number) => n.toLocaleString("it-IT");

export default async function Home() {
  const db = createPublicClient();
  const [{ data: topics }, { data: subs }] = db
    ? await Promise.all([db.from("topics").select("id,title").order("position"), db.from("subtopics").select("topic_id,is_free")])
    : [{ data: [] }, { data: [] }];
  const countOf = new Map<string, { n: number; free: boolean }>();
  for (const s of subs ?? []) {
    const k = s.topic_id as string; const c = countOf.get(k) ?? { n: 0, free: false };
    countOf.set(k, { n: c.n + 1, free: c.free || !!s.is_free });
  }
  const month = config.prices.monthlyEur.toFixed(2).replace(".", ",");
  const passLabel = config.prices.passValidUntil ? "fino al concorso" : "12 mesi";

  return (
    <main>
      {/* Hero */}
      <section className="bg-gradient-to-b from-indigo-50 via-white to-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200">TFA e concorsi sostegno · aggiornato al 2026</p>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Preparati al TFA sostegno <span className="text-indigo-600">senza perderti nei manuali</span></h1>
            <p className="mt-5 text-lg text-slate-600">Riassunti chiari, mappe concettuali, flashcard e quiz a cinque livelli: tutto quello che serve per arrivare alla prova sicuro di te, anche dal telefono.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/login" className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white shadow-md shadow-indigo-200 hover:bg-indigo-700">Inizia gratis <IconArrow /></Link>
              <Link href="#argomenti" className="rounded-xl bg-white px-6 py-3 font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50">Guarda gli argomenti</Link>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
              {["Un argomento completo gratis", "Nessuna carta richiesta", "Disdici quando vuoi"].map((t) => <li key={t} className="flex items-center gap-1.5"><span className="text-emerald-600"><IconCheck /></span>{t}</li>)}
            </ul>
          </div>
          <div className="relative">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-indigo-100">
              <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Quiz · livello 3</p>
              <p className="mt-3 font-semibold">Entro quando il GLO approva, di norma, il PEI definitivo?</p>
              <ul className="mt-4 space-y-2 text-sm">
                {[["Entro il 30 giugno", false], ["Entro il 31 ottobre", true], ["Entro il 31 dicembre", false]].map(([t, ok]) => (
                  <li key={t as string} className={`rounded-lg border px-3 py-2 ${ok ? "border-emerald-300 bg-emerald-50 text-emerald-900" : "border-slate-200"}`}>{t as string}</li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-slate-500">Ogni risposta ha la sua spiegazione.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Numeri */}
      <section className="border-y border-slate-200 bg-white">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 text-center sm:grid-cols-4">
          {[[fmt(site.stats.questions), "domande con spiegazione"], [fmt(site.stats.flashcards), "flashcard"], [fmt(site.stats.subtopics), "sottoargomenti"], [String(site.stats.levels), "livelli di difficoltà"]].map(([n, l]) => (
            <div key={l}><dt className="sr-only">{l}</dt><dd><span className="block text-3xl font-extrabold text-indigo-600">{n}</span><span className="text-sm text-slate-600">{l}</span></dd></div>
          ))}
        </dl>
      </section>

      {/* Funzionalità */}
      <section className="mx-auto max-w-6xl px-4 py-16" aria-labelledby="funz">
        <h2 id="funz" className="text-3xl font-bold tracking-tight">Tutto quello che serve, in un solo posto</h2>
        <p className="mt-2 max-w-2xl text-slate-600">Un metodo di studio completo: prima capisci, poi fissi, poi ti metti alla prova.</p>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-md">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><Icon /></span>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-slate-600">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Come funziona */}
      <section id="come-funziona" className="scroll-mt-20 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-3xl font-bold tracking-tight">Come funziona</h2>
          <ol className="mt-8 grid gap-5 md:grid-cols-3">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="rounded-2xl bg-white p-6 ring-1 ring-slate-200">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-indigo-600 font-bold text-white">{i + 1}</span>
                <h3 className="mt-4 font-semibold">{t}</h3>
                <p className="mt-1 text-sm text-slate-600">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Argomenti */}
      {(topics ?? []).length > 0 && (
        <section id="argomenti" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16">
          <h2 className="text-3xl font-bold tracking-tight">Gli argomenti</h2>
          <p className="mt-2 text-slate-600">Tutto il programma, diviso in blocchi brevi. Quelli con l&apos;etichetta verde puoi studiarli subito, gratis.</p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(topics ?? []).map((t) => {
              const c = countOf.get(t.id as string);
              return (
                <li key={t.id as string}>
                  <Link href={`/argomenti/${t.id}`} className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-300 hover:shadow-md">
                    <span className="flex items-start justify-between gap-3">
                      <span className="font-semibold group-hover:text-indigo-700">{t.title as string}</span>
                      {c?.free && <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">Gratis</span>}
                    </span>
                    <span className="mt-auto flex items-center justify-between pt-4 text-sm text-slate-500">
                      <span>{c?.n ?? 0} sottoargomenti</span>
                      <span className="text-indigo-600 opacity-0 transition group-hover:opacity-100"><IconArrow /></span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Prezzi */}
      <section id="prezzi" className="scroll-mt-20 bg-slate-50" aria-labelledby="prezzi-t">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 id="prezzi-t" className="text-3xl font-bold tracking-tight">Prezzi semplici</h2>
          <p className="mt-2 text-slate-600">Inizi gratis; quando vuoi tutto, scegli il piano che fa per te.</p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <Plan name="Gratis" price="0 €" note="per sempre" items={["Un argomento completo", "Riassunti, mappe, flashcard e quiz", "Nessuna carta richiesta"]} cta="Inizia gratis" />
            <Plan name="Mensile" price={`${month} €`} note="al mese" items={["Tutti gli argomenti", "Allenatore sui punti deboli", "Esami simulati illimitati", "Disdici quando vuoi"]} cta="Scegli il mensile" />
            <Plan highlight name={`Pass ${passLabel}`} price={`${config.prices.passEur} €`} note="una tantum" items={["Tutto quello del mensile", "Un solo pagamento, nessun rinnovo", "La scelta più conveniente se studi per mesi"]} cta="Scegli il pass" />
          </div>
          <p className="mt-4 text-xs text-slate-500">Prezzi IVA inclusa. Pagamenti sicuri con Stripe, che agisce come venditore ed emette la ricevuta.</p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-16" aria-labelledby="faq-t">
        <h2 id="faq-t" className="text-center text-3xl font-bold tracking-tight">Domande frequenti</h2>
        <div className="mt-8 space-y-3">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group rounded-xl border border-slate-200 bg-white p-5 open:shadow-sm">
              <summary className="flex cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">{q}<span className="ml-4 text-xl text-indigo-600 transition group-open:rotate-45">+</span></summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA finale */}
      <section className="px-4 pb-16">
        <div className="mx-auto max-w-6xl rounded-3xl bg-indigo-600 px-6 py-12 text-center text-white">
          <h2 className="text-3xl font-bold">Inizia oggi, un quiz alla volta</h2>
          <p className="mx-auto mt-3 max-w-xl text-indigo-100">Crea l&apos;account in 30 secondi e prova gratis un argomento completo.</p>
          <Link href="/login" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-indigo-700 hover:bg-indigo-50">Prova gratis <IconArrow /></Link>
        </div>
      </section>
    </main>
  );
}

function Plan({ name, price, note, items, cta, highlight = false }: { name: string; price: string; note: string; items: string[]; cta: string; highlight?: boolean }) {
  return (
    <div className={`relative flex flex-col rounded-2xl bg-white p-6 ${highlight ? "ring-2 ring-indigo-600 shadow-lg" : "ring-1 ring-slate-200"}`}>
      {highlight && <span className="absolute -top-3 left-6 rounded-full bg-indigo-600 px-3 py-0.5 text-xs font-semibold text-white">Il più conveniente</span>}
      <h3 className="font-semibold">{name}</h3>
      <p className="mt-3"><span className="text-4xl font-extrabold">{price}</span> <span className="text-sm text-slate-500">{note}</span></p>
      <ul className="mt-5 space-y-2 text-sm text-slate-700">
        {items.map((i) => <li key={i} className="flex gap-2"><span className="mt-0.5 text-emerald-600"><IconCheck /></span>{i}</li>)}
      </ul>
      <Link href="/login" className={`mt-6 rounded-xl px-4 py-2.5 text-center font-semibold ${highlight ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-slate-100 text-slate-800 hover:bg-slate-200"}`}>{cta}</Link>
    </div>
  );
}
