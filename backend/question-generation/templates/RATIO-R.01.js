// RATIO-R.01 Basic percentages: per cent means "out of 100".
// Write the percentage as a fraction over 100 and simplify, divide the amount by the bottom
// number, then multiply by the top number. Hand-written (no `pending` flag), so
// concept-brain/lessons/build-modules.js skips it.
import { rat } from '../lib/answers.js';
import { take, whys, money, nf } from '../lib/ratioq.js';

const N = 'RATIO-R.01';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
const NUM = 'Type the number only.';

const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
// p% written over 100 in its lowest terms: p/100 = n/d.
function low(p) {
  const k = gcd(p, 100);
  return { n: p / k, d: 100 / k };
}

// p% of the amount q. The samples keep q ÷ d whole, so every number in the story is whole.
function pctKit(p, q) {
  const { n, d } = low(p);
  const t = q / d; // the amount shared out by the bottom number
  const answer = rat(n * t);
  const all = [
    { value: rat(q * p), mistake: M(1) }, // multiplied by p and never divided by 100
    ...(q * p >= 2000 ? [{ value: rat(q * p, 1000), mistake: M(2) }] : []), // wrote p% as 0.0p
    { value: rat(t), mistake: M(3) }, // stopped after dividing by the bottom number
    ...(q % 10 === 0 ? [{ value: rat(q, 10), mistake: M(3) }] : []), // used 10% whatever the percentage was
    ...(q % 4 === 0 ? [{ value: rat(q, 4), mistake: M(3) }] : []), // used 25% whatever the percentage was
    ...(q % 2 === 0 ? [{ value: rat(q, 2), mistake: M(3) }] : []), // used 50% whatever the percentage was
    ...(q > p ? [{ value: rat(q - p), mistake: M(4) }] : []), // took the percentage number off
  ];
  const k = (p + t) % all.length;
  return {
    answer,
    check: rat(q * p, 100), // the other route: multiply by p first, then divide by 100
    distractors: take(answer, [...all.slice(k), ...all.slice(0, k)]),
    why: whys(N, {
      s1: `You wrote ${p}% as a fraction out of 100 and simplified it: ${p}/100 = ${n}/${d}.`,
      s2: `${p}% = ${n}/${d}, so divide by the bottom number: ${q} ÷ ${d} = ${t}.`,
      s3: n === 1
        ? `${q} ÷ ${d} = ${t}. You only need 1 part out of ${d}, so the answer is ${t}.`
        : `${q} ÷ ${d} = ${t}, then multiply by the top number: ${t} × ${n} = ${n * t}.`,
      s4: `You checked it the other way: ${q} × ${p} ÷ 100 = ${n * t}, a part of ${q} and smaller than the whole.`,
    }),
  };
}

// What is left of q after p% of it has gone (or the new price after a cut of p%).
function restKit(p, q) {
  const { n, d } = low(p);
  const t = q / d;
  const part = n * t; // the p% share
  const rest = q - part;
  const answer = rat(rest);
  const all = [
    { value: rat(part), mistake: M(3) }, // stopped at the p% share
    ...(q > p ? [{ value: rat(q - p), mistake: M(4) }] : []), // took the percentage number off
    ...(q * (1000 - p) % 1000 === 0 ? [{ value: rat(q * (1000 - p), 1000), mistake: M(2) }] : []), // wrote p% as 0.0p
    { value: rat(q * p), mistake: M(1) }, // multiplied by the percentage and never divided by 100
    ...(q % 2 === 0 ? [{ value: rat(q, 2), mistake: M(3) }] : []), // used 50% whatever the percentage was
    { value: rat(q - n), mistake: M(4) }, // took the top number off instead of the share
  ];
  const k = (p + rest) % all.length;
  return {
    answer,
    check: rat(q * (100 - p), 100), // the other route: the share that stays, as a percentage
    distractors: take(answer, [...all.slice(k), ...all.slice(0, k)]),
    why: whys(N, {
      s1: `You wrote ${p}% as a fraction out of 100 and simplified it: ${p}/100 = ${n}/${d}.`,
      s2: `You found the ${p}% share first: ${q} ÷ ${d} × ${n} = ${part}.`,
      s3: `You took that share away from the whole: ${q} − ${part} = ${rest}.`,
      s4: `You checked it back: ${rest} + ${part} = ${q}, the whole amount.`,
    }),
  };
}

