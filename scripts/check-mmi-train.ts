// Sanity checks for MMI Train content and grading. Run: npx tsx scripts/check-mmi-train.ts
import assert from 'node:assert/strict';
import { getBank, type Edition } from '../lib/mmi/content';
import { buildRound, gradeRound, type DrillItem, type RawAnswer } from '../lib/mmi/train/items';
import { DRILLS, ITEMS_PER_ROUND, stationType } from '../lib/mmi/train/types';
import { FRAMEWORKS } from '../lib/mmi/frameworks';

// Every framework's steps have unique keys.
for (const f of Object.values(FRAMEWORKS)) assert.equal(new Set(f.steps.map((s) => s.key)).size, f.steps.length, `${f.key} step keys unique`);
import { deliveryStats } from '../lib/mmi/delivery';
import pairs from '../lib/mmi/train/pairs.json';
import lines from '../lib/mmi/train/lines.json';

const ids = (xs: { id: string }[]) => new Set(xs.map((x) => x.id)).size === xs.length;
assert(ids(pairs.items), 'pair ids unique');
assert(ids(lines.items), 'line ids unique');
for (const p of pairs.items) assert(p.tag in pairs.tags && (p.better === 'a' || p.better === 'b'), `pair ${p.id}`);
for (const l of lines.items) assert(l.flaw in lines.flaws && l.options.length === 3, `line ${l.id}`);

// Answer-length cue: the right answer must not be predictably the longest.
const longestBest = lines.items.filter((l) => l.options[0].length === Math.max(...l.options.map((o) => o.length))).length;
assert(longestBest / lines.items.length <= 0.4, `fix-the-line: best rewrite is longest in ${longestBest}/${lines.items.length}`);
const longerBetter = pairs.items.filter((p) => (p.better === 'a' ? p.a.length > p.b.length : p.b.length > p.a.length)).length;
assert(longerBetter / pairs.items.length <= 0.65, `pairs: stronger answer is longer in ${longerBetter}/${pairs.items.length}`);

function perfect(it: DrillItem): RawAnswer {
  switch (it.kind) {
    case 'spot': return { itemId: it.id, choice: it.answer };
    case 'unpack': return { itemId: it.id, choice: it.steps.map((s) => s.key), text: 'x' };
    case 'pairs': return { itemId: it.id, choice: it.better };
    case 'lines': return { itemId: it.id, choice: 0 };
    case 'opening': return { itemId: it.id, choice: ['issue', 'signpost', 'clean'], text: 'x' };
  }
}

for (const edition of ['nz', 'au'] as Edition[]) {
  const bank = getBank(edition, { staging: true });
  // Every core station maps to a type.
  for (const s of bank.stations.filter((s) => s.style === 'core')) assert(stationType(s), `${edition} ${s.id} has a type`);
  for (const d of DRILLS) {
    for (let r = 0; r < 20; r++) {
      const items = buildRound(d.key, bank, { staging: true, recent: new Set() });
      assert.equal(items.length, ITEMS_PER_ROUND, `${edition} ${d.key} round size`);
      assert(ids(items), `${edition} ${d.key} no repeats in a round`);
      if (d.key === 'spot') for (const it of items) if (it.kind === 'spot') assert(it.options.some((o) => o.key === it.answer) && it.options.length === 4);
      const g = gradeRound(d.key, bank, items.map(perfect));
      assert(g && g.correct === g.total, `${edition} ${d.key} perfect answers grade 100%`);
      const wrong = gradeRound(d.key, bank, items.map((it) => ({ itemId: it.id, choice: null })));
      assert(wrong && wrong.correct === 0, `${edition} ${d.key} null answers grade 0`);
    }
  }
  // Staging hidden when staging is off.
  assert.equal(buildRound('pairs', bank, { staging: false, recent: new Set() }).length, 0, 'staging pairs hidden in production');
}
assert.equal(gradeRound('lines', getBank('nz', { staging: true }), [{ itemId: 'nope', choice: 0 }]), null, 'unknown id rejected');

const d = deliveryStats('So um I think, like, the main issue is um you know consent. Obviously it always matters.', 30, 180, true);
assert.equal(d.words, 17);
assert.equal(d.wpm, 34);
assert.equal(d.fillers.find((f) => f.word === 'um')?.count, 2);
assert.equal(d.fillers.find((f) => f.word === 'you know')?.count, 1);
assert.equal(d.fillers.find((f) => f.word === 'like')?.count, 1);
assert.equal(deliveryStats('I would like to explain', 10, 60, true).fillerTotal, 0, '"would like" is not a filler');
console.log('mmi train checks passed');
