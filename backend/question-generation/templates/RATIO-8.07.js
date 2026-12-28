// RATIO-8.07 Percentage change (increase and decrease).
// Change = bigger - smaller;  percentage = change / ORIGINAL x 100.
// answer = change x 100 / old;  check = (new x 100 - old x 100) / old, the multiplier route.
// Hand-written (no `pending` flag), so concept-brain/lessons/build-modules.js skips it.
import { rat, format } from '../lib/answers.js';
import { money, nf, take, whys } from '../lib/ratioq.js';

const N = 'RATIO-8.07';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
const NUM = 'Type the number only.';
const PCT = 'Type the number only, without the % sign.';
const PERCENTS = [10, 15, 20, 25, 50];
const dec = (r) => format(r, { style: 'decimal' });

// The old amount is a multiple of 20 and the percentage is one of 10, 15, 20, 25, 50,
// so the change and the answer are always whole numbers.
function pctSample(rng, oLo, oHi, ps = PERCENTS, dir = 'up') {
  const old = rng.int(oLo, oHi) * 20;
  const p = rng.pick(ps);
  const change = (old * p) / 100;
  return { old, next: dir === 'up' ? old + change : old - change, p };
}

// Two changes in a row at the same percentage: `dir2` defaults to the opposite of `dir`,
// which is what the lesson's exam question does (a rise, then a fall by the same percentage).
function pctChain(rng, oLo, oHi, ps = PERCENTS, dir = 'up', dir2 = dir === 'up' ? 'down' : 'up') {
  for (;;) {
    const { old, p, next } = pctSample(rng, oLo, oHi, ps, dir);
    const step2 = (next * p) / 100;
    const end = dir2 === 'up' ? next + step2 : next - step2;
    const overall = (Math.abs(old - end) * 100) / old;
    if (end <= 0 || !Number.isInteger(step2) || !Number.isInteger(overall)) continue;
    return { old, p, next, end, overall };
  }
}

// A percentage change from `old` to `next`, with the wrong answers of the mistake map and the why lines.
function pctKit(old, next) {
  const up = next > old;
  const change = Math.abs(next - old);
  const answer = rat(change * 100, old);
  const whole = (n) => Number.isInteger(n);
  const all = [
    whole((change * 100) / next) ? { value: rat(change * 100, next), mistake: M(1) } : null, // divided by the new value
    whole((next * 100) / old) ? { value: rat(next * 100, old), mistake: M(2) } : null, // new / old, change never taken
    { value: rat(change, old), mistake: M(3) }, // forgot to multiply by 100
    { value: rat(change), mistake: M(4) }, // wrote the change itself as the percentage
    whole((old * 100) / next) ? { value: rat(old * 100, next), mistake: M(5) } : null, // divided old by new
  ];
  const k = (old + next) % all.length;
  const cands = [...all.slice(k), ...all.slice(0, k)];
  const share = rat(change, old);
  return {
    answer,
    check: rat(Math.abs(next * 100 - old * 100), old),
    distractors: take(answer, cands),
    why: whys(N, {
      s1: `You found the change: ${Math.max(old, next)} − ${Math.min(old, next)} = ${change}.`,
      s2: `You divided the change by the original ${old}: ${change} ÷ ${old} = ${dec(share)}.`,
      s3: `You multiplied by 100: ${dec(share)} × 100 = ${dec(answer)}. The amount went ${up ? 'up, so it is a percentage increase' : 'down, so it is a percentage decrease'}.`,
    }),
  };
}
// Half-up to 1 decimal place, in tenths, from a fraction n / d of whole numbers.
const tenths = (n, d) => rat(Math.floor((n * 20 + d) / (2 * d)), 10);

