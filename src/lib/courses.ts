// Corsi del sito (TFA Sostegno, Concorso docenti). Se la migrazione 0005 non è ancora stata eseguita
// (niente tabella courses né colonna topics.course_id) tutto ricade sul solo corso TFA.
import type { SupabaseClient } from "@supabase/supabase-js";
import { LEVEL_NAMES } from "./content/schemas";

export type Course = {
  id: string;
  title: string;
  description: string;
  position: number;
  max_level: number;
  exam_questions: number;
  exam_minutes: number;
  pass_score: number | null;
};

export const DEFAULT_COURSE_ID = "tfa-sostegno";
export const FALLBACK_COURSES: Course[] = [
  { id: DEFAULT_COURSE_ID, title: "TFA Sostegno", description: "", position: 0, max_level: 5, exam_questions: 50, exam_minutes: 75, pass_score: null },
];

export async function getCourses(db: SupabaseClient): Promise<Course[]> {
  const { data, error } = await db.from("courses").select("*").order("position");
  if (error || !data?.length) return FALLBACK_COURSES;
  return data.map((c) => ({ ...c, pass_score: c.pass_score === null ? null : Number(c.pass_score) }) as Course);
}

export const courseOf = (topic: { course_id?: unknown }) => (typeof topic.course_id === "string" && topic.course_id) || DEFAULT_COURSE_ID;

export type TopicRow = { id: string; title: string; position: number; course_id: string };
/** Argomenti ordinati, ciascuno con il suo corso (select * regge anche prima della migrazione). */
export async function getTopics(db: SupabaseClient): Promise<TopicRow[]> {
  const { data } = await db.from("topics").select("*").order("position");
  return (data ?? []).map((t) => ({ id: t.id as string, title: t.title as string, position: t.position as number, course_id: courseOf(t) }));
}

export function groupByCourse<T extends { course_id: string }>(courses: Course[], items: T[]): { course: Course; items: T[] }[] {
  return courses.map((course) => ({ course, items: items.filter((i) => i.course_id === course.id) })).filter((g) => g.items.length > 0);
}

/** "L6 · ESAME" ecc. */
export const levelLabel = (level: number) => `L${level} · ${LEVEL_NAMES[level - 1] ?? ""}`;

/** Legge tutte le righe superando il limite di 1000 righe per richiesta di Supabase. */
export async function selectAll<T>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>, size = 1000): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += size) {
    const { data, error } = await page(from, from + size - 1);
    if (error || !data) break;
    out.push(...data);
    if (data.length < size) break;
  }
  return out;
}
