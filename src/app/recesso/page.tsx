import { LegalPage } from "@/components/legal-page";
import { site } from "@/lib/site";
export const metadata = { title: "Diritto di recesso" };

export default function Recesso() {
  return (
    <LegalPage title="Diritto di recesso per contenuti digitali">
      <p>Se acquisti come consumatore, hai in generale 14 giorni per recedere da un contratto concluso a distanza. Per i <b>contenuti digitali forniti su supporto non materiale</b>, però, il diritto di recesso non si applica se la fornitura è iniziata con il tuo consenso preventivo ed esplicito e con la tua accettazione di perdere il diritto di recesso (art. 59, comma 1, lett. o, del Codice del Consumo).</p>
      <p>Per questo, prima del pagamento ti chiediamo di confermare di voler accedere subito ai contenuti e di riconoscere che, a fornitura iniziata, perdi il diritto di recesso. La data di questa conferma viene registrata.</p>
      <p>L&apos;abbonamento mensile si può comunque disdire in qualsiasi momento dall&apos;area Account: la disdetta ha effetto alla fine del periodo già pagato e non sono previsti ulteriori addebiti.</p>
      <p>In caso di addebiti errati o problemi tecnici che impediscono l&apos;accesso, scrivi a {site.operator.email}: valutiamo il rimborso caso per caso. I rimborsi concessi vengono effettuati tramite Stripe sullo stesso metodo di pagamento.</p>
    </LegalPage>
  );
}
