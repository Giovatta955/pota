# Preparazione TFA Sostegno

Piattaforma web per prepararsi al TFA e ai concorsi per il sostegno didattico: riassunti, mappe concettuali, flashcard con ripasso spaziato, quiz su cinque livelli di difficoltà, un "allenatore" che individua i punti deboli ed esami simulati a tempo.

**Sito:** https://studiokore.netlify.app · l'argomento "Legislazione per l'inclusione" è gratuito e si può provare senza registrarsi.

![Home](docs/screenshots/home.png)

## In numeri

| | |
|---|---|
| Argomenti / sottoargomenti | 10 / 56 |
| Domande a scelta multipla | 3969, su 5 livelli |
| Flashcard | 1820 |
| Codice | 87 file TypeScript, 60 test automatici, 4 migrazioni SQL |
| Costi di esercizio | piani gratuiti (Netlify, Supabase) + commissioni Stripe |

## Funzionalità

| Mappa concettuale | Quiz per livello |
|---|---|
| ![Mappa](docs/screenshots/mappa.png) | ![Quiz](docs/screenshots/quiz.png) |

- **Riassunti e mappe** a rami espandibili per ogni sottoargomento.
- **Flashcard** con algoritmo di ripetizione spaziata SM-2: le carte sbagliate tornano prima.
- **Quiz a 5 livelli**, da "facile" a "impossibile", con spiegazione e pulsante "Segnala errore".
- **Allenatore**: calcola un punteggio di debolezza per sottoargomento e propone sessioni mirate.
- **Esame simulato** di 30-50 domande con timer, pesato per argomento, e report finale.
- **Abbonamento mensile o pass** con Stripe; un argomento resta gratuito.
- **Pannello admin**: argomenti, segnalazioni, podcast e video, controllo dello spazio del piano gratuito.
- **GDPR**: esportazione ed eliminazione dei propri dati dall'account.

## Architettura

```mermaid
flowchart LR
  U[Browser] --> N[Next.js 16 su Netlify]
  N -->|auth, dati| S[(Supabase: Postgres + RLS + Storage)]
  N -->|checkout, portale| P[Stripe]
  P -->|webhook| N
  C[Contenuti JSON] -->|validate + export-sql| S
```

| Livello | Tecnologie |
|---|---|
| Frontend e server | Next.js 16 (App Router, server actions), React 19, TypeScript strict, Tailwind 4 |
| Dati e accesso | Supabase: Postgres, Row Level Security, magic link, storage privato con link firmati |
| Pagamenti | Stripe Checkout, Customer Portal, webhook idempotenti |
| Qualità | Vitest, ESLint, controllo dei tipi, CI su GitHub Actions |
| Hosting | Netlify, pubblicazione solo sui commit marcati `[deploy]` per restare nel piano gratuito |
| Alternativa | versione PHP 8 + MySQL in [`php/`](php/) per hosting condiviso tradizionale |

## Scelte tecniche interessanti

- **Paywall nel database, non solo nell'interfaccia.** Domande e flashcard degli argomenti a pagamento sono protette da policy RLS: senza abbonamento la API restituisce zero righe ([`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql), [`src/lib/access.ts`](src/lib/access.ts)).
- **Nessuna IA a runtime.** I contenuti sono preparati offline e caricati come dati: costi prevedibili e nessuna dipendenza esterna mentre lo studente si esercita.
- **Pipeline dei contenuti con controlli automatici** ([`scripts/validate.ts`](scripts/validate.ts), [`src/lib/content/pipeline.ts`](src/lib/content/pipeline.ts)): schema con zod, domande quasi duplicate, distribuzione delle risposte corrette, livelli bilanciati e un controllo anti-copia che blocca ogni frase di 12 o più parole identica alle fonti.
- **Logica di studio testata**: ripasso SM-2 ([`src/lib/srs`](src/lib/srs)), punteggio di debolezza ([`src/lib/trainer`](src/lib/trainer)), composizione dell'esame ([`src/lib/exam`](src/lib/exam)), con test in [`tests/`](tests/).
- **Pagamenti sostituibili**: Stripe è dietro l'interfaccia `PaymentProvider` ([`src/lib/payments`](src/lib/payments)).
- **Pensato per il piano gratuito**: pulizia periodica dello storico, pannello dello spazio occupato e backup settimanale cifrato ([`.github/workflows/backup.yml`](.github/workflows/backup.yml)).

