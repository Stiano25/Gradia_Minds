// POW-9.03 Write repeated multiplication as a power. Template module written from concept-brain/lessons/POW-9.03.md.
// answer = base and count of the repeated factor; check = count the factors one by one, or multiply them out.
// Mistakes m1-m4 are the lesson's mistake map; m5-m7 are extra slips that only the standard and exam parts can produce.
import { rat, mono, primes, equal } from '../lib/answers.js';

const N = 'POW-9.03';
const M = (n) => `${N}/m${n}`;

const wrongs = (answer, list, max = 4) => {
  const out = [];
  for (const [value, mistake] of list) {
    if (equal(value, answer) || out.some((d) => equal(d.value, value))) continue;
    out.push({ value, mistake });
  }
  return out.slice(0, max);
};
const chain = (b, k) => Array.from({ length: k }, () => b).join(' × ');
const countOf = (factors, b) => factors.filter((x) => x === b).length; // count the repeated factor one by one
const multiply = (factors) => factors.reduce((v, x) => v * x, 1);
const repeat = (b, k) => Array.from({ length: k }, () => b);
// Number-filled why lines for the three steps, from the numbers in the question.
const whyOne = (b, k) => ({
  [`${N}/s1`]: `The factor that repeats is ${b}, so the base is ${b}.`,
  [`${N}/s2`]: `You counted ${k} of the ${b}s, so the index is ${k}.`,
  [`${N}/s3`]: `You wrote ${k} of the ${b}s as ${b}^${k}.`,
});
const whyValue = (b, k) => ({
  [`${N}/s2`]: `The index ${k} says to use ${k} of the ${b}s.`,
  [`${N}/s3`]: `You multiplied ${k} of the ${b}s: ${b}^${k} = ${b ** k}.`,
});
const whyTwo = (b1, i, b2, j) => ({
  [`${N}/s1`]: `The factors that repeat are ${b1} and ${b2}.`,
  [`${N}/s2`]: `You counted ${i} of the ${b1}s and ${j} of the ${b2}s.`,
  [`${N}/s3`]: `You wrote each number as its own power: ${b1}^${i} × ${b2}^${j}.`,
});
const whyTwoValue = (b1, i, b2, j) => ({
  [`${N}/s2`]: `You counted ${i} of the ${b1}s and ${j} of the ${b2}s.`,
  [`${N}/s3`]: `You worked out the powers, then multiplied: ${b1}^${i} × ${b2}^${j} = ${b1 ** i * b2 ** j}.`,
});
const whyLetters = (u, i, w, j) => ({
  [`${N}/s1`]: `The letters that repeat are ${u} and ${w}.`,
  [`${N}/s2`]: `You counted ${i} ${u}'s and ${j} ${w}'s.`,
  [`${N}/s3`]: `You wrote each letter as its own power: ${u}^${i} × ${w}^${j}.`,
});
const whyLettersValue = (u, i, w, j, vu, vw) => ({
  [`${N}/s2`]: `You kept ${i} ${u}'s and ${j} ${w}'s.`,
  [`${N}/s3`]: `You put the numbers in: ${vu}^${i} × ${vw}^${j} = ${vu ** i * vw ** j}.`,
});
const whyNext = (b, k) => ({
  [`${N}/s2`]: `You counted one more ${b}, so the index is ${k + 1}.`,
  [`${N}/s3`]: `You multiplied by ${b}: ${b ** k} × ${b} = ${b ** (k + 1)}.`,
});

// Wrong powers for "b repeated k times".
const powerWrongs = (b, k) => wrongs(primes({ [b]: k }), [
  [primes({ [b * k]: 1 }), M(1)],                  // base times count
  [primes({ [k]: b }), M(2)],                      // swapped base and index
  [primes({ [b]: k - 1 }), M(3)],                  // counted the signs
  [primes({ [Number(`${b}${k}`)]: 1 }), M(4)],     // side by side
]);
// Wrong values for b^k.
const valueWrongs = (b, k) => wrongs(rat(b ** k), [
  [rat(b * k), M(1)],
  [rat(k ** b), M(2)],
  [rat(b ** (k - 1)), M(3)],
  [rat(Number(`${b}${k}`)), M(4)],
]);

