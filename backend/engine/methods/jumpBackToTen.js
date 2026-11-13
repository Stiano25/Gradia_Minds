/**
 * Method "jump back to a ten" — server copy of
 * frontend/src/engine/methods/jumpBackToTen.ts. Keep the two in step:
 * test/engine.test.js runs the same cases.
 *
 * Example: 34 − 8 → back 1, 1, 1, 1 to 30, then 1, 1, 1, 1 to 26 (one hop at a time).
 */

export const METHOD_ID = 'jump_back_to_ten';

/** The method only fits when the subtraction crosses a ten (any size of number, so old saved plans still play). */
export const isValid = ({ a, b } = {}) =>
  Number.isInteger(a) && Number.isInteger(b) && a > 10 && a % 10 !== 0 && b > a % 10 && b < 10 && a - b >= 0;

export const answerOf = ({ a, b }) => a - b;

/** A group of equal hops: `hops` hops of `size` from `from` to `to`. */
export const stageOf = (from, to, size) => ({ from, to, size, hops: Math.abs(to - from) / size });

/** Drop empty groups. */
export const keepStages = (list) => list.filter((s) => s.hops > 0);

/** Every hop of every group, in order. */
export const flattenStages = (stages) =>
  stages.flatMap((s) => {
    const dir = s.to > s.from ? 1 : -1;
    return Array.from({ length: s.hops }, (_, i) => ({
      from: s.from + dir * s.size * i,
      to: s.from + dir * s.size * (i + 1),
      size: s.size
    }));
  });

/** Two groups of one-at-a-time hops: back to the ten, then on to the answer. */
export const stages = (n) => {
  if (!isValid(n)) throw new Error(`jump_back_to_ten does not fit ${n?.a} − ${n?.b}`);
  const ten = n.a - (n.a % 10);
  return keepStages([stageOf(n.a, ten, 1), stageOf(ten, n.a - n.b, 1)]);
};

export const steps = (n) => flattenStages(stages(n));

export const lineRange = (n) => ({
  min: Math.floor(answerOf(n) / 10) * 10,
  max: (Math.floor(n.a / 10) + 1) * 10
});

/** Where the two jumps of the method land: the ten, then the answer. */
const jumpTargets = (n) => {
  if (!isValid(n)) throw new Error(`jump_back_to_ten does not fit ${n?.a} − ${n?.b}`);
  return [n.a - (n.a % 10), n.a - n.b];
};

/** a (the start number) per grade. */
export const GRADE_BANDS = { 1: { min: 11, max: 20 }, 2: { min: 21, max: 99 }, 3: { min: 101, max: 999 } };
const GRADES = [1, 2, 3];
const hasGrade = (g) => g !== undefined && g !== null && g !== '' && Number.isFinite(Number(g));
const inBand = (n, gr) => n.a >= GRADE_BANDS[gr].min && n.a <= GRADE_BANDS[gr].max;

/** Fits the method AND the grade (no grade given: fits any grade). */
export const isValidFor = (n, grade) =>
  isValid(n) && (hasGrade(grade) ? GRADES.includes(Number(grade)) && inBand(n, Number(grade)) : GRADES.some((gr) => inBand(n, gr)));

/** Check where the child chose to jump on jump 0 (the ten) or 1 (the answer). */
export const checkJump = (n, stepIndex, from, tapped) => {
  const expected = jumpTargets(n)[stepIndex];
  if (tapped === expected) return { correct: true, expected };
  if (tapped >= from) return { correct: false, expected, mistake: 'jumped_forward' };
  if (stepIndex === 0) {
    return { correct: false, expected, mistake: tapped % 10 === 0 ? 'skipped_past_ten' : 'not_a_ten' };
  }
  return { correct: false, expected, mistake: tapped < expected ? 'jumped_too_far' : 'jumped_too_short' };
};

/** Random numbers that fit the method and the grade (no grade: Grade 1). */
export const randomNumbers = (rand = Math.random, grade) => {
  const gr = hasGrade(grade) && GRADES.includes(Number(grade)) ? Number(grade) : 1;
  const ones = 1 + Math.floor(rand() * 8); // 1..8
  let base;
  if (gr === 1) base = 10;
  else if (gr === 2) base = (2 + Math.floor(rand() * 8)) * 10; // 20..90
  else base = (1 + Math.floor(rand() * 9)) * 100 + Math.floor(rand() * 10) * 10; // 100..990
  const a = base + ones;
  const b = ones + 1 + Math.floor(rand() * (9 - ones)); // ones+1..9
  return { a, b };
};
