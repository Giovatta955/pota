// Prezzi e parametri configurabili: niente valori hardcoded sparsi nel codice.
export const config = {
  prices: {
    monthlyEur: 9.9, // confermato (2026-12)
    passEur: 39, // confermato (2026-12)
    passValidUntil: "", // data del concorso (AAAA-MM-GG); vuoto = 12 mesi dall'acquisto
  },
  stripe: {
    // Managed Payments (Stripe come venditore) richiede un tax code di prodotto: servizi digitali generici.
    productTaxCode: "txcd_10000000", // servizi forniti elettronicamente (generico)
  },
  exam: {
    minQuestions: 30,
    maxQuestions: 50,
    levelMix: [0.2, 0.3, 0.3, 0.15, 0.05], // L1..L5
  },
} as const;