## Come è stato realizzato

Progetto personale, nato dall'esperienza diretta del percorso TFA. Il titolare ha ideato il prodotto, scritto la banca dati didattica (68 argomenti con riassunti, mappe, quiz e flashcard), deciso funzionalità e priorità, rivisto i contenuti e curato la messa online. Il codice è stato sviluppato con l'assistenza di Claude Code (Anthropic), sotto la sua guida e revisione. Lo stato dei lavori è in [`CHECKLIST.md`](CHECKLIST.md).

---

# Per sviluppatori

## Setup locale
```bash
npm install
cp .env.example .env.local   # compila i valori
npm run dev
```
Controlli: `npm run check` (lint + typecheck + test + build). Deploy: vedi [`DEPLOY.md`](DEPLOY.md).

## Pipeline contenuti (offline, zero AI a runtime)
1. Metti i tuoi materiali in `sources/<argomento>/` (`.md`, `.txt`, `.pdf`; con intestazioni `# Titolo` per dividere i sottoargomenti). La cartella è git-ignored.
2. `npm run ingest -- <argomento> [--title="..."] [--weight=1] [--free]` → blocchi per sottoargomento.
3. `npm run generate -- <argomento> --dry-run` → stima costi (nessuna chiamata). Poi `--yes` per generare. Riprendibile: salta i sottoargomenti già fatti (`--force` per rifare, `--only=<id>`, `--per-level=4`).
4. `npm run validate -- <argomento>` → schema, duplicati, copia dalla fonte, distribuzione lettere, livelli.
5. `npm run review -- <argomento> [--level=4,5] [--sample=20]` → p=pubblica, r=rivista, d=scarta.
6. `npm run import -- <argomento> [--dry-run]` → carica su Supabase solo le domande `published` (serve `SUPABASE_SERVICE_ROLE_KEY`).

Senza API: i contenuti si possono scrivere a mano (o da Claude in sessione) nello stesso formato e trasformarli con `npm run assemble -- <argomento> <bozza.json>`, poi `validate`.

Modello via `CLAUDE_MODEL` (default `claude-sonnet-5-5`). Output in `content/generated/` (git-ignored).

## Pagamenti (Stripe)
1. Metti `STRIPE_SECRET_KEY` (sk_test_… in test) in `.env.local`, poi `npm run stripe:setup`: crea i prezzi (mensile ricorrente + pass una tantum, importi da `src/lib/config.ts`, ritrovati via `lookup_key`) e il Customer Portal. Idempotente; ripeti con la chiave live al lancio.
2. Webhook: endpoint `https://<dominio>/api/webhooks/stripe` con eventi `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `customer.subscription.created|updated|deleted`, `charge.refunded`; il segreto va in `STRIPE_WEBHOOK_SECRET`. In locale: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`.
3. Il pass dura fino a `config.prices.passValidUntil` (data del concorso, `YYYY-MM-DD`); finché è segnaposto vale 12 mesi dall'acquisto. Un rimborso totale del pass revoca l'accesso.
4. **Modello di vendita scelto: Managed Payments.** Stripe è il venditore (merchant of record): incassa, calcola e versa l'IVA ed emette le ricevute. Costo aggiuntivo: circa 3,5% per transazione oltre alle commissioni standard. Ogni prodotto ha un tax code (`config.stripe.productTaxCode`, impostato da `stripe:setup`). Il gestore del sito resta titolare del trattamento dei dati e referente per assistenza (`src/lib/site.ts`).
5. Da confermare col commercialista come dichiarare i compensi che Stripe versa al gestore.
6. In questo ambiente cloud gli script Stripe richiedono `NODE_USE_ENV_PROXY=1` (proxy di rete); in locale/Netlify non serve.
7. Stripe Identity non è usato: per un servizio di quiz non serve e aggiungerebbe costi per verifica e oneri privacy.
Per cambiare provider: implementa `PaymentProvider` (`src/lib/payments/types.ts`) e seleziona con `PAYMENT_PROVIDER`.