const BASES = [2, 3, 4, 5, 6, 7, 8, 9];
const TENS = [10, 11, 12, 20, 30];
const SMALL_VALUES = [2, 3, 4, 5].flatMap((b) => [2, 3, 4].map((k) => ({ b, k })));
const BIG_VALUES = [2, 3, 4, 5, 6, 10].flatMap((b) => [3, 4, 5, 6].map((k) => ({ b, k }))).filter((x) => x.b ** x.k <= 10000 && x.b ** x.k > 40);
const BASE_PAIRS = [[2, 3], [2, 5], [2, 7], [3, 5], [3, 7], [5, 7], [2, 10], [3, 10]];
const TWO_BASES = BASE_PAIRS.flatMap(([b1, b2]) => [2, 3, 4, 5].flatMap((i) => [2, 3, 4, 5].map((j) => ({ b1, b2, i, j }))));
const VALUE_TWO = [[2, 3], [2, 5], [3, 5]].flatMap(([b1, b2]) => [2, 3, 4].flatMap((i) => [2, 3, 4].map((j) => ({ b1, b2, i, j }))))
  .filter((x) => x.b1 ** x.i * x.b2 ** x.j <= 2500);
const LETTER_PAIRS = [['m', 'n'], ['a', 'b'], ['x', 'y'], ['p', 'q']];
const LETTER_VALUES = [['a', 'b'], ['m', 'n'], ['x', 'y'], ['p', 'q']].flatMap(([u, w]) => [2, 3].flatMap((vu) => [2, 3, 5].filter((vw) => vw !== vu)
  .flatMap((vw) => [2, 3].flatMap((i) => [2, 3, 4].map((j) => ({ u, w, vu, vw, i, j }))))))
  .filter((x) => x.vu ** x.i * x.vw ** x.j <= 1000);

// One growth question with three parts (power, value, one more step).
const growth = (id, wording, context, story, bases, ks) => ({
  id: `${N}/${id}`, band: 'exam', kind: 'word', wording,
  sample: (rng) => ({ b: rng.pick(bases), k: rng.pick(ks) }),
  build({ b, k }) {
    const fact = repeat(b, k);
    return {
      wording,
      context,
      stem: story(b, k),
      parts: [
        {
          label: '(a)', marks: 1,
          prompt: `Write ${chain(b, k)} as a power of ${b}.`,
          answer: primes({ [b]: k }), check: primes({ [b]: countOf(fact, b) }), why: whyOne(b, k),
          distractors: powerWrongs(b, k),
        },
        {
          label: '(b)', marks: 1,
          prompt: 'Work out its value.',
          answer: rat(b ** k), check: rat(multiply(fact)), why: whyValue(b, k),
          distractors: valueWrongs(b, k),
        },
        {
          label: '(c)', marks: 2,
          prompt: `The number is multiplied by ${b} one more time. Use your answer to (b) to find the new number.`,
          answer: rat(b ** (k + 1)), check: rat(multiply(fact) * b), why: whyNext(b, k),
          distractors: wrongs(rat(b ** (k + 1)), [[rat(b ** k + b), M(6)], [rat(b ** (2 * k)), M(7)], [rat(b * k), M(1)]]),
        },
      ],
    };
  },
});

