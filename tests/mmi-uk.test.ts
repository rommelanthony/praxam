import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getBank, PRESETS, isEdition, type AttributeKey } from '../lib/mmi/content';
import { FRAMEWORKS } from '../lib/mmi/frameworks';
import { pickStations, coversAllAttributes } from '../lib/mmi/select';

const bank = getBank('uk', { staging: true });

test('UK edition is recognised and has presets', () => {
  assert.ok(isEdition('uk'));
  assert.equal(bank.lang, 'en-GB');
  assert.ok(PRESETS.uk.length >= 2);
});

test('UK stations: unique ids, valid attributes, guide steps match their framework', () => {
  const ids = new Set<string>();
  const keys = Object.keys(bank.attributes) as AttributeKey[];
  for (const s of bank.stations) {
    assert.ok(!ids.has(s.id), s.id);
    ids.add(s.id);
    assert.ok(bank.domains.includes(s.domain), s.id);
    for (const a of s.attributes) assert.ok(keys.includes(a), `${s.id} ${a}`);
    const g = s.guide!;
    assert.ok(g, s.id);
    const fw = FRAMEWORKS[g.type];
    assert.ok(fw, `${s.id} type ${g.type}`);
    assert.deepEqual(g.steps.map((x) => x.key), fw.steps.map((x) => x.key), `${s.id} steps`);
    for (const n of g.modelNotes) assert.ok(fw.steps.some((x) => x.key === n.step), `${s.id} note ${n.step}`);
    for (const p of g.goodLooksLike) assert.ok(keys.includes(p.attribute), `${s.id} good ${p.attribute}`);
    assert.ok(g.modelAnswer.split(/\s+/).length > 150, `${s.id} model answer length`);
  }
  assert.ok(bank.stations.length >= 24);
});

test('core stations carry their domain anchors, so a UK MMI circuit covers all attributes', () => {
  for (const s of bank.stations.filter((x) => x.style === 'core')) {
    for (const a of bank.anchors[s.domain] ?? []) assert.ok(s.attributes.includes(a), `${s.id} missing anchor ${a}`);
  }
  let i = 0;
  const rand = () => ((i = (i * 9301 + 49297) % 233280) / 233280);
  const picked = pickStations(bank, PRESETS.uk[0], new Set(), rand);
  assert.equal(picked.length, 7);
  assert.ok(coversAllAttributes(bank, picked));
});
