@AGENTS.md

# StudioKore: contesto per Claude Code

Sito di preparazione ai concorsi della scuola (https://pota.studiokore.workers.dev su Cloudflare; la vecchia copia https://studiokore.netlify.app resta finché non c'è il dominio), con due corsi: **TFA Sostegno** e **Concorso docenti secondaria**. Rispondi in italiano, con istruzioni brevi e passo per passo quando serve un'azione del titolare.

- Corso Concorso docenti (bando, formato dei dati, stato, prossimi passi): leggi `docs/concorso-docenti.md` prima di lavorarci.
- Struttura, comandi e pagamenti: `README.md`. Messa online: `DEPLOY.md`. Stato dei lavori: `CHECKLIST.md`.

## Regole
- **Il repository è pubblico.** Non aggiungere mai: banche dati e quiz completi (sono il contenuto dell'abbonamento), file SQL con le domande, PDF o schemi di altri autori, chiavi, token, dati personali.
- **Il sito pubblicato è il branch `claude/tfa-platform-setup-wexwn6`, non `master`.** Le modifiche al sito vanno lì.
- **Cloudflare (Workers Builds, worker `pota`) pubblica da solo ogni push su quel branch** (`npm run cf:build`, poi `wrangler deploy`): gratis, ma ogni push va online, quindi prima `npm run check`. Configurazione: `wrangler.jsonc`, `open-next.config.ts`, `cloudflare/worker.ts`. Segreti solo nel pannello Cloudflare (Worker → Impostazioni → Variabili e segreti).
- Netlify (vecchia copia) pubblica solo se l'ultimo commit contiene il marcatore descritto in `netlify.toml`: usalo solo su richiesta del titolare.
- Il database Supabase è quello di produzione: niente cancellazioni o modifiche allo schema senza conferma del titolare.
- Le simulazioni di altri editori servono solo come riferimento di stile: non copiarne le domande.
- Prima di proporre modifiche al codice: `npm run check`.
