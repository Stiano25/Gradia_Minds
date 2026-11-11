/**
 * Method "jump back to a ten" — server copy of
 * frontend/src/engine/methods/jumpBackToTen.ts. Keep the two in step:
 * test/engine.test.js runs the same cases.
 *
 * Example: 34 − 8 → jump back 4 to 30, then 4 more to 26.
 */

export const METHOD_ID = 'jump_back_to_ten';

export const isValid = ({ a, b } = {}) =>
  Number.isInteger(a) && Number.isInteger(b) && a > 10 && a % 10 !== 0 && b > a % 10 && b < 10 && a - b >= 0;

export const answerOf = ({ a, b }) => a - b;

export const steps = (n) => {
  if (!isValid(n)) throw new Error(`jump_back_to_ten does not fit ${n?.a} − ${n?.b}`);
  const ten = n.a - (n.a % 10);
  return [
    { from: n.a, to: ten, size: n.a % 10 },
    { from: ten, to: n.a - n.b, size: n.b - (n.a % 10) }
  ];
};

export const lineRange = (n) => ({
  min: Math.floor(answerOf(n) / 10) * 10,
  max: (Math.floor(n.a / 10) + 1) * 10
});

export const checkJump = (n, stepIndex, from, tapped) => {
  const expected = steps(n)[stepIndex].to;
  if (tapped === expected) return { correct: true, expected };
  if (tapped >= from) return { correct: false, expected, mistake: 'jumped_forward' };
  if (stepIndex === 0) {
    return { correct: false, expected, mistake: tapped % 10 === 0 ? 'skipped_past_ten' : 'not_a_ten' };
  }
  return { correct: false, expected, mistake: tapped < expected ? 'jumped_too_far' : 'jumped_too_short' };
};
