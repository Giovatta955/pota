import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireSession } from "@/lib/auth";
import { canUsePaidFeatures } from "@/lib/access";
import { getCourses, getTopics, groupByCourse } from "@/lib/courses";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const session = await requireSession();
  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);
  const [topics, courses, { count: due }, { data: stats }] = await Promise.all([
    getTopics(supabase),
    getCourses(supabase),
    supabase.from("flashcard_progress").select("flashcard_id", { count: "exact", head: true }).eq("user_id", session.userId).lte("due_date", today),
    supabase.from("topic_stats").select("topic_id,accuracy_ema,n_answers").eq("user_id", session.userId).gt("n_answers", 0).order("accuracy_ema").limit(3),
  ]);
  const paid = canUsePaidFeatures(session.viewer, new Date());
  const titleOf = new Map(topics.map((t) => [t.id, t.title]));
  const groups = groupByCourse(courses, topics);

  return (
    <main className="mx-auto max-w-4xl space-y-8 px-4 py-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Ciao{session.email ? `, ${session.email.split("@")[0]}` : ""} 👋</h1>
        <p className="mt-1 text-slate-600">Ecco da dove ripartire oggi.</p>
      </div>
      {!paid && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl bg-brand-600 p-5 text-white sm:flex-row sm:items-center">
          <p><b>Stai usando la versione gratuita.</b> <span className="text-brand-100">Sblocca tutti gli argomenti, l&apos;allenatore e gli esami simulati.</span></p>
          <Link href="/account" className="shrink-0 rounded-xl bg-white px-4 py-2 font-semibold text-brand-700">Sblocca tutto</Link>
        </div>
      )}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="text-4xl font-extrabold text-brand-600">{due ?? 0}</div><div className="mt-1 text-sm text-slate-600">flashcard da ripassare oggi</div></div>
        <Link href="/allenatore" className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-brand-300 hover:shadow-md"><div className="text-sm text-slate-500">Allenatore</div><div className="mt-1 font-semibold group-hover:text-brand-700">Lavora sui punti deboli →</div></Link>
        <Link href="/esame" className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-brand-300 hover:shadow-md"><div className="text-sm text-slate-500">Esame simulato</div><div className="mt-1 font-semibold group-hover:text-brand-700">Mettiti alla prova →</div></Link>
      </section>
      {(stats ?? []).length > 0 && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <h2 className="font-semibold">Da rinforzare</h2>
          <ul className="mt-3 space-y-3">
            {(stats ?? []).map((s) => {
              const pct = Math.round((s.accuracy_ema as number) * 100);
              return (
                <li key={s.topic_id as string}>
                  <Link href={`/argomenti/${s.topic_id}`} className="flex items-center justify-between text-sm font-medium hover:text-brand-700"><span>{titleOf.get(s.topic_id as string) ?? (s.topic_id as string)}</span><span>{pct}%</span></Link>
                  <div className="mt-1 h-2 rounded-full bg-white"><div className="h-2 rounded-full bg-amber-500" style={{ width: `${pct}%` }} /></div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {groups.map(({ course, items }) => (
        <section key={course.id}>
          <h2 className="text-xl font-bold">{groups.length > 1 ? course.title : "Argomenti"}</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {items.map((t) => (
              <li key={t.id}><Link href={`/argomenti/${t.id}`} className="block rounded-2xl border border-slate-200 bg-white px-5 py-4 font-medium transition hover:border-brand-300 hover:text-brand-700 hover:shadow-md">{t.title}</Link></li>
            ))}
          </ul>
        </section>
      ))}
      {!groups.length && <p className="text-sm text-slate-500">Nessun argomento ancora importato.</p>}
      <form action="/auth/signout" method="post"><button className="text-sm text-slate-500 underline">Esci</button></form>
    </main>
  );
}
