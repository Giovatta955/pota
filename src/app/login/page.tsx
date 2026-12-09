import { redirect } from "next/navigation";
import Link from "next/link";
import { LoginForm } from "./login-form";
import { getSession } from "@/lib/auth";
import { getSocialProviders } from "@/lib/auth-providers";

export const metadata = { title: "Accedi o registrati" };

const ERRORI: Record<string, string> = {
  link: "Il link non è valido o è scaduto (dura 1 ora e si usa una volta sola). Chiedine uno nuovo qui sotto.",
  social: "L'accesso con il social non è andato a buon fine. Riprova oppure usa email e password.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ errore?: string; modo?: string }> }) {
  const { errore, modo } = await searchParams;
  if (await getSession()) redirect("/dashboard"); // già connesso: vai all'area personale
  return (
    <main className="grid-paper flex min-h-[80vh] items-center justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-xl ring-1 ring-slate-200 sm:p-9">
        <h1 className="text-3xl font-extrabold">{modo === "registrati" ? "Crea il tuo account" : "Accedi o registrati"}</h1>
        <p className="mt-2 text-sm text-slate-600">{modo === "registrati" ? "Gratis, senza carta: un argomento completo è subito tuo." : "Bentornato! Se è la prima volta, scegli \"Registrati\": è gratis."}</p>
        {errore && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{ERRORI[errore] ?? "Accesso non riuscito. Riprova."}</p>}
        <LoginForm initialMode={modo === "registrati" ? "registrati" : "accedi"} social={await getSocialProviders()} />
        <p className="mt-6 text-center text-xs text-slate-500"><Link href="/" className="underline">← Torna alla home</Link></p>
      </div>
    </main>
  );
}
