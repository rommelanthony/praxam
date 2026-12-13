-- 0011_pathway_plans.sql
-- Free Pathway Planner: one saved plan per signed-in user so it follows them
-- across devices. Anonymous users keep using localStorage only.
-- Idempotent — safe to re-run. Additive only; no existing rows change.

create table if not exists public.pathway_plans (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  final_school_year int not null check (final_school_year between 2015 and 2045),
  program_ids text[] not null default '{}',
  done text[] not null default '{}',
  updated_at timestamptz not null default now()
);

alter table public.pathway_plans enable row level security;

drop policy if exists "pathway plans owner" on public.pathway_plans;
create policy "pathway plans owner" on public.pathway_plans
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
