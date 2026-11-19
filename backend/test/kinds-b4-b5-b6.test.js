import test from 'node:test';
import assert from 'node:assert/strict';
import { needsDemoForKind, applyKindAnswers, rungCap, rungOf, demoSeenFor, settingFor, SETTINGS } from '../engine/rules/kinds.js';
import { buildActivity, chooseWays } from '../engine/rules/activity.js';
import { getStep } from '../engine/skillMap/index.js';
import { blankState, recordRound } from '../engine/rules/path.js';

const you = (kind, correct, hinted = false) => ({ kind, mode: 'alone', correct, hinted });

test('B4: 2 wrong you-do answers of one kind in a row bring its demo back; other kinds are not touched', () => {
  assert.equal(needsDemoForKind([you('A', false)], 'A'), false);
  assert.equal(needsDemoForKind([you('A', false), you('A', false)], 'A'), true);
  assert.equal(needsDemoForKind([you('A', false), you('B', true), you('A', false)], 'A'), true);
  assert.equal(needsDemoForKind([you('A', false), you('A', false)], 'B'), false);
  assert.equal(needsDemoForKind([you('A', false), you('A', true), you('A', false)], 'A'), false);
});

test('B4: a demo or we-do of the kind resets the count, so the rescue is not repeated for the same misses', () => {
  const rescued = [you('A', false), you('A', false), { kind: 'A', mode: 'show' }, { kind: 'A', mode: 'try', correct: true }];
  assert.equal(needsDemoForKind(rescued, 'A'), false);
  assert.equal(needsDemoForKind([...rescued, you('A', false)], 'A'), false);
  assert.equal(needsDemoForKind([...rescued, you('A', false), you('A', false)], 'A'), true);
});

test('B4: a kind the child did alone and right does not replay its demo in the next activity of the step', () => {
  const step = getStep('1C1');
  const first = buildActivity(step, null, { grade: 1, seed: 3 });
  assert.equal(first.items.filter((i) => i.mode === 'show' && i.section === 2).length, 1);
  const base = { ...blankState(), status: 'learning', showMeDone: true };
  const played = recordRound(step, base, { correct: true, hinted: false, way: 'A' }, 1000);
  const kindB = chooseWays(step, played)[1].way; // the kind section 2 will use next time
  const state = applyKindAnswers(step, played, [{ way: kindB, mode: 'youDo', correct: true, hinted: false }]);
  assert.equal(demoSeenFor(state, kindB), true);
  const again = buildActivity(step, state, { grade: 1, seed: 4 });
  const sec2 = again.items.filter((i) => i.section === 2);
  assert.equal(sec2.filter((i) => i.mode === 'show').length, 0);
  assert.equal(sec2.filter((i) => i.mode !== 'show').length, 4);
  assert.equal(sec2[0].mode, 'try'); // still starts with "we do"
});

test('B4: two wrong you-do answers (across activities) make the kind need its demo again', () => {
  const step = getStep('1C1');
  let s = { ...blankState(), status: 'learning' };
  s = applyKindAnswers(step, s, [{ way: 'B', mode: 'youDo', correct: true, hinted: false }]);
  assert.equal(demoSeenFor(s, 'B'), true);
  s = applyKindAnswers(step, s, [{ way: 'B', mode: 'youDo', correct: false, hinted: false }, { way: 'B', mode: 'youDo', correct: false, hinted: false }]);
  assert.equal(demoSeenFor(s, 'B'), false);
});

test('B5: right solo answers climb one rung each up to the cap, wrong ones go down one, never below 0', () => {
  const step = getStep('1C1');
  assert.equal(rungCap(step), 5); // 5 rungs in its hard ladder
  assert.equal(rungCap({ id: 'no-ways' }), 3); // default
  let s = { ...blankState(), status: 'learning' };
  assert.equal(rungOf(s, 'A'), 0);
  const right = { way: 'A', mode: 'youDo', correct: true, hinted: false };
  const wrong = { ...right, correct: false };
  s = applyKindAnswers(step, s, [right, right]);
  assert.equal(rungOf(s, 'A'), 2);
  assert.equal(rungOf(s, 'B'), 0); // other kinds keep their own rung
  s = applyKindAnswers(step, s, [wrong]);
  assert.equal(rungOf(s, 'A'), 1);
  s = applyKindAnswers(step, s, [wrong, wrong, wrong]);
  assert.equal(rungOf(s, 'A'), 0);
  s = applyKindAnswers(step, s, Array(9).fill(right));
  assert.equal(rungOf(s, 'A'), 5);
});

test('B5: a hinted right answer and a we-do answer do not move the rung; no items leaves the state alone', () => {
  const step = getStep('1C1');
  const s = { ...blankState(), status: 'learning' };
  const after = applyKindAnswers(step, s, [{ way: 'A', mode: 'youDo', correct: true, hinted: true }, { way: 'A', mode: 'weDo', correct: true, hinted: false }]);
  assert.equal(rungOf(after, 'A'), 0);
  assert.equal(applyKindAnswers(step, s, undefined), s);
  assert.equal(rungOf({ kinds: 'junk' }, 'A'), 0); // tolerates bad saved data
});

test('B5: a higher rung gives bigger sums on a method step; rung 0 builds as before', () => {
  const step = getStep('1A4');
  const total = (state) => [1, 2, 3, 4, 5, 6].reduce((n, seed) => n + buildActivity(step, state, { grade: 1, seed }).items.filter((i) => i.mode !== 'show').reduce((m, i) => m + (i.numbers.a || 0) + (i.numbers.b || 0), 0), 0);
  const high = { ...blankState(), status: 'learning', kinds: { A: { rung: 5 }, B: { rung: 5 } } };
  assert.ok(total(high) >= total(null));
  assert.deepEqual(buildActivity(step, { ...blankState(), kinds: { A: { rung: 0 } } }, { grade: 1, seed: 2 }).items, buildActivity(step, null, { grade: 1, seed: 2 }).items.map((i) => ({ ...i })));
});

test('B6: first activity of a step is on a blank page, later ones rotate baskets, drawer, shelf, never the same twice in a row', () => {
  const step = getStep('1C1');
  let s = { ...blankState(), status: 'learning' };
  const seen = [];
  for (let n = 0; n < 7; n++) {
    const a = buildActivity(step, s, { grade: 1, seed: 5 });
    const settings = new Set(a.items.map((i) => i.setting));
    assert.equal(settings.size, 1);
    seen.push([...settings][0]);
    s = applyKindAnswers(step, s, [{ way: 'A', mode: 'youDo', correct: true, hinted: false }]);
  }
  assert.equal(seen[0], 'blank');
  assert.deepEqual(seen.slice(1, 4), ['baskets', 'drawer', 'shelf']);
  assert.ok(!seen.slice(1).includes('blank'));
  seen.forEach((v, i) => { if (i) assert.notEqual(v, seen[i - 1]); });
  assert.deepEqual(SETTINGS, ['blank', 'baskets', 'drawer', 'shelf']);
});

test('B6: lastSetting and activityCount can be passed in; a state with none is the first activity', () => {
  assert.equal(settingFor(null), 'blank');
  assert.equal(settingFor(null, { activityCount: 1 }), 'baskets');
  assert.notEqual(settingFor(null, { activityCount: 1, lastSetting: 'baskets' }), 'baskets');
  const a = buildActivity(getStep('1C1'), null, { grade: 1, seed: 1, activityCount: 2, lastSetting: 'baskets' });
  assert.equal(a.items[0].setting, 'drawer');
});
