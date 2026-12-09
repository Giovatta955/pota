import Link from "next/link";
import { IconArrow } from "@/components/icons";

export const metadata = {
  title: "Come si ragiona sui distrattori — guida ai quiz del TFA sostegno",
  description: "Le trappole più comuni nelle domande a scelta multipla del TFA sostegno e un metodo in cinque passi per non caderci.",
};

const TRAPS: { title: string; text: string; q: string; right: string; wrong: string; why: string }[] = [
  {
    title: "Il concetto vicino",
    text: "La risposta sbagliata appartiene allo stesso argomento ed è vera in sé, ma risponde a un'altra domanda.",
    q: "Quale gruppo elabora e approva il PEI?",
    right: "Il GLO",
    wrong: "Il GLI",
    why: "Il GLI esiste ed è un gruppo per l'inclusione, ma lavora a livello di istituto; il PEI del singolo alunno spetta al GLO.",
  },
  {
    title: "Date e numeri scambiati",
    text: "Stessa norma, stesso soggetto, ma l'anno, il termine o la soglia sono quelli di un'altra regola.",
    q: "Entro quando si approva, di norma, il PEI definitivo?",
    right: "Entro il 31 ottobre",
    wrong: "Entro il 30 giugno",
    why: "Il 30 giugno è il termine del PEI provvisorio: una data vera, ma attaccata alla cosa sbagliata.",
  },
  {
    title: "La relazione invertita",
    text: "Gli elementi giusti ci sono tutti, ma il rapporto tra loro è rovesciato: causa ed effetto, prima e dopo, chi fa cosa.",
    q: "Secondo Vygotskij, che rapporto c'è tra apprendimento e sviluppo?",
    right: "L'apprendimento precede e guida lo sviluppo",
    wrong: "Lo sviluppo precede e rende possibile l'apprendimento",
    why: "La seconda è la posizione attribuita a Piaget: stesse parole, ordine opposto.",
  },
  {
    title: "Le parole assolute",
    text: "\"Sempre\", \"mai\", \"solo\", \"esclusivamente\" rendono falsa un'affermazione che, senza di loro, sarebbe corretta.",
    q: "Che cosa dice la normativa sul docente di sostegno?",
    right: "È assegnato alla classe ed è contitolare",
    wrong: "Si occupa esclusivamente dell'alunno con disabilità",
    why: "Il sostegno lavora soprattutto con l'alunno, ma non solo: è contitolare e valuta tutta la classe. Il \"solo\" fa crollare la risposta.",
  },
  {
    title: "La domanda al negativo",
    text: "\"Quale NON è…\", \"tutte tranne…\": tre risposte sono vere e una no. È facile scegliere la prima vera che si riconosce.",
    q: "Quale NON è una delle cinque dimensioni del funzionamento per l'AAIDD?",
    right: "Il quoziente emotivo",
    wrong: "La partecipazione",
    why: "Partecipazione, salute, contesto, abilità intellettive e comportamento adattivo sono le cinque dimensioni: qui si cerca l'intrusa.",
  },
];

const STEPS = [
  ["Leggi la domanda due volte", "Sottolinea mentalmente il soggetto (chi?), l'azione (fa cosa?) e le parole che cambiano tutto: NON, sempre, entro, prima, secondo l'autore."],
  ["Rispondi prima di guardare le opzioni", "Se sai già la risposta, cercala tra le quattro: le altre ti distraggono meno."],
  ["Elimina, non scegliere", "Scarta le opzioni che contengono un errore sicuro. Spesso ne restano due: una giusta e un concetto vicino."],
  ["Confronta le due rimaste", "Chiediti in cosa differiscono: una data, un soggetto, l'ordine degli elementi. La differenza è il punto che la domanda vuole verificare."],
  ["Non scegliere la più lunga", "Le risposte lunghe e precise sembrano più giuste, ma nei quiz ben fatti la lunghezza non conta. Decidi sul contenuto."],
] as const;

export default function Metodo() {
  return (
    <main className="text-ink">
      <section className="grid-paper bg-cream">
        <div className="mx-auto max-w-3xl px-4 py-14">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Guida gratuita</p>
          <h1 className="mt-2 text-4xl font-extrabold leading-tight sm:text-5xl">Come si ragiona sui <span className="highlight">distrattori</span></h1>
          <p className="mt-5 text-lg text-slate-700">Nei quiz del TFA sostegno le risposte sbagliate non sono messe a caso: sono costruite per sembrare giuste a chi ha studiato a metà. Riconoscere le trappole vale quanto sapere i contenuti.</p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12">
        <h2 className="text-3xl font-extrabold">Le cinque trappole più comuni</h2>
        <ol className="mt-8 space-y-6">
          {TRAPS.map((t, i) => (
            <li key={t.title} className="rounded-3xl bg-white p-6 ring-1 ring-slate-200">
              <h3 className="font-display text-xl font-bold"><span className="text-brand-600">{i + 1}.</span> {t.title}</h3>
              <p className="mt-2 text-slate-700">{t.text}</p>
              <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm">
                <p className="font-semibold">Esempio: {t.q}</p>
                <p className="mt-2"><span className="font-bold text-emerald-700">✓ {t.right}</span></p>
                <p className="mt-1"><span className="font-bold text-rose-600">✕ {t.wrong}</span> <span className="text-slate-500">(il distrattore)</span></p>
                <p className="mt-2 text-slate-600">{t.why}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-night text-white">
        <div className="mx-auto max-w-3xl px-4 py-12">
          <h2 className="text-3xl font-extrabold">Un metodo in cinque passi</h2>
          <ol className="mt-8 space-y-5">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <span className="font-display grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent text-lg font-bold text-ink">{i + 1}</span>
                <div><h3 className="font-semibold">{t}</h3><p className="mt-1 text-sm text-slate-300">{d}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12">
        <h2 className="text-3xl font-extrabold">Come allenarti con la piattaforma</h2>
        <ul className="mt-6 space-y-3 text-slate-700">
          <li>• Parti dal <b>livello 1</b> di ogni sottoargomento e sali solo quando sbagli poco: dal livello 3 in su i distrattori diventano sempre più vicini alla risposta giusta.</li>
          <li>• Dopo ogni errore <b>leggi la spiegazione</b>: dice anche perché le altre risposte sono sbagliate.</li>
          <li>• Usa l&apos;<b>allenatore</b>: raccoglie le domande dove sbagli di più e te le ripropone finché non diventano facili.</li>
        </ul>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/argomenti/legislazione-inclusione" className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-semibold text-white hover:bg-black">Prova con l&apos;argomento gratuito <IconArrow /></Link>
          <Link href="/tfa-sostegno#prezzi" className="inline-flex items-center gap-2 rounded-full border-2 border-ink px-6 py-2.5 font-semibold hover:bg-ink hover:text-white">Vedi i piani</Link>
        </div>
      </section>
    </main>
  );
}
