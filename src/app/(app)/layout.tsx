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
  // Menu dell'area personale in alto anche sul telefono: in basso a destra il piano gratuito
  // di Netlify mostra un riquadro fisso ("Powered by Netlify") che copriva i bottoni.
  return (
    <div>
      <div className="border-b border-slate-200 bg-slate-50">
        <nav aria-label="Area personale" className="mx-auto grid max-w-4xl grid-cols-4 gap-1 px-2 py-1.5 text-[11px] sm:flex sm:gap-2 sm:px-4 sm:py-2 sm:text-sm">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="flex flex-col items-center gap-1 rounded-xl px-1 py-1.5 font-semibold text-slate-700 hover:bg-white hover:text-brand-700 sm:flex-row sm:rounded-full sm:px-4">
              {n.icon ? <n.icon className="h-5 w-5 sm:hidden" /> : <span className="grid h-5 w-5 place-items-center rounded-full border-2 border-current text-[9px] font-bold sm:hidden">Io</span>}
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
      {children}
    </div>
  );
}
