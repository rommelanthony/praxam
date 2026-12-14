-- 0016_gift_passes.sql
-- Gift passes: a parent (or anyone) pays without an account and gets a code.
-- The student redeems the code on their own account, which writes a normal
-- purchases row (same stripe_session_id) and grants access from that day.
-- Server-only table: RLS on, no policies. Additive and idempotent.

create table if not exists public.gifts (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  pass text not null check (pass in ('ucat', 'sprint', 'interview', 'all')),
  founding boolean not null default false,
  currency text not null check (currency in ('AUD', 'NZD', 'GBP')),
  amount integer not null,
  stripe_session_id text not null unique,
  stripe_payment_intent text,
  buyer_email text,
  recipient_name text,
  status text not null default 'paid' check (status in ('paid', 'redeemed', 'refunded')),
  redeemed_by uuid references public.profiles(id) on delete set null,
  redeemed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists gifts_pi_idx on public.gifts(stripe_payment_intent);

alter table public.gifts enable row level security;
