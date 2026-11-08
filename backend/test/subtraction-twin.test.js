import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeNumericEntryQuestion, twistNumericEntryQuestion } from '../utils/numericEntry.js';
import { expectedScalarForQuestion } from '../utils/expectedScalar.js';

const stemAnswer = (q) => {
  // What the child sees: "What is 7 - 3?" or "What is 7 + 3?"
  const m = String(q.question).match(/(\d+)\s*([+\-−])\s*(\d+)/);
  if (!m) return null;
  const [a, op, b] = [Number(m[1]), m[2], Number(m[3])];
  return op === '+' ? a + b : a - b;
};

for (const layout of ['vertical', 'horizontal']) {
  test(`twin of a ${layout} subtraction grades the question the child sees`, () => {
    const original = makeNumericEntryQuestion({ a: 7, b: 3, operation: 'subtract', layout });
    assert.equal(expectedScalarForQuestion(original), 4);
    for (let i = 0; i < 20; i += 1) {
      const { ok, question } = twistNumericEntryQuestion(original, { random: () => i / 20 });
      assert.ok(ok);
      const shown = stemAnswer(question);
      assert.notEqual(shown, null, `twin stem has no visible sum: ${question.question}`);
      assert.equal(expectedScalarForQuestion(question), shown, `stem "${question.question}" graded as ${expectedScalarForQuestion(question)}`);
    }
  });
}

test('twin of an addition still grades as addition', () => {
  const original = makeNumericEntryQuestion({ a: 4, b: 5, layout: 'vertical' });
  const { question } = twistNumericEntryQuestion(original);
  assert.equal(expectedScalarForQuestion(question), stemAnswer(question));
});

test('a horizontal subtraction original shows a minus sign', () => {
  const q = makeNumericEntryQuestion({ a: 9, b: 4, operation: 'subtract', layout: 'horizontal' });
  assert.equal(q.question, 'What is 9 - 4?');
  assert.equal(expectedScalarForQuestion(q), 5);
});