// ---------------- samples ----------------
// p from `percents`, with the amount d × t and the answer n × t, so both are whole numbers.
function pctSample(rng, cfg) {
  const { percents, tLo, tHi } = cfg;
  for (;;) {
    const p = rng.pick(percents);
    const { n, d } = low(p);
    const t = rng.int(tLo, tHi);
    if (n * t < 2) continue; // a part of at least 2, never "1"
    return { p, t, q: d * t };
  }
}
// The same percentage on two different amounts, with two different answers.
function pairSample(rng, cfg) {
  for (;;) {
    const one = pctSample(rng, cfg);
    const two = pctSample(rng, cfg);
    if (one.t === two.t) continue;
    return { ...one, t2: two.t, q2: two.q };
  }
}
// Exam: Grade 7 learners, then a second percentage of them that is also a whole number.
function schoolSample(rng) {
  for (;;) {
    const p = rng.pick([15, 30, 35, 40, 45, 60, 65, 75, 80]);
    const { n, d } = low(p);
    const t = rng.int(20, 60);
    const grade = n * t;
    const q = d * t;
    const pb = rng.pick([10, 20, 25, 50]);
    const db = low(pb).d;
    if ((grade * pb) % 100 !== 0 || grade % db !== 0) continue;
    const walk = (grade * pb) / 100;
    if (walk < 2 || grade < 3) continue;
    const t2 = rng.int(20, 60);
    if (t2 === t) continue;
    return { p, t, q, grade, pb, walk, t2, q2: d * t2 };
  }
}


