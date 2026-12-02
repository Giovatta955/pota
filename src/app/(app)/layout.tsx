import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { IconBook, IconClock, IconTarget } from "@/components/icons";

const NAV = [
  { href: "/dashboard", label: "Il mio studio", icon: IconBook },
  { href: "/allenatore", label: "Allenatore", icon: IconTarget },
  { href: "/esame", label: "Esame", icon: IconClock },
  { href: "/account", label: "Account", icon: null },
];

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireSession(); // guardia lato server: niente accesso senza login
  return (
    <div className="pb-20 sm:pb-0">
      <div className="hidden border-b border-slate-200 bg-slate-50 sm:block">
        <nav aria-label="Area personale" className="mx-auto flex max-w-4xl gap-2 px-4 py-2 text-sm font-semibold">
          {NAV.map((n) => <Link key={n.href} href={n.href} className="rounded-full px-4 py-1.5 text-slate-700 hover:bg-white hover:text-indigo-700">{n.label}</Link>)}
        </nav>
      </div>
      {children}
      <nav aria-label="Area personale" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-slate-200 bg-white text-[11px] sm:hidden">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className="flex flex-col items-center gap-1 py-2.5 font-medium text-slate-700">
            {n.icon ? <n.icon className="h-5 w-5" /> : <span className="grid h-5 w-5 place-items-center rounded-full border-2 border-current text-[9px] font-bold">Io</span>}
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
