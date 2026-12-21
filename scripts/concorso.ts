// Uso: npm run concorso -- <cartella banca dati> [--sql=<cartella>] [--import] [--free=M01-T01]
// Carica il corso "Concorso docenti secondaria" dalla banca dati (argomenti/*.json + esame.json).
//   --sql=<cartella>  scrive file SQL idempotenti (parte_01.sql, ...) da eseguire in ordine nel SQL Editor di Supabase
//   --import          carica direttamente su Supabase (servono NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY)
// Senza opzioni controlla soltanto i dati e stampa i numeri. Serve prima la migrazione 0005_corsi.sql.
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { flashcardSchema, mapNodeSchema, questionSchema, summarySchema } from "../src/lib/content/schemas";
import { buildConcorso, type SrcArgomento, type SrcEsame } from "../src/lib/content/concorso";
import { die, log, parseArgs, readJson } from "./lib/common";

const { pos, flags } = parseArgs();
const dir = pos[0];
if (!dir) die("Uso: npm run concorso -- <cartella banca dati> [--sql=<cartella>] [--import]");
const argDir = path.join(dir, "argomenti");
const argomenti = fs.readdirSync(argDir).filter((f) => f.endsWith(".json")).sort().map((f) => readJson<SrcArgomento>(path.join(argDir, f)));
const esame = readJson<SrcEsame>(path.join(dir, "esame.json"));
const b = buildConcorso(argomenti, esame, { freeArgomento: typeof flags.free === "string" ? flags.free : undefined });

