"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function NewPasswordForm() {
  const router = useRouter();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (pw.length < 8) return setErr("La password deve avere almeno 8 caratteri.");
    if (pw !== pw2) return setErr("Le due password non coincidono.");
    setBusy(true);
    const { error } = await createClient().auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return setErr("Non sono riuscito a salvare la password. Richiedi un nuovo link e riprova.");
    router.push("/dashboard");
    router.refresh();
  }

  const input = "mt-1 w-full rounded-xl border border-slate-300 px-3 py-3 text-base focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-200";
  return (
    <form onSubmit={save} className="mt-6 space-y-3">
      <label className="block text-sm font-medium" htmlFor="pw">Nuova password<input id="pw" type="password" autoComplete="new-password" required value={pw} onChange={(e) => setPw(e.target.value)} className={input} /></label>
      <label className="block text-sm font-medium" htmlFor="pw2">Ripeti la password<input id="pw2" type="password" autoComplete="new-password" required value={pw2} onChange={(e) => setPw2(e.target.value)} className={input} /></label>
      <button disabled={busy} className="w-full rounded-full bg-ink px-4 py-3 font-semibold text-white hover:bg-black disabled:opacity-60">{busy ? "Salvataggio…" : "Salva la nuova password"}</button>
      {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
    </form>
  );
}
