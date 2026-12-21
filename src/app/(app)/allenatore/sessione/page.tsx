import { requireSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { composeTrainerSession, type TopicStat } from "@/lib/trainer/stats";
import { Quiz } from "@/components/quiz";
import { getTopics, selectAll } from "@/lib/courses";

export const metadata = { title: "Sessione allenatore" };
const SIZE = 10;

type PoolRow = { id: string; topic_id: string; level: number };

export default async function TrainerSession({ searchParams }: { searchParams: Promise<{ topic?: string; corso?: string }> }) {
  const { topic, corso } = await searchParams;
  const s = await requireSession();
  const supabase = await createClient();
  // un argomento, oppure tutti gli argomenti di un corso, oppure tutto
  const topicIds = topic ? [topic] : corso ? (await getTopics(supabase)).filter((t) => t.course_id === corso).map((t) => t.id) : null;
  const pool = await selectAll<PoolRow>((from, to) => {
    let q = supabase.from("questions").select("id,topic_id,level").eq("status", "published").eq("active", true);
    if (topicIds) q = q.in("topic_id", topicIds);
    return q.order("id").range(from, to) as unknown as PromiseLike<{ data: PoolRow[] | null; error: unknown }>;
  });
  const inScope = (id: string) => !topicIds || topicIds.includes(id);
  const [{ data: stats }, { data: att }] = await Promise.all([
    supabase.from("topic_stats").select("topic_id,accuracy_ema,current_level,n_answers").eq("user_id", s.userId),
    supabase.from("attempts").select("question_id,is_correct,created_at").eq("user_id", s.userId).order("created_at", { ascending: false }).limit(2000),
  ]);
  const seenIds = new Set((att ?? []).map((a) => a.question_id as string));
  // sbagliata = ultimo tentativo errato
  const last = new Map<string, boolean>();
  for (const a of att ?? []) if (!last.has(a.question_id as string)) last.set(a.question_id as string, a.is_correct as boolean);
  const wrongIds = new Set([...last].filter(([, ok]) => !ok).map(([id]) => id));

  const st: TopicStat[] = (stats ?? []).filter((x) => inScope(x.topic_id as string)).map((x) => ({ topicId: x.topic_id as string, accuracyEma: Number(x.accuracy_ema), currentLevel: x.current_level as number, nAnswers: x.n_answers as number }));
  const ids = composeTrainerSession({
    size: SIZE, stats: st,
    pool: pool.map((q) => ({ id: q.id, topicId: q.topic_id, level: q.level })),
    seenIds, wrongIds, rng: Math.random,
  });
  const { data: qs } = ids.length ? await supabase.from("questions").select("id,level,stem,options").in("id", ids) : { data: [] };
  const byId = new Map((qs ?? []).map((q) => [q.id as string, q]));
  const questions = ids.map((i) => byId.get(i)).filter((q) => !!q).map((q) => ({ id: q!.id as string, level: q!.level as number, stem: q!.stem as string, options: q!.options as { key: string; text: string }[] }));
  return (
    <main className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="mb-4 text-xl font-bold">Sessione allenatore</h1>
      <Quiz questions={questions} mode="trainer" />
    </main>
  );
}
