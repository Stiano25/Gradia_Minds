/**
 * Method registry (server copy of frontend/src/engine/methods/index.ts).
 * Keep the two in step: test/engine.test.js runs the same cases, and checks that
 * random(grade) and isValid(numbers, grade) agree with the app copy.
 *
 * Every method: { id, label, op, tool, grades, isValid(numbers, grade), random(grade, rand), answer(numbers), steps(numbers) }
 * plus what the planner shows the AI: teaches, and per grade a numbers rule and an example
 * (ruleFor(grade), exampleFor(grade); numbersRule and example are the lowest grade's).
 * Number-line methods also have stages(numbers): the hops grouped as { from, to, size, hops }.
 * Flattening the stages gives steps().
 *
 * numbers = { a, b, count?, c? }. What a and b mean per method is in the numbers rule (c is only used by add_three).
 * steps() are quantity steps { from, to, size }: hops on a number line (only size 1, 10 or 100,
 * except skip_count), or how many things are on the tray / in the ten frame after each stage.
 *
 * Grade given: numbers must fit that grade's band, and the method must be offered in that grade.
 * Grade missing: numbers must fit the band of any grade the method supports; random() uses the
 * lowest grade the method supports.
 */
import * as jumpBackToTen from './jumpBackToTen.js';

const { stageOf, keepStages, flattenStages } = jumpBackToTen;

