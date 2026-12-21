"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth";
import { canUsePaidFeatures } from "@/lib/access";
import { config } from "@/lib/config";
import { composeExam, gradeExam } from "@/lib/exam/compose";
import { CONCORSO_AREAS } from "@/lib/content/concorso";
import { DEFAULT_COURSE_ID, getCourses, getTopics, selectAll } from "@/lib/courses";

const SECONDS_PER_QUESTION = 90;

async function paidSession() {
  const s = await getSession();
  if (!s) redirect("/login");
  if (!canUsePaidFeatures(s.viewer, new Date())) redirect("/account");
  return s;
}

type PoolRow = { id: string; topic_id: string; level: number; exam_area: string | null };

export async function startExam(formData: FormData) {
  const courseId = z.string().min(1).catch(DEFAULT_COURSE_ID).parse(formData.get("course"));
  const s = await paidSession();
  const supabase = await createClient();
  const [courses, allTopics] = await Promise.all([getCourses(supabase), getTopics(supabase)]);
  const course = courses.find((c) => c.id === courseId) ?? courses[0]!;
  const topics = allTopics.filter((t) => t.course_id === course.id);
  const topicIds = topics.map((t) => t.id);
  if (!topicIds.length) redirect("/esame?errore=vuoto");

  const { data: weights } = await supabase.from("topics").select("id,exam_weight").in("id", topicIds);
  const isConcorso = course.max_level >= 6;
  // exam_area esiste solo dopo la migrazione 0005: per il TFA non serve
  const cols = isConcorso ? "id,topic_id,level,exam_area" : "id,topic_id,level";
  const pool = await selectAll<PoolRow>((from, to) =>
    supabase.from("questions").select(cols).eq("status", "published").eq("active", true).in("topic_id", topicIds).order("id").range(from, to) as unknown as PromiseLike<{ data: PoolRow[] | null; error: unknown }>,
  );

  let ids: string[];
  let count: number;
  if (isConcorso) {
    // come il bando: 10 pedagogico, 15 psicopedagogico, 15 metodologico-didattico, 5 inglese, 5 digitale
    count = course.exam_questions;
    ({ ids } = composeExam({
      count,
      minCount: count,
      maxCount: count,
      topics: Object.entries(CONCORSO_AREAS).map(([area, n]) => ({ topicId: area, weight: n })),
      pool: pool.filter((q) => q.exam_area).map((q) => ({ id: q.id, topicId: q.exam_area!, level: q.level })),
      levelMix: config.exam.concorsoLevelMix,
      rng: Math.random,
    }));
  } else {
    count = z.coerce.number().int().min(config.exam.minQuestions).max(config.exam.maxQuestions).catch(config.exam.minQuestions).parse(formData.get("count"));
    ({ ids } = composeExam({
      count,
      topics: (weights ?? []).map((t) => ({ topicId: t.id as string, weight: Number(t.exam_weight) })),
      pool: pool.map((q) => ({ id: q.id, topicId: q.topic_id, level: q.level })),
      levelMix: config.exam.levelMix,
      rng: Math.random,
    }));
  }
  if (!ids.length) redirect("/esame?errore=vuoto");
  const duration = isConcorso ? course.exam_minutes * 60 : ids.length * SECONDS_PER_QUESTION;
  const title = isConcorso ? `${course.title}: simulazione casuale` : null;
  const row: Record<string, unknown> = isConcorso ? { user_id: s.userId, question_ids: ids, duration_s: duration, title, course_id: course.id } : { user_id: s.userId, question_ids: ids, duration_s: duration };
  const { data: exam } = await supabase.from("exams").insert(row).select("id").single();
  redirect(`/esame/${exam!.id}`);
}

/** Prova ufficiale o simulazione già pronta: stesse domande nello stesso ordine, tempo del corso. */
export async function startOfficialTest(formData: FormData) {
  const testId = z.string().min(1).parse(formData.get("test"));
  const s = await paidSession();
  const supabase = await createClient();
  const { data: test } = await supabase.from("official_tests").select("id,course_id,title,question_ids").eq("id", testId).maybeSingle();
  if (!test) redirect("/esame?errore=vuoto");
  const course = (await getCourses(supabase)).find((c) => c.id === test.course_id);
  const ids = test.question_ids as string[];
  const duration = course ? Math.round((course.exam_minutes * 60 * ids.length) / course.exam_questions) : ids.length * SECONDS_PER_QUESTION;
  const { data: exam } = await supabase
    .from("exams")
    .insert({ user_id: s.userId, question_ids: ids, duration_s: duration, title: test.title, course_id: test.course_id })
    .select("id")
    .single();
  redirect(`/esame/${exam!.id}`);
}

const submitSchema = z.object({ examId: z.string().uuid(), answers: z.record(z.string(), z.enum(["A", "B", "C", "D"]).nullable()) });
/** Consegna: corregge sul server, salva risposte, punteggio e tentativi (modalità exam). */
export async function submitExam(input: z.infer<typeof submitSchema>) {
  const { examId, answers } = submitSchema.parse(input);
  const s = await getSession();
  if (!s) return { ok: false as const };
  const supabase = await createClient();
  const { data: exam } = await supabase.from("exams").select("id,question_ids,submitted_at").eq("id", examId).eq("user_id", s.userId).maybeSingle();
  if (!exam || exam.submitted_at) return { ok: false as const };
  const ids = exam.question_ids as string[];
  const { data: qs } = await supabase.from("questions").select("id,topic_id,level,correct").in("id", ids);
  const graded = gradeExam((qs ?? []).map((q) => ({ id: q.id as string, topicId: q.topic_id as string, level: q.level as number, correct: q.correct as string })), answers);
  await supabase.from("exam_answers").upsert(ids.map((id) => ({ exam_id: examId, question_id: id, answer: answers[id] ?? null })));
  const given = (qs ?? []).filter((q) => answers[q.id as string]);
  if (given.length)
    await supabase.from("attempts").insert(given.map((q) => ({ user_id: s.userId, question_id: q.id, answer: answers[q.id as string], is_correct: answers[q.id as string] === q.correct, mode: "exam" })));
  await supabase.from("exams").update({ submitted_at: new Date().toISOString(), score: graded.score }).eq("id", examId);
  return { ok: true as const };
}
