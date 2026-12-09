// Dati del sito e del gestore. Le vendite passano da Stripe Managed Payments: Stripe è il venditore
// (merchant of record), incassa, applica l'IVA ed emette le ricevute. Il gestore resta titolare del
// trattamento dei dati personali del sito e referente per assistenza e contenuti.
export const site = {
  name: "StudioKore", // nome della piattaforma (più corsi); cambialo qui insieme al dominio
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  description: "Corsi online per TFA sostegno e concorso docenti: riassunti, mappe, flashcard, quiz a 5 livelli ed esami simulati.",
  // corsi mostrati in home: aggiungine uno nuovo qui e crea la sua pagina
  courses: [
    { slug: "tfa-sostegno", title: "TFA Sostegno", status: "attivo", tagline: "Specializzazione per il sostegno didattico: preselettiva, scritto e orale." },
    { slug: "concorso-docenti", title: "Concorso docenti", status: "in arrivo", tagline: "Prova scritta del concorso ordinario: pedagogia, psicologia, didattica, normativa, inglese e competenze digitali." },
  ],
  operator: {
    name: "TODO_GIOVANNI", // nome e cognome (o ditta) del gestore del sito
    email: "TODO_GIOVANNI", // email di assistenza e privacy, mostrata nelle pagine legali
    vat: "", // P.IVA, se presente: viene mostrata solo se compilata
    address: "", // facoltativo
  },
  seller: "Stripe, tramite il servizio Managed Payments",
  // false finché un consulente non ha rivisto i testi legali: mostra l'avviso "bozza" nelle pagine legali.
  legalReviewed: false,
  // numeri mostrati in home (aggiornali dopo ogni caricamento di contenuti)
  stats: { questions: 3969, flashcards: 1820, subtopics: 56, levels: 5 },
  updated: "2026-12-02",
} as const;
