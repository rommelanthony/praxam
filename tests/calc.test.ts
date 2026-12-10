import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcReducer, initialCalc, type CalcKey } from '../lib/exam/calc';

function run(keys: string): string {
  let s = initialCalc;
  for (const ch of keys.split(' ')) {
    let k: CalcKey;
    if (/^\d$/.test(ch)) k = { t: 'digit', d: ch };
    else if (ch === '.') k = { t: 'dot' };
    else if ('+-*/'.includes(ch)) k = { t: 'op', op: ch as '+' };
    else if (ch === '=') k = { t: 'eq' };
    else k = { t: ch } as CalcKey;
    s = calcReducer(s, k);
  }
  return s.display;
}

test('basic arithmetic, left to right', () => {
  assert.equal(run('1 2 + 3 ='), '15');
  assert.equal(run('2 + 3 * 4 ='), '20');
  assert.equal(run('1 0 / 4 ='), '2.5');
  assert.equal(run('0 . 1 + 0 . 2 ='), '0.3');
});
test('divide by zero errors until cleared', () => {
  assert.equal(run('5 / 0 ='), 'Error');
  assert.equal(run('5 / 0 = clear 2 + 2 ='), '4');
});
test('percent and sqrt', () => {
  assert.equal(run('2 0 0 + 1 0 pct ='), '220');
  assert.equal(run('5 0 * 2 0 pct ='), '10');
  assert.equal(run('8 1 sqrt'), '9');
});
test('memory', () => {
  assert.equal(run('5 m+ 3 m+ clear mr'), '8');
  assert.equal(run('5 m+ 2 m- mr'), '3');
});
test('backspace and sign', () => {
  assert.equal(run('1 2 3 back'), '12');
  assert.equal(run('4 sign'), '-4');
});
