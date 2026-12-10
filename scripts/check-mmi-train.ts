// Sanity checks for MMI Train content and grading. Run: npx tsx scripts/check-mmi-train.ts
import assert from 'node:assert/strict';
import { getBank, type Edition } from '../lib/mmi/content';
import { buildRound, gradeRound, ladderStations, type DrillItem, type RawAnswer } from '../lib/mmi/train/items';
import { DRILLS, ITEMS_PER_ROUND, stationType } from '../lib/mmi/train/types';
import { FRAMEWORKS } from '../lib/mmi/frameworks';

// Every framework's steps have unique keys.
for (const f of Object.values(FRAMEWORKS)) assert.equal(new Set(f.steps.map((s) => s.key)).size, f.steps.length, `${f.key} step keys unique`);
import { cleanLadder, cleanOpening, cleanPersonal, cleanTighten, cleanUnpack, ladderPrompt } from '../lib/mmi/train/prompts';
import { ATTRIBUTE_KEYS, cleanStory, missingParts, PERSONAL_PROMPTS } from '../lib/mmi/train/stories';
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
    case 'ladder': return { itemId: it.id, choice: null };
  }
}

for (const edition of ['nz', 'au'] as Edition[]) {
  const bank = getBank(edition, { staging: true });
  // Every core station maps to a type.
  for (const s of bank.stations.filter((s) => s.style === 'core')) assert(stationType(s), `${edition} ${s.id} has a type`);
  // Ladder: one station per round, 2-3 follow-ups, never graded by gradeRound.
  for (let r = 0; r < 20; r++) {
    const [it, ...rest] = buildRound('ladder', bank, { staging: true, recent: new Set() });
    assert(it?.kind === 'ladder' && rest.length === 0, `${edition} ladder round is one station`);
    assert(it.probes.length >= 2 && it.probes.length <= 3, `${edition} ladder ${it.id} has 2-3 follow-ups`);
    assert.equal(gradeRound('ladder', bank, [{ itemId: it.id, choice: null }]), null, 'ladder not self-graded');
  }
  for (const d of DRILLS.filter((x) => x.key !== 'ladder' && x.key !== 'personal')) {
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
// AI output cleaners: tolerate junk, clamp scores, fill missing rungs.
const fw = FRAMEWORKS.ethics;
const u = cleanUnpack({ steps: [{ key: fw.steps[0].key, verdict: 'good', note: 'ok' }, { key: 'zzz', verdict: 'bad' }] }, fw);
assert.equal(u.steps.length, fw.steps.length);
assert.equal(u.steps[0].verdict, 'good');
assert(u.steps.slice(1).every((x) => x.verdict === 'thin'));
assert.throws(() => cleanUnpack({}, fw));
const lad = cleanLadder({ scores: { depth: 9, consistency: '4', flexibility: null }, rungs: [{ went_well: 'a' }] }, 4);
assert.deepEqual(lad.scores, { depth: 3, consistency: 4, flexibility: 3 });
assert.equal(lad.rungs.length, 4);
assert.throws(() => cleanLadder({ summary: 'x' }, 2));
const op = cleanOpening({ names_issue: true, signposts: 'yes', comment: 'c', try_instead: 't' });
assert(op.namesIssue && !op.signposts && !op.clean);
const nz = getBank('nz', { staging: true });
const lst = ladderStations(nz)[0].st;
const lp = ladderPrompt(nz, lst, [{ q: lst.question, a: 'answer """ end', usedS: 50, allowedS: 90 }]);
assert(!lp.includes('answer """ end'), 'student text cannot close the quote block');
// Story bank.
const valid = new Set<string>(ATTRIBUTE_KEYS);
assert.equal(ATTRIBUTE_KEYS.length, 8);
for (const k of ATTRIBUTE_KEYS) assert(PERSONAL_PROMPTS[k].length >= 2, `personal prompts for ${k}`);
assert.equal(cleanStory({ title: '  ' }, valid), null, 'title required');
const cs = cleanStory({ title: 'Club', action: 'x'.repeat(5000), attributes: ['comm', 'team', 'nope', 'comm', 'flex', 'ethics'] }, valid)!;
assert.equal(cs.action.length, 800);
assert.deepEqual(cs.attributes, ['comm', 'team', 'flex']);
assert.deepEqual(missingParts(cs), ['situation', 'result', 'reflection']);
assert.throws(() => cleanTighten({ notes: [] }));
const tg = cleanTighten({ spoken: 'S', missing: ['reflection', 'bogus'], notes: ['a', 2, 'b', 'c', 'd'] });
assert.deepEqual(tg.missing, ['reflection']);
assert.equal(tg.notes.length, 3);
const pa = cleanPersonal({ fits: true, parts: { action: true }, reflection: 'deep', comment: 'c' });
assert(pa.fits && pa.parts.action && !pa.parts.situation && pa.reflection === 'generic');
assert.throws(() => cleanPersonal({}));
console.log('mmi train checks passed');