// The tablet question: the old tablet (`from`) is the original value. The percentage is often not a whole
// number, so then the question asks for 1 decimal place and the answer and wrong answers are rounded.
function batteryPart(from, to) {
  const change = from - to;
  const exact = rat(change * 100, from);
  const ask = `Find the percentage decrease in the battery life.`;
  if (exact.d === 1) return { prompt: `${ask} ${PCT}`, ...pctKit(from, to) };
  const kit = pctKit(from, to);
  const answer = tenths(change * 100, from);
  const cands = [
    { value: rat(change * 100, to), mistake: M(1) }, // divided by the new value
    { value: tenths(to * 100, from), mistake: M(2) }, // new / old, change never taken
    { value: tenths(change, from), mistake: M(3) }, // forgot to multiply by 100
    { value: rat(change), mistake: M(4) }, // wrote the change itself as the percentage
    { value: tenths(from * 100, to), mistake: M(5) }, // divided old by new
  ].filter((c) => c.value.d === 1 || c.value.d === 2 || c.value.d === 5 || c.value.d === 10);
  const share = (change / from).toFixed(4);
  const pct = ((change * 100) / from).toFixed(2);
  return {
    prompt: `${ask} Give your answer to 1 decimal place. ${PCT}`,
    round: { places: 1 },
    dp: 1,
    exact: (change * 100) / from,
    answer,
    // the multiplier route: 100% less the percentage that is left
    check: rat(Math.round((100 - (to / from) * 100) * 10), 10),
    distractors: take(answer, cands),
    why: {
      ...kit.why,
      ...whys(N, {
        s2: `You divided the change by the original ${from}: ${change} ÷ ${from} = ${share}...`,
        s3: `You multiplied by 100 and got ${pct}..., which is ${dec(answer)} to 1 decimal place. It is a decrease.`,
      }),
    },
  };
}

