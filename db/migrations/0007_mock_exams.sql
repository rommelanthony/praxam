-- 0007_mock_exams.sql
-- Full UCAT mock exam (PR B of spec-2026-12-09-mock-timed-review).
-- One row per mock sitting. Each section is a normal `sessions` row
-- (mode = 'mock', mock_id = this id), so answers, results and the review
-- queue reuse the existing tables.
-- Idempotent and additive, except: drops the old, unused, EMPTY
-- `mock_sessions` table (never in db/schema.ts). The drop only runs if it
-- has no rows.

create table if not exists public.mock_exams (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'in_progress' check (status in ('in_progress', 'completed', 'abandoned')),
  -- [{ subtest, sessionId, count, timeLimitS, startedAt, deadline, submittedAt }]
  sections jsonb not null,
  current_section int not null default 0,
  -- { sections: [{ subtest, marks, maxMarks, correct, total, scaled }], cognitiveTotal }
  results jsonb,
  started_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists mock_exams_user_started_idx on public.mock_exams (user_id, started_at desc);

alter table public.mock_exams enable row level security;
drop policy if exists "mock exams owner" on public.mock_exams;
create policy "mock exams owner" on public.mock_exams
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

do $$ begin
  if to_regclass('public.mock_sessions') is not null
     and not exists (select 1 from public.mock_sessions) then
    drop table public.mock_sessions;
  end if;
end $$;
