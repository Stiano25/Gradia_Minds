/**
 * Method registry (server copy of frontend/src/engine/methods/index.ts).
 * Keep the two in step: test/engine.test.js runs the same cases.
 *
 * Every method: { id, label, op, tool, grades, isValid(numbers, grade), answer(numbers), steps(numbers) }
 * plus what the planner shows the AI: teaches, numbersRule, example.
 *
 * numbers = { a, b, count? }. What a and b mean per method is in numbersRule.
 * steps() are quantity steps { from, to, size }: hops on a number line, or how many
 * things are on the tray / in the ten frame after each stage.
 */
import * as jumpBackToTen from './jumpBackToTen.js';

const int = (v) => Number.isInteger(v);
const isG1 = (grade) => Number(grade) === 1;
const range = (v, lo, hi) => int(v) && v >= lo && v <= hi;

const hops = (from, dir, times) =>
  Array.from({ length: times }, (_, i) => ({ from: from + dir * i, to: from + dir * (i + 1), size: 1 }));

const countAll = {
  id: 'count_all',
  label: 'Count them all',
  op: 'add',
  tool: 'counting_tray',
  grades: [1, 2, 3],
  teaches: 'Adding by showing both groups of things and counting them all from one (e.g. 4 + 3: 4 mangoes, 3 more mangoes, count 7).',
  numbersRule: 'a and b are whole numbers from 1; a + b is at most 10 in Grade 1 and at most 20 in Grades 2-3.',
  example: { a: 4, b: 3 },
  isValid: (n, grade) => range(n?.a, 1, 20) && range(n?.b, 1, 20) && n.a + n.b <= (isG1(grade) ? 10 : 20),
  answer: (n) => n.a + n.b,
  steps: (n) => [
    { from: 0, to: n.a, size: n.a },
    { from: n.a, to: n.a + n.b, size: n.b }
  ]
};

const takeAway = {
  id: 'take_away',
  label: 'Take away',
  op: 'sub',
  tool: 'counting_tray',
  grades: [1, 2, 3],
  teaches: 'Subtracting by showing a group of things, taking some away, and counting what is left (e.g. 8 - 3: 8 eggs, take 3 away, count 5).',
  numbersRule: 'a is at most 10 in Grade 1 and at most 20 in Grades 2-3; b is from 1 up to a.',
  example: { a: 8, b: 3 },
  isValid: (n, grade) => range(n?.a, 1, isG1(grade) ? 10 : 20) && range(n?.b, 1, n?.a ?? 0),
  answer: (n) => n.a - n.b,
  steps: (n) => [
    { from: 0, to: n.a, size: n.a },
    { from: n.a, to: n.a - n.b, size: n.b }
  ]
};

/** count_on starts at the bigger number and hops on the smaller one. */
const countOn = {
  id: 'count_on',
  label: 'Count on',
  op: 'add',
  tool: 'number_line',
  grades: [1, 2, 3],
  teaches: 'Adding a small number by starting at the bigger number and hopping on one at a time on a number line (e.g. 6 + 3: start at 6, hop 7, 8, 9).',
  numbersRule: 'a is from 1; b is from 1 to 9; a + b is at most 20 in Grade 1 and at most 100 in Grades 2-3.',
  example: { a: 6, b: 3 },
  isValid: (n, grade) => range(n?.a, 1, 99) && range(n?.b, 1, 9) && n.a + n.b <= (isG1(grade) ? 20 : 100),
  answer: (n) => n.a + n.b,
  steps: (n) => hops(Math.max(n.a, n.b), 1, Math.min(n.a, n.b))
};

const countBack = {
  id: 'count_back',
  label: 'Count back',
  op: 'sub',
  tool: 'number_line',
  grades: [1, 2, 3],
  teaches: 'Subtracting a small number by hopping back one at a time on a number line (e.g. 12 - 3: start at 12, hop back 11, 10, 9).',
  numbersRule: 'b is from 1 to 9; a is from b up to 20 in Grade 1 and up to 100 in Grades 2-3.',
  example: { a: 12, b: 3 },
  isValid: (n, grade) => range(n?.b, 1, 9) && range(n?.a, n?.b ?? 1, isG1(grade) ? 20 : 100),
  answer: (n) => n.a - n.b,
  steps: (n) => hops(n.a, -1, n.b)
};

const makeTen = {
  id: 'make_ten',
  label: 'Make a ten',
  op: 'add',
  tool: 'ten_frame',
  grades: [1, 2, 3],
  teaches: 'Adding two single digits that make more than ten by filling a ten frame first, then counting the rest (e.g. 8 + 5: move 2 of the 5 to fill the ten, 3 are left, so 13).',
  numbersRule: 'a and b are each from 2 to 9 and a + b is from 11 to 18.',
  example: { a: 8, b: 5 },
  isValid: (n) => range(n?.a, 2, 9) && range(n?.b, 2, 9) && n.a + n.b >= 11 && n.a + n.b <= 18,
  answer: (n) => n.a + n.b,
  steps: (n) => [
    { from: n.a, to: 10, size: 10 - n.a },
    { from: 10, to: n.a + n.b, size: n.a + n.b - 10 }
  ]
};

