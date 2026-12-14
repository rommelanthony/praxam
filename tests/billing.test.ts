import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FOUNDING_ENDS, foundingOpen, grantFor, later, quote, sellable } from '../lib/billing/passes';
import { hasAccess, planFor } from '../lib/billing/access';

const now = new Date('2027-01-15T00:00:00Z');

test('quote uses pricing.ts amounts in minor units', () => {
  assert.equal(quote('ucat', 'AUD', false).amount, 9900);
  assert.equal(quote('interview', 'GBP', false).amount, 2900);
  assert.equal(quote('sprint', 'NZD', false).amount, 2900);
  assert.equal(quote('all', 'AUD', false).amount, 12500);
});

test('founding price only applies to All-access', () => {
  assert.equal(quote('all', 'AUD', true).amount, 5900);
  assert.equal(quote('all', 'GBP', true).founding, true);
  assert.equal(quote('ucat', 'AUD', true).amount, 9900);
  assert.equal(quote('ucat', 'AUD', true).founding, false);
});

test('founding offer closes on date or cap', () => {
  assert.equal(foundingOpen(now, 0), true);
  assert.equal(foundingOpen(now, 499), true);
  assert.equal(foundingOpen(now, 500), false);
  assert.equal(foundingOpen(new Date(FOUNDING_ENDS.getTime() + 1000), 0), false);
});

test('grants: UK passes run later than ANZ', () => {
  const anz = grantFor('ucat', 'AUD', now);
  const uk = grantFor('ucat', 'GBP', now);
  assert.ok(uk.ucatUntil!.getTime() > anz.ucatUntil!.getTime());
  assert.equal(anz.interviewUntil, null);
  const all = grantFor('all', 'NZD', now);
  assert.ok(all.ucatUntil && all.interviewUntil && all.ucatUntil.getTime() === all.interviewUntil.getTime());
});

test('sprint lasts 30 days from purchase', () => {
  const g = grantFor('sprint', 'AUD', now);
  assert.equal(g.ucatUntil!.getTime() - now.getTime(), 30 * 86_400_000);
  assert.equal(g.interviewUntil, null);
});

test('passes stop selling near season end', () => {
  assert.equal(sellable('ucat', 'AUD', now), true);
  assert.equal(sellable('ucat', 'AUD', new Date('2027-08-25T00:00:00Z')), false);
  assert.equal(sellable('ucat', 'GBP', new Date('2027-08-25T00:00:00Z')), true);
  assert.equal(sellable('sprint', 'AUD', new Date('2030-01-01T00:00:00Z')), true);
});

test('access by area, with manual Pro override', () => {
  const future = new Date('2027-06-01T00:00:00Z');
  const past = new Date('2026-06-01T00:00:00Z');
  const p = { plan: 'free', ucatAccessUntil: future, interviewAccessUntil: past };
  assert.equal(hasAccess(p, 'ucat', now), true);
  assert.equal(hasAccess(p, 'interview', now), false);
  assert.equal(hasAccess(p, 'any', now), true);
  assert.equal(planFor({ plan: 'free' }, 'ucat', now), 'free');
  assert.equal(planFor({ plan: 'pro' }, 'interview', now), 'pro');
});

test('later() keeps the longest access', () => {
  const a = new Date('2027-01-01'), b = new Date('2027-02-01');
  assert.equal(later(a, b), b);
  assert.equal(later(null, a), a);
  assert.equal(later(b, null), b);
});

import { freeStations } from '../lib/mmi/free';
import { getBank } from '../lib/mmi/content';
import { FREE_MMI_STATIONS } from '../lib/billing/limits';

test('free MMI stations: 5 per edition, distinct, stable', () => {
  for (const ed of ['nz', 'au', 'uk'] as const) {
    const bank = getBank(ed, { staging: true });
    const a = freeStations(bank);
    assert.equal(a.length, Math.min(FREE_MMI_STATIONS, bank.stations.length));
    assert.equal(new Set(a.map((s) => s.id)).size, a.length);
    assert.deepEqual(freeStations(bank).map((s) => s.id), a.map((s) => s.id));
  }
});

import { newGiftCode, normaliseGiftCode } from '../lib/billing/giftcode';

test('gift codes are well formed and normalise back to themselves', () => {
  for (let i = 0; i < 200; i++) {
    const c = newGiftCode();
    assert.match(c, /^[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/);
    assert.equal(normaliseGiftCode(c), c);
  }
});

test('normaliseGiftCode accepts sloppy input and rejects bad codes', () => {
  assert.equal(normaliseGiftCode(' abcd efgh-jkmn '), 'ABCD-EFGH-JKMN');
  assert.equal(normaliseGiftCode('ABCD-EFGH-JKM'), null);
  assert.equal(normaliseGiftCode('ABCD-EFGH-JKM0'), null); // 0 is not in the alphabet
  assert.equal(normaliseGiftCode(42), null);
});
