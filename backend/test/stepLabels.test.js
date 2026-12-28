import test from 'node:test';
import assert from 'node:assert';
import { checkStepLabels } from '../question-generation/check-step-labels.js';

test('every step label on a teaching screen is a step of its lesson', () => {
  const r = checkStepLabels();
  assert.ok(r.lessons > 0);
  assert.deepStrictEqual(r.unknown, []);
});
