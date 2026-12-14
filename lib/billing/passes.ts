// Pure billing rules: what each pass costs and what access it grants.
// Prices come from lib/site/pricing.ts so the pricing page and checkout never drift.
import { FOUNDING, PASSES, type Currency, type Pass } from '@/lib/site/pricing';

export type PassId = Pass['id'];
export const PASS_IDS: PassId[] = ['ucat', 'sprint', 'interview', 'all'];
export const CURRENCIES: Currency[] = ['AUD', 'NZD', 'GBP'];

// End dates match the "lasts" text in lib/site/pricing.ts. Each runs to the end of
// that day in the student's season (AEST for A$/NZ$ buyers is the stricter of the two;
// we use NZ time so no Australian or NZ buyer loses a day; UK uses BST/GMT).
const END = {
  ucatANZ: '2027-08-31T23:59:59+12:00',
  ucatUK: '2027-09-30T23:59:59+01:00',
  interviewANZ: '2028-02-28T23:59:59+13:00',
  interviewUK: '2028-03-31T23:59:59+01:00',
} as const;

const SPRINT_DAYS = 30;

/** Founding offer: All-access at a lower price until this moment, for the first FOUNDING.buyers. */
export const FOUNDING_ENDS = new Date('2027-03-31T23:59:59+13:00');

/** A pass can't be sold if it would give less than this much access (season over). */
export const MIN_SELLABLE_DAYS = 14;

export type Grant = { ucatUntil: Date | null; interviewUntil: Date | null };

export function grantFor(pass: PassId, currency: Currency, now: Date): Grant {
  const uk = currency === 'GBP';
  const ucat = new Date(uk ? END.ucatUK : END.ucatANZ);
  const interview = new Date(uk ? END.interviewUK : END.interviewANZ);
  switch (pass) {
    case 'ucat':
      return { ucatUntil: ucat, interviewUntil: null };
    case 'sprint':
      return { ucatUntil: new Date(now.getTime() + SPRINT_DAYS * 86_400_000), interviewUntil: null };
    case 'interview':
      return { ucatUntil: null, interviewUntil: interview };
    case 'all':
      // All-access lasts to the interview date, and covers the UCAT until then too.
      return { ucatUntil: interview, interviewUntil: interview };
  }
}

/** True if the pass still gives a worthwhile amount of access when bought now. */
export function sellable(pass: PassId, currency: Currency, now: Date): boolean {
  const g = grantFor(pass, currency, now);
  const last = Math.max(g.ucatUntil?.getTime() ?? 0, g.interviewUntil?.getTime() ?? 0);
  return last - now.getTime() >= MIN_SELLABLE_DAYS * 86_400_000;
}

export function foundingOpen(now: Date, foundingSold: number): boolean {
  return now.getTime() <= FOUNDING_ENDS.getTime() && foundingSold < FOUNDING.buyers;
}

export type Quote = { pass: PassId; currency: Currency; founding: boolean; amount: number; name: string };

/** Price in minor units (cents/pence). Prices are whole dollars/pounds, tax included. */
export function quote(pass: PassId, currency: Currency, founding: boolean): Quote {
  const p = PASSES.find((x) => x.id === pass)!;
  const useFounding = founding && pass === 'all';
  const major = useFounding ? FOUNDING.price[currency] : p.price[currency];
  return {
    pass,
    currency,
    founding: useFounding,
    amount: Math.round(major * 100),
    name: useFounding ? `${p.name} (founding offer)` : p.name,
  };
}

export const isPassId = (x: unknown): x is PassId => typeof x === 'string' && (PASS_IDS as string[]).includes(x);
export const isCurrency = (x: unknown): x is Currency => typeof x === 'string' && (CURRENCIES as string[]).includes(x);

/** Later of two dates, either of which may be missing. */
export function later(a: Date | null | undefined, b: Date | null | undefined): Date | null {
  if (!a) return b ?? null;
  if (!b) return a;
  return a.getTime() >= b.getTime() ? a : b;
}
