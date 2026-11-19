import test from 'node:test';
import assert from 'node:assert/strict';
import { SKILL_STEPS } from '../engine/skillMap/index.js';
import { buildInsights, buildDemoInputs } from '../admin/services/analyticsInsights.js';

const steps = SKILL_STEPS.map((s) => ({ id: s.id, grade: s.grade, subStrand: s.subStrand, title: s.title, childTitle: s.childTitle }));
const now = Date.parse('2026-11-19T12:00:00Z');

test('empty data gives empty, valid insights', () => {
  const out = buildInsights({ learners: [], attempts: [], mastery: [], steps, now });
  assert.equal(out.totals.children, 0);
  assert.equal(out.engagement.activeByDay.length, 0);
});

test('demo data fills every section and carries no names', () => {
  const out = buildInsights({ ...buildDemoInputs({ steps, now }), steps, now });
  assert.ok(out.totals.children > 50);
  assert.ok(out.learning.steps.length > 0);
  assert.ok(out.bkt.forecast.length > 0);
  assert.ok(out.retention.some((r) => r.answers > 0));
  assert.ok(out.engagement.activeByDay.length > 10);
  assert.ok(out.parentHelp.pairsWithHelp > 0);
  assert.ok(out.understanding.quadrants.doesAndWhy > 0);
  assert.ok(out.bkt.learners.every((l) => /^Child \d+$/.test(l.child)));
  assert.ok(out.missingFields.some((m) => m.field === 'school'));
});

test('grade filter narrows children', () => {
  const input = { ...buildDemoInputs({ steps, now }), steps, now };
  const all = buildInsights(input);
  const g1 = buildInsights({ ...input, filters: { grade: 1 } });
  assert.ok(g1.totals.children < all.totals.children && g1.totals.children > 0);
});
