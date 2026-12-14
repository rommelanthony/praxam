'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import BuyButton from '@/components/BuyButton';
import { CURRENCY_LABEL, FOUNDING, FREE_TIER, PASSES, SYMBOL, TAX, lastsFor, type Currency } from '@/lib/site/pricing';

const check = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>
);

const notifyHref = (cur: Currency, pass: string) =>
  `mailto:hello@pracxam.com?subject=${encodeURIComponent(`Tell me when the ${pass} opens (${cur})`)}`;

export default function PricingTable({
  initial = 'AUD',
  live = false,
  founding = true,
}: {
  initial?: Currency;
  /** Checkout is open (NEXT_PUBLIC_BILLING_LIVE + Stripe key). */
  live?: boolean;
  /** Founding offer still available (date and buyer cap). */
  founding?: boolean;
}) {
  const [cur, setCur] = useState<Currency>(initial);
  const [gift, setGift] = useState(false);
  const [recipient, setRecipient] = useState('');
  // Start in the visitor's likely currency, from their time zone. They can still switch.
  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz === 'Europe/London' || tz === 'Europe/Belfast') setCur('GBP');
    else if (tz.startsWith('Pacific/Auckland') || tz === 'Pacific/Chatham') setCur('NZD');
  }, []);
  const s = SYMBOL[cur];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div role="tablist" aria-label="Currency" className="inline-flex p-1 rounded-md bg-surface-cool border border-line">
          {(['AUD', 'NZD', 'GBP'] as Currency[]).map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={cur === c}
              onClick={() => setCur(c)}
              className={`px-4 py-1.5 rounded-sm text-[14px] font-semibold transition-colors ${cur === c ? 'bg-surface text-navy shadow-md' : 'text-ink-soft hover:text-navy'}`}
            >
              {CURRENCY_LABEL[c]}
            </button>
          ))}
        </div>
        <p className="text-[13.5px] text-ink-muted">One-off payment. {TAX[cur]} included. No subscription, no auto-renew.</p>
      </div>

      {live && (
        <div className="mb-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          <span className="text-[14px] font-semibold text-navy">Who is it for?</span>
          <div role="tablist" aria-label="Who is it for" className="inline-flex p-1 rounded-md bg-surface-cool border border-line">
            {[{ v: false, l: 'Me' }, { v: true, l: 'My child or someone else' }].map((o) => (
              <button
                key={o.l}
                role="tab"
                aria-selected={gift === o.v}
                onClick={() => setGift(o.v)}
                className={`px-4 py-1.5 rounded-sm text-[14px] font-semibold transition-colors ${gift === o.v ? 'bg-surface text-navy shadow-md' : 'text-ink-soft hover:text-navy'}`}
              >
                {o.l}
              </button>
            ))}
          </div>
          {gift && (
            <>
              <input
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                maxLength={60}
                placeholder="Their first name (optional)"
                aria-label="Their first name (optional)"
                className="px-3 py-2 rounded-md border border-line bg-surface text-navy text-[14px] focus:outline-none focus:border-teal"
              />
              <p className="w-full text-[13.5px] text-ink-soft">
                No account needed. Pay with your own email, and you get a code to send them. The pass starts the day they redeem it.
              </p>
            </>
          )}
        </div>
      )}

      {/* Founding offer */}
      {founding && (
      <div className="panel border-navy p-6 md:p-7 mb-6 grid md:grid-cols-[1fr_auto] gap-5 items-center">
        <div>
          <span className="font-mono text-[11.5px] font-semibold uppercase tracking-wider bg-mark text-navy px-2 py-1 rounded-sm">Founding offer</span>
          <h2 className="text-[1.6rem] leading-tight text-navy mt-3 mb-1.5">
            All-access for <span className="num">{s}{FOUNDING.price[cur]}</span>{' '}
            <span className="text-ink-muted text-[1.1rem] line-through num">{s}{PASSES.find((p) => p.id === 'all')!.price[cur]}</span>
          </h2>
          <p className="text-ink-soft text-[15px]">
            UCAT and interview prep through to your last interview. For the first {FOUNDING.buyers} buyers or until{' '}
            <strong className="text-navy">{FOUNDING.endsLabel}</strong>, whichever comes first. 14-day refund.
          </p>
        </div>
        <div className="flex flex-col items-start md:items-end gap-1.5">
          {live ? (
            <BuyButton pass="all" currency={cur} gift={gift} recipientName={recipient} label={gift ? 'Buy as a gift' : 'Get the founding offer'} className="btn btn-navy" />
          ) : (
            <>
              <button type="button" disabled className="btn btn-navy">Opens soon</button>
              <a href={notifyHref(cur, 'founding offer')} className="text-[13.5px] text-ink-soft underline underline-offset-4 hover:text-navy">Email me when it opens</a>
            </>
          )}
        </div>
      </div>
      )}

      <div className="grid md:grid-cols-2 xl:grid-cols-5 gap-5">
        {/* Free */}
        <div className="panel p-6 flex flex-col">
          <h3 className="font-display text-[1.4rem] font-semibold text-navy">Free</h3>
          <div className="num text-[2rem] font-semibold text-navy mt-2 leading-none">{s}0</div>
          <p className="text-[13px] text-ink-muted mt-1.5 mb-5">Forever. No card.</p>
          <ul className="flex-grow space-y-2.5 mb-6">
            {FREE_TIER.map((t) => (
              <li key={t} className="flex gap-2.5 text-[14px] text-ink"><span className="text-teal mt-0.5 flex-shrink-0">{check}</span>{t}</li>
            ))}
          </ul>
          <Link href="/sign-up" className="btn btn-navy w-full">Start free</Link>
        </div>

        {PASSES.map((p) => (
          <div key={p.id} className={`panel p-6 flex flex-col ${p.featured ? 'border-navy border-2' : ''}`}>
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-[1.4rem] font-semibold text-navy leading-tight">{p.name}</h3>
            </div>
            <div className="num text-[2rem] font-semibold text-navy mt-2 leading-none">{s}{p.price[cur]}</div>
            <p className="text-[13px] text-ink-muted mt-1.5 mb-3">{lastsFor(p, cur)}</p>
            {p.id === 'all' && (
              <p className="text-[13px] font-semibold text-teal-deep -mt-1 mb-3">
                Saves {s}{PASSES.find((x) => x.id === 'ucat')!.price[cur] + PASSES.find((x) => x.id === 'interview')!.price[cur] - p.price[cur]} vs buying both
              </p>
            )}
            <p className="text-[14px] text-ink-soft mb-4">{p.blurb}</p>
            <ul className="flex-grow space-y-2.5 mb-6">
              {p.includes.map((t) => (
                <li key={t} className="flex gap-2.5 text-[14px] text-ink"><span className="text-navy mt-0.5 flex-shrink-0">{check}</span>{t}</li>
              ))}
            </ul>
            {live ? (
              // While the founding offer runs, All-access is sold at the founding price.
              <BuyButton
                pass={p.id}
                currency={cur}
                gift={gift}
                recipientName={recipient}
                label={(p.id === 'all' && founding ? `Buy for ${s}${FOUNDING.price[cur]}` : p.id === 'sprint' ? 'Buy Sprint' : `Buy ${p.name}`) + (gift ? ' as a gift' : '')}
                className={`btn ${p.featured ? 'btn-navy' : 'btn-outline'} w-full`}
              />
            ) : (
              <>
                <button type="button" disabled className="btn btn-outline w-full">Opens soon</button>
                <a href={notifyHref(cur, p.name)} className="mt-2 text-center text-[13px] text-ink-soft underline underline-offset-4 hover:text-navy">Email me when it opens</a>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
