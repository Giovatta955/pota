# CHECKLIST — Piattaforma TFA Sostegno

Legenda: `[x]` fatto (con data) · `[ ]` da fare · `TODO_GIOVANNI` = serve un tuo input.

## Fase 0 — Setup
- [x] Struttura repo, Next.js 16 + TS strict + Tailwind 4 + ESLint + Vitest (2026-11-03)
- [x] `.env.example`, `.gitignore`, `lib/config.ts` (prezzi configurabili) (2026-11-03)
- [x] Test/lint/build verdi (2026-11-03)
- [x] README (setup locale, env, pipeline, pagamenti, deploy) (2026-11-04)

## Fase 1 — Database e contenuti
- [x] Migrazioni Supabase (tabelle §3) + RLS — `supabase/migrations/0001_init.sql` (2026-11-04)
- [x] Schema zod domanda/mappa/flashcard + test (2026-11-04)
- [x] Seed di esempio — `content/seed/esempio.json` (2026-11-04)

## Fase 2 — Pipeline contenuti (pilota: 1 argomento)
- [x] ingest · generate · validate · review · import (idempotenti, --dry-run, stima costi) (2026-11-04) — `generate` non provato dal vivo: manca ANTHROPIC_API_KEY
- [x] Pilota "Legislazione per l'inclusione": 6 sottoargomenti, 115 domande, 79 flashcard, scritti in sessione senza API, validati 0 errori (2026-11-09)
- [x] Pilota caricato e pubblicato su studiokore (115 domande, 79 flashcard) (2026-11-09)
- [x] Tutti gli argomenti dalle slide INDIRE, rielaborati in sessione e pubblicati: 10 argomenti, 56 sottoargomenti, 865 domande, 586 flashcard; validazione 0 errori, nessuna frase copiata ≥12 parole (2026-11-09). I file restano fuori dal repo (`content/generated/` è in .gitignore)
- [x] Revisione qualità: 40 domande per sottoargomento (8 per livello), riassunti estesi con tabelle e riquadri, mappe concettuali con frasi di collegamento e rami espandibili, 20 flashcard per sottoargomento. Totale online: 2240 domande, 1146 flashcard; id esistenti invariati (storico utenti preservato); validazione 0 errori, controllo copia superato (2026-11-10)
- [x] Riscrittura distrattori su tutte le 2240 domande secondo lo stile del quiz personale: distrattori "quasi giusti" (concetto vicino, ordine o date sbagliate, relazione invertita) e di lunghezza bilanciata; la risposta corretta è la più lunga nel 42% dei casi (prima 76%). Id e lettera corretta invariati, controllo fatti e copia superati, validazione 0 errori, caricate su Supabase e rigenerato il dump MySQL della versione PHP (2026-11-11)
- [x] Unita la banca dati personale v1.5 (68 argomenti): 388 domande del sito sostituite con la versione della banca (stesso id e stessa lettera corretta), 1729 domande e 674 flashcard aggiunte, doppioni esclusi; corretti AAMR 2002, nota USR Campania 39602/2025, riforma tecnici 2026/27. Totale 3969 domande e 1820 flashcard, validazione 0 errori, paywall verificato, dump MySQL rigenerato (2026-11-20)
- [x] Riassunti, punti chiave e mappe sostituiti con quelli della banca personale (più argomenti nello stesso sottoargomento uniti con titoli); 32 frasi riformulate per superare il controllo copia; resta del sito solo "Intelligenza emotiva", assente nella banca (2026-11-20)
- [ ] Da fare: aggiungere SNV/PNRR al pacchetto legislazione (ora in "Pedagogia dell'inclusione"); controllare i doppioni tra "Gestione classe/ADHD-DSA" e "Neuropsichiatria"
- [ ] Revisione a campione L4/L5 da parte di Giovanni (segnalazioni da /admin)

- [x] Secondo corso "Concorso docenti secondaria" (banca dati v3.0: 63 argomenti in 10 moduli, 5.770 quiz L1-L6, 1.891 flashcard, 13 prove ufficiali PNRR2/PNRR3 e 13 simulazioni): migrazione `0005_corsi.sql`, script `npm run concorso`, livello ESAME, esame come il bando con correzione degli errori (2026-12-21)
- [x] Eseguita `0005_corsi.sql`, dati del concorso caricati su Supabase e corso pubblicato (2026-12-21)

## Fase 3 — Logica core (con test)
- [x] SM-2 · debolezza/livelli · composizione esame · controllo accessi paywall — `src/lib/{srs,trainer,exam,access}` (2026-11-04)

## Fase 4 — App
- [x] Auth magic link (+Google) (2026-11-04)
- [x] Viewer riassunto / mappa / flashcard (2026-11-04)
- [x] Quiz per livello + "Segnala errore" (2026-11-04)
- [x] Allenatore + "Le tue fragilità" (2026-11-04)
- [x] Esame simulato + report (2026-11-04)
- [x] Dashboard (2026-11-04)

- [ ] Collaudo end-to-end: login reale su studiokore OK (2026-11-09), webhook Stripe reale consegnato OK (2026-11-09); admin attivo (2026-11-09); contenuti completi online (2026-11-09); manca un pagamento completo di prova

## Fase 5 — Pagamenti
- [x] `lib/payments` (Stripe Checkout, Portal, webhook) + paywall server-side (2026-11-04) — provato in test mode: prezzi, portale e checkout creati (2026-11-04); manca solo il test del webhook con evento reale

