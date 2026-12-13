// Agreed launch pricing (Rommel, Dec 2026). One-off passes, GST-inclusive, no auto-renew.
// Billing is not live yet: the pricing page shows these but takes no payment.
// Source: "PracXAM pricing strategy (AU/NZ, adoption-first)" doc.

export type Currency = 'AUD' | 'NZD';

export type Pass = {
  id: 'ucat' | 'sprint' | 'interview' | 'all';
  name: string;
  price: Record<Currency, number>;
  /** How long the pass lasts, in plain words. */
  lasts: string;
  blurb: string;
  includes: string[];
  featured?: boolean;
};

export const PASSES: Pass[] = [
  {
    id: 'ucat',
    name: 'UCAT Pass',
    price: { AUD: 99, NZD: 109 },
    lasts: 'Until 31 Aug 2027, after the UCAT window closes',
    blurb: 'Everything for the UCAT, for the whole season.',
    includes: [
      'The full UCAT bank, unlimited',
      'Every full mock exam',
      'Full mistakes review and topic analytics',
      'Unlimited skill trainers',
    ],
  },
  {
    id: 'interview',
    name: 'Interview Pass',
    price: { AUD: 49, NZD: 55 },
    lasts: 'Until 28 Feb 2028, covering Sep–Feb interviews',
    blurb: 'MMI and Casper, through to your last interview.',
    includes: [
      'Every MMI station with answer guides',
      'MMI training drills, unlimited',
      'Every Casper-style set',
      'Feedback on every answer',
    ],
  },
  {
    id: 'all',
    name: 'All-access Pass',
    price: { AUD: 125, NZD: 139 },
    lasts: 'Until 28 Feb 2028',
    blurb: 'UCAT and interviews together, from first practice to last interview.',
    includes: ['Everything in the UCAT Pass', 'Everything in the Interview Pass'],
    featured: true,
  },
  {
    id: 'sprint',
    name: 'UCAT 30-day Sprint',
    price: { AUD: 25, NZD: 29 },
    lasts: '30 days, then it simply ends',
    blurb: 'For late starters: full UCAT access for a month.',
    includes: ['Everything in the UCAT Pass, for 30 days'],
  },
];

export const FOUNDING = {
  price: { AUD: 59, NZD: 65 } as Record<Currency, number>,
  buyers: 500,
  endsLabel: '31 March 2027',
};

export const FREE_TIER = [
  'Pathway Planner, in full',
  '25 UCAT questions a day',
  '1 full UCAT mock exam',
  '3 skill-trainer rounds a day',
  '5 MMI stations with answer guides',
  '1 Casper-style set',
];

export const SYMBOL: Record<Currency, string> = { AUD: 'A$', NZD: 'NZ$' };
