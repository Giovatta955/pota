import { LegalPage } from "@/components/legal-page";
import { site } from "@/lib/site";
export const metadata = { title: "Privacy policy" };

export default function Privacy() {
  const o = site.operator;
  return (
    <LegalPage title="Informativa sulla privacy">
      <p>Questa informativa spiega come {site.name} tratta i dati personali di chi usa il sito, ai sensi del Regolamento (UE) 2016/679 (GDPR).</p>
      <h2>Titolare del trattamento</h2>
      <p>{o.name}{o.vat ? `, P.IVA ${o.vat}` : ""}{o.address ? `, ${o.address}` : ""}. Contatto: {o.email}.</p>
      <h2>Dati che trattiamo</h2>
      <ul>
        <li>Email e password (conservata solo in forma cifrata) oppure, se scegli di accedere con Google o Facebook, nome, email e immagine del profilo che il social ci trasmette. Non riceviamo la tua password del social né pubblichiamo nulla a tuo nome.</li>
        <li>Dati di studio: risposte ai quiz, esiti degli esami, progressi delle flashcard, segnalazioni inviate.</li>
        <li>Stato dell&apos;abbonamento (piano, scadenza, identificativo cliente Stripe). I dati di pagamento e di fatturazione sono raccolti direttamente da Stripe e non transitano dai nostri server.</li>
      </ul>
      <h2>Finalità e basi giuridiche</h2>
      <ul>
        <li>Erogare il servizio e gestire l&apos;account: esecuzione del contratto (art. 6.1.b GDPR).</li>
        <li>Sicurezza del sito e prevenzione degli abusi: legittimo interesse (art. 6.1.f GDPR).</li>
        <li>Adempimenti di legge, se applicabili: obbligo legale (art. 6.1.c GDPR).</li>
      </ul>
      <p>Non usiamo i tuoi dati per pubblicità o profilazione e non li vendiamo.</p>
      <h2>Pagamenti</h2>
      <p>Gli acquisti sono venduti da {site.seller}, che agisce come venditore (merchant of record): raccoglie i dati di pagamento e fatturazione, applica le imposte ed emette le ricevute. Per questi dati Stripe è titolare autonomo del trattamento secondo la propria informativa (stripe.com/privacy).</p>
      <h2>Fornitori che trattano dati per nostro conto</h2>
      <ul>
        <li>Supabase: database e autenticazione.</li>
        <li>Netlify: hosting del sito.</li>
      </ul>
      <p>Questi fornitori possono trattare dati anche fuori dall&apos;Unione europea; in tal caso il trasferimento avviene con le garanzie previste dal GDPR (decisioni di adeguatezza, come l&apos;EU-US Data Privacy Framework, o clausole contrattuali standard).</p>
      <h2>Conservazione</h2>
      <p>I dati dell&apos;account e di studio sono conservati finché l&apos;account è attivo. Quando elimini l&apos;account vengono cancellati, salvo eventuali copie di sicurezza, sovrascritte entro 30 giorni. Lo storico delle risposte più vecchio viene ridotto periodicamente per limitare i dati conservati.</p>
      <h2>I tuoi diritti</h2>
      <p>Puoi esportare i tuoi dati ed eliminare l&apos;account in qualsiasi momento dall&apos;area Account. Per gli altri diritti (accesso, rettifica, limitazione, opposizione, portabilità) scrivi a {o.email}. Hai anche diritto di proporre reclamo al Garante per la protezione dei dati personali (garanteprivacy.it).</p>
      <h2>Cookie</h2>
      <p>Il sito usa solo cookie tecnici: vedi la <a className="underline" href="/cookie">cookie policy</a>.</p>
      <h2>Intelligenza artificiale</h2>
      <p>I contenuti sono preparati in anticipo e revisionati; durante l&apos;uso del sito i tuoi dati non vengono inviati a servizi di intelligenza artificiale.</p>
    </LegalPage>
  );
}
