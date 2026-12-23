import test from 'node:test';
import assert from 'node:assert/strict';
import { formsAsked } from '../question-generation/lib/answers.js';

const kept = (prompt, answer, accepted) => formsAsked(prompt, answer, accepted).accepted;

test('a question asking for a mixed number accepts only the mixed number', () => {
  assert.deepEqual(kept('Give your answer as a mixed number.', '2 1/4', ['9/4', '2 1/4', '2.25']), ['2 1/4']);
  assert.deepEqual(kept('Work out 1 3/4 × 2 1/2. Type the mixed number.', '4 3/8', ['35/8', '4 3/8', '4.375']), ['4 3/8']);
});

test('a question asking for a fraction refuses a decimal', () => {
  assert.deepEqual(kept('What fraction of the class walk?', '1/5', ['1/5', '0.2', '0.20']), ['1/5']);
  assert.deepEqual(kept('Type the greater fraction.', '3/4', ['3/4', '0.75']), ['3/4']);
});

test('equivalent forms the wording allows are still accepted', () => {
  assert.deepEqual(kept('Type one fraction or a mixed number.', '1 1/2', ['3/2', '1 1/2', '1.5']), ['3/2', '1 1/2']);
  assert.deepEqual(kept('Write it as a fraction or a decimal.', '1/2', ['1/2', '0.5']), ['1/2', '0.5']);
  assert.deepEqual(kept('Work out 1/4 + 1/4.', '1/2', ['1/2', '0.5']), ['1/2', '0.5']);
});
