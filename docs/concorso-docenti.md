# Corso "Concorso docenti secondaria"

Stato al 23/12/2026. Il corso è online su `/concorso-docenti` e i dati sono caricati su Supabase.

## La prova
Bando DDG 2865 del 10/12/2026, secondaria di I e II grado, posto comune (DM 205/2023). Scritto: 50 quesiti in 100 minuti, 2 punti a risposta esatta, nessuna penalità, soglia 70/100.

| Ambito | Quesiti |
|---|---|
| Pedagogico | 10 |
| Psicopedagogico, inclusione compresa | 15 |
| Metodologico-didattico, valutazione compresa | 15 |
| Inglese B2 | 5 |
| Competenze digitali | 5 |

## Banca dati v3.0
63 argomenti in 10 moduli, 5.770 quiz, 1.891 flashcard, 13 prove ufficiali complete e 13 simulazioni miste.

| Modulo | Contenuto |
|---|---|
| M01 | Pedagogia |
| M02 | Psicologia dello sviluppo |
| M03 | Psicologia dell'apprendimento |
| M04 | Inclusione |
| M05 | Didattica e metodologie |
| M06 | Valutazione |
| M07 | Normativa e ordinamenti |
| M08 | Competenze digitali |
| M09 | Inglese |
| M10 | Prova orale |

| Livello | Uso | Quiz |
|---|---|---|
| L1 | riscaldamento | 857 |
| L2, L3, L4 | quiz finale | 879, 892, 875 |
| L5 | affinamento | 1.469 |
| L6 | ESAME | 798 |

Il livello ESAME contiene i 649 quesiti ufficiali della secondaria di PNRR2 (prove OR24_MMSS) e PNRR3 (prove OR25_MMSS), più 149 originali nello stesso stile. Per scelta del titolare il PNRR1 non è usato, perché troppo semplice. Nel quesito PNRR2 sulla diffusione dell'identità la risposta ufficiale "Milton Erickson" era sbagliata: qui è corretta in Erik Erikson.

## Dove sono i materiali
La banca dati **non è in questo repository, che è pubblico**. Il titolare ha scelto di tenerla nel repository privato `Giovatta955/pota-materiali`: aggiungilo alla sessione per leggerla. Se non è accessibile o è vuoto, chiedi al titolare; non rigenerare la banca dati.

La cartella `concorso-docenti` contiene:
- `argomenti/*.json`: un file per argomento;
- `esame.json`: livello ESAME, prove ufficiali e simulazioni;
- `banca_dati_completa.json` e `quiz_finale.json`: file unici ricostruiti dagli argomenti;
- `indice_argomenti.md` e `LEGGIMI.md`: struttura e stato;
- `strumenti/`: bozze e script Python. Gli script hanno percorsi fissi (`/mnt/project-files/concorso-docenti`, `/tmp/...`) da adattare prima dell'uso.

## Formato di un argomento
`id`, `modulo`, `argomento`, `ambito_prova`, `fonte`, `riassunto`, `approfondimento`, `mappa`, `flashcard`, `quiz`, `da_ricordare`.
Ogni quiz ha `id`, `livello`, `domanda`, `opzioni` (4), `corretta` (indice da 0), `spiegazione`, `fonte`, `uso`.
Quando si scrivono domande, la risposta giusta non deve essere riconoscibile perché più lunga delle altre.

## Aggiornare il sito
1. Correggi i file in `argomenti/` e ricostruisci `esame.json` se cambiano le domande L6.
2. `npm run concorso -- <cartella>` controlla i dati senza caricare nulla.
3. Con la conferma del titolare, carica con `--import` oppure `--sql=<cartella>` (vedi README). Gli id hanno il prefisso `cd-` e non toccano il TFA. Non salvare gli SQL nel repository.

Codice: `scripts/concorso.ts`, `src/lib/content/concorso.ts`, `supabase/migrations/0005_corsi.sql`, `src/app/concorso-docenti/page.tsx`, `tests/concorso.test.ts`. La migrazione 0005 è già in produzione, ma non compare nello storico delle migrazioni perché è stata eseguita dal SQL Editor.

Decisioni prese: primo argomento (M01-T01) gratuito, abbonamento unico per i due corsi.

## Prossimo passo possibile
Parte disciplinare della prova orale: M10-T03 contiene il metodo.
