// POW-9.06 Law: power of a power, multiply the indices. Hand-written template module.
// answer = the straight calculation; check = the same value found by counting the copies a box at a time.
import { rat, mono, primes } from '../lib/answers.js';

const N = 'POW-9.06';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
const LETTERS = ['a', 'p', 'x', 'y', 'm', 'k'];
const span = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// Keep the wrong answers that are not the answer and not each other (at most n of them).
function take(answer, cands, n = 3) {
  const out = [];
  for (const c of cands) {
    if (!c.value || same(c.value, answer)) continue;
    if (out.some((o) => same(o.value, c.value))) continue;
    out.push(c);
    if (out.length === n) break;
  }
  return out;
}
const D = (value, mistake) => ({ value, mistake });
// base multiplied out copy by copy (an independent route to a power).
function power(base, e) { let t = 1; for (let i = 0; i < e; i++) t *= base; return t; }
// boxes of copies counted one box at a time: the copies inside the bracket, repeated (an independent route to ×).
function boxesOf(inside, outside) {
  let t = 0;
  for (let i = 0; i < outside; i++) for (let j = 0; j < inside; j++) t += 1;
  return t;
}
// Small squares and cubes for the evaluate questions.
const PLAIN = span(2, 4).flatMap((base) => span(2, 4).flatMap((inside) => span(2, 3)
  .map((outside) => ({ base, inside, outside })))).filter((x) => power(x.base, boxesOf(x.inside, x.outside)) <= 4096);

