import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { IconArrow, IconLock } from "@/components/icons";
import { courseOf, getCourses } from "@/lib/courses";

type Props = { params: Promise<{ topic: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { topic } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("topics").select("*").eq("id", topic).maybeSingle();
  if (!data) return {};
  const course = (await getCourses(supabase)).find((c) => c.id === courseOf(data));
  const title = `${data.title} — riassunto, mappa, flashcard e quiz`;
  const levels = course?.max_level === 6 ? "quiz a 5 livelli più il livello ESAME con i quesiti ufficiali" : "quiz a 5 livelli";
  return { title, description: `Prepara ${data.title} per ${course?.title ?? "il TFA Sostegno"}: riassunto, mappa concettuale, flashcard e ${levels}.`, openGraph: { title } };
}

export default async function TopicPage({ params }: Props) {
  const { topic } = await params;
  const supabase = await createClient();
  const { data: t } = await supabase.from("topics").select("*").eq("id", topic).maybeSingle();
  if (!t) notFound();
  const course = (await getCourses(supabase)).find((c) => c.id === courseOf(t));
  const { data: subs } = await supabase.from("subtopics").select("id,title,is_free").eq("topic_id", topic).order("position");
  const list = subs ?? [];
  const anyLocked = list.some((s) => !s.is_free);
  return (
    <main>
      <section className="bg-gradient-to-b from-brand-50 to-white">
        <div className="mx-auto max-w-5xl px-4 py-10">
          <nav className="text-sm text-slate-500" aria-label="Percorso"><Link href="/" className="hover:text-brand-700">Home</Link> <span aria-hidden="true">/</span> <Link href={`/${course?.id ?? "tfa-sostegno"}#argomenti`} className="hover:text-brand-700">{course?.title ?? "TFA Sostegno"}</Link></nav>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight">{t.title as string}</h1>
          <p className="mt-2 text-slate-600">{list.length} sottoargomenti, ognuno con riassunto, mappa, flashcard e quiz a 5 livelli{course?.max_level === 6 ? ", più il livello ESAME con i quesiti ufficiali" : ""}.</p>
        </div>
      </section>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <ol className="grid gap-4 sm:grid-cols-2">
          {list.map((s, i) => (
            <li key={s.id as string}>
              <Link href={`/argomenti/${topic}/${s.id}`} className="group flex h-full items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-brand-300 hover:shadow-md">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 font-bold text-brand-700">{i + 1}</span>
                <span className="flex-1">
                  <span className="block font-semibold group-hover:text-brand-700">{s.title as string}</span>
                  <span className={`mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${s.is_free ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>
                    {s.is_free ? "Gratis" : <><IconLock /> Premium</>}
                  </span>
                </span>
                <span className="mt-1 text-brand-600 opacity-0 transition group-hover:opacity-100"><IconArrow /></span>
              </Link>
            </li>
          ))}
        </ol>
        {anyLocked && (
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl bg-brand-600 p-6 text-white sm:flex-row sm:items-center">
            <p><b>Vuoi sbloccare tutti gli argomenti?</b> <span className="text-brand-100">Con un piano hai anche l&apos;allenatore e gli esami simulati.</span></p>
            <Link href="/tfa-sostegno#prezzi" className="shrink-0 rounded-xl bg-white px-5 py-2.5 font-semibold text-brand-700 hover:bg-brand-50">Vedi i prezzi</Link>
          </div>
        )}
      </div>
    </main>
  );
}
