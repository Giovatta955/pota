import Link from "next/link";
import { notFound } from "next/navigation";
import { SummaryView } from "@/components/summary-view";
import { ReadAloud } from "@/components/read-aloud";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth";
import { canReadSubtopic } from "@/lib/access";
import { mapNodeSchema } from "@/lib/content/schemas";
import { getCourses, courseOf } from "@/lib/courses";
import { MapTree } from "@/components/map-tree";
import { Flashcards } from "@/components/flashcards";
import { Quiz } from "@/components/quiz";
import { shuffle } from "@/lib/trainer/stats";
import { MediaPlayer } from "@/components/media-player";
import { IconLock } from "@/components/icons";
import { parseMediaUrl, formatDuration, fileKindFromPath, type ParsedMedia } from "@/lib/media";

type Props = { params: Promise<{ topic: string; subtopic: string }>; searchParams: Promise<{ v?: string; l?: string }> };

// colore per livello: dal verde (facile) al rosso, viola per "impossibile"
const LEVEL_COLORS = ["#16a34a", "#84cc16", "#f59e0b", "#ef4444", "#7c3aed"];

const TABS = [
  { id: "riassunto", label: "Riassunto" },
  { id: "mappa", label: "Mappa" },
  { id: "flashcard", label: "Flashcard" },
  { id: "quiz", label: "Quiz" },
  { id: "media", label: "Podcast e video" },
] as const;

export default async function SubtopicPage({ params, searchParams }: Props) {
  const { topic, subtopic } = await params;
  const { v = "riassunto", l } = await searchParams;
  const supabase = await createClient();
  const { data: st } = await supabase.from("subtopics").select("id,title,is_free,topic_id").eq("id", subtopic).eq("topic_id", topic).maybeSingle();
  if (!st) notFound();

  const { data: tp } = await supabase.from("topics").select("*").eq("id", topic).maybeSingle();
  const course = (await getCourses(supabase)).find((c) => c.id === courseOf(tp ?? {}));
  const maxLevel = course?.max_level ?? 5;
  const session = await getSession();
  const allowed = canReadSubtopic({ isFree: !!st.is_free }, session?.viewer ?? null, new Date());
  const base = `/argomenti/${topic}/${subtopic}`;

  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <nav className="text-sm text-slate-500" aria-label="Percorso"><Link href="/" className="hover:text-brand-700">Home</Link> <span aria-hidden="true">/</span> <Link href={`/argomenti/${topic}`} className="hover:text-brand-700">Sottoargomenti</Link></nav>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{st.title as string}</h1>
      <nav className="sticky top-[61px] z-10 -mx-4 mt-5 flex gap-2 overflow-x-auto bg-white/95 px-4 py-2 backdrop-blur" aria-label="Sezioni">
        {TABS.map((t) => (
          <Link key={t.id} href={`${base}?v=${t.id}`} aria-current={v === t.id ? "page" : undefined}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${v === t.id ? "bg-brand-600 text-white shadow-sm" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>{t.label}</Link>
        ))}
      </nav>
      <div className="mt-6">
        {!allowed ? <Locked loggedIn={!!session} /> : <Section v={v} level={l} subtopic={subtopic} base={base} userId={session?.userId ?? null} maxLevel={maxLevel} />}
      </div>
    </main>
  );
}

function Locked({ loggedIn }: { loggedIn: boolean }) {
  return (
    <div className="rounded-2xl bg-gradient-to-br from-brand-50 to-white p-8 text-center ring-1 ring-brand-100">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-600 text-white"><IconLock className="h-6 w-6" /></span>
      <p className="mt-4 text-lg font-bold">Questo contenuto è riservato agli abbonati</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">Con un piano sblocchi tutti gli argomenti, l&apos;allenatore sui punti deboli e gli esami simulati.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href={loggedIn ? "/account" : "/login"} className="rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700">{loggedIn ? "Scegli un piano" : "Accedi o registrati"}</Link>
        <Link href="/tfa-sostegno#prezzi" className="rounded-xl bg-white px-5 py-3 font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50">Vedi i prezzi</Link>
      </div>
    </div>
  );
}

