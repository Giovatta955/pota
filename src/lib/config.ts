// Prezzi e parametri configurabili: niente valori hardcoded sparsi nel codice.
export const config = {
  prices: {
    monthlyEur: 9.9, // TODO_GIOVANNI: conferma prezzo
    passEur: 39, // TODO_GIOVANNI: conferma prezzo
    passValidUntil: "TODO_GIOVANNI", // data del concorso
  },
  stripe: {
    // Managed Payments (Stripe come venditore) richiede un tax code di prodotto. TODO_GIOVANNI: confermare il codice più adatto con il commercialista.
    productTaxCode: "txcd_10000000", // servizi forniti elettronicamente (generico)
  },
  exam: {
    minQuestions: 30,
    maxQuestions: 50,
    levelMix: [0.2, 0.3, 0.3, 0.15, 0.05], // L1..L5
    // Concorso docenti: simulazione col taglio del bando, sbilanciata sui livelli alti (L1..L6)
    concorsoLevelMix: [0, 0, 0.1, 0.2, 0.3, 0.4],
  },
} as const;
