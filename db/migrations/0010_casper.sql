-- 0010_casper.sql
-- Casper-style situational judgement practice: attempts and one response row
-- per scenario (2 answers each). Scenario content lives in the repo
-- (lib/casper/data/*.json). Video answers reuse the private 'mmi-recordings'
-- bucket under {user_id}/casper-{attempt_id}/..., so its owner policies apply.
-- Idempotent — safe to re-run. Additive only; no existing rows change.

create table if not exists public.casper_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('full', 'half', 'single')),
  scenario_ids text[] not null,
  record_mode text not null default 'video' check (record_mode in ('video', 'audio', 'none')),
  started_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists casper_attempts_user_recent_idx
  on public.casper_attempts (user_id, started_at desc);

create table if not exists public.casper_responses (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.casper_attempts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  scenario_id text not null,
  position int not null,
  format text not null check (format in ('video', 'typed')),
  -- [{text, words, durationS, allowedS, mediaPath, mime, bytes}] one per question
  answers jsonb not null default '[]'::jsonb,
  media_purged boolean not null default false,
  ai_status text not null default 'pending' check (ai_status in ('pending', 'done', 'error', 'skipped')),
  ai_feedback jsonb,
  created_at timestamptz not null default now(),
  unique (attempt_id, position)
);

create index if not exists casper_responses_user_idx
  on public.casper_responses (user_id, created_at desc);

alter table public.casper_attempts enable row level security;
alter table public.casper_responses enable row level security;

drop policy if exists "casper attempts owner" on public.casper_attempts;
create policy "casper attempts owner" on public.casper_attempts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "casper responses owner" on public.casper_responses;
create policy "casper responses owner" on public.casper_responses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