const node = {
  nodeId: N,
  steps: [S(1), S(2), S(3)],
  stepBoxes: [
    { id: S(1), text: 'Give the outside index to every part of the bracket (number and letter)', stepDown: `stay (${N})` },
    { id: S(2), text: 'For each letter, multiply its index by the outside index', stepDown: 'POW-9.04' },
    { id: S(3), text: 'For a number in the bracket, work out the number to the outside index', stepDown: 'POW-9.03' },
  ],
  // Mistake map (node level). Every wrong answer below is produced by code from the numbers.
  mistakes: {
    [M(1)]: { id: M(1), did: 'added the indices', step: S(2), reveals: ['POW-9.04'], feedback: 'For a power of a power, the indices are multiplied, not added.' },
    [M(2)]: { id: M(2), did: 'raised the inside index to the outside index', step: S(2), reveals: ['POW-9.03'], feedback: 'The indices are multiplied. They are not a power of each other.' },
    [M(3)]: { id: M(3), did: 'raised the outside index to the inside index', step: S(2), reveals: ['POW-9.03'], feedback: 'Do not raise one index to the other. The indices are multiplied.' },
    [M(4)]: { id: M(4), did: 'multiplied the indices but did not finish the answer', step: S(2), reveals: ['POW-9.03'], feedback: 'Check that every part is still in your answer. An index is a small number above its base.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-single-power`, band: 'easy', kind: 'plain', wording: 'Write as a single power',
      sample: (rng) => ({ base: rng.pick([2, 3, 5]), inside: rng.int(2, 6), outside: rng.int(2, 4) }),
      build({ base, inside, outside }) {
        const k = inside * outside;
        const ans = primes({ [base]: k });
        return {
          wording: 'Write as a single power',
          parts: [{
            prompt: `Write (${base}^${inside})^${outside} as a single power of ${base}.`,
            answer: ans, check: primes({ [base]: boxesOf(inside, outside) }),
            why: {
              [S(1)]: `The outside index repeats the whole bracket, so the base stays ${base}.`,
              [S(2)]: `Multiply the indices: ${inside} × ${outside} = ${k}.`,
              [S(3)]: `So the answer is ${base}^${k}.`,
            },
            distractors: take(ans, [
              D(primes({ [base]: inside + outside }), M(1)),
              D(primes({ [base]: inside ** outside }), M(2)),
              D(primes({ [base]: outside ** inside }), M(3)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-letters`, band: 'easy', kind: 'plain', wording: 'Simplify a power of a power',
      sample: (rng) => ({ v: rng.pick(LETTERS), inside: rng.int(2, 8), outside: rng.int(2, 6) }),
      build({ v, inside, outside }) {
        const k = inside * outside;
        const ans = mono(1, { [v]: k });
        return {
          wording: 'Simplify a power of a power',
          parts: [{
            prompt: `Simplify (${v}^${inside})^${outside}.`,
            answer: ans, check: mono(1, { [v]: boxesOf(inside, outside) }),
            why: {
              [S(1)]: `The outside index repeats the whole bracket, and the bracket holds ${inside} ${v}'s.`,
              [S(2)]: `Multiply the indices: ${inside} × ${outside} = ${k}.`,
              [S(3)]: `The base stays ${v}, so the answer is ${v}^${k}.`,
            },
            distractors: take(ans, [
              D(mono(1, { [v]: inside + outside }), M(1)),
              D(mono(1, { [v]: inside ** outside }), M(2)),
              D(mono(1, { [v]: outside ** inside }), M(3)),
              D(mono(k), M(4)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-express-one-index`, band: 'easy', kind: 'plain', wording: 'Express with one index',
      sample: (rng) => ({ v: rng.pick(LETTERS), inside: rng.int(2, 12), outside: rng.pick([2, 3]) }),
      build({ v, inside, outside }) {
        const k = inside * outside;
        const ans = mono(1, { [v]: k });
        return {
          wording: 'Express with one index',
          parts: [{
            prompt: `Express (${v}^${inside})^${outside} with one index.`,
            answer: ans, check: mono(1, { [v]: boxesOf(inside, outside) }),
            why: {
              [S(1)]: `The ${outside} outside means the bracket is written ${outside} times.`,
              [S(2)]: `Multiply the indices: ${inside} × ${outside} = ${k}.`,
              [S(3)]: `The base stays ${v}, so the answer is ${v}^${k}.`,
            },
            distractors: take(ans, [
              D(mono(1, { [v]: inside + outside }), M(1)),
              D(mono(1, { [v]: inside ** outside }), M(2)),
              D(mono(k), M(4)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-evaluate`, band: 'easy', kind: 'plain', wording: 'Evaluate a power of a power',
      sample: (rng) => ({ ...rng.pick(PLAIN) }),
      build({ base, inside, outside }) {
        const k = boxesOf(inside, outside);
        const ans = rat(power(base, k));
        return {
          wording: 'Evaluate a power of a power',
          parts: [{
            prompt: `Work out (${base}^${inside})^${outside}.`,
            answer: ans, check: rat(power(power(base, inside), outside)),
            why: {
              [S(1)]: 'Work out the bracket first, then raise that answer to the outside index.',
              [S(2)]: `${base}^${inside} = ${power(base, inside)}, and the indices give ${inside} × ${outside} = ${k}.`,
              [S(3)]: `${base}^${k} = ${power(base, k)}.`,
            },
            distractors: take(ans, [
              D(rat(power(base, inside + outside)), M(1)),
              D(rat(power(base, inside ** outside)), M(2)),
              D(rat(k), M(4)),
            ]),
          }],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-number-and-letter`, band: 'standard', kind: 'plain', wording: 'Expand and simplify',
      sample: (rng) => ({ v: rng.pick(['a', 'x', 'y']), c: rng.int(2, 5), inside: rng.int(2, 6), outside: rng.int(2, 3) }),
      build({ v, c, inside, outside }) {
        const k = inside * outside;
        const ans = mono(c ** outside, { [v]: k });
        return {
          wording: 'Expand and simplify',
          parts: [{
            prompt: `Expand and simplify (${c}${v}^${inside})^${outside}.`,
            answer: ans, check: mono(power(c, outside), { [v]: boxesOf(inside, outside) }),
            why: {
              [S(1)]: 'The outside index goes to every part of the bracket, the number and the letter.',
              [S(2)]: `The letter: ${inside} × ${outside} = ${k}, so it gives ${v}^${k}.`,
              [S(3)]: `The number: ${c}^${outside} = ${c ** outside}, so the answer is ${c ** outside}${v}^${k}.`,
            },
            distractors: take(ans, [
              D(mono(c, { [v]: inside + outside }), M(1)),
              D(mono(c, { [v]: inside ** outside }), M(2)),
              D(mono(c, { [v]: outside ** inside }), M(3)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-bracket-times-letter`, band: 'standard', kind: 'plain', wording: 'Simplify a mixed product',
      sample: (rng) => ({ v: rng.pick(['a', 'p', 'm']), inside: rng.int(2, 6), outside: rng.int(2, 4) }),
      build({ v, inside, outside }) {
        const k = inside * outside;
        const ans = mono(1, { [v]: k + 1 });
        return {
          wording: 'Simplify a mixed product',
          parts: [{
            prompt: `Simplify (${v}^${inside})^${outside} × ${v}.`,
            answer: ans, check: mono(1, { [v]: boxesOf(inside, outside) + 1 }),
            why: {
              [S(1)]: 'Do the bracket first, then multiply the two results together.',
              [S(2)]: `The bracket: ${inside} × ${outside} = ${k}, so it is ${v}^${k}.`,
              [S(3)]: `Then the multiply law: ${k} + 1 = ${k + 1}, so the answer is ${v}^${k + 1}.`,
            },
            distractors: take(ans, [
              D(mono(1, { [v]: inside + outside + 1 }), M(1)),
              D(mono(1, { [v]: k }), M(4)),
              D(mono(1, { [v]: inside ** outside + 1 }), M(2)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-find-n`, band: 'standard', kind: 'plain', wording: 'Find n in a power of a power',
      sample: (rng) => ({ v: rng.pick(['a', 'x', 'p']), inside: rng.int(2, 5), outside: rng.int(2, 6) }),
      build({ v, inside, outside }) {
        const total = inside * outside;
        const ans = rat(outside);
        return {
          wording: 'Find n in a power of a power',
          parts: [{
            prompt: `Given that (${v}^${inside})^n = ${v}^${total}, find the value of n.`,
            answer: ans, check: rat(span(1, total).filter((k) => inside * k === total)[0]),
            why: {
              [S(1)]: 'The outside index is the one we are looking for, and the indices are multiplied.',
              [S(2)]: `${inside} × n = ${total}, so n = ${total} ÷ ${inside} = ${outside}.`,
              [S(3)]: `Check: (${v}^${inside})^${outside} = ${v}^${total}. ✓`,
            },
            distractors: take(ans, [
              D(rat(inside + total), M(1)),
              D(rat(total ** inside), M(2)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-two-brackets`, band: 'standard', kind: 'plain', wording: 'Simplify two brackets',
      sample: (rng) => ({ v: rng.pick(['a', 'x', 'y']), i1: rng.int(2, 7), o1: rng.int(2, 4), i2: rng.int(2, 5), o2: rng.pick([2, 3]) }),
      build({ v, i1, o1, i2, o2 }) {
        const k = i1 * o1 + i2 * o2;
        const ans = mono(1, { [v]: k });
        return {
          wording: 'Simplify two brackets',
          parts: [{
            prompt: `Simplify (${v}^${i1})^${o1} × (${v}^${i2})^${o2}.`,
            answer: ans, check: mono(1, { [v]: boxesOf(i1, o1) + boxesOf(i2, o2) }),
            why: {
              [S(1)]: 'Each bracket gets the multiply-the-indices rule on its own.',
              [S(2)]: `First bracket: ${i1} × ${o1} = ${i1 * o1}. Second bracket: ${i2} × ${o2} = ${i2 * o2}.`,
              [S(3)]: `Then the multiply law adds them: ${i1 * o1} + ${i2 * o2} = ${k}, so the answer is ${v}^${k}.`,
            },
            distractors: take(ans, [
              D(mono(1, { [v]: i1 + o1 + i2 + o2 }), M(1)),
              D(mono(1, { [v]: i1 ** o1 + i2 ** o2 }), M(2)),
              D(mono(k), M(4)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-dish-word`, band: 'standard', kind: 'word', wording: 'Bacteria that square every hour',
      sample: (rng) => ({ base: rng.pick([2, 3, 5, 7, 11]) }),
      build({ base }) {
        const hours = 3;
        const k = 8; // squared three times: the index doubles each hour
        const ans = primes({ [base]: k });
        let doubled = 2;
        for (let h = 1; h < hours; h++) doubled += doubled; // the index doubles each hour
        return {
          wording: 'Bacteria that square every hour',
          context: 'bacteria-dish',
          parts: [{
            prompt: `Imagine a dish starts with ${base} bacteria, and the number of bacteria is squared every hour. Write the number of bacteria after ${hours} hours as a power of ${base}.`,
            answer: ans, check: primes({ [base]: doubled }),
            why: {
              [S(1)]: 'Squaring is a power of a power, so the outside index is 2 every hour.',
              [S(2)]: `The index doubles each hour: 2, then 4, then 8, so it is ${base}^${k}.`,
              [S(3)]: `Write it as a power: ${base}^${k}. Squaring ${base} once already gives ${base}^2, and squaring that gives ${base}^4.`,
            },
            distractors: take(ans, [
              D(primes({ [base]: 2 + hours }), M(1)),
              D(primes({ [base]: hours ** 2 }), M(3)),
            ]),
          }],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-expand-value`, band: 'exam', kind: 'plain', wording: 'Expand, then evaluate',
      sample: (rng) => ({ v: rng.pick(['a', 'x', 'y']), c: rng.int(2, 5), inside: rng.int(2, 3), outside: 2, at: rng.pick([2, 3]) }),
      build({ v, c, inside, outside, at }) {
        const k = inside * outside;
        const coef = c ** outside;
        const ans = mono(coef, { [v]: k });
        return {
          wording: 'Expand, then evaluate',
          parts: [
            {
              label: '(a)', marks: 2,
              prompt: `Expand and simplify (${c}${v}^${inside})^${outside}.`,
              answer: ans, check: mono(power(c, outside), { [v]: boxesOf(inside, outside) }),
              why: {
                [S(1)]: 'The outside index goes to the number and to the letter.',
                [S(2)]: `The letter: ${inside} × ${outside} = ${k}, so it gives ${v}^${k}.`,
                [S(3)]: `The number: ${c}^${outside} = ${coef}, so the answer is ${coef}${v}^${k}.`,
              },
              distractors: take(ans, [
                D(mono(c, { [v]: inside + outside }), M(1)),
                D(mono(c, { [v]: inside ** outside }), M(2)),
                D(mono(c, { [v]: outside ** inside }), M(3)),
              ]),
            },
            {
              label: '(b)', marks: 1,
              prompt: `Find the value of your answer to (a) when ${v} = ${at}.`,
              answer: rat(coef * at ** k), check: rat(coef * power(at, k)),
              why: {
                [S(1)]: `Put ${at} in place of ${v} in your answer to (a).`,
                [S(2)]: `First the power: ${at}^${k} = ${power(at, k)}.`,
                [S(3)]: `Then the number in front: ${coef} × ${power(at, k)} = ${coef * power(at, k)}.`,
              },
              distractors: take(rat(coef * at ** k), [
                D(rat(coef * at ** (inside + outside)), M(1)),
                D(rat(coef * at ** (inside ** outside)), M(2)),
                D(rat(coef * at ** (outside ** inside)), M(3)),
              ]),
            },
            {
              label: '(c)', marks: 1,
              prompt: `Work out ${at}^${k}.`,
              answer: rat(at ** k), check: rat(power(at, k)),
              why: {
                [S(1)]: `The index ${k} counts copies of ${at}.`,
                [S(2)]: `${k} came from multiplying ${inside} by ${outside}.`,
                [S(3)]: `${at}^${k} = ${power(at, k)}.`,
              },
              distractors: take(rat(at ** k), [
                D(rat(at ** (inside + outside)), M(1)),
                D(rat(at ** (inside ** outside)), M(2)),
                D(rat(k), M(4)),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-numbers`, band: 'exam', kind: 'plain', wording: 'Powers of a number, then find n',
      sample: (rng) => ({ base: rng.pick([2, 3]), inside: rng.pick([2, 3, 4]), outside: rng.pick([2, 3, 4]) }),
      build({ base, inside, outside }) {
        const k = inside * outside;
        const ans = primes({ [base]: k });
        return {
          wording: 'Powers of a number, then find n',
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Write (${base}^${inside})^${outside} as a single power of ${base}.`,
              answer: ans, check: primes({ [base]: boxesOf(inside, outside) }),
              why: {
                [S(1)]: `The bracket is a power of ${base}, so the base stays ${base}.`,
                [S(2)]: `Multiply the indices: ${inside} × ${outside} = ${k}.`,
                [S(3)]: `The answer is ${base}^${k}.`,
              },
              distractors: take(ans, [
                D(primes({ [base]: inside + outside }), M(1)),
                D(primes({ [base]: inside ** outside }), M(2)),
                D(primes({ [base]: outside ** inside }), M(3)),
              ]),
            },
            {
              label: '(b)', marks: 1,
              prompt: 'Work out the value of your answer to (a).',
              answer: rat(power(base, k)), check: rat(power(power(base, inside), outside)),
              why: {
                [S(1)]: `Your answer to (a) is a power of ${base}.`,
                [S(2)]: `${base}^${k} means ${k} copies of ${base} multiplied together.`,
                [S(3)]: `${base}^${k} = ${power(base, k)}, and the bracket agrees: ${power(base, inside)} raised to ${outside}.`,
              },
              distractors: take(rat(power(base, k)), [
                D(rat(power(base, inside + outside)), M(1)),
                D(rat(power(base, inside ** outside)), M(2)),
                D(rat(k), M(4)),
              ]),
            },
            {
              label: '(c)', marks: 1,
              prompt: `Given that (${base}^n)^${outside} = ${base}^${3 * outside}, find the value of n.`,
              answer: rat(3), check: rat(span(1, 3 * outside).filter((x) => x * outside === 3 * outside)[0]),
              why: {
                [S(1)]: 'The indices are multiplied, so n × the outside index gives the total index.',
                [S(2)]: `n × ${outside} = ${3 * outside}, so n = ${3 * outside} ÷ ${outside} = 3.`,
                [S(3)]: `Check: 3 × ${outside} = ${3 * outside}. ✓`,
              },
              distractors: take(rat(3), [
                D(rat(3 * outside + outside), M(1)),
                D(rat((3 * outside) ** outside), M(2)),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-two-jobs`, band: 'exam', kind: 'plain', wording: 'Two brackets to simplify',
      sample: (rng) => ({ v: rng.pick(['x', 'y', 'a']), c: rng.int(2, 5), i1: rng.int(2, 5), o1: rng.int(2, 4) }),
      build({ v, c, i1, o1 }) {
        const k1 = i1 * o1;
        const ans1 = mono(c ** o1, { [v]: k1 });
        const i2 = 3;
        const o2 = 2;
        const k2 = i2 * o2 + 4;
        const ans2 = mono(1, { [v]: k2 });
        return {
          wording: 'Two brackets to simplify',
          parts: [
            {
              label: '(a)', marks: 2,
              prompt: `Expand and simplify (${c}${v}^${i1})^${o1}.`,
              answer: ans1, check: mono(power(c, o1), { [v]: boxesOf(i1, o1) }),
              why: {
                [S(1)]: 'The outside index goes to the number as well as to the letter.',
                [S(2)]: `The letter: ${i1} × ${o1} = ${k1}, so it gives ${v}^${k1}.`,
                [S(3)]: `The number: ${c}^${o1} = ${c ** o1}, so the answer is ${c ** o1}${v}^${k1}.`,
              },
              distractors: take(ans1, [
                D(mono(c, { [v]: i1 + o1 }), M(1)),
                D(mono(c, { [v]: i1 ** o1 }), M(2)),
                D(mono(c, { [v]: o1 ** i1 }), M(3)),
              ]),
            },
            {
              label: '(b)', marks: 2,
              prompt: `Simplify (${v}^${i2})^${o2} × ${v}^4.`,
              answer: ans2, check: mono(1, { [v]: boxesOf(i2, o2) + 4 }),
              why: {
                [S(1)]: 'Do the bracket first, then combine the two powers of ' + v + '.',
                [S(2)]: `The bracket: ${i2} × ${o2} = ${i2 * o2}.`,
                [S(3)]: `Then the multiply law: ${i2 * o2} + 4 = ${k2}, so the answer is ${v}^${k2}.`,
              },
              distractors: take(ans2, [
                D(mono(1, { [v]: i2 + o2 + 4 }), M(1)),
                D(mono(1, { [v]: i2 ** o2 + 4 }), M(2)),
                D(mono(k2), M(4)),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-tile-word`, band: 'exam', kind: 'word', wording: 'Two square tiles',
      sample: (rng) => ({ base: rng.pick([2, 3, 5]), inside: rng.pick([2, 3, 4]) }),
      build({ base, inside }) {
        const first = 2 * inside;        // (base^inside)^2
        const second = 4 * inside;       // the second tile's side is the first tile's area
        const ansA = primes({ [base]: first });
        const ansB = primes({ [base]: second });
        return {
          wording: 'Two square tiles',
          context: 'two-tiles',
          stem: `A square tile has sides of ${base}^${inside} cm. For a second square tile, the side in cm is the same number as the first area in cm^2.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Write the area of the first tile as a power of ${base}.`,
              answer: ansA, check: primes({ [base]: boxesOf(inside, 2) }),
              why: {
                [S(1)]: `The area of a square is side × side, so the bracket is (${base}^${inside})^2.`,
                [S(2)]: `Multiply the indices: ${inside} × 2 = ${first}.`,
                [S(3)]: `The base stays ${base}, so the area is ${base}^${first} cm^2.`,
              },
              distractors: take(ansA, [
                D(primes({ [base]: inside + 2 }), M(1)),
                D(primes({ [base]: 2 ** inside }), M(2)),
              ]),
            },
            {
              label: '(b)', marks: 2,
              prompt: `Write the area of the second tile as a power of ${base}.`,
              answer: ansB, check: primes({ [base]: boxesOf(2 * inside, 2) }),
              why: {
                [S(1)]: `The side of the second tile is ${base}^${first}, so its area is (${base}^${first})^2.`,
                [S(2)]: `Multiply the indices: ${first} × 2 = ${second}.`,
                [S(3)]: `The area of the second tile is ${base}^${second} cm^2.`,
              },
              distractors: take(ansB, [
                D(primes({ [base]: first + 2 }), M(1)),
                D(primes({ [base]: first ** 2 }), M(2)),
                D(primes({ [base]: second - inside }), M(4)),
              ]),
            },
          ],
        };
      },
    },
  ],
};

export default node;
