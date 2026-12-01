import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findGapTarget } from '../learner/services/gapTarget.js';
import { stepDownPath } from '../concept-brain/index.js';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const playable = (ids) => (id) => ids.includes(id);

test('findGapTarget: a recent mistake points to its prerequisite', () => {
  const summaries = { 'NODE-A': { level: 0, recentMistakes: [{ mistakeId: 'M1', count: 1 }] } };
  const result = findGapTarget('NODE-A', {
    summaries,
    isPlayable: playable(['NODE-PRE']),
    mistakePrereqs: { M1: 'NODE-PRE' }
  });
  assert.equal(result, 'NODE-PRE');
});

test('findGapTarget: a mistake pointing to a Learned node is skipped', () => {
  const summaries = {
    'NODE-A': { level: 0, recentMistakes: [{ mistakeId: 'M1', count: 1 }] },
    'NODE-PRE': { level: 1 }
  };
  const result = findGapTarget('NODE-A', {
    summaries,
    isPlayable: playable(['NODE-PRE']),
    mistakePrereqs: { M1: 'NODE-PRE' }
  });
  assert.equal(result, null);
});

test('findGapTarget: no mistakes falls back to the nearest unlearned hard prerequisite', () => {
  const stuck = 'FRAC-7.02';
  const path = stepDownPath(stuck);
  assert.ok(path.length > 0, 'FRAC-7.02 has hard prerequisites');
  const first = path[0];
  const result = findGapTarget(stuck, {
    summaries: { [stuck]: { level: 0, recentMistakes: [] } },
    isPlayable: playable([first]),
    mistakePrereqs: {}
  });
  assert.equal(result, first);
});

test('findGapTarget: a Learned prerequisite is skipped', () => {
  const stuck = 'FRAC-7.02';
  const path = stepDownPath(stuck);
  const learned = path[0];
  const next = path.find((id) => id !== learned);
  const result = findGapTarget(stuck, {
    summaries: { [stuck]: { level: 0, recentMistakes: [] }, [learned]: { level: 1 } },
    isPlayable: playable([learned, next]),
    mistakePrereqs: {}
  });
  assert.equal(result, next);
});

test('findGapTarget: a non-playable prerequisite is skipped', () => {
  const stuck = 'FRAC-7.02';
  const path = stepDownPath(stuck);
  const nonPlayable = path[0];
  const playableId = path.find((id) => id !== nonPlayable);
  const result = findGapTarget(stuck, {
    summaries: { [stuck]: { level: 0, recentMistakes: [] } },
    isPlayable: playable([playableId]),
    mistakePrereqs: {}
  });
  assert.equal(result, playableId);
});

test('findGapTarget: nothing qualifies gives null', () => {
  const result = findGapTarget('FRAC-7.02', {
    summaries: { 'FRAC-7.02': { level: 0, recentMistakes: [] } },
    isPlayable: () => false,
    mistakePrereqs: {}
  });
  assert.equal(result, null);
});

test('committed mistake-prereqs.json matches the player-data files (sorted by key)', () => {
  const playerDataDir = path.join(DIR, '..', '..', 'frontend', 'public', 'player-data');
  const index = JSON.parse(fs.readFileSync(path.join(playerDataDir, 'index.json'), 'utf8'));
  const expected = {};
  for (const entry of index) {
    const bundle = JSON.parse(fs.readFileSync(path.join(playerDataDir, `${entry.nodeId}.json`), 'utf8'));
    for (const mistake of bundle.mistakes || []) {
      if (mistake.prereqNodeId != null) expected[mistake.id] = mistake.prereqNodeId;
    }
  }
  const committedPath = path.join(DIR, '..', 'learner', 'data', 'mistake-prereqs.json');
  const committed = JSON.parse(fs.readFileSync(committedPath, 'utf8'));
  assert.deepEqual(committed, expected);
  assert.deepEqual(Object.keys(committed), [...Object.keys(committed)].sort());
});
