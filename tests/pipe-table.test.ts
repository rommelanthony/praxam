import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parsePipeTable, parsePipeTables } from '../lib/questions/pipe-table';

test('renders every table in a passage, keeping prose between them', () => {
  const text = 'Intro line.\nA | B\n1 | 2\n3 | 4\nMiddle prose.\nX | Y | Z\n5 | 6 | 7\nEnd.';
  const segs = parsePipeTables(text);
  assert.deepEqual(segs.map((s) => s.kind), ['text', 'table', 'text', 'table', 'text']);
  assert.deepEqual(segs[3], { kind: 'table', header: ['X', 'Y', 'Z'], rows: [['5', '6', '7']] });
});

test('a lone pipe line is left as text', () => {
  assert.deepEqual(parsePipeTables('Only | one line\nprose'), [{ kind: 'text', text: 'Only | one line\nprose' }]);
});

test('parsePipeTable keeps the old first-table shape', () => {
  const t = parsePipeTable('Before\nItem | Price (£)\nJumper | 6.99\nHat | 2.99\nAfter');
  assert.ok(t);
  assert.equal(t.before, 'Before');
  assert.deepEqual(t.header, ['Item', 'Price (£)']);
  assert.deepEqual(t.rows, [['Jumper', '6.99'], ['Hat', '2.99']]);
  assert.equal(t.after, 'After');
});