export default {
  nodeId: N,
  steps: [`${N}/s1`, `${N}/s2`, `${N}/s3`],
  mistakes: {
    [M(1)]: { id: M(1), did: 'multiplied by how many there are', step: `${N}/s3`, reveals: ['POW-7.01'], feedback: 'Do not multiply by the count. The count says how many copies are multiplied together.' },
    [M(2)]: { id: M(2), did: 'put the numbers in the wrong places', step: `${N}/s3`, reveals: ['POW-9.01'], feedback: 'Check each base and its index. The base is what repeats. The index counts how many times that one appears.' },
    [M(3)]: { id: M(3), did: 'counted the × signs instead of the copies', step: `${N}/s2`, reveals: ['POW-7.01'], feedback: 'Count the copies of the base, not the × signs between them. Check that you have them all.' },
    [M(4)]: { id: M(4), did: 'wrote the base and the count side by side', step: `${N}/s3`, reveals: ['POW-9.01'], feedback: 'The index is small and raised above the base. Writing them side by side makes a different number.' },
    [M(5)]: { id: M(5), did: 'joined two different bases into one power', step: `${N}/s3`, reveals: [N], feedback: 'Different bases cannot share one power. Give each base its own power.' },
    [M(6)]: { id: M(6), did: 'added the base instead of multiplying one more time', step: `${N}/s3`, reveals: ['ROOT-multiplication-as-repeated-addition'], feedback: 'One more time means one more factor: multiply by the base, do not add it.' },
    [M(7)]: { id: M(7), did: 'doubled the index instead of adding one more factor', step: `${N}/s2`, reveals: [N], feedback: 'One more factor adds one to the index. Doubling the index adds far too many factors.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-write-power`, band: 'easy', kind: 'plain', wording: 'Write as a power',
      sample: (rng) => ({ b: rng.pick(BASES), k: rng.int(2, 6) }),
      build({ b, k }) {
        return {
          wording: 'Write as a power',
          parts: [{
            prompt: `Write ${chain(b, k)} as a power.`,
            answer: primes({ [b]: k }), check: primes({ [b]: countOf(repeat(b, k), b) }), why: whyOne(b, k),
            distractors: powerWrongs(b, k),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-index-form`, band: 'easy', kind: 'plain', wording: 'Write in index form',
      sample: (rng) => ({ b: rng.pick(TENS), k: rng.int(2, 6) }),
      build({ b, k }) {
        return {
          wording: 'Write in index form',
          parts: [{
            prompt: `Write ${chain(b, k)} in index form.`,
            answer: primes({ [b]: k }), check: primes({ [b]: countOf(repeat(b, k), b) }), why: whyOne(b, k),
            distractors: powerWrongs(b, k),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-evaluate`, band: 'easy', kind: 'plain', wording: 'Evaluate',
      sample: (rng) => ({ ...rng.pick(SMALL_VALUES) }),
      build({ b, k }) {
        return {
          wording: 'Evaluate',
          parts: [{
            prompt: `Evaluate ${b}^${k}.`,
            answer: rat(b ** k), check: rat(multiply(repeat(b, k))), why: whyValue(b, k),
            distractors: valueWrongs(b, k),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-message-word`, band: 'easy', kind: 'word', wording: 'Write using indices',
      sample: (rng) => ({ b: rng.pick([2, 3, 4]), k: rng.int(3, 6) }),
      build({ b, k }) {
        return {
          wording: 'Write using indices',
          context: 'message',
          parts: [{
            prompt: `A message is sent to ${b} people. Each of them sends it on to ${b} new people, and so on. The number of people who get it in round ${k} is ${chain(b, k)}. Write this using indices.`,
            answer: primes({ [b]: k }), check: primes({ [b]: countOf(repeat(b, k), b) }), why: whyOne(b, k),
            distractors: powerWrongs(b, k),
          }],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-two-bases`, band: 'standard', kind: 'plain', wording: 'Write as powers',
      sample: (rng) => ({ ...rng.pick(TWO_BASES) }),
      build({ b1, b2, i, j }) {
        const fact = [...repeat(b1, i), ...repeat(b2, j)];
        const answer = primes({ [b1]: i, [b2]: j });
        return {
          wording: 'Write as powers',
          parts: [{
            prompt: `Write ${fact.join(' × ')} as powers.`,
            answer, check: primes({ [b1]: countOf(fact, b1), [b2]: countOf(fact, b2) }), why: whyTwo(b1, i, b2, j),
            distractors: wrongs(answer, [
              [primes({ [b1]: j, [b2]: i }), M(2)],
              [primes({ [b1 * i]: 1, [b2 * j]: 1 }), M(1)],
              [primes({ [b1 * b2]: i + j }), M(5)],
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-write-and-value`, band: 'standard', kind: 'plain', wording: 'Write as powers, then find the value',
      sample: (rng) => ({ ...rng.pick(VALUE_TWO) }),
      build({ b1, b2, i, j }) {
        const fact = [...repeat(b1, i), ...repeat(b2, j)];
        const answer = rat(b1 ** i * b2 ** j);
        return {
          wording: 'Write as powers, then find the value',
          parts: [{
            prompt: `Write ${fact.join(' × ')} as powers, then work out the value.`,
            answer, check: rat(multiply(fact)), why: whyTwoValue(b1, i, b2, j),
            distractors: wrongs(answer, [
              [rat(b1 * i * b2 * j), M(1)],
              [rat(b1 ** j * b2 ** i), M(2)],
              [rat((b1 * b2) ** (i + j)), M(5)],
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-letters`, band: 'standard', kind: 'plain', wording: 'Write using indices',
      sample: (rng) => { const [u, w] = rng.pick(LETTER_PAIRS); return { u, w, i: rng.int(2, 5), j: rng.int(2, 5) }; },
      build({ u, w, i, j }) {
        const letters = [...repeat(u, i), ...repeat(w, j)];
        const answer = mono(1, { [u]: i, [w]: j });
        return {
          wording: 'Write using indices',
          parts: [{
            prompt: `Write ${letters.join(' × ')} using indices.`,
            answer, check: mono(1, { [u]: countOf(letters, u), [w]: countOf(letters, w) }), why: whyLetters(u, i, w, j),
            distractors: wrongs(answer, [
              [mono(1, { [u]: j, [w]: i }), M(2)],
              [mono(i * j, { [u]: 1, [w]: 1 }), M(1)],
              [mono(1, { [u]: i + j, [w]: i + j }), M(5)],
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-big-value`, band: 'standard', kind: 'plain', wording: 'Work out the value',
      sample: (rng) => ({ ...rng.pick(BIG_VALUES) }),
      build({ b, k }) {
        return {
          wording: 'Work out the value',
          parts: [{
            prompt: `Work out the value of ${b}^${k}.`,
            answer: rat(b ** k), check: rat(multiply(repeat(b, k))), why: whyValue(b, k),
            distractors: valueWrongs(b, k),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-robot-word`, band: 'standard', kind: 'word', wording: 'Find the number',
      sample: (rng) => ({ b: rng.pick([2, 3]), k: rng.int(3, 6) }),
      build({ b, k }) {
        const answer = rat(b ** k);
        return {
          wording: 'Find the number',
          context: 'robots',
          parts: [{
            prompt: `Imagine every minute each robot builds ${b - 1} new ${b === 2 ? 'robot' : 'robots'}, so the number of robots is multiplied by ${b} each minute. After ${k} minutes the number of robots is ${chain(b, k)}. How many robots is that?`,
            answer, check: rat(multiply(repeat(b, k))), why: whyValue(b, k),
            distractors: valueWrongs(b, k),
          }],
        };
      },
    },
    // ---------------- exam (4) ----------------
    growth('t-exam-bacteria-word', 'Write as a power, then use it', 'bacteria',
      (b, k) => `Imagine one bacterium doubles every minute. After ${k} minutes there are ${chain(b, k)} bacteria.`, [2], [4, 5, 6, 7, 8]),
    {
      id: `${N}/t-exam-two-bases`, band: 'exam', kind: 'plain', wording: 'Write as powers, then find the value',
      sample: (rng) => ({ ...rng.pick(VALUE_TWO) }),
      build({ b1, b2, i, j }) {
        const fact = [...repeat(b1, i), ...repeat(b2, j)];
        const value = b1 ** i * b2 ** j;
        const answer = primes({ [b1]: i, [b2]: j });
        return {
          wording: 'Write as powers, then find the value',
          stem: `Look at ${fact.join(' × ')}.`,
          parts: [
            {
              label: '(a)', marks: 2,
              prompt: 'Write it as powers.',
              answer, check: primes({ [b1]: countOf(fact, b1), [b2]: countOf(fact, b2) }), why: whyTwo(b1, i, b2, j),
              distractors: wrongs(answer, [
                [primes({ [b1]: j, [b2]: i }), M(2)],
                [primes({ [b1 * i]: 1, [b2 * j]: 1 }), M(1)],
                [primes({ [b1 * b2]: i + j }), M(5)],
              ]),
            },
            {
              label: '(b)', marks: 2,
              prompt: 'Use your answer to (a) to work out the value.',
              answer: rat(value), check: rat(multiply(fact)), why: whyTwoValue(b1, i, b2, j),
              distractors: wrongs(rat(value), [
                [rat(b1 * i * b2 * j), M(1)],
                [rat(b1 ** j * b2 ** i), M(2)],
                [rat((b1 * b2) ** (i + j)), M(5)],
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-letters`, band: 'exam', kind: 'plain', wording: 'Write using indices, then evaluate',
      sample: (rng) => ({ ...rng.pick(LETTER_VALUES) }),
      build({ u, w, vu, vw, i, j }) {
        const letters = [...repeat(u, i), ...repeat(w, j)];
        const answer = mono(1, { [u]: i, [w]: j });
        const value = vu ** i * vw ** j;
        return {
          wording: 'Write using indices, then evaluate',
          stem: `Look at ${letters.join(' × ')}.`,
          parts: [
            {
              label: '(a)', marks: 2,
              prompt: 'Write it using indices.',
              answer, check: mono(1, { [u]: countOf(letters, u), [w]: countOf(letters, w) }), why: whyLetters(u, i, w, j),
              distractors: wrongs(answer, [
                [mono(1, { [u]: j, [w]: i }), M(2)],
                [mono(i * j, { [u]: 1, [w]: 1 }), M(1)],
                [mono(1, { [u]: i + j, [w]: i + j }), M(5)],
              ]),
            },
            {
              label: '(b)', marks: 2,
              prompt: `Use your answer to (a) to find its value when ${u} = ${vu} and ${w} = ${vw}.`,
              answer: rat(value), check: rat(multiply([...repeat(vu, i), ...repeat(vw, j)])), why: whyLettersValue(u, i, w, j, vu, vw),
              distractors: wrongs(rat(value), [
                [rat(vu * i * vw * j), M(1)],
                [rat(vu ** j * vw ** i), M(2)],
                [rat((vu * vw) ** (i + j)), M(5)],
              ]),
            },
          ],
        };
      },
    },
    growth('t-exam-viral-word', 'Write using indices, then extend', 'viral-video',
      (b, k) => `A video is watched by ${b} people on day 1. Each day the number of people watching is multiplied by ${b}. The number on day ${k} is ${chain(b, k)}.`, [3, 4, 5], [2, 3, 4]),
  ],
};
