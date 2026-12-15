-- 0017_question_reports.sql
-- Students flag a question (or, later, an MMI / CASPer station) for review:
-- "unclear question", "wrong answer", etc. plus an optional comment.
-- Anonymous reports are allowed from the free diagnostic; reporter_hash is
-- 'u:<user id>' for signed-in users and an HMAC of the IP for anonymous ones,
-- used only for rate limiting and de-duplication.
-- item_id has no foreign key on purpose, so the table works for UCAT question
-- ids and for MMI / CASPer ids, and never blocks edits to question rows.
-- Server-only table: RLS on, no policies. Additive and idempotent.

create table if not exists public.question_reports (
  id uuid primary key default gen_random_uuid(),
  item_type text not null default 'ucat' check (item_type in ('ucat', 'mmi', 'casper')),
  item_id text not null,
  reason text not null check (reason in ('unclear_question', 'wrong_answer', 'unclear_explanation', 'missing_content', 'typo', 'other')),
  comment text check (comment is null or char_length(comment) <= 1000),
  source text not null check (source in ('practice', 'timed', 'mock', 'results', 'diagnostic', 'mmi', 'casper')),
  user_id uuid references auth.users(id) on delete set null,
  reporter_hash text not null,
  status text not null default 'open' check (status in ('open', 'fixed', 'dismissed')),
  admin_note text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index if not exists question_reports_status_idx on public.question_reports(status, created_at desc);
create index if not exists question_reports_item_idx on public.question_reports(item_type, item_id);
create index if not exists question_reports_reporter_idx on public.question_reports(reporter_hash, created_at desc);

alter table public.question_reports enable row level security;
