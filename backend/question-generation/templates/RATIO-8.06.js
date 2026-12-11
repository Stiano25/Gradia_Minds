// RATIO-8.06 Increase or decrease a quantity in a given ratio.
// The ratio is new : old, so the multiplier is new/old and the new amount = quantity x new/old.
// answer = (qty / old) x new (one-part method);  check = (qty x new) / old (fraction of the quantity).
// Hand-written (no `pending` flag), so concept-brain/lessons/build-modules.js skips it.
import { rat } from '../lib/answers.js';
import { gcd, divisors, money, take, whys } from '../lib/ratioq.js';

const N = 'RATIO-8.06';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
const NUM = 'Type the number only.';

// The old amount is a x b x m, so every wrong answer of the mistake map comes out whole:
// new is a x a x m, the flipped fraction gives b x b x m and qty / b is a x m.
function changeSample(rng, aLo, aHi, bLo, bHi, mLo, mHi, dir = 'any', gap = 99) {
  for (;;) {
    const a = rng.int(aLo, aHi), b = rng.int(bLo, bHi);
    if (a === b || gcd(a, b) !== 1) continue;
    if (Math.abs(a - b) > gap) continue;
    if (dir === 'up' && a < b) continue;
    if (dir === 'down' && a > b) continue;
    const m = rng.int(mLo, mHi);
    return { a, b, qty: a * b * m };
  }
}

// Two changes in a row: the second ratio is chosen so that the first answer divides by its old number.
function chainSample(rng, aLo, aHi, bLo, bHi, mLo, mHi, dir = 'up', gap = 99) {
  for (;;) {
    const first = changeSample(rng, aLo, aHi, bLo, bHi, mLo, mHi, dir, gap);
    const done = (first.qty / first.b) * first.a;
    const ds = divisors(done).filter((d) => d >= 3 && d <= 12);
    if (!ds.length) continue;
    const d = rng.pick(ds);
    const c = rng.int(2, d - 1);
    if (d === c || gcd(c, d) !== 1) continue;
    return { first, second: { a: c, b: d } };
  }
}

