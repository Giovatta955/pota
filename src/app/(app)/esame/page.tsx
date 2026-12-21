import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { canUsePaidFeatures } from "@/lib/access";
import { config } from "@/lib/config";
import { startExam, startOfficialTest } from "@/app/exam-actions";
import { createClient } from "@/lib/supabase/server";
import { getCourses, getTopics, type Course } from "@/lib/courses";

export const metadata = { title: "Esame simulato" };

type TestRow = { id: string; course_id: string; kind: "ufficiale" | "simulazione"; title: string };

export default async function ExamHome({ searchParams }: { searchParams: Promise<{ errore?: string; corso?: string }> }) {
  const s = await requireSession();
  const { errore, corso } = await searchParams;
  const paid = canUsePaidFeatures(s.viewer, new Date());
  const supabase = await createClient();
  const [allCourses, topics, { data: tests }] = await Promise.all([
    getCourses(supabase),
    getTopics(supabase),
    supabase.from("official_tests").select("id,course_id,kind,title").order("position"),
  ]);
  const courses = allCourses.filter((c) => topics.some((t) => t.course_id === c.id));
  const course = courses.find((c) => c.id === corso) ?? courses[0];
  const mine = ((tests ?? []) as TestRow[]).filter((t) => t.course_id === course?.id);

  return (
    <main className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="text-2xl font-bold">Esame simulato</h1>
      {courses.length > 1 && (
        <nav className="mt-4 flex flex-wrap gap-2" aria-label="Corso">
          {courses.map((c) => (
            <Link key={c.id} href={`/esame?corso=${c.id}`} aria-current={c.id === course?.id ? "page" : undefined}
              className={`rounded-full border px-4 py-1.5 text-sm ${c.id === course?.id ? "border-indigo-600 bg-indigo-50 font-semibold text-indigo-700" : "border-slate-300 text-slate-600"}`}>{c.title}</Link>
          ))}
        </nav>
      )}
      {errore && <p role="alert" className="mt-4 text-sm text-red-700">Non ci sono ancora domande disponibili.</p>}
      {!paid ? (
        <div className="mt-6 rounded-lg bg-indigo-50 p-4 text-sm">L&apos;esame simulato è incluso nei piani a pagamento. <Link href="/account" className="font-semibold underline">Scegli un piano</Link></div>
      ) : !course ? (
        <p className="mt-6 text-sm text-slate-600">Nessun argomento ancora importato.</p>
      ) : course.max_level >= 6 ? (
        <Concorso course={course} tests={mine} />
      ) : (
        <>
          <p className="mt-4 text-sm text-slate-600">Domande miste per tutti gli argomenti, con timer. Nessun feedback fino alla consegna.</p>
          <form action={startExam} className="mt-6 space-y-3">
            <input type="hidden" name="course" value={course.id} />
            <label htmlFor="count" className="block text-sm font-medium">Numero di domande</label>
            <input id="count" name="count" type="number" min={config.exam.minQuestions} max={config.exam.maxQuestions} defaultValue={config.exam.minQuestions}
              className="w-28 rounded-lg border border-slate-300 px-3 py-2" />
            <button className="block rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white">Inizia</button>
          </form>
        </>
      )}
    </main>
  );
}

function Concorso({ course, tests }: { course: Course; tests: TestRow[] }) {
  const official = tests.filter((t) => t.kind === "ufficiale");
  const sims = tests.filter((t) => t.kind === "simulazione");
  return (
    <div className="mt-4 space-y-8">
      <p className="text-sm text-slate-600">
        Come la prova vera: {course.exam_questions} quesiti in {course.exam_minutes} minuti, 2 punti per risposta esatta, nessuna penalità
        {course.pass_score ? `, si supera con ${Math.round(course.pass_score * 100)}/100` : ""}. Nessun feedback fino alla consegna, poi la correzione con le spiegazioni.
      </p>
      <section>
        <h2 className="font-semibold">Simulazione casuale</h2>
        <p className="mt-1 text-sm text-slate-600">Ogni volta domande diverse, con la ripartizione del bando: 10 pedagogia, 15 psicopedagogia e inclusione, 15 metodologia e valutazione, 5 inglese, 5 digitale.</p>
        <form action={startExam} className="mt-3">
          <input type="hidden" name="course" value={course.id} />
          <button className="rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white">Inizia la simulazione</button>
        </form>
      </section>
      {official.length > 0 && (
        <TestList title="Prove ufficiali" note="Le prove reali dei concorsi PNRR2 (2024/25) e PNRR3 (2025/26) per la secondaria, complete e nell'ordine originale." tests={official} />
      )}
      {sims.length > 0 && <TestList title="Simulazioni pronte" note="Prove miste già composte con la ripartizione del bando, senza domande ripetute tra una e l'altra." tests={sims} />}
    </div>
  );
}

function TestList({ title, note, tests }: { title: string; note: string; tests: TestRow[] }) {
  return (
    <section>
      <h2 className="font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-slate-600">{note}</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {tests.map((t) => (
          <li key={t.id}>
            <form action={startOfficialTest}>
              <input type="hidden" name="test" value={t.id} />
              <button className="w-full rounded-lg border border-slate-300 px-4 py-3 text-left text-sm hover:border-indigo-600">{t.title}</button>
            </form>
          </li>
        ))}
      </ul>
    </section>
  );
}