## Legale, admin, GDPR
- Dati del titolare e segnaposto: `src/lib/site.ts` (cerca `TODO_GIOVANNI` in tutto il repo prima del lancio: `grep -rn TODO_GIOVANNI src`).
- Pagine legali (`/privacy`, `/cookie`, `/termini`, `/recesso`, `/disclaimer`) sono **bozze da far validare**. Solo cookie tecnici → nessun banner.
- Diventare admin: in Supabase SQL editor `update profiles set is_admin = true where email = 'tua@email';` poi vai su `/admin`.
- Area admin (`/admin`): segnalazioni, **Argomenti** (crea/modifica argomenti e sottoargomenti, ordine, peso nell'esame, gratis/premium) e **Podcast e video**: carichi i file generati con NotebookLM (mp3, m4a, wav, mp4; max 50 MB sul piano gratuito Supabase) in un bucket privato; l'utente li ascolta con link firmati temporanei solo se ha accesso al sottoargomento. Sono ammessi anche link YouTube/Vimeo/Spotify.
  - **Diritti:** dai a NotebookLM i riassunti originali generati dalla pipeline (`content/generated/`), **non** i materiali INDIRE o altri protetti da copyright: l'audio li riprodurrebbe. Verifica anche i termini d'uso di NotebookLM per l'uso commerciale. TODO_GIOVANNI. Solo gli utenti con `is_admin = true` possono scrivere: tutti gli altri sono bloccati dalla RLS.
- Account → "Scarica i miei dati" (JSON) e "Elimina account" (blocca se c'è un abbonamento mensile attivo).
- Email di benvenuto: l'email del magic link (Supabase → Auth → Email templates) fa da benvenuto, gratis. Un'email dedicata richiede un servizio (es. Resend, piano gratuito) — da decidere.

## Corso "Concorso docenti secondaria"
Il sito ospita più corsi (tabella `courses`): `tfa-sostegno` (tutti gli argomenti esistenti) e `concorso-docenti`. Il concorso ha il livello 6 **ESAME** (quesiti ufficiali PNRR2 e PNRR3 più domande originali nello stesso stile), le 13 prove ufficiali complete e 13 simulazioni pronte (tabella `official_tests`), e la simulazione casuale con la ripartizione del bando (10/15/15/5/5, 50 quesiti in 100 minuti, soglia 70/100) basata su `questions.exam_area`.

Caricamento, nell'ordine:
1. Supabase → SQL Editor: esegui `supabase/migrations/0005_corsi.sql` (idempotente). Il sito funziona anche prima, ma mostra solo il TFA.
2. Dati: `npm run concorso -- <cartella banca dati>` controlla i dati (la cartella contiene `argomenti/*.json` ed `esame.json`). Poi una delle due:
   - `--import`: carica direttamente (servono `NEXT_PUBLIC_SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`);
   - `--sql=<cartella>`: scrive `parte_01.sql`, `parte_02.sql`, … da eseguire in ordine nel SQL Editor.
   Rieseguire è sicuro (upsert per id). Gli id hanno il prefisso `cd-` (es. `cd-m01-t01`, `cd-M01-T01-Q81`), quindi non toccano il TFA. Gratuito di default il primo argomento (M01-T01); cambia con `--free=M02-T01`.