const jumpForwardToTen = {
  id: 'jump_forward_to_ten',
  label: 'Jump to the next ten',
  op: 'add',
  tool: 'number_line',
  grades: [2, 3],
  teaches: 'Adding a single digit that crosses a ten by jumping forward to the next ten first on a number line (e.g. 27 + 5: forward 3 to 30, then 2 more to 32).',
  numbersRule: 'a is a 2-digit number not ending in 0; b is a single digit (2-9) bigger than the gap from a to its next ten; a + b is at most 100.',
  example: { a: 27, b: 5 },
  isValid: (n) =>
    range(n?.a, 11, 99) && n.a % 10 !== 0 && range(n?.b, 2, 9) && n.b > 10 - (n.a % 10) && n.a + n.b <= 100,
  answer: (n) => n.a + n.b,
  steps: (n) => {
    const ten = n.a + 10 - (n.a % 10);
    return [
      { from: n.a, to: ten, size: ten - n.a },
      { from: ten, to: n.a + n.b, size: n.a + n.b - ten }
    ];
  }
};

/** a + ? = b: hop up from a to the next ten, then on to b. The answer is the whole hop. */
const countUpMissing = {
  id: 'count_up_missing',
  label: 'Count up to find the missing number',
  op: 'sub',
  tool: 'number_line',
  grades: [1, 2, 3],
  teaches: 'Finding a missing number or a difference by counting up on a number line: hop from the smaller number to the next ten, then on to the bigger number (e.g. 26 + ? = 40: up 4 to 30, up 10 to 40, so 14).',
  numbersRule: 'a is the smaller number and not a multiple of 10; b is the bigger number (the total), above the next ten after a, and at most 20 in Grade 1 and at most 100 in Grades 2-3. The engine works out the missing number.',
  example: { a: 26, b: 40 },
  isValid: (n, grade) =>
    range(n?.a, 1, 99) && n.a % 10 !== 0 && range(n?.b, 1, isG1(grade) ? 20 : 100) && n.b > n.a + 10 - (n.a % 10),
  answer: (n) => n.b - n.a,
  steps: (n) => {
    const ten = n.a + 10 - (n.a % 10);
    return [
      { from: n.a, to: ten, size: ten - n.a },
      { from: ten, to: n.b, size: n.b - ten }
    ];
  }
};

const SKIP_STEPS = [2, 5, 10, 100];

/** a is the start, b the step, count the number of hops. */
const skipCount = {
  id: 'skip_count',
  label: 'Skip counting',
  op: 'skip',
  tool: 'number_line',
  grades: [1, 2, 3],
  teaches: 'Counting in equal jumps (skip counting) on a number line, e.g. in 5s: 10, 15, 20, 25.',
  numbersRule:
    'a is the start (a multiple of b, from 0); b is the jump size: 2, 5 or 10 (stay at 100 or below); 100 is also allowed in Grades 2-3 (stay at 1000 or below); count is the number of jumps, 2 to 10.',
  example: { a: 10, b: 5, count: 4 },
  isValid: (n, grade) => {
    if (!range(n?.a, 0, 1000) || !SKIP_STEPS.includes(n?.b) || !range(n?.count, 2, 10)) return false;
    if (n.b === 100 && isG1(grade)) return false;
    return n.a % n.b === 0 && n.a + n.b * n.count <= (n.b === 100 ? 1000 : 100);
  },
  answer: (n) => n.a + n.b * n.count,
  steps: (n) => Array.from({ length: n.count }, (_, i) => ({ from: n.a + n.b * i, to: n.a + n.b * (i + 1), size: n.b }))
};

const jumpBack = {
  id: jumpBackToTen.METHOD_ID,
  label: 'Jump back to a ten',
  op: 'sub',
  tool: 'number_line',
  grades: [1, 2, 3],
  teaches: 'Subtracting a single-digit number that crosses a ten, by jumping back to the ten first on a number line (e.g. 34 - 8: back 4 to 30, then 4 more to 26).',
  numbersRule: 'a is a 2-digit number not ending in 0 (11 to 19 in Grade 1); b is a single digit (2-9) bigger than the ones digit of a.',
  example: { a: 34, b: 8 },
  isValid: (n, grade) => jumpBackToTen.isValid(n) && (!isG1(grade) || n.a <= 20),
  answer: jumpBackToTen.answerOf,
  steps: jumpBackToTen.steps
};

export const METHODS = [jumpBack, countAll, takeAway, countOn, countBack, makeTen, jumpForwardToTen, countUpMissing, skipCount];

export const METHOD_BY_ID = new Map(METHODS.map((m) => [m.id, m]));
export const getMethod = (id) => METHOD_BY_ID.get(id);
export const methodsForGrade = (grade) => METHODS.filter((m) => m.grades.includes(Number(grade)));
