// Understand-first screens: every lesson the player ships must have them.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { validateBundle } from '../question-generation/export-player.js';

const BUNDLES = new URL('../../frontend/public/player-data/', import.meta.url);
const bundles = fs.readdirSync(BUNDLES)
  .filter((f) => f.endsWith('.json') && f !== 'index.json')
  .map((f) => JSON.parse(fs.readFileSync(new URL(f, BUNDLES), 'utf8')));

test('every exported lesson has screens', () => {
  const without = bundles.filter((b) => !b.iDoScreens).map((b) => b.nodeId);
  assert.deepEqual(without, [], 'every exported lesson has understand-first screens');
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
