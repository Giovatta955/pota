"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { SocialProviders } from "@/lib/auth-providers";

type Mode = "accedi" | "registrati" | "recupero" | "link";
type Status = { kind: "idle" | "busy" | "ok" | "error"; text?: string };

const MIN_PASSWORD = 8;

function italian(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Email o password non corretti.";
  if (m.includes("email not confirmed")) return "Devi ancora confermare l'email: apri il link che ti abbiamo inviato.";
  if (m.includes("already registered") || m.includes("already been registered")) return "Esiste già un account con questa email: accedi oppure recupera la password.";
  if (m.includes("rate limit") || m.includes("too many")) return "Troppi tentativi in poco tempo. Riprova tra qualche minuto.";
  if (m.includes("password")) return `La password deve avere almeno ${MIN_PASSWORD} caratteri.`;
  if (m.includes("provider is not enabled")) return "Questo metodo di accesso non è ancora attivo. Usa email e password.";
  return "Qualcosa non ha funzionato. Riprova tra poco.";
}

export function LoginForm({ initialMode = "accedi", social: active }: { initialMode?: Mode; social: SocialProviders }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const busy = status.kind === "busy";

  function go(m: Mode) { setMode(m); setStatus({ kind: "idle" }); }

  async function social(provider: "google" | "facebook") {
    setStatus({ kind: "busy" });
    const { error } = await createClient().auth.signInWithOAuth({ provider, options: { redirectTo: `${origin}/auth/callback` } });
    if (error) setStatus({ kind: "error", text: italian(error.message) });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus({ kind: "busy" });
    const auth = createClient().auth;
    if (mode === "accedi") {
      const { error } = await auth.signInWithPassword({ email, password });
      if (error) return setStatus({ kind: "error", text: italian(error.message) });
      router.push("/dashboard");
      router.refresh();
      return;
    }
    if (mode === "registrati") {
      if (password.length < MIN_PASSWORD) return setStatus({ kind: "error", text: `La password deve avere almeno ${MIN_PASSWORD} caratteri.` });
      const { data, error } = await auth.signUp({ email, password, options: { emailRedirectTo: `${origin}/auth/callback` } });
      if (error) return setStatus({ kind: "error", text: italian(error.message) });
      if (data.session) { router.push("/dashboard"); router.refresh(); return; }
      return setStatus({ kind: "ok", text: `Ti abbiamo inviato un'email a ${email}: apri il link per confermare l'account, poi accedi.` });
    }
    if (mode === "recupero") {
      const { error } = await auth.resetPasswordForEmail(email, { redirectTo: `${origin}/auth/callback?next=/reimposta-password` });
      if (error) return setStatus({ kind: "error", text: italian(error.message) });
      return setStatus({ kind: "ok", text: `Se esiste un account con ${email}, riceverai un'email con il link per scegliere una nuova password.` });
    }
    const { error } = await auth.signInWithOtp({ email, options: { emailRedirectTo: `${origin}/auth/callback` } });
    if (error) return setStatus({ kind: "error", text: italian(error.message) });
    setStatus({ kind: "ok", text: `Controlla la posta: ti abbiamo inviato il link di accesso a ${email}.` });
  }

  const input = "w-full rounded-xl border border-slate-300 px-3 py-3 text-base focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-200";
  const submitLabel = { accedi: "Accedi", registrati: "Crea l'account", recupero: "Inviami il link", link: "Inviami il link" }[mode];

  return (
    <div className="mt-6 space-y-5">
      {(mode === "accedi" || mode === "registrati") && (
        <div role="tablist" aria-label="Accesso o registrazione" className="grid grid-cols-2 rounded-full bg-slate-100 p-1 text-sm font-semibold">
          {(["accedi", "registrati"] as const).map((m) => (
            <button key={m} role="tab" aria-selected={mode === m} type="button" onClick={() => go(m)}
              className={`rounded-full py-2 transition ${mode === m ? "bg-white text-ink shadow-sm" : "text-slate-600"}`}>
              {m === "accedi" ? "Accedi" : "Registrati"}
            </button>
          ))}
        </div>
      )}

      {(mode === "accedi" || mode === "registrati") && (
        <>
          <div className="space-y-3">
            <button type="button" disabled={busy || !active.google} onClick={() => social("google")} title={active.google ? undefined : "Presto disponibile"}
              className="flex w-full items-center justify-center gap-3 rounded-full border border-slate-300 bg-white px-4 py-3 font-semibold text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">
              <GoogleLogo /> Continua con Google{!active.google && <span className="text-xs font-normal">(presto)</span>}
            </button>
            <button type="button" disabled={busy || !active.facebook} onClick={() => social("facebook")} title={active.facebook ? undefined : "Presto disponibile"}
              className="flex w-full items-center justify-center gap-3 rounded-full bg-[#1877F2] px-4 py-3 font-semibold text-white hover:bg-[#166FE5] disabled:cursor-not-allowed disabled:opacity-50">
              <FacebookLogo /> Continua con Facebook{!active.facebook && <span className="text-xs font-normal">(presto)</span>}
            </button>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500"><span className="h-px flex-1 bg-slate-200" />oppure con l&apos;email<span className="h-px flex-1 bg-slate-200" /></div>
        </>
      )}

      {mode === "recupero" && <p className="text-sm text-slate-600">Inserisci la tua email: ti mandiamo un link per scegliere una nuova password.</p>}
      {mode === "link" && <p className="text-sm text-slate-600">Niente password: ti mandiamo un link che ti fa entrare direttamente.</p>}

      {status.kind === "ok" ? (
        <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">{status.text}</p>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="block text-sm font-medium" htmlFor="email">Email</label>
            <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={`mt-1 ${input}`} />
          </div>
          {(mode === "accedi" || mode === "registrati") && (
            <div>
              <div className="flex items-baseline justify-between">
                <label className="block text-sm font-medium" htmlFor="password">Password</label>
                {mode === "accedi" && <button type="button" onClick={() => go("recupero")} className="text-xs font-medium text-brand-700 underline">Password dimenticata?</button>}
              </div>
              <div className="relative mt-1">
                <input id="password" type={showPw ? "text" : "password"} required minLength={mode === "registrati" ? MIN_PASSWORD : undefined}
                  autoComplete={mode === "accedi" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} className={`${input} pr-20`} />
                <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute inset-y-0 right-3 text-xs font-semibold text-slate-600">{showPw ? "Nascondi" : "Mostra"}</button>
              </div>
              {mode === "registrati" && <p className="mt-1 text-xs text-slate-500">Almeno {MIN_PASSWORD} caratteri.</p>}
            </div>
          )}
          <button disabled={busy} className="w-full rounded-full bg-ink px-4 py-3 font-semibold text-white hover:bg-black disabled:opacity-60">
            {busy ? "Attendi…" : submitLabel}
          </button>
          {status.kind === "error" && <p role="alert" className="text-sm text-red-700">{status.text}</p>}
        </form>
      )}

      <div className="text-center text-sm text-slate-600">
        {mode === "accedi" || mode === "registrati" ? (
          <button type="button" onClick={() => go("link")} className="underline">Preferisci ricevere un link via email?</button>
        ) : (
          <button type="button" onClick={() => go("accedi")} className="underline">← Torna all&apos;accesso con password</button>
        )}
      </div>
      {mode === "registrati" && (
        <p className="text-center text-xs text-slate-500">Registrandoti accetti i <a href="/termini" className="underline">termini di servizio</a> e confermi di aver letto l&apos;<a href="/privacy" className="underline">informativa privacy</a>.</p>
      )}
    </div>
  );
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
function FacebookLogo() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="currentColor">
      <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.88v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z" />
    </svg>
  );
}
