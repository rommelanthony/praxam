import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COMPETENCY_KEYS, EXEMPLAR_LEVELS, allScenarios, breakPoints, pickScenarios, wpm, type Scenario } from '../lib/casper/content';
import { buildPrompt, cleanFeedback } from '../lib/casper/prompt';

const all = allScenarios();

test('scenario bank is well formed', () => {
  const ids = new Set<string>();
  for (const s of all) {
    assert.ok(!ids.has(s.id), `duplicate id ${s.id}`);
    ids.add(s.id);
    assert.ok(s.format === 'video' || s.format === 'typed', s.id);
    assert.equal(s.questions.length, 2, s.id);
    assert.equal(s.keyPoints.length, 2, s.id);
    assert.ok(s.keyPoints.every((k) => k.length >= 2), s.id);
    assert.ok(s.competencies.length >= 2 && s.competencies.every((c) => COMPETENCY_KEYS.includes(c)), s.id);
    assert.ok(s.guide.approach.length >= 2 && s.guide.pitfalls.length >= 1, s.id);
    if (s.format === 'video') assert.ok(s.role, `${s.id} needs a role`);
    assert.ok(!/acuity/i.test(JSON.stringify(s)), `${s.id} mentions Acuity`);
  }
  assert.ok(all.filter((s) => s.format === 'video').length >= 20);
  assert.equal(all.length, 66);
  assert.ok(all.filter((s) => s.format === 'typed').length >= 14);
  // every competency is practised somewhere
  for (const k of COMPETENCY_KEYS) assert.ok(all.some((s) => s.competencies.includes(k)), k);
});

test('full test: 4 video then 7 typed, unseen first', () => {
  let r = 0;
  const rand = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const seen = new Set(all.filter((s) => s.format === 'video').slice(0, 10).map((s) => s.id));
  const picked = pickScenarios(all, 'full', seen, rand);
  assert.equal(picked.length, 11);
  assert.deepEqual(picked.map((s) => s.format), [...Array(4).fill('video'), ...Array(7).fill('typed')]);
  assert.ok(picked.slice(0, 4).every((s) => !seen.has(s.id)));
  assert.equal(new Set(picked.map((s) => s.id)).size, 11);
});

test('breaks after video section and after 4th typed', () => {
  const sc = pickScenarios(all, 'full', new Set());
  assert.deepEqual(breakPoints(sc, 'full'), [{ after: 3, seconds: 600 }, { after: 7, seconds: 300 }]);
  assert.deepEqual(breakPoints(pickScenarios(all, 'half', new Set()), 'half'), []);
});

test('wpm uses 5 characters per word', () => {
  assert.equal(wpm(200, 60), 40);
  assert.equal(wpm(0, 0), 0);
});

test('feedback cleaning clamps scores and shapes per-question output', () => {
  const fb = cleanFeedback({ scores: { ethics: 9, comm: '4' }, per_question: [{ good: 'a', fix: 'b', try_instead: 'c' }], model_outline: [['x'], 'bad'] }, ['ethics', 'comm', 'empathy']);
  assert.deepEqual(fb.scores, { ethics: 3, comm: 4, empathy: 3 });
  assert.equal(fb.perQuestion.length, 2);
  assert.deepEqual(fb.perQuestion[0], { good: 'a', fix: 'b', tryInstead: 'c' });
  assert.deepEqual(fb.outline, [['x'], []]);
  assert.equal(fb.band, 'Competent');
});

test('prompt includes both questions and answers', () => {
  const s = all[0] as Scenario;
  const p = buildPrompt(s, [
    { text: 'first answer', words: 2, durationS: 50, allowedS: 60, mediaPath: null, mime: null, bytes: null },
    { text: 'second answer', words: 2, durationS: 40, allowedS: 60, mediaPath: null, mime: null, bytes: null },
  ]);
  assert.ok(p.includes(s.questions[0]) && p.includes(s.questions[1]));
  assert.ok(p.includes('first answer') && p.includes('second answer'));
});

test('every scenario has weak, fair, good and strong example answers to both questions', () => {
  for (const s of all) {
    assert.ok(s.exemplars, `${s.id} has no exemplars`);
    assert.deepEqual(s.exemplars!.map((e) => e.level), EXEMPLAR_LEVELS, s.id);
    for (const e of s.exemplars!) {
      assert.equal(e.answers.length, 2, `${s.id} ${e.level}`);
      assert.ok(e.answers.every((x) => x.trim().length > 0) && e.why.trim(), `${s.id} ${e.level}`);
    }
    // a strong typed pair must be writable in 3.5 minutes at about 40 wpm
    if (s.format === 'typed') {
      const words = s.exemplars![3].answers.join(' ').split(/\s+/).length;
      assert.ok(words <= 150, `${s.id} strong typed answer is ${words} words`);
    }
  }
});

test('no orphan exemplars', async () => {
  const ids = new Set(all.map((s) => s.id));
  for (const f of ['exemplars-1', 'exemplars-2', 'exemplars-3']) {
    const data = (await import(`../lib/casper/data/${f}.json`, { with: { type: 'json' } })).default as Record<string, unknown>;
    for (const k of Object.keys(data)) assert.ok(ids.has(k), `${f} has unknown id ${k}`);
  }
});

test('prompt includes the strong example for calibration', () => {
  const s = all.find((x) => x.exemplars)!;
  const p = buildPrompt(s, [
    { text: 'a', words: 1, durationS: 1, allowedS: 60, mediaPath: null, mime: null, bytes: null },
    { text: 'b', words: 1, durationS: 1, allowedS: 60, mediaPath: null, mime: null, bytes: null },
  ]);
  assert.ok(p.includes(s.exemplars![3].answers[0]));
});