async function Section({ v, level, subtopic, base, userId, maxLevel }: { v: string; level?: string; subtopic: string; base: string; userId: string | null; maxLevel: number }) {
  const supabase = await createClient();
  if (v === "mappa") {
    const { data } = await supabase.from("maps").select("tree").eq("subtopic_id", subtopic).maybeSingle();
    const parsed = mapNodeSchema.safeParse(data?.tree);
    return parsed.success ? <MapTree root={parsed.data} /> : <Empty />;
  }
  if (v === "media") {
    const { data: items } = await supabase.from("media").select("id,kind,title,url,path,description,duration_s").eq("subtopic_id", subtopic).order("position").order("created_at");
    const list = (
      await Promise.all(
        (items ?? []).map(async (m) => {
          let parsed: ParsedMedia | null = null;
          if (m.path) {
            const kind = fileKindFromPath(m.path as string);
            // link firmato a tempo: la RLS su Storage verifica l'accesso al sottoargomento
            const { data: signed } = await supabase.storage.from("media").createSignedUrl(m.path as string, 7200);
            if (kind && signed?.signedUrl) parsed = { provider: "file", fileKind: kind, src: signed.signedUrl };
          } else if (m.url) parsed = parseMediaUrl(m.url as string);
          return parsed ? { m, parsed } : null;
        }),
      )
    ).filter((x): x is { m: NonNullable<typeof items>[number]; parsed: ParsedMedia } => !!x);
    if (!list.length) return <Empty />;
    return (
      <ul className="space-y-6">
        {list.map(({ m, parsed }) => (
          <li key={m.id as string} className="space-y-2">
            <h2 className="font-semibold">{m.kind === "podcast" ? "🎧" : "🎬"} {m.title as string} <span className="text-sm font-normal text-slate-500">{formatDuration(m.duration_s as number | null)}</span></h2>
            {m.description ? <p className="text-sm text-slate-600">{m.description as string}</p> : null}
            <MediaPlayer media={parsed} title={m.title as string} />
          </li>
        ))}
      </ul>
    );
  }
  if (v === "flashcard") {
    const { data: cards } = await supabase.from("flashcards").select("id,front,back").eq("subtopic_id", subtopic);
    const today = new Date().toISOString().slice(0, 10);
    let due = cards ?? [];
    if (userId && due.length) {
      const { data: prog } = await supabase.from("flashcard_progress").select("flashcard_id,due_date").eq("user_id", userId).in("flashcard_id", due.map((c) => c.id as string));
      const dueDate = new Map((prog ?? []).map((p) => [p.flashcard_id as string, p.due_date as string]));
      due = due.filter((c) => !dueDate.has(c.id as string) || dueDate.get(c.id as string)! <= today);
    }
    return <Flashcards cards={due.map((c) => ({ id: c.id as string, front: c.front as string, back: c.back as string }))} canSave={!!userId} />;
  }
  if (v === "quiz") {
    const lv = Number(level);
    if (!(lv >= 1 && lv <= maxLevel))
      return (
        <div>
          <p className="mb-3 text-sm text-slate-600">Scegli la difficoltà: conviene partire dal livello 1 e salire.</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[["Facile", "Definizioni e concetti base"], ["Medio", "Collegamenti tra concetti"], ["Difficile", "Casi pratici a scuola"], ["Molto difficile", "Norme, date e distinzioni sottili"], ["Impossibile", "Le domande più insidiose"]].map(([name, hint], i) => (
              <Link key={name} href={`${base}?v=quiz&l=${i + 1}`} className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-brand-300 hover:shadow-md">
                <span className="flex items-end gap-0.5" aria-hidden="true">{[0, 1, 2, 3, 4].map((b) => <span key={b} className="w-1.5 rounded-sm" style={{ height: 8 + b * 4, background: b <= i ? LEVEL_COLORS[i] : "#e2e8f0" }} />)}</span>
                <span><span className="block font-semibold group-hover:text-brand-700">Livello {i + 1} · {name}</span><span className="text-sm text-slate-500">{hint}</span></span>
              </Link>
            ))}
            {maxLevel >= 6 && (
              <Link href={`${base}?v=quiz&l=6`} className="group flex items-center gap-4 rounded-2xl border-2 border-ink bg-cream p-4 transition hover:shadow-md sm:col-span-2">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-xs font-bold text-white" aria-hidden="true">L6</span>
                <span><span className="block font-semibold group-hover:text-brand-700">Livello ESAME · la prova vera</span><span className="text-sm text-slate-600">Livello finale: i quesiti ufficiali delle prove PNRR2 e PNRR3 e domande nello stesso stile</span></span>
              </Link>
            )}
          </div>
        </div>
      );
    const { data: qs } = await supabase.from("questions").select("id,level,stem,options").eq("subtopic_id", subtopic).eq("level", lv);
    const picked = shuffle(qs ?? [], Math.random).slice(0, 10);
    return <Quiz questions={picked.map((q) => ({ id: q.id as string, level: q.level as number, stem: q.stem as string, options: q.options as { key: string; text: string }[] }))} />;
  }
  const { data } = await supabase.from("summaries").select("markdown,key_points").eq("subtopic_id", subtopic).maybeSingle();
  if (!data) return <Empty />;
  const points = (data.key_points as string[]) ?? [];
  return (
    <ReadAloud label="Ascolta il riassunto">
      <article className="space-y-6">
        <SummaryView markdown={data.markdown as string} />
        {points.length > 0 && (
          <aside className="rounded-lg bg-brand-50 p-4"><h2 className="font-semibold">Punti chiave</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{points.map((p, i) => <li key={i}>{p}</li>)}</ul></aside>
        )}
      </article>
    </ReadAloud>
  );
}

const Empty = () => <p className="text-sm text-slate-500">Contenuto non ancora disponibile.</p>;