// The new amount for `a` : `b` with the wrong answers of the mistake map and the four why lines.
function changeKit(qty, a, b) {
  const next = (qty / b) * a;
  const up = next > qty;
  const change = Math.abs(next - qty);
  const shared = (qty * a) / (a + b);
  const all = [
    { value: rat((qty / a) * b), mistake: M(1) }, // flipped the fraction
    Number.isInteger(shared) && shared > 0 ? { value: rat(shared), mistake: M(2) } : null, // shared it out
    { value: rat(qty * a), mistake: M(3) }, // multiplied by the new number only
    { value: rat(qty / b), mistake: M(4) }, // divided by the old number only
    { value: rat(change), mistake: M(5) }, // gave the change, not the new amount
  ];
  // Start the list at a different mistake each time, so every mistake of the map is used by some question.
  const k = (qty + a + b) % all.length;
  const cands = [...all.slice(k), ...all.slice(0, k)];
  return {
    answer: rat(next),
    check: rat(qty * a, b),
    distractors: take(rat(next), cands),
    why: whys(N, {
      s1: `You read the ratio as new : old, so new = ${a} and old = ${b}.`,
      s2: `You wrote the multiplier as the fraction ${a}/${b}.`,
      s3: `You multiplied ${qty} by ${a}/${b}: ${qty} ÷ ${b} = ${qty / b}, then ${qty / b} × ${a} = ${next}.`,
      s4: `You checked that ${up ? `${next} is bigger than ${qty}` : `${next} is smaller than ${qty}`}, and ${next} ÷ ${qty} = ${a}/${b}.`,
    }),
  };
}
export default {
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'flipped the fraction, multiplying by old/new',
      step: S(2),
      reveals: [N],
      feedback: 'It says increase. Is the answer bigger than the old amount? Put the new number on top of the fraction.',
    },
    [M(2)]: {
      id: M(2),
      did: 'shared the amount out in the ratio and took the first share',
      step: S(1),
      reveals: ['RATIO-8.05'],
      feedback: 'Here the ratio compares new with old. The amount is not being shared out between people.',
    },
    [M(3)]: {
      id: M(3),
      did: 'multiplied by the new number and forgot to divide by the old one',
      step: S(3),
      reveals: [N],
      feedback: 'New/old means divide by the old number and multiply by the new one. Is that a sensible size for the answer?',
    },
    [M(4)]: {
      id: M(4),
      did: 'divided by the old number and forgot to multiply by the new one',
      step: S(3),
      reveals: ['FRAC-7.04'],
      feedback: 'That is only one part. The new amount has as many parts as the first number of the ratio.',
    },
    [M(5)]: {
      id: M(5),
      did: 'gave the increase or the reduction instead of the new amount',
      step: S(4),
      reveals: [N],
      feedback: 'The question asks for the new amount after the change, not the size of the change.',
    },
  },
  templates: [
    // ---------------- easy ----------------
    {
      id: `${N}/t-easy-increase`,
      band: 'easy',
      kind: 'word',
      wording: 'Increase in a ratio',
      sample: (rng) => changeSample(rng, 3, 5, 2, 4, 4, 9, 'up'),
      build({ qty, a, b }) {
        return {
          wording: 'Increase in a ratio',
          context: 'plain-increase',
          stem: `Increase ${qty} in the ratio ${a} : ${b}.`,
          parts: [{ prompt: `What is the new amount? ${NUM}`, ...changeKit(qty, a, b) }],
        };
      },
    },
    {
      id: `${N}/t-easy-decrease`,
      band: 'easy',
      kind: 'word',
      wording: 'Decrease in a ratio',
      sample: (rng) => changeSample(rng, 2, 4, 3, 5, 3, 8, 'down'),
      build({ qty, a, b }) {
        return {
          wording: 'Decrease in a ratio',
          context: 'plain-decrease',
          stem: `Decrease ${qty} in the ratio ${a} : ${b}.`,
          parts: [{ prompt: `What is the new amount? ${NUM}`, ...changeKit(qty, a, b) }],
        };
      },
    },
    {
      id: `${N}/t-easy-bags`,
      band: 'easy',
      kind: 'word',
      wording: 'Harvest after a good season',
      sample: (rng) => changeSample(rng, 3, 5, 2, 3, 4, 9, 'up', 2),
      build({ qty, a, b }) {
        return {
          wording: 'Harvest after a good season',
          context: 'maize-harvest-two-seasons',
          stem: `Imagine a farmer harvested ${qty} bags of maize last year. This year the harvest increases in the ratio ${a} : ${b}.`,
          parts: [{ prompt: `How many bags did the farmer harvest this year? ${NUM}`, ...changeKit(qty, a, b) }],
        };
      },
    },
    {
      id: `${N}/t-easy-shoes`,
      band: 'easy',
      kind: 'word',
      wording: 'Price after a reduction',
      sample: (rng) => changeSample(rng, 5, 7, 8, 11, 2, 4, 'down'),
      build({ qty, a, b }) {
        return {
          wording: 'Price after a reduction',
          context: 'shoes-in-a-sale',
          stem: `Imagine a pair of shoes costs ${money(qty)}. The price is reduced in the ratio ${a} : ${b}.`,
          parts: [{ prompt: `What is the new price? ${NUM}`, ...changeKit(qty, a, b) }],
        };
      },
    },
    // ---------------- standard ----------------
    {
      id: `${N}/t-std-ratio-of`,
      band: 'standard',
      kind: 'word',
      wording: 'Ratio of new to old',
      sample: (rng) => changeSample(rng, 3, 6, 2, 5, 4, 10, 'any', 3),
      build({ qty, a, b }) {
        return {
          wording: 'Ratio of new to old',
          context: 'radio-price-two-seasons',
          stem: `Imagine a radio cost ${money(qty)}. The ratio of the new price to the old price is ${a} : ${b}.`,
          parts: [{ prompt: `Find the new price. ${NUM}`, ...changeKit(qty, a, b) }],
        };
      },
    },
    {
      id: `${N}/t-std-roll`,
      band: 'standard',
      kind: 'word',
      wording: 'School roll growing',
      sample: (rng) => changeSample(rng, 6, 9, 4, 8, 8, 20, 'up', 2),
      build({ qty, a, b }) {
        return {
          wording: 'School roll growing',
          context: 'school-roll-next-year',
          stem: `Imagine the roll of a school is ${qty} learners. It grows in the ratio ${a} : ${b}.`,
          parts: [{ prompt: `How many learners will the school have now? ${NUM}`, ...changeKit(qty, a, b) }],
        };
      },
    },
    {
      id: `${N}/t-std-photo`,
      band: 'standard',
      kind: 'word',
      wording: 'Photo enlarged',
      sample: (rng) => changeSample(rng, 3, 5, 2, 4, 2, 5, 'up', 2),
      build({ qty, a, b }) {
        return {
          wording: 'Photo enlarged',
          context: 'photo-enlarged',
          stem: `Imagine a photo is ${qty} cm wide. It is enlarged in the ratio ${a} : ${b}.`,
          parts: [{ prompt: `How wide is the new photo? ${NUM}`, ...changeKit(qty, a, b) }],
        };
      },
    },
    {
      id: `${N}/t-std-fare`,
      band: 'standard',
      kind: 'word',
      wording: 'Bus fare going up',
      sample: (rng) => changeSample(rng, 4, 6, 3, 5, 4, 10, 'up', 2),
      build({ qty, a, b }) {
        return {
          wording: 'Bus fare going up',
          context: 'bus-fare-increased',
          stem: `Imagine the fare from town to the market is ${money(qty)}. It is increased in the ratio ${a} : ${b}.`,
          parts: [{ prompt: `Find the new fare. ${NUM}`, ...changeKit(qty, a, b) }],
        };
      },
    },
    {
      id: `${N}/t-std-recipe`,
      band: 'standard',
      kind: 'word',
      wording: 'Recipe scaled up',
      sample: (rng) => changeSample(rng, 4, 6, 3, 4, 4, 10, 'up', 2),
      build({ qty, a, b }) {
        return {
          wording: 'Recipe scaled up',
          context: 'recipe-for-more-guests',
          stem: `Imagine a recipe serves ${qty} guests. It is scaled up in the ratio ${a} : ${b}.`,
          parts: [{ prompt: `How many guests will it serve now? ${NUM}`, ...changeKit(qty, a, b) }],
        };
      },
    },
    // ---------------- exam ----------------
    {
      id: `${N}/t-exam-harvest`,
      band: 'exam',
      kind: 'word',
      wording: 'Exam: harvest up, then down',
      sample: (rng) => chainSample(rng, 5, 7, 4, 6, 3, 8, 'up', 2),
      build({ first, second }) {
        const done = (first.qty / first.b) * first.a;
        return {
          wording: 'Exam: harvest up, then down',
          context: 'maize-harvest-three-seasons',
          stem: `Imagine a farmer harvested ${first.qty} bags of maize last year.`,
          parts: [
            {
              label: '(a)',
              marks: 1,
              prompt: `This year the harvest increases in the ratio ${first.a} : ${first.b}. Find the harvest this year. ${NUM}`,
              ...changeKit(first.qty, first.a, first.b),
            },
            {
              label: '(b)',
              marks: 2,
              prompt: `Next year the harvest in (a) decreases in the ratio ${second.a} : ${second.b}. Find the harvest next year. ${NUM}`,
              ...changeKit(done, second.a, second.b),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-phone`,
      band: 'exam',
      kind: 'word',
      wording: 'Exam: price cut twice',
      sample: (rng) => chainSample(rng, 2, 4, 5, 7, 300, 600, 'down', 3),
      build({ first, second }) {
        const done = (first.qty / first.b) * first.a;
        return {
          wording: 'Exam: price cut twice',
          context: 'phone-price-cut-twice',
          stem: `Imagine a phone costs ${money(first.qty)}.`,
          parts: [
            {
              label: '(a)',
              marks: 1,
              prompt: `The price is reduced in the ratio ${first.a} : ${first.b}. Find the new price. ${NUM}`,
              ...changeKit(first.qty, first.a, first.b),
            },
            {
              label: '(b)',
              marks: 2,
              prompt: `The price in (a) is then reduced again in the ratio ${second.a} : ${second.b}. Find the final price. ${NUM}`,
              ...changeKit(done, second.a, second.b),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-battery`,
      band: 'exam',
      kind: 'word',
      wording: 'Exam: battery pack upgraded',
      sample: (rng) => changeSample(rng, 6, 9, 3, 5, 4, 9, 'up', 3),
      build({ qty, a, b }) {
        return {
          wording: 'Exam: battery pack upgraded',
          context: 'solar-battery-upgraded',
          stem: `Imagine a solar battery pack stores ${qty} units of charge. A new pack stores the same charge increased in the ratio ${a} : ${b}.`,
          parts: [{ marks: 2, prompt: `How many units of charge does the new pack store? ${NUM}`, ...changeKit(qty, a, b) }],
        };
      },
    },
    {
      id: `${N}/t-exam-tank`,
      band: 'exam',
      kind: 'word',
      wording: 'Exam: water tank made smaller',
      sample: (rng) => changeSample(rng, 3, 5, 6, 9, 4, 9, 'down'),
      build({ qty, a, b }) {
        return {
          wording: 'Exam: water tank made smaller',
          context: 'water-tank-capacity',
          stem: `Imagine a water tank holds ${qty} litres. A smaller tank holds that amount reduced in the ratio ${a} : ${b}.`,
          parts: [{ marks: 2, prompt: `How many litres does the smaller tank hold? ${NUM}`, ...changeKit(qty, a, b) }],
        };
      },
    },

  ],
};
