'use client';
// Starts Stripe Checkout for one pass. Signed-out visitors go to sign-up first,
// then come back to /pricing to buy. Gift purchases need no account: the buyer
// gets a code to pass on.
import { useState } from 'react';
import type { Currency } from '@/lib/site/pricing';

const MESSAGES: Record<string, string> = {
  season_over: 'This pass has closed for the season.',
  already_have: 'You already have this access. See your account.',
  billing_off: 'Passes aren’t open yet.',
  stripe_error: 'Checkout is unavailable right now. Please try again in a minute.',
};

export default function BuyButton({ pass, currency, label, className, gift = false, recipientName = '' }: { pass: string; currency: Currency; label: string; className: string; gift?: boolean; recipientName?: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function buy() {
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch(gift ? '/api/billing/gift-checkout' : '/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(gift ? { pass, currency, recipientName } : { pass, currency }),
      });
      if (res.status === 401) {
        window.location.href = `/sign-up?next=${encodeURIComponent('/pricing')}`;
        return;
      }
      const body = await res.json().catch(() => ({}));
      if (res.ok && body.url) {
        window.location.href = body.url;
        return;
      }
      setErr(MESSAGES[body.error] ?? 'Something went wrong. Please try again.');
    } catch {
      setErr('Something went wrong. Please try again.');
    }
    setBusy(false);
  }

  return (
    <>
      <button type="button" onClick={buy} disabled={busy} className={className}>
        {busy ? 'Opening checkout…' : label}
      </button>
      {err && <p role="alert" className="mt-2 text-[13px] text-ink-soft">{err}</p>}
    </>
  );
}
