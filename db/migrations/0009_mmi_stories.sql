-- 0009_mmi_stories.sql
-- MMI Train PR 4: the story bank and the 'personal' drill.
-- Stories are private to their owner. Idempotent — safe to re-run.
-- Additive only; no existing rows change.

create table if not exists public.mmi_stories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  situation text not null default '',
  action text not null default '',
  result text not null default '',
  reflection text not null default '',
  attributes text[] not null default '{}',
  tightened text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists mmi_stories_user_idx on public.mmi_stories (user_id, updated_at desc);

alter table public.mmi_stories enable row level security;

drop policy if exists "mmi stories owner" on public.mmi_stories;
create policy "mmi stories owner" on public.mmi_stories
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter table public.mmi_drill_attempts drop constraint if exists mmi_drill_attempts_drill_check;
alter table public.mmi_drill_attempts add constraint mmi_drill_attempts_drill_check
  check (drill in ('spot', 'unpack', 'pairs', 'lines', 'opening', 'ladder', 'personal'));

alter table public.mmi_ai_calls drop constraint if exists mmi_ai_calls_kind_check;
alter table public.mmi_ai_calls add constraint mmi_ai_calls_kind_check
  check (kind in ('unpack', 'opening', 'ladder', 'tighten', 'personal'));