export default {
  nodeId: N,
  displayStyle: 'decimal',
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'multiplied the amount by the percentage number and never divided by a hundred',
      step: S(1),
      reveals: [N],
      feedback: 'A part cannot be bigger than the whole. Per cent means out of every hundred, so divide by a hundred as well.',
    },
    [M(2)]: {
      id: M(2),
      did: 'wrote the percentage with the decimal point in the wrong place',
      step: S(1),
      reveals: ['ROOT-decimals-to-hundredths'],
      feedback: 'Per cent means hundredths. Write the percentage over a hundred, then check where the decimal point goes.',
    },
    [M(3)]: {
      id: M(3),
      did: 'divided by the bottom number and stopped, forgetting to multiply by the top number',
      step: S(3),
      reveals: ['ROOT-fraction-of-a-quantity'],
      feedback: 'Check the share you found. Write the percentage over a hundred and simplify it. Divide by the bottom number, then multiply by the top number. Then check what the question asks for.',
    },
    [M(4)]: {
      id: M(4),
      did: 'took the percentage number away from the amount instead of taking a share of it',
      step: S(1),
      reveals: ['ROOT-fraction-of-a-quantity'],
      feedback: 'A percentage of an amount is a share of it. Do not just take the percentage number away from the amount.',
    },
  },
  templates: [

    // ---------------- easy ----------------
    {
      id: `${N}/t-easy-grade7`,
      band: 'easy',
      kind: 'word',
      wording: 'Learners in one grade',
      sample: (rng) => pctSample(rng, { percents: [10, 20, 50], tLo: 20, tHi: 60 }),
      build({ p, q }) {
        return {
          wording: 'Learners in one grade',
          context: 'learners-in-one-grade',
          stem: `A school has ${nf(q)} learners. ${p}% of them are in Grade 7.`,
          parts: [{ prompt: `How many of the learners are in Grade 7? ${NUM}`, unit: 'learners', ...pctKit(p, q) }],
        };
      },
    },
    {
      id: `${N}/t-easy-walk`,
      band: 'easy',
      kind: 'word',
      wording: 'Learners who walk to school',
      sample: (rng) => pctSample(rng, { percents: [25, 50], tLo: 20, tHi: 60 }),
      build({ p, q }) {
        return {
          wording: 'Learners who walk to school',
          context: 'learners-who-walk-to-school',
          stem: `Of the ${nf(q)} learners at a school, ${p}% walk to school.`,
          parts: [{ prompt: `How many of the learners walk to school? ${NUM}`, unit: 'learners', ...pctKit(p, q) }],
        };
      },
    },
    {
      id: `${N}/t-easy-mangoes`,
      band: 'easy',
      kind: 'word',
      wording: 'Ripe mangoes in a basket',
      sample: (rng) => pctSample(rng, { percents: [10, 20, 50], tLo: 4, tHi: 30 }),
      build({ p, q }) {
        return {
          wording: 'Ripe mangoes in a basket',
          context: 'ripe-mangoes-in-a-basket',
          stem: `A trader has ${nf(q)} mangoes in a basket. ${p}% of them are ripe.`,
          parts: [{ prompt: `How many of the mangoes are ripe? ${NUM}`, unit: 'mangoes', ...pctKit(p, q) }],
        };
      },
    },
    {
      id: `${N}/t-easy-shoes`,
      band: 'easy',
      kind: 'word',
      wording: 'A sale cut at the shoe shop',
      sample: (rng) => pctSample(rng, { percents: [10, 25, 50], tLo: 20, tHi: 120 }),
      build({ p, q }) {
        return {
          wording: 'A sale cut at the shoe shop',
          context: 'shoes-in-a-sale',
          stem: `Imagine a shop sells a pair of shoes for ${money(q)}. In a sale the price is cut by ${p}%.`,
          parts: [{ prompt: 'How many shillings is the cut? Type the number of shillings only.', unit: 'shillings', ...pctKit(p, q) }],
        };
      },
    },
    // ---------------- standard ----------------
    {
      id: `${N}/t-std-maize`,
      band: 'standard',
      kind: 'word',
      wording: 'Spoilt bags of maize in a store',
      sample: (rng) => pctSample(rng, { percents: [15, 30, 35, 45], tLo: 3, tHi: 16 }),
      build({ p, q }) {
        return {
          wording: 'Spoilt bags of maize in a store',
          context: 'spoilt-bags-of-maize',
          stem: `A store holds ${nf(q)} bags of maize. ${p}% of the bags are spoilt by rain.`,
          parts: [{ prompt: `How many bags are spoilt? ${NUM}`, unit: 'bags', ...pctKit(p, q) }],
        };
      },
    },
    {
      id: `${N}/t-std-fare`,
      band: 'standard',
      kind: 'word',
      wording: 'A school card on the matatu',
      sample: (rng) => pctSample(rng, { percents: [20, 30, 40, 60], tLo: 10, tHi: 60 }),
      build({ p, q }) {
        return {
          wording: 'A school card on the matatu',
          context: 'matatu-fare-with-a-school-card',
          stem: `Imagine a matatu charges ${money(q)} for a trip to town. A learner with a school card pays ${p}% less.`,
          parts: [{ prompt: 'How many shillings does the learner save? Type the number of shillings only.', unit: 'shillings', ...pctKit(p, q) }],
        };
      },
    },
    {
      id: `${N}/t-std-bundle`,
      band: 'standard',
      kind: 'word',
      wording: 'A mobile data bundle',
      sample: (rng) => pctSample(rng, { percents: [5, 15, 35, 45, 65], tLo: 4, tHi: 60 }),
      build({ p, q }) {
        return {
          wording: 'A mobile data bundle',
          context: 'a-mobile-data-bundle',
          stem: `A phone bundle carries ${nf(q)} MB of data. ${p}% of it is used on videos.`,
          parts: [{ prompt: `How many megabytes are used on videos? ${NUM}`, unit: 'MB', ...pctKit(p, q) }],
        };
      },
    },
    {
      id: `${N}/t-std-quiz`,
      band: 'standard',
      kind: 'word',
      wording: 'Marks in a class quiz',
      sample: (rng) => pctSample(rng, { percents: [60, 70, 75, 80, 90], tLo: 3, tHi: 15 }),
      build({ p, q }) {
        return {
          wording: 'Marks in a class quiz',
          context: 'marks-in-a-class-quiz',
          stem: `A quiz is marked out of ${nf(q)}. A learner scores ${p}% of the marks.`,
          parts: [{ prompt: `How many marks does the learner score? ${NUM}`, unit: 'marks', ...pctKit(p, q) }],
        };
      },
    },
    {
      id: `${N}/t-std-two-shops`,
      band: 'standard',
      kind: 'word',
      wording: 'The same cut on two prices',
      sample: (rng) => pairSample(rng, { percents: [20, 30, 40], tLo: 10, tHi: 80 }),
      build({ p, q, q2 }) {
        return {
          wording: 'The same cut on two prices',
          context: 'the-same-cut-on-two-prices',
          stem: `Imagine a shop cuts every price in its sale by ${p}%.`,
          parts: [
            { label: '(a)', prompt: `A jacket is marked ${money(q)}. How many shillings is cut from its price? Type the number only.`, unit: 'shillings', ...pctKit(p, q) },
            { label: '(b)', prompt: `A school bag is marked ${money(q2)}. How many shillings is cut from its price? Type the number only.`, unit: 'shillings', ...pctKit(p, q2) },
          ],
        };
      },
    },

    // ---------------- exam ----------------
    {
      id: `${N}/t-exam-school`,
      band: 'exam',
      kind: 'word',
      wording: 'Grade 7 learners in a whole school',
      sample: (rng) => schoolSample(rng),
      build({ p, q, grade, pb, t2, q2 }) {
        return {
          wording: 'Grade 7 learners in a whole school',
          context: 'grade-7-learners-in-a-whole-school',
          stem: `A school has ${nf(q)} learners. ${p}% of them are in Grade 7.`,
          parts: [
            { label: '(a)', marks: 1, prompt: `How many learners are in Grade 7? ${NUM}`, unit: 'learners', ...pctKit(p, q) },
            { label: '(b)', marks: 2, prompt: `${pb}% of the Grade 7 learners walk to school. How many Grade 7 learners walk to school? ${NUM}`, unit: 'learners', ...pctKit(pb, grade) },
            { label: '(c)', marks: 2, prompt: `Next year the school expects ${nf(q2)} learners, and ${p}% of them will be in Grade 7. How many learners will be in Grade 7 then? ${NUM}`, unit: 'learners', ...pctKit(p, q2) },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-sale`,
      band: 'exam',
      kind: 'word',
      wording: 'A radio in a sale',
      sample: (rng) => pairSample(rng, { percents: [10, 20, 25, 30, 40, 50], tLo: 20, tHi: 80 }),
      build({ p, q, q2 }) {
        return {
          wording: 'A radio in a sale',
          context: 'a-radio-in-a-sale',
          stem: `Imagine a shop sells a radio for ${money(q)}. In a sale the price is cut by ${p}%.`,
          parts: [
            { label: '(a)', marks: 1, prompt: 'How many shillings is the cut? Type the number only.', unit: 'shillings', ...pctKit(p, q) },
            { label: '(b)', marks: 2, prompt: 'What is the price of the radio in the sale? Type the number of shillings only.', unit: 'shillings', ...restKit(p, q) },
            { label: '(c)', marks: 2, prompt: `A smaller radio in the same shop is marked ${money(q2)}. At the same cut of ${p}%, what does it cost in the sale? Type the number of shillings only.`, unit: 'shillings', ...restKit(p, q2) },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-duka`,
      band: 'exam',
      kind: 'word',
      wording: 'Tins of cooking fat in a duka',
      sample: (rng) => pairSample(rng, { percents: [10, 20, 25, 30, 40, 50, 60, 70, 75], tLo: 4, tHi: 40 }),
      build({ p, q, q2 }) {
        return {
          wording: 'Tins of cooking fat in a duka',
          context: 'tins-of-cooking-fat-in-a-duka',
          stem: `A duka has ${nf(q)} tins of cooking fat. On Monday ${p}% of the tins were sold.`,
          parts: [
            { label: '(a)', marks: 1, prompt: `How many tins were sold on Monday? ${NUM}`, unit: 'tins', ...pctKit(p, q) },
            { label: '(b)', marks: 2, prompt: `How many tins were left after Monday? ${NUM}`, unit: 'tins', ...restKit(p, q) },
            { label: '(c)', marks: 2, prompt: `Next week the duka gets a new stock of ${nf(q2)} tins. ${p}% of that stock is sold. How many tins of the new stock are left? ${NUM}`, unit: 'tins', ...restKit(p, q2) },
          ],
        };
      },
    },
  ],
};