// Validazione con gli stessi schemi della pipeline
let errors = 0;
const check = (what: string, r: { success: boolean; error?: { issues: { message: string; path: PropertyKey[] }[] } }) => {
  if (!r.success) {
    errors++;
    if (errors <= 20) console.error(`✖ ${what}: ${r.error!.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
  }
};
b.questions.forEach((q) => check(q.id, questionSchema.safeParse(q)));
b.flashcards.forEach((f) => check(f.id, flashcardSchema.safeParse(f)));
b.summaries.forEach((s) => check(`riassunto ${s.subtopic_id}`, summarySchema.safeParse(s)));
b.maps.forEach((m) => check(`mappa ${m.subtopic_id}`, mapNodeSchema.safeParse(m.tree)));
const ids = b.questions.map((q) => q.id);
if (new Set(ids).size !== ids.length) die("Id di domanda duplicati");
const perLevel = [1, 2, 3, 4, 5, 6].map((l) => `L${l} ${b.questions.filter((q) => q.level === l).length}`).join(", ");
log(`${b.topics.length} moduli, ${b.subtopics.length} argomenti, ${b.flashcards.length} flashcard, ${b.questions.length} domande (${perLevel}), ufficiali ${b.questions.filter((q) => q.source_kind === "official_past_exam").length}, prove e simulazioni ${b.officialTests.length}`);
log(`Argomento gratuito: ${b.subtopics.find((s) => s.is_free)?.title ?? "nessuno"}`);
if (errors) die(`${errors} errori di validazione`);

// ---------- SQL ----------
const TAG = "$cd$";
const q = (s: string) => {
  if (s.includes(TAG)) die(`Il testo contiene ${TAG}`);
  return `${TAG}${s}${TAG}`;
};
const j = (v: unknown) => `${q(JSON.stringify(v))}::jsonb`;
const arr = (v: string[]) => `array[${v.map(q).join(",")}]::text[]`;
const n = (v: string | null) => (v === null ? "null" : q(v));

function statements(): string[] {
  const out: string[] = [];
  for (const t of b.topics)
    out.push(`insert into topics (id, course_id, title, position, exam_weight) values (${q(t.id)}, ${q(t.course_id)}, ${q(t.title)}, ${t.position}, ${t.exam_weight})
on conflict (id) do update set course_id = excluded.course_id, title = excluded.title, position = excluded.position, exam_weight = excluded.exam_weight;`);
  for (const s of b.subtopics)
    out.push(`insert into subtopics (id, topic_id, title, position, exam_weight, is_free) values (${q(s.id)}, ${q(s.topic_id)}, ${q(s.title)}, ${s.position}, ${s.exam_weight}, ${s.is_free})
on conflict (id) do update set topic_id = excluded.topic_id, title = excluded.title, position = excluded.position, is_free = excluded.is_free;`);
  for (const s of b.summaries)
    out.push(`insert into summaries (subtopic_id, markdown, key_points) values (${q(s.subtopic_id)}, ${q(s.markdown)}, ${j(s.key_points)})
on conflict (subtopic_id) do update set markdown = excluded.markdown, key_points = excluded.key_points;`);
  for (const m of b.maps)
    out.push(`insert into maps (subtopic_id, tree) values (${q(m.subtopic_id)}, ${j(m.tree)}) on conflict (subtopic_id) do update set tree = excluded.tree;`);
  for (const f of b.flashcards)
    out.push(`insert into flashcards (id, subtopic_id, front, back) values (${q(f.id)}, ${q(f.subtopic_id)}, ${q(f.front)}, ${q(f.back)})
on conflict (id) do update set front = excluded.front, back = excluded.back;`);
  for (const x of b.questions)
    out.push(`insert into questions (id, topic_id, subtopic_id, level, stem, options, correct, explanation, reference, source_kind, status, active, exam_area) values (${q(x.id)}, ${q(x.topic_id)}, ${q(x.subtopic_id)}, ${x.level}, ${q(x.stem)}, ${j(x.options)}, ${q(x.correct)}, ${q(x.explanation)}, ${n(x.reference)}, ${q(x.source_kind)}, 'published', true, ${n(x.exam_area)})
on conflict (id) do update set topic_id = excluded.topic_id, subtopic_id = excluded.subtopic_id, level = excluded.level, stem = excluded.stem, options = excluded.options, correct = excluded.correct, explanation = excluded.explanation, reference = excluded.reference, source_kind = excluded.source_kind, status = excluded.status, active = true, exam_area = excluded.exam_area;`);
  for (const t of b.officialTests)
    out.push(`insert into official_tests (id, course_id, kind, title, position, question_ids) values (${q(t.id)}, ${q(t.course_id)}, ${q(t.kind)}, ${q(t.title)}, ${t.position}, ${arr(t.question_ids)})
on conflict (id) do update set kind = excluded.kind, title = excluded.title, position = excluded.position, question_ids = excluded.question_ids;`);
  return out;
}

if (typeof flags.sql === "string") {
  const outDir = flags.sql;
  fs.mkdirSync(outDir, { recursive: true });
  for (const f of fs.readdirSync(outDir)) if (/^parte_\d+\.sql$/.test(f)) fs.rmSync(path.join(outDir, f));
  const MAX = 900_000; // il SQL Editor di Supabase regge file sotto ~1 MB
  const parts: string[][] = [[]];
  let size = 0;
  for (const s of statements()) {
    if (size + s.length > MAX && parts.at(-1)!.length) {
      parts.push([]);
      size = 0;
    }
    parts.at(-1)!.push(s);
    size += s.length + 1;
  }
  parts.forEach((p, i) => {
    const name = `parte_${String(i + 1).padStart(2, "0")}.sql`;
    fs.writeFileSync(path.join(outDir, name), `-- Concorso docenti: ${name} di ${parts.length}\nbegin;\n${p.join("\n")}\ncommit;\n`);
  });
  log(`SQL scritto in ${outDir}: ${parts.length} file`);
}

async function importAll() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) die("Servono NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY");
  const db = createClient(url, key, { auth: { persistSession: false } });
  const up = async (table: string, rows: object[], onConflict: string) => {
    for (let i = 0; i < rows.length; i += 200) {
      const { error } = await db.from(table).upsert(rows.slice(i, i + 200), { onConflict });
      if (error) die(`${table}: ${error.message}`);
    }
    log(`   ✔ ${table}: ${rows.length}`);
  };
  await up("topics", b.topics, "id");
  await up("subtopics", b.subtopics, "id");
  await up("summaries", b.summaries, "subtopic_id");
  await up("maps", b.maps, "subtopic_id");
  await up("flashcards", b.flashcards, "id");
  await up("questions", b.questions.map((x) => ({ ...x, active: true })), "id");
  await up("official_tests", b.officialTests, "id");
  log("Import completato.");
}
if (flags.import) importAll().catch((e) => die(String(e)));
