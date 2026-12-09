import { LegalPage } from "@/components/legal-page";
import { site } from "@/lib/site";
import { config } from "@/lib/config";
export const metadata = { title: "Termini di servizio" };

export default function Termini() {
  const o = site.operator;
  return (
    <LegalPage title="Termini di servizio">
      <h2>1. Il servizio</h2>
      <p>{site.name}, gestito da {o.name}, offre materiali di studio digitali (riassunti, mappe, flashcard, quiz, simulazioni d&apos;esame) per la preparazione al TFA sostegno e ai concorsi della scuola. Il servizio ha finalità di studio e non garantisce il superamento di alcuna prova.</p>
      <h2>2. Account</h2>
      <p>Per usare il servizio serve un account personale, creato con la tua email. L&apos;account non è cedibile e non può essere condiviso con altre persone.</p>
      <h2>3. Piani e prezzi</h2>
      <ul>
        <li>Piano gratuito: un argomento completo, senza pagamento.</li>
        <li>Abbonamento mensile: {config.prices.monthlyEur.toFixed(2).replace(".", ",")} € al mese, rinnovato automaticamente fino a disdetta. Puoi disdire in qualsiasi momento dall&apos;area Account: la disdetta ha effetto alla fine del mese già pagato.</li>
        <li>Pass: {config.prices.passEur} € una tantum, senza rinnovo, con accesso completo fino alla data indicata al momento dell&apos;acquisto.</li>
      </ul>
      <p>I prezzi sono comprensivi di IVA; l&apos;importo finale, con le imposte del tuo Paese, è mostrato nella pagina di pagamento prima della conferma.</p>
      <h2>4. Venditore e pagamenti</h2>
      <p>Gli acquisti sono venduti da {site.seller}, che agisce come venditore (merchant of record): conclude la vendita con te, incassa il pagamento, applica le imposte ed emette la ricevuta. Al pagamento si applicano anche le condizioni di Stripe mostrate durante il checkout. Il gestore del sito fornisce l&apos;accesso ai contenuti e l&apos;assistenza.</p>
      <h2>5. Recesso e rimborsi</h2>
      <p>Vedi la pagina <a className="underline" href="/recesso">Diritto di recesso</a>.</p>
      <h2>6. Uso dei contenuti</h2>
      <p>I contenuti sono originali e non ufficiali. Sono concessi solo per uso personale di studio: è vietato copiarli, rivenderli, ridistribuirli o estrarli in modo automatico. Possono contenere errori o non riflettere le norme più recenti: puoi segnalarli con il pulsante &quot;Segnala errore&quot; e conviene sempre verificare le norme sulle fonti ufficiali.</p>
      <h2>7. Disponibilità e responsabilità</h2>
      <p>Ci impegniamo a mantenere il servizio disponibile e corretto, ma possono verificarsi interruzioni per manutenzione o problemi tecnici dei fornitori. Nei limiti consentiti dalla legge, il gestore non risponde di danni indiretti derivanti dall&apos;uso dei materiali; restano salvi i diritti che la legge riconosce al consumatore.</p>
      <h2>8. Sospensione</h2>
      <p>In caso di violazione di questi termini, in particolare condivisione dell&apos;account o copia dei contenuti, l&apos;accesso può essere sospeso, previa comunicazione via email.</p>
      <h2>9. Modifiche</h2>
      <p>Questi termini possono essere aggiornati: le modifiche rilevanti vengono comunicate via email e valgono dal rinnovo successivo.</p>
      <h2>10. Legge applicabile e foro</h2>
      <p>Si applica la legge italiana. Per le controversie con i consumatori è competente il foro del luogo di residenza o domicilio del consumatore. Il consumatore può anche usare la piattaforma europea di risoluzione delle controversie online o gli organismi ADR previsti dal Codice del Consumo.</p>
      <h2>11. Contatti</h2>
      <p>Assistenza: {o.email}</p>
    </LegalPage>
  );
}
