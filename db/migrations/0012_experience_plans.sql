-- 0012_experience_plans.sql
-- Experience planner (/pathway/experiences): a signed-in student's saved plan,
-- a link from a STAR journal entry (mmi_stories) to one of their activities,
-- and a new AI call kind for the activity review.
-- Idempotent and additive: safe to re-run; no existing rows change.

create table if not exists public.experience_plans (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.experience_plans enable row level security;

drop policy if exists "experience plans owner" on public.experience_plans;
create policy "experience plans owner" on public.experience_plans
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Activity ids live inside experience_plans.data, so this is a plain text link.
alter table public.mmi_stories add column if not exists experience_id text;

alter table public.mmi_ai_calls drop constraint if exists mmi_ai_calls_kind_check;
alter table public.mmi_ai_calls add constraint mmi_ai_calls_kind_check
  check (kind in ('unpack', 'opening', 'ladder', 'tighten', 'personal', 'experiences'));
