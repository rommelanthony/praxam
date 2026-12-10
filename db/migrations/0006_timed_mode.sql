-- 0006_timed_mode.sql
-- Timed practice mode (PR A of spec-2026-12-09-mock-timed-review).
-- Additive only, idempotent. Existing rows keep their meaning:
--   sessions.mode defaults to 'tutor' (today's behaviour).
--   answers.marks is null for old rows (UI falls back to is_correct).

alter table public.sessions add column if not exists mode text not null default 'tutor';
alter table public.sessions add column if not exists time_limit_s integer;
alter table public.sessions add column if not exists mock_id uuid;

do $$ begin
  alter table public.sessions add constraint sessions_mode_check check (mode in ('tutor', 'timed', 'mock'));
exception when duplicate_object then null; end $$;

-- Partial credit (SJ adjacent = 0.5, DM Yes/No 2/1/0) and review flags.
alter table public.answers add column if not exists marks real;
alter table public.answers add column if not exists max_marks real;
alter table public.answers add column if not exists flagged boolean not null default false;
