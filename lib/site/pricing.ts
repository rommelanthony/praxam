// Agreed launch pricing (Rommel, Dec 2026; GBP agreed 13 Dec 2026). One-off passes,
// GST/VAT-inclusive, no auto-renew. UK passes run later: UCAT (UK) testing ends late
// September and UK interviews run November–March.
// Billing is not live yet: the pricing page shows these but takes no payment.
// Source: "PracXAM pricing strategy (AU/NZ, adoption-first)" doc.

export type Currency = 'AUD' | 'NZD' | 'GBP';

export type Pass = {
  id: 'ucat' | 'sprint' | 'interview' | 'all';
  name: string;
  price: Record<Currency, number>;
  /** How long the pass lasts, in plain words (AUD/NZD). */
  lasts: string;
  /** UK (GBP) version of `lasts`, where the UK season differs. */
  lastsUK?: string;
  blurb: string;
  includes: string[];
  featured?: boolean;
};

export const PASSES: Pass[] = [
  {
    id: 'ucat',
    name: 'UCAT Pass',
    price: { AUD: 99, NZD: 109, GBP: 49 },
    lasts: 'Until 31 Aug 2027, after the UCAT window closes',
    lastsUK: 'Until 30 Sep 2027, after the UK UCAT window closes',
    blurb: 'Everything for the UCAT, for the whole season.',
    includes: [
      'Everything in Free, including the full Pathway Planner',
      'The full UCAT bank, unlimited',
      'Every full mock exam',
      'Full mistakes review and topic analytics',
      'Unlimited skill trainers',
      'AI feedback on your personal statement and experiences',
    ],
  },
  {
    id: 'interview',
    name: 'Interview Pass',
    price: { AUD: 49, NZD: 55, GBP: 29 },
    lasts: 'Until 28 Feb 2028, covering Sep–Feb interviews',
    lastsUK: 'Until 31 Mar 2028, covering Nov–Mar interviews',
    blurb: 'MMI and Casper, through to your last interview.',
    includes: [
      'Everything in Free, including the full Pathway Planner',
      'Every MMI station with answer guides',
      'MMI training drills, unlimited',
      'Every Casper-style set',
      'Feedback on every answer',
      'AI feedback on your personal statement and experiences',
    ],
  },
  {
    id: 'all',
    name: 'All-access Pass',
    price: { AUD: 125, NZD: 139, GBP: 65 },
    lasts: 'Until 28 Feb 2028',
    lastsUK: 'Until 31 Mar 2028',
    blurb: 'UCAT and interviews together, from first practice to last interview.',
    includes: ['Everything in Free, including the full Pathway Planner', 'Everything in the UCAT Pass', 'Everything in the Interview Pass'],
    featured: true,
  },
  {
    id: 'sprint',
    name: 'UCAT 30-day Sprint',
    price: { AUD: 25, NZD: 29, GBP: 15 },
    lasts: '30 days, then it simply ends',
    blurb: 'For late starters: full UCAT access for a month.',
    includes: ['Everything in Free, including the full Pathway Planner', 'Everything in the UCAT Pass, for 30 days'],
  },
];

export const FOUNDING = {
  price: { AUD: 59, NZD: 65, GBP: 35 } as Record<Currency, number>,
  buyers: 500,
  endsLabel: '31 March 2027',
};

export const FREE_TIER = [
  'Pathway Planner, in full',
  '25 UCAT questions a day',
  '1 full UCAT mock exam',
  '3 skill-trainer rounds a day, plus speed-reading basics',
  '5 MMI stations with answer guides',
  '1 Casper-style set',
];

export const SYMBOL: Record<Currency, string> = { AUD: 'A$', NZD: 'NZ$', GBP: '£' };

export const CURRENCY_LABEL: Record<Currency, string> = { AUD: 'Australia (A$)', NZD: 'New Zealand (NZ$)', GBP: 'United Kingdom (£)' };

/** Sales tax name shown beside prices. */
export const TAX: Record<Currency, string> = { AUD: 'GST', NZD: 'GST', GBP: 'VAT' };

export const lastsFor = (p: Pass, cur: Currency) => (cur === 'GBP' && p.lastsUK) || p.lasts;
