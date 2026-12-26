import Link from "next/link";
import { site } from "@/lib/site";
import { IconBook, IconMenu } from "./icons";

const NAV = [
  { href: "/tfa-sostegno", label: "TFA Sostegno" },
  { href: "/concorso-docenti", label: "Concorso docenti" },
  { href: "/tfa-sostegno#prezzi", label: "Prezzi" },
  { href: "/metodo", label: "Guida ai quiz" },
  { href: "/#faq", label: "Domande" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
          <span className="grid h-9 w-9 place-items-center rounded-2xl bg-brand-600 text-white"><IconBook className="h-5 w-5" /></span>
          <span className="font-display text-lg leading-tight">{site.name}</span>
        </Link>
        <nav aria-label="Principale" className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
          {NAV.map((n) => <Link key={n.href} href={n.href} className="hover:text-brand-700">{n.label}</Link>)}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <Link href="/login" className="rounded-full px-4 py-2 text-sm font-semibold text-ink hover:bg-slate-100">Accedi</Link>
          <Link href="/login?modo=registrati" className="rounded-full bg-ink px-5 py-2 text-sm font-semibold text-white hover:bg-black">Prova gratis</Link>
        </div>
        <details className="group relative md:hidden">
          <summary className="list-none rounded-lg p-2 text-slate-700 hover:bg-slate-100 [&::-webkit-details-marker]:hidden" aria-label="Apri il menu"><IconMenu /></summary>
          <div className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
            {NAV.map((n) => <Link key={n.href} href={n.href} className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-50">{n.label}</Link>)}
            <div className="my-2 border-t border-slate-100" />
            <Link href="/login" className="block rounded-lg px-3 py-2 text-sm font-semibold hover:bg-slate-50">Accedi / Area personale</Link>
            <Link href="/login?modo=registrati" className="mt-1 block rounded-full bg-ink px-3 py-2 text-center text-sm font-semibold text-white">Prova gratis</Link>
          </div>
        </details>
      </div>
    </header>
  );
}
