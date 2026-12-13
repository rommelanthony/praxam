import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../lib/skills/rng';
import { QUANT_DRILLS } from '../lib/skills/quant';
import { VERBAL_DRILLS, KEY, PASSAGES, INFERENCES } from '../lib/skills/verbal';

const ALL = [...QUANT_DRILLS, ...VERBAL_DRILLS];

test('every drill generates well-formed items', () => {
  for (const d of ALL) {
    for (let seed = 1; seed <= 400; seed++) {
      const it = d.make(makeRng(seed * 7919 + d.id.length));
      const where = `${d.id} seed ${seed}: ${it.prompt}`;
      assert.ok(it.prompt.length > 0, where);
      assert.ok(it.explain.length > 0, where);
      assert.ok(!/NaN|undefined|Infinity/.test(it.prompt + it.explain + (it.options ?? []).join('|') + (it.context ?? '')), `bad text in ${where}`);
      if (d.answer === 'choice') {
        assert.ok(it.options && it.options.length >= 3 && it.options.length <= 4, `option count ${where}`);
        assert.equal(new Set(it.options).size, it.options!.length, `duplicate options ${where}: ${it.options}`);
        assert.ok(it.answerIndex! >= 0 && it.answerIndex! < it.options!.length, `key ${where}`);
      } else if (d.answer === 'number') {
        assert.ok(Number.isFinite(it.answerValue), `value ${where}`);
      } else {
        assert.ok(it.sentences && it.answerIndex! >= 0 && it.answerIndex! < it.sentences.length, `sentence key ${where}`);
      }
    }
  }
});

test('mental maths answers are right', () => {
  const d = QUANT_DRILLS.find((x) => x.id === 'mental')!;
  for (let seed = 1; seed <= 500; seed++) {
    const it = d.make(makeRng(seed));
    const expr = it.prompt.replace('×', '*').replace('÷', '/').replace('−', '-');
    let v: number;
    if (/²$/.test(expr)) v = Number(expr.slice(0, -1)) ** 2;
    else if (/ of /.test(expr)) {
      const [f, n] = expr.split(' of ');
      const [a, b] = f.split('/').map(Number);
      v = (Number(n) / b) * a;
    } else v = Function(`return (${expr})`)();
    assert.ok(Math.abs(v - it.answerValue!) < 1e-9, `${it.prompt} = ${v}, keyed ${it.answerValue}`);
  }
});

test('quantifier key is consistent with set semantics', () => {
  // Model a non-empty group of 5 as the count k that have the property.
  const holds = { all: (k: number) => k === 5, most: (k: number) => k >= 3, some: (k: number) => k >= 1, none: (k: number) => k === 0, notAll: (k: number) => k < 5 };
  type Q = keyof typeof holds;
  for (const p of Object.keys(holds) as Q[]) {
    for (const c of Object.keys(holds) as Q[]) {
      const worlds = [0, 1, 2, 3, 4, 5].filter(holds[p]);
      const outcomes = new Set(worlds.map(holds[c]));
      const expected = outcomes.size === 2 ? 2 : outcomes.has(true) ? 0 : 1;
      assert.equal(KEY[p][c], expected, `${p} -> ${c}`);
    }
  }
});

test('hand-written content is well formed', () => {
  for (const p of PASSAGES) {
    for (const c of p.claims) {
      if (c.v !== 2) assert.ok(c.ev !== undefined && c.ev < p.s.length, `${p.title}: ${c.c}`);
    }
  }
  for (const i of INFERENCES) assert.equal(new Set([i.right, ...i.wrong]).size, 4, i.s);
});
