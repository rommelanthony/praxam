-- 0008_mmi_ai_drills.sql
-- MMI Train PR 3: the 'ladder' drill, stored AI feedback, and a log of AI
-- drill checks for the per-user daily cap. (0006/0007 are the timed-mode and
-- mock-exam migrations on their own branches.)
-- Idempotent — safe to re-run. Additive only; no existing rows change.

alter table public.mmi_drill_attempts drop constraint if exists mmi_drill_attempts_drill_check;
alter table public.mmi_drill_attempts add constraint mmi_drill_attempts_drill_check
  check (drill in ('spot', 'unpack', 'pairs', 'lines', 'opening', 'ladder'));

alter table public.mmi_drill_attempts add column if not exists ai_feedback jsonb;

create table if not exists public.mmi_ai_calls (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('unpack', 'opening', 'ladder')),
  created_at timestamptz not null default now()
);

create index if not exists mmi_ai_calls_user_created_idx
  on public.mmi_ai_calls (user_id, created_at desc);

alter table public.mmi_ai_calls enable row level security;

-- Owners read their own rows. Server routes use the pooled DB connection
-- (bypasses RLS) and always filter by the authenticated user.
drop policy if exists "mmi ai calls owner read" on public.mmi_ai_calls;
create policy "mmi ai calls owner read" on public.mmi_ai_calls
  for select using (auth.uid() = user_id);