export default {
  nodeId: N,
  displayStyle: 'decimal',
  steps: [S(1), S(2), S(3)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'divided the change by the new value instead of the original',
      step: S(2),
      reveals: [N],
      feedback: 'Which number did the amount start at? The percentage compares the change with the original, so divide by that.',
    },
    [M(2)]: {
      id: M(2),
      did: 'divided the new value by the old one and never took the change',
      step: S(1),
      reveals: [N],
      feedback: 'That is the whole new amount as a percentage of the old one. The percentage change is only how far this is from one hundred per cent.',
    },
    [M(3)]: {
      id: M(3),
      did: 'forgot to multiply by 100',
      step: S(3),
      reveals: ['RATIO-R.01'],
      feedback: 'A percentage is out of a hundred. Multiply your fraction by one hundred.',
    },
    [M(4)]: {
      id: M(4),
      did: 'wrote the change itself as the percentage',
      step: S(2),
      reveals: ['RATIO-R.01'],
      feedback: 'That is the size of the change, not a percentage. Compare the change with the original first, then multiply by one hundred.',
    },
    [M(5)]: {
      id: M(5),
      did: 'divided the original by the new value',
      step: S(2),
      reveals: [N],
      feedback: 'The change is small compared with the amount you started from, so the original goes underneath.',
    },
  },
  templates: [
    // ---------------- easy ----------------
    {
      id: `${N}/t-easy-rice`,
      band: 'easy',
      kind: 'word',
      wording: 'Percentage increase in a price',
      sample: (rng) => pctSample(rng, 10, 40, [20, 25, 50], 'up'),
      build({ old, next }) {
        return {
          wording: 'Percentage increase in a price',
          context: 'rice-price-up',
          stem: `Imagine the price of a bag of rice goes from ${money(old)} to ${money(next)}.`,
          parts: [{ prompt: `Find the percentage increase. ${PCT}`, ...pctKit(old, next) }],
        };
      },
    },
    {
      id: `${N}/t-easy-enrol`,
      band: 'easy',
      kind: 'word',
      wording: 'Percentage decrease in enrolment',
      sample: (rng) => pctSample(rng, 20, 25, [15], 'down'),
      build({ old, next }) {
        return {
          wording: 'Percentage decrease in enrolment',
          context: 'school-enrolment-falling',
          stem: `The number of learners in a school falls from ${old} to ${next}.`,
          parts: [{ prompt: `Find the percentage decrease. ${PCT}`, ...pctKit(old, next) }],
        };
      },
    },
    {
      id: `${N}/t-easy-mass`,
      band: 'easy',
      kind: 'word',
      wording: 'Percentage decrease in mass',
      sample: (rng) => pctSample(rng, 3, 6, [25], 'down'),
      build({ old, next }) {
        return {
          wording: 'Percentage decrease in mass',
          context: 'maize-drying',
          stem: `Imagine a sack of maize has a mass of ${old} kg. After drying it has a mass of ${next} kg.`,
          parts: [{ prompt: `Find the percentage decrease in the mass. ${PCT}`, ...pctKit(old, next) }],
        };
      },
    },
    {
      id: `${N}/t-easy-fare`,
      band: 'easy',
      kind: 'word',
      wording: 'Percentage rise in a fare',
      sample: (rng) => pctSample(rng, 12, 20, [20], 'up'),
      build({ old, next }) {
        return {
          wording: 'Percentage rise in a fare',
          context: 'bus-fare-rising',
          stem: `Imagine the fare from town to the market goes from ${money(old)} to ${money(next)}.`,
          parts: [{ prompt: `By what percentage did the fare rise? ${PCT}`, ...pctKit(old, next) }],
        };
      },
    },
    // ---------------- standard ----------------
    {
      id: `${N}/t-std-discount`,
      band: 'standard',
      kind: 'word',
      wording: 'Percentage discount',
      sample: (rng) => pctSample(rng, 400, 700, [15, 20], 'down'),
      build({ old, next }) {
        return {
          wording: 'Percentage discount',
          context: 'phone-in-a-shop',
          stem: `Imagine a phone has a marked price of ${money(old)}. It is sold at ${money(next)}.`,
          parts: [{ prompt: `Find the percentage discount. ${PCT}`, ...pctKit(old, next) }],
        };
      },
    },
    {
      id: `${N}/t-std-shirt`,
      band: 'standard',
      kind: 'word',
      wording: 'Sale price of a shirt',
      sample: (rng) => pctSample(rng, 40, 90, [10, 20, 25], 'down'),
      build({ old, next }) {
        return {
          wording: 'Sale price of a shirt',
          context: 'shirt-in-a-sale',
          stem: `Imagine a shirt goes from ${money(old)} to ${money(next)} in a sale.`,
          parts: [{ prompt: `Find the percentage decrease in the price. ${PCT}`, ...pctKit(old, next) }],
        };
      },
    },
    {
      id: `${N}/t-std-town`,
      band: 'standard',
      kind: 'word',
      wording: 'Population of a town',
      sample: (rng) => pctSample(rng, 100, 300, [10, 15, 20], 'up'),
      build({ old, next }) {
        return {
          wording: 'Population of a town',
          context: 'town-population-growing',
          stem: `Imagine the number of people in a town rises from ${nf(old)} to ${nf(next)}.`,
          parts: [{ prompt: `Find the percentage increase in the population. ${PCT}`, ...pctKit(old, next) }],
        };
      },
    },
    {
      id: `${N}/t-std-battery`,
      band: 'standard',
      kind: 'word',
      wording: 'Battery life of a tablet',
      sample: (rng) => pctSample(rng, 30, 60, [10, 20, 25], 'up'),
      build({ old, next }) {
        return {
          wording: 'Battery life of a tablet',
          context: 'tablet-battery-life',
          stem: `Imagine a new tablet lasts ${old} minutes on one charge, where the old tablet lasted ${next} minutes.`,
          parts: [batteryPart(next, old)],
        };
      },
    },
    {
      id: `${N}/t-std-season`,
      band: 'standard',
      kind: 'word',
      wording: 'Maize price between seasons',
      sample: (rng) => pctSample(rng, 100, 160, [20, 25], 'down'),
      build({ old, next }) {
        return {
          wording: 'Maize price between seasons',
          context: 'maize-price-after-harvest',
          stem: `Imagine a sack of maize costs ${money(old)} in the dry season and ${money(next)} after the harvest.`,
          parts: [{ prompt: `Find the percentage decrease in the price. ${PCT}`, ...pctKit(old, next) }],
        };
      },
    },
    // ---------------- exam ----------------
    {
      id: `${N}/t-exam-maize`,
      band: 'exam',
      kind: 'word',
      wording: 'Exam: price rise then fall',
      sample: (rng) => pctChain(rng, 100, 160, [20, 25], 'up'),
      build({ old, next, end }) {
        return {
          wording: 'Exam: price rise then fall',
          context: 'maize-price-rise-and-fall',
          stem: `Imagine the price of a sack of maize rises from ${money(old)} to ${money(next)}.`,
          parts: [
            { label: '(a)', marks: 1, prompt: `Find the percentage increase. ${PCT}`, ...pctKit(old, next) },
            {
              label: '(b)',
              marks: 2,
              prompt: `Next month the price falls from ${money(next)} to ${money(end)}. Find the percentage decrease. ${PCT}`,
              ...pctKit(next, end),
            },
            {
              label: '(c)',
              marks: 2,
              prompt: `Find the overall percentage decrease from ${money(old)} to ${money(end)}. ${PCT}`,
              ...pctKit(old, end),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-phone`,
      band: 'exam',
      kind: 'word',
      wording: 'Exam: two discounts in a row',
      sample: (rng) => pctChain(rng, 300, 700, [10, 20, 25], 'down', 'down'),
      build({ old, next, end }) {
        return {
          wording: 'Exam: two discounts in a row',
          context: 'phone-discounted-twice',
          stem: `Imagine a phone with a marked price of ${money(old)} is first sold for ${money(next)} and later for ${money(end)}.`,
          parts: [
            { label: '(a)', marks: 1, prompt: `Find the first percentage discount. ${PCT}`, ...pctKit(old, next) },
            { label: '(b)', marks: 2, prompt: `Find the second percentage discount, from ${money(next)} to ${money(end)}. ${PCT}`, ...pctKit(next, end) },
            { label: '(c)', marks: 2, prompt: `Find the overall percentage decrease from ${money(old)} to ${money(end)}. ${PCT}`, ...pctKit(old, end) },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-two-stories`,
      band: 'exam',
      kind: 'word',
      wording: 'Exam: a town and a school',
      sample: (rng) => ({ a: pctSample(rng, 100, 200, [10, 15, 20], 'up'), b: pctSample(rng, 20, 40, [15, 20, 25], 'down') }),
      build({ a, b }) {
        return {
          wording: 'Exam: a town and a school',
          context: 'town-and-school-changes',
          stem: `Imagine the number of people in a town rises from ${nf(a.old)} to ${nf(a.next)}, and the roll of a school falls from ${b.old} learners to ${b.next} learners.`,
          parts: [
            { label: '(a)', marks: 2, prompt: `Find the percentage increase in the population of the town. ${PCT}`, ...pctKit(a.old, a.next) },
            { label: '(b)', marks: 2, prompt: `Find the percentage decrease in the roll of the school. ${PCT}`, ...pctKit(b.old, b.next) },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-trader`,
      band: 'exam',
      kind: 'word',
      wording: 'Exam: a profit and a loss',
      sample: (rng) => {
        const buy = rng.int(50, 200) * 20;
        const p = rng.pick([10, 20, 25]);
        const l = rng.pick([10, 15, 20]);
        return { buy, sold: buy + (buy * p) / 100, sold2: buy - (buy * l) / 100 };
      },
      build({ buy, sold, sold2 }) {
        return {
          wording: 'Exam: a profit and a loss',
          context: 'radio-bought-and-sold',
          stem: `Imagine a trader buys a radio for ${money(buy)}. He sells it for ${money(sold)}. He buys an identical radio at the same price and sells it for ${money(sold2)}.`,
          parts: [
            { label: '(a)', marks: 2, prompt: `Find the percentage profit on the first radio. ${PCT}`, ...pctKit(buy, sold) },
            { label: '(b)', marks: 2, prompt: `Find the percentage loss on the second radio. ${PCT}`, ...pctKit(buy, sold2) },
          ],
        };
      },
    },

  ],
};
