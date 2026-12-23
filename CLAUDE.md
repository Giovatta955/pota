@AGENTS.md

# StudioKore: contesto per Claude Code

Sito di preparazione ai concorsi della scuola (https://studiokore.netlify.app), con due corsi: **TFA Sostegno** e **Concorso docenti secondaria**. Rispondi in italiano, con istruzioni brevi e passo per passo quando serve un'azione del titolare.

- Corso Concorso docenti (bando, formato dei dati, stato, prossimi passi): leggi `docs/concorso-docenti.md` prima di lavorarci.
- Struttura, comandi e pagamenti: `README.md`. Messa online: `DEPLOY.md`. Stato dei lavori: `CHECKLIST.md`.

## Regole
- **Il repository è pubblico.** Non aggiungere mai: banche dati e quiz completi (sono il contenuto dell'abbonamento), file SQL con le domande, PDF o schemi di altri autori, chiavi, token, dati personali.
- **Netlify pubblica il branch `claude/tfa-platform-setup-wexwn6`, non `master`.** Le modifiche al sito vanno lì.
- **Il sito si pubblica solo se l'ultimo commit contiene il marcatore descritto in `netlify.toml`.** Usalo solo quando il titolare chiede di pubblicare: ogni pubblicazione consuma crediti.
- Il database Supabase è quello di produzione: niente cancellazioni o modifiche allo schema senza conferma del titolare.
- Le simulazioni di altri editori servono solo come riferimento di stile: non copiarne le domande.
- Prima di proporre modifiche al codice: `npm run check`.
