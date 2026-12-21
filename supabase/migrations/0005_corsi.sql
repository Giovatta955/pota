-- Più corsi sullo stesso sito (TFA Sostegno, Concorso docenti secondaria),
-- livello 6 "ESAME" per le domande, prove ufficiali e simulazioni già pronte.
-- Idempotente: si può rieseguire senza danni.

-- ---------- Corsi ----------
create table if not exists courses (
  id text primary key,
  title text not null,
  description text not null default '',
  position int not null default 0,
  max_level int not null default 5 check (max_level between 5 and 6),
  exam_questions int not null default 50 check (exam_questions between 1 and 100),
  exam_minutes int not null default 75 check (exam_minutes between 1 and 300),
  pass_score numeric check (pass_score between 0 and 1)
);
alter table courses enable row level security;
drop policy if exists courses_read on courses;
create policy courses_read on courses for select using (true);
drop policy if exists courses_admin on courses;
create policy courses_admin on courses for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

insert into courses (id, title, description, position, max_level, exam_questions, exam_minutes, pass_score) values
  ('tfa-sostegno', 'TFA Sostegno', 'Preparazione alla preselettiva e allo scritto del TFA sostegno.', 0, 5, 50, 75, null),
  ('concorso-docenti', 'Concorso docenti secondaria', 'Scritto del concorso ordinario per la secondaria di I e II grado (posto comune): 50 quesiti in 100 minuti, soglia 70/100.', 1, 6, 50, 100, 0.7)
on conflict (id) do update set title = excluded.title, description = excluded.description, position = excluded.position,
  max_level = excluded.max_level, exam_questions = excluded.exam_questions, exam_minutes = excluded.exam_minutes, pass_score = excluded.pass_score;

-- Gli argomenti esistenti appartengono al TFA Sostegno.
alter table topics add column if not exists course_id text not null default 'tfa-sostegno' references courses(id) on update cascade;
create index if not exists topics_course_id_idx on topics(course_id);

-- ---------- Livello 6 (ESAME) e ambito della prova ----------
alter table questions drop constraint if exists questions_level_check;
alter table questions add constraint questions_level_check check (level between 1 and 6);
-- ambito del bando (pedagogico, psicopedagogico, ...): serve a comporre simulazioni con la stessa ripartizione
alter table questions add column if not exists exam_area text;

-- ---------- Prove ufficiali e simulazioni pronte ----------
create table if not exists official_tests (
  id text primary key,
  course_id text not null references courses(id) on delete cascade,
  kind text not null check (kind in ('ufficiale', 'simulazione')),
  title text not null,
  position int not null default 0,
  question_ids text[] not null
);
create index if not exists official_tests_course_idx on official_tests(course_id, kind, position);
alter table official_tests enable row level security;
drop policy if exists official_tests_read on official_tests;
create policy official_tests_read on official_tests for select using (true);
drop policy if exists official_tests_admin on official_tests;
create policy official_tests_admin on official_tests for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- Esami: titolo (es. "PNRR3 - prova OR25_MMSS_T01") e corso.
alter table exams add column if not exists title text;
alter table exams add column if not exists course_id text references courses(id) on delete set null;
