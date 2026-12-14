'use client';
import { useState } from 'react';
import Link from 'next/link';
import { PASSES } from '@/lib/site/pricing';

const ERRORS: Record<string, string> = {
  not_found: 'That code doesn’t match a gift. Check it and try again.',
  used: 'That code has already been used.',
  refunded: 'That gift was refunded, so the code no longer works.',
  sign_in: 'Please sign in first.',
};

const fmt = (d: string | null) =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : null;

export default function RedeemForm({ initial }: { initial: string }) {
  const [code, setCode] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<{ pass: string; ucatUntil: string | null; interviewUntil: string | null } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch('/api/billing/redeem', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
      const body = await res.json().catch(() => ({}));
      if (res.ok) setDone(body);
      else setErr(ERRORS[body.error] ?? 'Something went wrong. Please try again, or email hello@pracxam.com.');
    } catch {
      setErr('Something went wrong. Please try again.');
    }
    setBusy(false);
  }

  if (done) {
    const pass = PASSES.find((p) => p.id === done.pass);
    return (
      <div className="panel p-6">
        <h2 className="text-[1.5rem] font-semibold text-navy mb-2">{pass?.name ?? 'Your pass'} is active.</h2>
        <ul className="text-ink-soft mb-5 space-y-1">
          {done.ucatUntil && <li>UCAT: full access until {fmt(done.ucatUntil)}.</li>}
          {done.interviewUntil && <li>Interviews (MMI and Casper): full access until {fmt(done.interviewUntil)}.</li>}
        </ul>
        <div className="flex flex-wrap gap-3">
          {done.ucatUntil && <Link href="/app/practice" className="btn btn-navy">Start UCAT practice</Link>}
          {done.interviewUntil && <Link href="/app/interviews" className="btn btn-outline">Go to interview prep</Link>}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3 max-w-sm">
      <label htmlFor="code" className="text-sm font-semibold text-navy">Gift code</label>
      <input
        id="code"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="ABCD-EFGH-JKMN"
        autoComplete="off"
        className="w-full px-4 py-3 rounded-md border border-line bg-surface text-navy text-[17px] font-mono tracking-wider uppercase focus:outline-none focus:border-teal"
      />
      <button type="submit" disabled={busy || !code.trim()} className="btn btn-navy btn-large justify-center disabled:opacity-60">
        {busy ? 'Checking…' : 'Redeem'}
      </button>
      {err && <p role="alert" className="text-[14px] text-ink-soft">{err}</p>}
    </form>
  );
}