const int = (v) => Number.isInteger(v);
const range = (v, lo, hi) => int(v) && v >= lo && v <= hi;
const pick = (rand, lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
const hasGrade = (g) => g !== undefined && g !== null && g !== '' && Number.isFinite(Number(g));
/** Does `test(grade)` hold for the given grade (or for any supported grade when none is given)? */
const fits = (grades, grade, test) => (hasGrade(grade) ? grades.includes(Number(grade)) && test(Number(grade)) : grades.some(test));
/** The grade to build random numbers for: the one asked for, else the lowest the method supports. */
const gradeFor = (grades, grade) => (hasGrade(grade) && grades.includes(Number(grade)) ? Number(grade) : grades[0]);
const nextTen = (a) => a + 10 - (a % 10);

const unitStages = (from, to) => keepStages([stageOf(from, to, 1)]);

/** Adds the per-grade text helpers and keeps numbersRule / example for the lowest grade. */
const define = (m) => ({
  ...m,
  ruleFor: (grade) => m.byGrade[gradeFor(m.grades, grade)].rule,
  exampleFor: (grade) => m.byGrade[gradeFor(m.grades, grade)].example,
  numbersRule: m.byGrade[m.grades[0]].rule,
  example: m.byGrade[m.grades[0]].example
});

const countAll = define({
  id: 'count_all',
  label: 'Count them all',
  op: 'add',
  tool: 'counting_tray',
  grades: [1],
  teaches: 'Adding by showing both groups of things and counting them all from one (e.g. 4 + 3: 4 mangoes, 3 more mangoes, count 7).',
  byGrade: {
    1: { rule: 'a and b are whole numbers from 1; a + b is at most 10.', example: { a: 4, b: 3 } }
  },
  isValid: (n, grade) => fits([1], grade, () => range(n?.a, 1, 10) && range(n?.b, 1, 10) && n.a + n.b <= 10),
  random: (grade, rand = Math.random) => ({ a: pick(rand, 2, 6), b: pick(rand, 2, 4) }),
  answer: (n) => n.a + n.b,
  steps: (n) => [
    { from: 0, to: n.a, size: n.a },
    { from: n.a, to: n.a + n.b, size: n.b }
  ]
});

const takeAway = define({
  id: 'take_away',
  label: 'Take away',
  op: 'sub',
  tool: 'counting_tray',
  grades: [1],
  teaches: 'Subtracting by showing a group of things, taking some away, and counting what is left (e.g. 8 - 3: 8 eggs, take 3 away, count 5).',
  byGrade: {
    1: { rule: 'a is from 3 to 10; b is from 1 up to a.', example: { a: 8, b: 3 } }
  },
  isValid: (n, grade) => fits([1], grade, () => range(n?.a, 3, 10) && range(n?.b, 1, n.a)),
  random: (grade, rand = Math.random) => {
    const a = pick(rand, 5, 10);
    return { a, b: pick(rand, 1, a - 1) };
  },
  answer: (n) => n.a - n.b,
  steps: (n) => [
    { from: 0, to: n.a, size: n.a },
    { from: n.a, to: n.a - n.b, size: n.b }
  ]
});

/** count_on starts at the bigger number and hops on the smaller one. */
const COUNT_ON = {
  1: { big: [5, 17], small: [1, 5], cap: 20 },
  2: { big: [20, 98], small: [2, 9], cap: 100 },
  3: { big: [100, 998], small: [2, 9], cap: 1000 }
};

const countOn = define({
  id: 'count_on',
  label: 'Count on',
  op: 'add',
  tool: 'number_line',
  grades: [1, 2, 3],
  teaches: 'Adding a small number by starting at the bigger number and hopping on one at a time on a number line (e.g. 6 + 3: start at 6, hop 7, 8, 9).',
  byGrade: {
    1: { rule: 'The bigger of a and b is from 5 to 17; the smaller is from 1 to 5; a + b is at most 20.', example: { a: 6, b: 3 } },
    2: { rule: 'The bigger of a and b is from 20 to 98; the smaller is from 2 to 9; a + b is at most 100.', example: { a: 47, b: 5 } },
    3: { rule: 'The bigger of a and b is from 100 to 998; the smaller is from 2 to 9; a + b is at most 1000.', example: { a: 246, b: 7 } }
  },
  isValid: (n, grade) =>
    fits([1, 2, 3], grade, (gr) => {
      const B = COUNT_ON[gr];
      return range(Math.max(n?.a, n?.b), B.big[0], B.big[1]) && range(Math.min(n?.a, n?.b), B.small[0], B.small[1]) && n.a + n.b <= B.cap;
    }),
  random: (grade, rand = Math.random) => {
    const B = COUNT_ON[gradeFor([1, 2, 3], grade)];
    const big = pick(rand, B.big[0], B.big[1]);
    return { a: big, b: pick(rand, B.small[0], Math.min(B.small[1], B.cap - big)) };
  },
  answer: (n) => n.a + n.b,
  stages: (n) => unitStages(Math.max(n.a, n.b), Math.max(n.a, n.b) + Math.min(n.a, n.b)),
  steps: (n) => flattenStages(countOn.stages(n))
});

const COUNT_BACK = {
  1: { a: [5, 20], b: [1, 5] },
  2: { a: [21, 100], b: [2, 9] },
  3: { a: [101, 1000], b: [2, 9] }
};

const countBack = define({
  id: 'count_back',
  label: 'Count back',
  op: 'sub',
  tool: 'number_line',
  grades: [1, 2, 3],
  teaches: 'Subtracting a small number by hopping back one at a time on a number line (e.g. 12 - 3: start at 12, hop back 11, 10, 9).',
  byGrade: {
    1: { rule: 'a is from 5 to 20; b is from 1 to 5.', example: { a: 12, b: 3 } },
    2: { rule: 'a is from 21 to 100; b is from 2 to 9.', example: { a: 45, b: 6 } },
    3: { rule: 'a is from 101 to 1000; b is from 2 to 9.', example: { a: 342, b: 7 } }
  },
  isValid: (n, grade) =>
    fits([1, 2, 3], grade, (gr) => range(n?.a, COUNT_BACK[gr].a[0], COUNT_BACK[gr].a[1]) && range(n?.b, COUNT_BACK[gr].b[0], COUNT_BACK[gr].b[1])),
  random: (grade, rand = Math.random) => {
    const B = COUNT_BACK[gradeFor([1, 2, 3], grade)];
    return { a: pick(rand, B.a[0], B.a[1]), b: pick(rand, B.b[0], B.b[1]) };
  },
  answer: (n) => n.a - n.b,
  stages: (n) => unitStages(n.a, n.a - n.b),
  steps: (n) => flattenStages(countBack.stages(n))
});

const makeTen = define({
  id: 'make_ten',
  label: 'Make a ten',
  op: 'add',
  tool: 'ten_frame',
  grades: [1, 2],
  teaches: 'Adding two single digits that make more than ten by filling a ten frame first, then counting the rest (e.g. 8 + 5: move 2 of the 5 to fill the ten, 3 are left, so 13).',
  byGrade: {
    1: { rule: 'a and b are each from 2 to 9 and a + b is from 11 to 18.', example: { a: 8, b: 5 } },
    2: { rule: 'a and b are each from 2 to 9 and a + b is from 11 to 18.', example: { a: 8, b: 5 } }
  },
  isValid: (n, grade) => fits([1, 2], grade, () => range(n?.a, 2, 9) && range(n?.b, 2, 9) && n.a + n.b >= 11 && n.a + n.b <= 18),
  random: (grade, rand = Math.random) => {
    const a = pick(rand, 6, 9);
    return { a, b: pick(rand, 11 - a, 9) };
  },
  answer: (n) => n.a + n.b,
  steps: (n) => [
    { from: n.a, to: 10, size: 10 - n.a },
    { from: 10, to: n.a + n.b, size: n.a + n.b - 10 }
  ]
});

/** Three single digits per grade: the digits and the sum (Grade 1 sums to 10, Grade 2 from 11 to 20, Grade 3 from 15 to 27). */
const THREE = {
  1: { digit: [1, 8], sum: [3, 10] },
  2: { digit: [1, 9], sum: [11, 20] },
  3: { digit: [1, 9], sum: [15, 27] }
};

/**
 * How to add three numbers: find two that make 10 first (a full ten frame), then add the third.
 * When the sum is 10 or less (Grade 1) the friendly number is 5 (a full row). `makes` is null when no two make it.
 * first and second are the pair added first, third is what is left.
 */
export const threePlan = (n) => {
  const v = [n.a, n.b, n.c];
  const total = v[0] + v[1] + v[2];
  const target = total <= 10 ? 5 : 10;
  const pairs = [[0, 1, 2], [0, 2, 1], [1, 2, 0]];
  const hit = pairs.find(([i, j]) => v[i] + v[j] === target);
  const [i, j, k] = hit ?? pairs[0];
  return { first: v[i], second: v[j], third: v[k], pair: [i, j], target, makes: hit ? target : null, total };
};

/** Put z in a random slot next to a pair. */
const threeOf = (pair, z, rand) => {
  const s = pick(rand, 0, 2);
  return s === 0 ? { a: z, b: pair[0], c: pair[1] } : s === 1 ? { a: pair[0], b: z, c: pair[1] } : { a: pair[0], b: pair[1], c: z };
};
const noTenPair = (n) => threePlan(n).makes === null;

const addThree = define({
  id: 'add_three',
  label: 'Add three numbers: make a ten first',
  op: 'add',
  tool: 'ten_frame',
  grades: [1, 2, 3],
  teaches: 'Adding three single digits by finding two that make 10 first, filling a ten frame with them, then adding the third (e.g. 6 + 7 + 4: 6 and 4 make 10, then 10 + 7 = 17).',
  byGrade: {
    1: { rule: 'a, b and c are each from 1 to 8 and a + b + c is at most 10; two of them usually make 5.', example: { a: 2, b: 3, c: 4 } },
    2: { rule: 'a, b and c are each from 1 to 9 and a + b + c is from 11 to 20; two of them usually make 10.', example: { a: 6, b: 7, c: 4 } },
    3: { rule: 'a, b and c are each from 1 to 9 and a + b + c is from 15 to 27; two of them often make 10.', example: { a: 7, b: 8, c: 3 } }
  },
  isValid: (n, grade) =>
    fits([1, 2, 3], grade, (gr) => {
      const B = THREE[gr];
      const sum = n?.a + n?.b + n?.c;
      return range(n?.a, B.digit[0], B.digit[1]) && range(n?.b, B.digit[0], B.digit[1]) && range(n?.c, B.digit[0], B.digit[1]) && sum >= B.sum[0] && sum <= B.sum[1];
    }),
  random: (grade, rand = Math.random) => {
    const gr = gradeFor([1, 2, 3], grade);
    if (gr === 1) {
      const x = pick(rand, 1, 4);
      return threeOf([x, 5 - x], pick(rand, 1, 5), rand);
    }
    const x = pick(rand, 1, 9);
    const pairFirst = rand() < (gr === 2 ? 0.75 : 0.6);
    if (!pairFirst) {
      for (let k = 0; k < 40; k++) {
        const n = { a: pick(rand, 2, 9), b: pick(rand, 2, 9), c: pick(rand, 2, 9) };
        if (n.a + n.b + n.c >= THREE[gr].sum[0] && n.a + n.b + n.c <= THREE[gr].sum[1] && noTenPair(n)) return n;
      }
    }
    return threeOf([x, 10 - x], gr === 2 ? pick(rand, 1, 9) : pick(rand, 5, 9), rand);
  },
  answer: (n) => n.a + n.b + n.c,
  steps: (n) => {
    const p = threePlan(n);
    return [
      { from: p.first, to: p.first + p.second, size: p.second },
      { from: p.first + p.second, to: p.total, size: p.third }
    ];
  }
});

const JUMP_FORWARD = { 2: { a: [11, 99], cap: 100 }, 3: { a: [101, 999], cap: 1000 } };

const jumpForwardToTen = define({
  id: 'jump_forward_to_ten',
  label: 'Jump to the next ten',
  op: 'add',
  tool: 'number_line',
  grades: [2, 3],
  teaches: 'Adding a single digit that crosses a ten by hopping forward one at a time to the next ten first, then on one at a time on a number line (e.g. 27 + 5: 28, 29, 30, then 31, 32).',
  byGrade: {
    2: { rule: 'a is from 11 to 99 and does not end in 0; b is from 2 to 9 and bigger than the gap from a to its next ten; a + b is at most 100.', example: { a: 27, b: 5 } },
    3: { rule: 'a is from 101 to 999 and does not end in 0; b is from 2 to 9 and bigger than the gap from a to its next ten; a + b is at most 1000.', example: { a: 127, b: 5 } }
  },
  isValid: (n, grade) =>
    fits([2, 3], grade, (gr) => {
      const B = JUMP_FORWARD[gr];
      return range(n?.a, B.a[0], B.a[1]) && n.a % 10 !== 0 && range(n?.b, 2, 9) && n.b > 10 - (n.a % 10) && n.a + n.b <= B.cap;
    }),
  random: (grade, rand = Math.random) => {
    const gr = gradeFor([2, 3], grade);
    const ones = pick(rand, 4, 9);
    const a = gr === 2 ? pick(rand, 1, 8) * 10 + ones : pick(rand, 1, 9) * 100 + pick(rand, 0, 8) * 10 + ones;
    return { a, b: pick(rand, 11 - ones, 9) };
  },
  answer: (n) => n.a + n.b,
  stages: (n) => {
    const ten = nextTen(n.a);
    return keepStages([stageOf(n.a, ten, 1), stageOf(ten, n.a + n.b, 1)]);
  },
  steps: (n) => flattenStages(jumpForwardToTen.stages(n))
});

/** a + ? = b: hop up from a to the next ten, then by tens, then on to b. The answer is the whole hop. */
const COUNT_UP = {
  1: { a: [1, 99], bMax: 20, gap: Infinity },
  2: { a: [11, 99], bMax: 100, gap: 40 },
  3: { a: [101, 999], bMax: 1000, gap: 50 }
};

const countUpMissing = define({
  id: 'count_up_missing',
  label: 'Count up to find the missing number',
  op: 'sub',
  tool: 'number_line',
  grades: [1, 2, 3],
  teaches: 'Finding a missing number or a difference by counting up on a number line: hop one at a time from the smaller number to the next ten, then by tens, then one at a time to the bigger number (e.g. 26 + ? = 40: up 4 to 30, up 10 to 40, so 14).',
  byGrade: {
    1: { rule: 'a is the smaller number and not a multiple of 10; b is the bigger number (the total), above the next ten after a, and at most 20. The engine works out the missing number.', example: { a: 8, b: 15 } },
    2: { rule: 'a is from 11 to 99 and not a multiple of 10; b is the bigger number (the total), above the next ten after a, at most 100, and at most 40 more than a. The engine works out the missing number.', example: { a: 26, b: 40 } },
    3: { rule: 'a is from 101 to 999 and not a multiple of 10; b is the bigger number (the total), above the next ten after a, at most 1000, and at most 50 more than a. The engine works out the missing number.', example: { a: 126, b: 150 } }
  },
  isValid: (n, grade) =>
    fits([1, 2, 3], grade, (gr) => {
      const B = COUNT_UP[gr];
      return range(n?.a, B.a[0], B.a[1]) && n.a % 10 !== 0 && range(n?.b, 1, B.bMax) && n.b > nextTen(n.a) && n.b - n.a <= B.gap;
    }),
  random: (grade, rand = Math.random) => {
    const gr = gradeFor([1, 2, 3], grade);
    if (gr === 1) return { a: pick(rand, 1, 9), b: pick(rand, 11, 20) };
    let a;
    if (gr === 2) a = pick(rand, 1, 8) * 10 + pick(rand, 1, 9);
    else {
      a = pick(rand, 101, 989);
      if (a % 10 === 0) a += 1;
    }
    const B = COUNT_UP[gr];
    return { a, b: pick(rand, nextTen(a) + 1, Math.min(B.bMax, a + B.gap)) };
  },
  answer: (n) => n.b - n.a,
  stages: (n) => {
    const ten = nextTen(n.a);
    const tens = Math.floor((n.b - ten) / 10);
    return keepStages([stageOf(n.a, ten, 1), stageOf(ten, ten + tens * 10, 10), stageOf(ten + tens * 10, n.b, 1)]);
  },
  steps: (n) => flattenStages(countUpMissing.stages(n))
});

const SKIP_STEPS = [2, 5, 10, 100];
const SMALL_STEPS = [2, 5, 10];

/** a is the start, b the step, count the number of hops. */
const skipCount = define({
  id: 'skip_count',
  label: 'Skip counting',
  op: 'skip',
  tool: 'number_line',
  grades: [1, 2, 3],
  teaches: 'Counting in equal jumps (skip counting) on a number line, e.g. in 5s: 10, 15, 20, 25.',
  byGrade: {
    1: { rule: 'a is the start (a multiple of b, from 0 to 20); b is the jump size: 2, 5 or 10; count is the number of jumps, 3 to 8; stay at 100 or below.', example: { a: 10, b: 5, count: 4 } },
    2: { rule: 'a is the start (a multiple of b, from 20 to 80); b is the jump size: 2, 5 or 10; count is the number of jumps, 3 to 8; stay at 100 or below.', example: { a: 20, b: 5, count: 4 } },
    3: { rule: 'b is the jump size: 100 (a is a multiple of 100) or 2, 5, 10 (a is a multiple of b and at least 100); count is the number of jumps, 3 to 8; stay at 1000 or below.', example: { a: 200, b: 100, count: 4 } }
  },
  isValid: (n, grade) =>
    fits([1, 2, 3], grade, (gr) => {
      if (!range(n?.count, 3, 8) || !SKIP_STEPS.includes(n?.b) || !int(n?.a) || n.a < 0 || n.a % n.b !== 0) return false;
      const end = n.a + n.b * n.count;
      if (gr === 1) return SMALL_STEPS.includes(n.b) && n.a <= 20 && end <= 100;
      if (gr === 2) return SMALL_STEPS.includes(n.b) && n.a >= 20 && n.a <= 80 && end <= 100;
      return end <= 1000 && (n.b === 100 || n.a >= 100);
    }),
  random: (grade, rand = Math.random) => {
    const gr = gradeFor([1, 2, 3], grade);
    const count = pick(rand, 3, 8);
    if (gr === 3) {
      const b = SKIP_STEPS[pick(rand, 0, 3)];
      if (b === 100) return { a: 100 * pick(rand, 1, 10 - count), b, count };
      return { a: b * pick(rand, 100 / b, Math.floor((1000 - b * count) / b)), b, count };
    }
    const b = SMALL_STEPS[pick(rand, 0, 2)];
    if (gr === 1) return { a: b * pick(rand, 0, Math.floor(Math.min(20, 100 - b * count) / b)), b, count };
    return { a: b * pick(rand, 20 / b, Math.floor(Math.min(80, 100 - b * count) / b)), b, count };
  },
  answer: (n) => n.a + n.b * n.count,
  stages: (n) => [stageOf(n.a, n.a + n.b * n.count, n.b)],
  steps: (n) => flattenStages(skipCount.stages(n))
});

const jumpBack = define({
  id: jumpBackToTen.METHOD_ID,
  label: 'Jump back to a ten',
  op: 'sub',
  tool: 'number_line',
  grades: [1, 2, 3],
  teaches: 'Subtracting a single-digit number that crosses a ten, by hopping back one at a time to the ten first, then on one at a time on a number line (e.g. 34 - 8: back 4 to 30, then 4 more to 26).',
  byGrade: {
    1: { rule: 'a is from 11 to 19 and does not end in 0; b is a single digit (2-9) bigger than the ones digit of a.', example: { a: 14, b: 6 } },
    2: { rule: 'a is from 21 to 99 and does not end in 0; b is a single digit (2-9) bigger than the ones digit of a.', example: { a: 34, b: 8 } },
    3: { rule: 'a is from 101 to 999 and does not end in 0; b is a single digit (2-9) bigger than the ones digit of a.', example: { a: 134, b: 8 } }
  },
  isValid: (n, grade) => fits([1, 2, 3], grade, () => jumpBackToTen.isValidFor(n, grade)),
  random: (grade, rand = Math.random) => jumpBackToTen.randomNumbers(rand, gradeFor([1, 2, 3], grade)),
  answer: jumpBackToTen.answerOf,
  stages: jumpBackToTen.stages,
  steps: jumpBackToTen.steps
});

/** Add the tens of b, then the ones. b is 2-digit: tens 1 to 5, ones 0 to 6. */
const TENS_ONES_B = (b) => int(b) && b >= 10 && b <= 99 && Math.floor(b / 10) <= 5 && b % 10 <= 6;
const ADD_TENS = { 2: { a: [11, 89], cap: 100 }, 3: { a: [100, 989], cap: 1000 } };
const SUB_TENS = { 2: { a: [30, 99] }, 3: { a: [120, 999] } };

const tensThenOnes = (from, b, dir) =>
  keepStages([stageOf(from, from + dir * Math.floor(b / 10) * 10, 10), stageOf(from + dir * Math.floor(b / 10) * 10, from + dir * b, 1)]);

const addTensOnes = define({
  id: 'add_tens_ones',
  label: 'Add the tens, then the ones',
  op: 'add',
  tool: 'number_line',
  grades: [2, 3],
  teaches: 'Adding a 2-digit number by hopping on its tens first, then its ones, on a number line (e.g. 34 + 25: hop on 10, 10 to 54, then 1 five times to 59).',
  byGrade: {
    2: { rule: 'a is from 11 to 89; b is a 2-digit number with 1 to 5 tens and 0 to 6 ones; a + b is at most 100.', example: { a: 34, b: 25 } },
    3: { rule: 'a is from 100 to 989; b is a 2-digit number with 1 to 5 tens and 0 to 6 ones; a + b is at most 1000.', example: { a: 134, b: 25 } }
  },
  isValid: (n, grade) =>
    fits([2, 3], grade, (gr) => range(n?.a, ADD_TENS[gr].a[0], ADD_TENS[gr].a[1]) && TENS_ONES_B(n.b) && n.a + n.b <= ADD_TENS[gr].cap),
  random: (grade, rand = Math.random) => {
    const gr = gradeFor([2, 3], grade);
    const b = pick(rand, 1, 5) * 10 + pick(rand, 0, 6);
    return { a: pick(rand, ADD_TENS[gr].a[0], Math.min(ADD_TENS[gr].a[1], ADD_TENS[gr].cap - b)), b };
  },
  answer: (n) => n.a + n.b,
  stages: (n) => tensThenOnes(n.a, n.b, 1),
  steps: (n) => flattenStages(addTensOnes.stages(n))
});

const subTensOnes = define({
  id: 'sub_tens_ones',
  label: 'Take away the tens, then the ones',
  op: 'sub',
  tool: 'number_line',
  grades: [2, 3],
  teaches: 'Subtracting a 2-digit number by hopping back its tens first, then its ones, on a number line (e.g. 76 - 41: back 10 four times to 36, then 1 back to 35).',
  byGrade: {
    2: { rule: 'a is from 30 to 99; b is a 2-digit number with 1 to 5 tens and 0 to 6 ones; b is not more than a.', example: { a: 76, b: 41 } },
    3: { rule: 'a is from 120 to 999; b is a 2-digit number with 1 to 5 tens and 0 to 6 ones.', example: { a: 176, b: 41 } }
  },
  isValid: (n, grade) => fits([2, 3], grade, (gr) => range(n?.a, SUB_TENS[gr].a[0], SUB_TENS[gr].a[1]) && TENS_ONES_B(n.b) && n.a - n.b >= 0),
  random: (grade, rand = Math.random) => {
    const gr = gradeFor([2, 3], grade);
    const b = pick(rand, 1, 5) * 10 + pick(rand, 0, 6);
    return { a: pick(rand, Math.max(SUB_TENS[gr].a[0], b), SUB_TENS[gr].a[1]), b };
  },
  answer: (n) => n.a - n.b,
  stages: (n) => tensThenOnes(n.a, n.b, -1),
  steps: (n) => flattenStages(subTensOnes.stages(n))
});

export const METHODS = [
  jumpBack,
  countAll,
  takeAway,
  countOn,
  countBack,
  makeTen,
  addThree,
  jumpForwardToTen,
  countUpMissing,
  skipCount,
  addTensOnes,
  subTensOnes
];

export const METHOD_BY_ID = new Map(METHODS.map((m) => [m.id, m]));
export const getMethod = (id) => METHOD_BY_ID.get(id);
export const methodsForGrade = (grade) => METHODS.filter((m) => m.grades.includes(Number(grade)));
