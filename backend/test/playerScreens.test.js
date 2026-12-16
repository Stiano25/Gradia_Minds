// Understand-first screens: every lesson the player ships must have them, except the shrinking rebuild list.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { LEGACY_TEXT_ONLY, validateBundle } from '../question-generation/export-player.js';

const BRAIN = new URL('../concept-brain/', import.meta.url);
const BUNDLES = new URL('../../frontend/public/player-data/', import.meta.url);
const findIn = (id, ext) => {
  for (const d of ['gold-lessons', 'lessons']) {
    const p = new URL(`${d}/${id}.${ext}`, BRAIN);
    if (fs.existsSync(p)) return p;
  }
  return null;
};
const bundles = fs.readdirSync(BUNDLES)
  .filter((f) => f.endsWith('.json') && f !== 'index.json')
  .map((f) => JSON.parse(fs.readFileSync(new URL(f, BUNDLES), 'utf8')));

test('rebuild list: no duplicates', () => {
  assert.equal(new Set(LEGACY_TEXT_ONLY).size, LEGACY_TEXT_ONLY.length);
});

test('rebuild list: every listed id is a lesson that still has no screens', () => {
  const bad = LEGACY_TEXT_ONLY.filter((id) => !findIn(id, 'md') || findIn(id, 'screens.json'));
  assert.deepEqual(bad, [], 'remove rebuilt ids from LEGACY_TEXT_ONLY');
});

test('rebuild list: it is exactly the exported lessons without screens', () => {
  const without = bundles.filter((b) => !b.iDoScreens).map((b) => b.nodeId).sort();
  assert.deepEqual(without, [...LEGACY_TEXT_ONLY].sort());
});

test('rebuild list: no id on the list has a screens file', () => {
  assert.deepEqual(LEGACY_TEXT_ONLY.filter((id) => findIn(id, 'screens.json')), []);
});

test('every exported lesson with screens passes validateBundle', () => {
  const withScreens = bundles.filter((b) => b.iDoScreens);
  assert.ok(withScreens.length >= 25, `only ${withScreens.length} lessons with screens`);
  for (const b of withScreens) validateBundle(b, []);
});

test('tile-lite reference: RATIO-9.01 has a rule, ends with a recap and exports clean', () => {
  const b = bundles.find((x) => x.nodeId === 'RATIO-9.01');
  assert.ok(b?.iDoScreens, 'RATIO-9.01 has screens');
  const screens = b.iDoScreens;
  assert.ok(screens.length >= 6);
  assert.ok(screens.some((s) => s.rule && typeof s.rule.text === 'string'), 'handwritten rule screen');
  assert.ok(screens.at(-1).recap, 'last screen is a recap');
  assert.ok(screens.some((s) => s.check), 'at least one check');
  assert.ok(b.youDoCheck.instruction && b.weDo.every((w) => w.instruction), 'You do and We do instructions');
  const warnings = [];
  validateBundle(b, warnings);
  assert.deepEqual(warnings, []);
});
