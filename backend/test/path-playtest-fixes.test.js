import test from 'node:test';
import assert from 'node:assert/strict';
import * as map from '../engine/skillMap/index.js';
import { buildActivity } from '../engine/rules/activity.js';
import { blankState, recordRound, recordReview, needsShowMe, nextActivity } from '../engine/rules/path.js';
import { createStepPathService, starsForRound } from '../learner/services/stepPathService.js';
import { compareScene } from '../engine/packs/maths/numberSense/compareSets.js';

const ok = { correct: true, hinted: false };
const bad = { correct: false, hinted: false };
const step = map.getStep('1C0');
const memStore = () => {
  const rows = new Map();
  return { rows, load: async (id) => ({ ...(rows.get(id) || {}) }), save: async (id, c) => rows.set(id, { ...(rows.get(id) || {}), ...JSON.parse(JSON.stringify(c)) }) };
};

test('Show me plays once for a new step, not again after clean rounds or mastery', () => {
  assert.equal(needsShowMe(step, undefined), true);
  let st = recordRound(step, undefined, ok, 1000);
  assert.equal(needsShowMe(step, st), false);
  st = recordRound(step, st, ok, 2000);
  assert.equal(st.status, 'finished');
  assert.equal(needsShowMe(step, st), false);
});

test('Show me comes back after two wrong rounds, not after one', () => {
  let st = recordRound(step, undefined, ok, 1000);
  st = { ...st, status: 'learning' };
  st = recordRound(step, st, bad, 2000);
  assert.equal(needsShowMe(step, st), false);
  st = recordRound(step, st, bad, 3000);
  assert.equal(needsShowMe(step, st), true);
});

test('a missed review goes back to the 1-day checkpoint and does not replay Show me', () => {
  let st = recordRound(step, recordRound(step, undefined, ok, 1000), ok, 2000);
  st = recordReview(st, bad, 10 ** 9);
  assert.equal(st.status, 'finished');
  assert.equal(st.review.dueAt, 10 ** 9 + 86400000);
  assert.equal(needsShowMe(step, st), false);
  assert.equal(nextActivity(map, { '1C0': st }, 1, 10 ** 9 + 86400000 + 1).type, 'review');
});

test('service: Show me is remembered when served, so leaving halfway resumes on the same step without replaying it', async () => {
  const svc = createStepPathService(memStore());
  const first = await svc.getNext('kid', 1, 1000);
  assert.equal(first.showMe, true);
  const again = await svc.getNext('kid', 1, 5000);
  assert.equal(again.stepId, first.stepId);
  assert.equal(again.showMe, false);
});

test('a finished step is never served again as a round: the next activity is another step', async () => {
  const svc = createStepPathService(memStore());
  let t = 1000;
  const id = (await svc.getNext('kid', 1, t)).stepId;
  let res;
  for (let i = 0; i < 6 && !res?.finished; i++) res = await svc.submitRound('kid', 1, { stepId: id, correct: true, hinted: false }, (t += 10000));
  assert.equal(res.finished, true);
  assert.notEqual(res.next.stepId, id);
  for (let i = 0; i < 4; i++) {
    const n = await svc.getNext('kid', 1, (t += 10000));
    assert.notEqual(n.stepId, id);
  }
});

test('effort stars are recorded on the step path and shown in the response', async () => {
  const svc = createStepPathService(memStore());
  const id = (await svc.getNext('kid', 1, 1000)).stepId;
  const res = await svc.submitRound('kid', 1, { stepId: id, correct: true, hinted: false, ms: 30000 }, 20000);
  assert.ok(res.stars >= 1);
  assert.equal(res.state.stars, res.stars);
  assert.equal(starsForRound({ correct: false, hinted: false, ms: 100 }), 0, 'a tapped-through round earns nothing');
  assert.ok(starsForRound({ correct: false, hinted: true, ms: 30000 }) >= 2, 'finishing honestly and using a hint still earns stars');
});

test('difficulty: counted item count stays 10 and the stage never drops after clean rounds', () => {
  for (const s of map.SKILL_STEPS.filter((x) => x.stages.length > 1).slice(0, 25)) {
    let st = blankState();
    let last = 0;
    for (let i = 0; i < 8; i++) {
      st = recordRound(s, st, ok, 1000 + i);
      if (st.status === 'finished') break;
      assert.ok(st.stageIndex >= last, `${s.id} dropped a stage after a clean round`);
      last = st.stageIndex;
      assert.equal(buildActivity(s, st, { grade: s.grade, seed: i + 1 }).items.filter((it) => it.mode !== 'show').length, 10, `${s.id} item count`);
    }
  }
  const s = map.SKILL_STEPS.find((x) => x.stages.length > 1);
  let st = recordRound(s, undefined, ok, 1);
  st = recordRound(s, st, bad, 2);
  assert.equal(st.stageIndex, 1, 'one miss does not drop the stage');
});

test('compare sets: one left over says "1 pineapple has no partner", never "1 pineapples has"', () => {
  let saw = false;
  for (let seed = 1; seed < 300; seed++) {
    const sc = compareScene({ task: 'compare_match', grade: 1, seed });
    if (Math.abs(sc.a - sc.b) !== 1) continue;
    saw = true;
    const text = JSON.stringify(sc.steps.map((x) => [x.after, x.reasons]));
    const big = sc.a > sc.b ? sc.thingA : sc.thingB;
    assert.ok(text.includes(`1 ${big.one} has no partner`), `seed ${seed}`);
    assert.ok(!text.includes(`1 ${big.many} has`), `seed ${seed}`);
  }
  assert.ok(saw);
});
