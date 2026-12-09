import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { NewPasswordForm } from "./new-password-form";

export const metadata = { title: "Nuova password" };

export default async function ResetPasswordPage() {
  // si arriva qui dal link dell'email di recupero, che ha già aperto la sessione
  if (!(await getSession())) redirect("/login?errore=link");
  return (
    <main className="grid-paper flex min-h-[80vh] items-center justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-xl ring-1 ring-slate-200 sm:p-9">
        <h1 className="text-3xl font-extrabold">Scegli una nuova password</h1>
        <p className="mt-2 text-sm text-slate-600">Almeno 8 caratteri. Dopo il salvataggio resti connesso.</p>
        <NewPasswordForm />
      </div>
    </main>
  );
}
