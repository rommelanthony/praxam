import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cardThemeFor } from '../lib/billing/cardtheme';

test('Christmas through New Year, plain after', () => {
  assert.equal(cardThemeFor(new Date('2026-12-21T01:00:00Z')), 'christmas');
  assert.equal(cardThemeFor(new Date('2026-11-30T10:59:00Z')), 'plain'); // 23:59 30 Nov NZ
  assert.equal(cardThemeFor(new Date('2026-11-30T11:00:00Z')), 'christmas'); // 00:00 1 Dec NZ
  assert.equal(cardThemeFor(new Date('2027-01-01T10:59:00Z')), 'christmas'); // 23:59 1 Jan NZ
  assert.equal(cardThemeFor(new Date('2027-01-01T11:00:00Z')), 'plain'); // 00:00 2 Jan NZ
  assert.equal(cardThemeFor(new Date('2027-06-15T00:00:00Z')), 'plain');
});
