-- 0015_billing_passes.sql
-- One-off passes (Stripe Checkout, mode=payment). A paid pass writes one
-- purchases row and pushes the matching access date on profiles forward.
-- profiles.plan = 'pro' stays as a manual override (staff, comps).
-- Idempotent and additive: safe to re-run; no existing rows change.

alter table public.profiles add column if not exists ucat_access_until timestamptz;
alter table public.profiles add column if not exists interview_access_until timestamptz;

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  pass text not null check (pass in ('ucat', 'sprint', 'interview', 'all')),
  founding boolean not null default false,
  currency text not null check (currency in ('AUD', 'NZD', 'GBP')),
  -- Amount actually paid, in minor units (cents/pence), after any promo code.
  amount integer not null,
  stripe_session_id text not null unique,
  stripe_payment_intent text,
  ucat_until timestamptz,
  interview_until timestamptz,
  status text not null default 'paid' check (status in ('paid', 'refunded')),
  created_at timestamptz not null default now(),
  refunded_at timestamptz
);

create index if not exists purchases_user_idx on public.purchases(user_id);
create index if not exists purchases_pi_idx on public.purchases(stripe_payment_intent);

alter table public.purchases enable row level security;

-- Students can read their own purchases. Writes only happen server-side
-- (webhook / success page via DATABASE_URL), never from the browser.
drop policy if exists "purchases owner read" on public.purchases;
create policy "purchases owner read" on public.purchases
  for select using (auth.uid() = user_id);
