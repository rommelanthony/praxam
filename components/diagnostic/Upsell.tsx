'use client';
// The "what next" block at the end of a free diagnostic: a personalised plan,
// the matching pass with its price, and a free-account fallback.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import BuyButton from '@/components/BuyButton';
import { FOUNDING, PASSES, SYMBOL, TAX, lastsFor, type Currency } from '@/lib/site/pricing';

export type PlanStep = { title: string; body: string; href?: string };

function useCurrency(): [Currency, (c: Currency) => void] {
  const [cur, setCur] = useState<Currency>('AUD');
  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz === 'Europe/London' || tz === 'Europe/Belfast') setCur('GBP');
    else if (tz.startsWith('Pacific/Auckland') || tz === 'Pacific/Chatham') setCur('NZD');
  }, []);
  return [cur, setCur];
}

export default function Upsell({
  area,
  heading,
  intro,
  steps,
  signedIn,
  hasPass,
  live,
  founding,
  freeLine,
  resumePath,
}: {
  area: 'ucat' | 'interview';
  heading: string;
  intro: string;
  steps: PlanStep[];
  signedIn: boolean;
  hasPass: boolean;
  live: boolean;
  founding: boolean;
  /** What a free account gives, in one line. */
  freeLine: string;
  /** Where sign-up should return to. */
  resumePath: string;
}) {
  const [cur, setCur] = useCurrency();
  const pass = PASSES.find((p) => p.id === area)!;
  const all = PASSES.find((p) => p.id === 'all')!;
  const s = SYMBOL[cur];
  const allPrice = founding ? FOUNDING.price[cur] : all.price[cur];

  return (
    <section className="panel p-6 md:p-8 mt-8" aria-labelledby="plan-h">
      <p className="section-eyebrow">Your plan</p>
      <h2 id="plan-h" className="font-display text-[1.7rem] leading-tight font-semibold text-navy mb-2">{heading}</h2>
      <p className="text-ink-soft mb-6 max-w-2xl">{intro}</p>

      <ol className="grid md:grid-cols-3 gap-4 mb-8">
        {steps.map((st, i) => (
          <li key={st.title} className="rounded-lg border border-line bg-surface p-4">
            <p className="font-mono text-[12px] text-teal-deep mb-1">Step {i + 1}</p>
            <p className="font-semibold text-navy mb-1">{st.title}</p>
            <p className="text-[14px] text-ink-soft">{st.body}</p>
            {hasPass && st.href && (
              <Link href={st.href} className="inline-block mt-2 text-[14px] font-semibold text-teal-deep underline">Start now →</Link>
            )}
          </li>
        ))}
      </ol>

      {hasPass ? (
        <p className="text-[15px] text-ink">
          Your pass already covers all of this. Use the links above, or go to <Link href="/app" className="underline font-semibold">your dashboard</Link>.
        </p>
      ) : (
        <div className="grid md:grid-cols-[1.3fr_1fr] gap-5 items-stretch">
          <div className="rounded-lg border-2 border-teal bg-surface p-5">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <p className="font-semibold text-navy text-[17px]">{pass.name}</p>
                <p className="text-[13px] text-ink-muted">{lastsFor(pass, cur)}</p>
              </div>
              <p className="num text-[1.8rem] font-semibold text-navy leading-none">{s}{pass.price[cur]}</p>
            </div>
            <ul className="text-[14px] text-ink-soft mb-4 flex flex-col gap-1">
              {pass.includes.slice(1, 5).map((x) => <li key={x}>✓ {x}</li>)}
            </ul>
            {live ? (
              <BuyButton pass={pass.id} currency={cur} label={`Get the ${pass.name}`} className="w-full py-3 rounded-lg bg-navy text-white font-semibold text-[15px] hover:bg-navy/90 disabled:opacity-60" />
            ) : (
              <Link href="/pricing" className="block text-center w-full py-3 rounded-lg bg-navy text-white font-semibold text-[15px]">See passes</Link>
            )}
            <p className="mt-2 text-[12.5px] text-ink-muted">One payment, {TAX[cur]} included. No subscription. 14-day refund.</p>
          </div>
          <div className="rounded-lg border border-line bg-surface-cool p-5 flex flex-col">
            <p className="font-semibold text-navy mb-1">{all.name}{founding ? ': founding price' : ''}</p>
            <p className="text-[14px] text-ink-soft mb-3">
              UCAT and interviews together for {s}{allPrice}
              {founding ? ` (usually ${s}${all.price[cur]}), for the first ${FOUNDING.buyers} buyers or until ${FOUNDING.endsLabel}.` : '.'}
            </p>
            {live ? (
              <BuyButton pass="all" currency={cur} label="Get All-access" className="mt-auto w-full py-2.5 rounded-lg border border-navy text-navy font-semibold text-[14px] hover:bg-surface disabled:opacity-60" />
            ) : null}
            {!signedIn && (
              <p className="text-[13.5px] text-ink-soft mt-4">
                Not ready to pay? <Link href={`/sign-up?next=${encodeURIComponent(resumePath)}`} className="underline font-semibold text-navy">Start free</Link>: {freeLine}
              </p>
            )}
          </div>
        </div>
      )}
      {!hasPass && (
        <div className="mt-4 flex gap-2 text-[12.5px] text-ink-muted" role="tablist" aria-label="Currency">
          Prices in
          {(['AUD', 'NZD', 'GBP'] as Currency[]).map((c) => (
            <button key={c} type="button" role="tab" aria-selected={cur === c} onClick={() => setCur(c)} className={cur === c ? 'font-semibold text-navy underline' : 'underline'}>{c}</button>
          ))}
        </div>
      )}
    </section>
  );
}