## Fase 6 — Pagine, SEO, compliance
- [x] Landing, pagine argomento, sitemap/OG (2026-11-04)
- [x] Privacy, cookie, termini, recesso, disclaimer — bozze con TODO_GIOVANNI (2026-11-04)
- [x] Export/eliminazione dati (GDPR) e admin minimo (2026-11-04)
- [ ] Email di benvenuto: da decidere (vedi nota in README, richiede servizio email)

## Extra richiesti
- [x] Gestione argomenti/sottoargomenti da `/admin/argomenti` (2026-11-04)
- [x] Sezione "Podcast e video" per sottoargomento + gestione da `/admin/media` — richiede `0002_media.sql` (2026-11-04)
- [x] Upload file (NotebookLM) in bucket privato con link firmati e paywall via RLS — `0003_media_storage.sql` (2026-11-04)
- [x] Eseguite `0002_media.sql` e `0003_media_storage.sql` su Supabase, RLS verificata (2026-11-04)
- [x] Preparati 56 documenti per NotebookLM dai riassunti del sito (non dalle slide), con procedura e istruzioni per podcast e video (2026-12-02)
- [ ] NotebookLM: Google non rivendica la proprietà dei contenuti generati, ma l'uso commerciale con account personale non è esplicito nei termini; usare un account personale (non scolastico), ascoltare ogni episodio prima di pubblicarlo e indicare "voci generate con IA" (Giovanni)

- [x] Piano gratuito: pulizia storico, pannello `/admin/spazio`, backup settimanale cifrato, avviso WAV — `0004_free_tier.sql` (2026-11-04)
- [x] Eseguita `0004_free_tier.sql` su Supabase: pulizia settimanale attiva (job 1) (2026-11-09)
- [ ] Segreti GitHub per il backup: `SUPABASE_DB_URL`, `BACKUP_PASSPHRASE` (Giovanni)
- [ ] SMTP gratuito (es. Resend) in Supabase prima del lancio (Giovanni)

## Lancio ufficiale (decisioni del 2026-12-02)
- [x] Modello di vendita: Stripe Managed Payments (Stripe venditore). Testi di termini, privacy, recesso, footer e home riscritti di conseguenza; prezzi confermati (9,90 €/mese, pass 39 €); pass di 12 mesi finché non c'è la data del concorso (2026-12-02)
- [ ] Nome e email del gestore in `src/lib/site.ts` (Giovanni)
- [ ] Dominio: acquisto (Giovanni), poi collegamento Netlify, Supabase, Stripe (Claude, vedi DEPLOY.md §7)
- [ ] Attivazione Managed Payments e chiavi live su Stripe; rotazione delle chiavi esposte (Giovanni)
- [ ] Revisione dei testi legali da parte di un consulente, poi `legalReviewed: true`
- [ ] Pubblicazione con commit `[deploy]` dopo i punti sopra
- [x] Visita automatica giornaliera del database (funzione pianificata Netlify `netlify/functions/keep-alive.mts`) per evitare la pausa di Supabase sul piano gratuito (2026-12-21)
- [ ] Al lancio con clienti paganti: valutare Supabase Pro (backup giornalieri, niente pausa)
- [x] Sito spostato su Cloudflare Workers (gratis, senza badge): https://pota.studiokore.workers.dev, pubblicazione automatica da GitHub, visita giornaliera del database (2026-12-23)
- [ ] Cloudflare: segreti SUPABASE_SERVICE_ROLE_KEY, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, STRIPE_PRICE_MONTHLY, STRIPE_PRICE_PASS, PAYMENT_PROVIDER (Giovanni, dal pannello Netlify)
- [ ] Supabase Auth: aggiungere il nuovo indirizzo a Site URL e Redirect URLs; Stripe: nuovo indirizzo del webhook
- [ ] Dominio su Cloudflare, poi spegnere Netlify

## Piattaforma multi-corso (2026-12-09)
- [x] Home trasformata in pagina dei corsi (StudioKore): TFA Sostegno in /tfa-sostegno, Concorso docenti "in arrivo" in /concorso-docenti; elenco corsi in `src/lib/site.ts`
- [x] Accesso con email e password (registrazione, recupero password); pulsanti Google e Facebook nascosti finché i provider non sono attivi in Supabase (compaiono da soli)
- [ ] Nome definitivo della piattaforma e contenuti del corso Concorso docenti (Giovanni)
- [x] Prezzi: abbonamento unico per tutti i corsi (2026-12-21)

## Fase 7 — Deploy
- [x] Preparazione deploy: `DEPLOY.md`, `npm run preflight`, header di sicurezza, CI GitHub (2026-11-04)
- [x] Scelto Netlify free (uso commerciale ammesso; Vercel Hobby no) + `netlify.toml` con pubblicazione solo su commit `[deploy]` (2026-11-04)
- [x] Sito online su https://studiokore.netlify.app (runtime Next.js attivo, header di sicurezza ok) (2026-11-08)
- [x] Webhook Stripe test creato per studiokore (2026-11-08)
- [x] Segreti nel pannello Netlify: SUPABASE_SERVICE_ROLE_KEY, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET (2026-11-08)
- [x] Variabili segrete Netlify corrette (nome in Key, valore in Production) (2026-11-09)
- [x] Supabase Auth: Site URL e Redirect URL su studiokore + localhost (2026-11-09)
- [ ] Dominio personalizzato (facoltativo)

---
## Da fare da Giovanni (non modificato da Claude)
- [ ] Account: GitHub, Supabase, Netlify, Stripe, Anthropic (API), dominio
- [ ] Chiavi in `.env.local` (vedi `.env.example`)
- [ ] Materiali sorgente in `/sources/<argomento>/`
- [ ] Parere commercialista (P.IVA, regime, Stripe vs Lemon Squeezy)
- [ ] Testi legali definitivi
