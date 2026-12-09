-- 0004_mmi_drills.sql
-- MMI Train: one row per completed drill round (5 items).
-- Drill content lives in the repo (lib/mmi/train/*.json); this table holds results.
-- Idempotent — safe to re-run. Additive only; no existing rows change.

create table if not exists public.mmi_drill_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  drill text not null check (drill in ('spot', 'pairs', 'lines', 'opening')),
  edition text not null check (edition in ('nz', 'au')),
  item_ids text[] not null,
  answers jsonb not null default '[]'::jsonb,
  correct int not null default 0,
  total int not null,
  created_at timestamptz not null default now()
);

create index if not exists mmi_drill_attempts_user_created_idx
  on public.mmi_drill_attempts (user_id, created_at desc);

alter table public.mmi_drill_attempts enable row level security;

-- Owners read/write their own rows. Server routes use the pooled DB
-- connection (bypasses RLS) but always filter by the authenticated user.
drop policy if exists "mmi drill attempts owner" on public.mmi_drill_attempts;
create policy "mmi drill attempts owner" on public.mmi_drill_attempts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
