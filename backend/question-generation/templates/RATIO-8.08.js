// RATIO-8.08 Direct proportion.
// Both quantities grow together, so find the value of ONE unit and scale it.
// answer = unit value x how many you want (or money / unit value when the count is asked);
// check  = the same scaling done as a fraction of the known pair.
// Hand-written (no `pending` flag), so concept-brain/lessons/build-modules.js skips it.
import { rat } from '../lib/answers.js';
import { divisors, money, nf, take, whys } from '../lib/ratioq.js';

const N = 'RATIO-8.08';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
const NUM = 'Type the number only.';
// `KSh 405` for money, `760 packets` for counts.
const amt = (b, v) => (b === 'KSh' ? money(v) : `${nf(v)} ${b}`);

// n1 of something cost `c1`; the one-unit value is a whole number `unit`.
// n2 is a divisor of n1^2 x unit, so the flipped-fraction answer is a whole number too.
function moreSample(rng, nLo, nHi, uLo, uHi, step = 5) {
  for (;;) {
    const n1 = rng.int(nLo, nHi);
    const unit = rng.int(uLo, uHi) * step;
    const ds = divisors(n1 * n1 * unit).filter((d) => d > n1 && d <= n1 * 4);
    if (!ds.length) continue;
    return { n1, unit, c1: n1 * unit, n2: rng.pick(ds) };
  }
}
// n1 of something cost `c1` and the money in the question is `k` times `c1`,
// so the number of items and the price of one item are both whole numbers.
function howManySample(rng, nLo, nHi, uLo, uHi, kLo, kHi, step = 5) {
  const n1 = rng.int(nLo, nHi);
  const unit = rng.int(uLo, uHi) * step;
  const c1 = n1 * unit;
  return { n1, unit, c1, pay: c1 * rng.int(kLo, kHi) };
}

// The cost of `n2` when `n1` cost `c1`: lab = { many, one, b } names the units for the why lines.
function moreKit(n1, unit, n2, lab) {
  const c1 = n1 * unit;
  const answer = rat(unit * n2);
  const all = [
    { value: rat((n1 * unit * n1) / n2), mistake: M(1) }, // flipped the fraction, as if it were indirect
    { value: rat(unit), mistake: M(2) }, // stopped at the value of one
    { value: rat(c1 + (n2 - n1)), mistake: M(3) }, // added the difference in the count
    { value: rat(c1 * n2), mistake: M(4) }, // multiplied the whole known amount
  ];
  const k = (n1 + unit + n2) % all.length;
  return {
    answer,
    check: rat(c1 * n2, n1),
    distractors: take(answer, [...all.slice(k), ...all.slice(0, k)]),
    why: whys(N, {
      s1: `You wrote the known pair side by side with its labels: ${n1} ${lab.many} ↔ ${amt(lab.b, c1)}.`,
      s2: `You divided ${nf(c1)} by ${n1}: one ${lab.one} is ${nf(c1)} ÷ ${n1} = ${amt(lab.b, unit)}.`,
      s3: `You multiplied the value of one ${lab.one} by ${n2}: ${nf(unit)} × ${n2} = ${nf(unit * n2)} ${lab.b}.`,
      s4: `You checked that ${n2} ${lab.many} is more than ${n1} ${lab.many}, so the answer is bigger than ${amt(lab.b, c1)}.`,
    }),
  };
}

// How many items `pay` buys when `n1` items cost `c1`: the count is asked, so divide by the unit value.
function howManyKit(n1, unit, pay, lab) {
  const c1 = n1 * unit;
  const answer = rat(pay, unit);
  const all = [
    { value: Number.isInteger(pay / n1) ? rat(pay, n1) : null, mistake: M(1) }, // turned the pair the wrong way round
    { value: rat(unit), mistake: M(2) }, // answered with the value of one instead of how many
    { value: pay > c1 ? rat(pay - c1) : rat(c1 - pay), mistake: M(3) }, // took the difference in the amounts
    { value: rat(c1), mistake: M(4) }, // gave the known total instead of sharing the amount
  ];
  const k = (n1 + unit + pay) % all.length;
  return {
    answer,
    check: rat(n1 * pay, c1),
    distractors: take(answer, [...all.slice(k), ...all.slice(0, k)]),
    why: whys(N, {
      s1: `You wrote the known pair side by side with its labels: ${n1} ${lab.many} ↔ ${amt(lab.b, c1)}.`,
      s2: `You divided ${nf(c1)} by ${n1}: one ${lab.one} is ${nf(c1)} ÷ ${n1} = ${amt(lab.b, unit)}.`,
      s3: `The number of ${lab.many} is asked, so you divided ${amt(lab.b, pay)} by the value of one ${lab.one}: ${nf(pay)} ÷ ${nf(unit)} = ${nf(pay / unit)} ${lab.many}.`,
      s4: `You checked that ${amt(lab.b, pay)} is more than ${amt(lab.b, c1)}, so there are more than ${n1} ${lab.many}.`,
    }),
  };
}
// The value of ONE unit on its own: the first mark of a two-way exam question.
function unitKit(n1, unit, lab) {
  const c1 = n1 * unit;
  const answer = rat(unit);
  const all = [
    { value: rat(c1 * n1), mistake: M(4) }, // multiplied the whole amount instead of dividing
    { value: rat(c1 - n1), mistake: M(3) }, // took the difference between the two numbers
  ];
  return {
    answer,
    check: rat(c1, n1),
    distractors: take(answer, all),
    why: whys(N, {
      s1: `You wrote the known pair with its labels: ${n1} ${lab.many} ↔ ${amt(lab.b, c1)}.`,
      s2: `You divided ${nf(c1)} by ${n1} to find the value of one ${lab.one}: ${nf(c1)} ÷ ${n1} = ${nf(unit)}.`,
      s4: `You checked it back: ${n1} ${lab.many} at ${nf(unit)} ${lab.b} each makes ${amt(lab.b, c1)} again.`,
    }),
  };
}
// Both ways at once: the scaled amount (n2) and the count you can get for `pay` are whole numbers.
function bothWaysSample(rng, nLo, nHi, uLo, uHi, kLo, kHi, step = 5) {
  for (;;) {
    const n1 = rng.int(nLo, nHi);
    const unit = rng.int(uLo, uHi) * step;
    const ds = divisors(n1 * n1 * unit).filter((d) => d > n1 && d <= n1 * 4);
    if (!ds.length) continue;
    const c1 = n1 * unit;
    return { n1, unit, c1, n2: rng.pick(ds), pay: c1 * rng.int(kLo, kHi) };
  }
}
export default {
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'turned the pair the wrong way round (divided by the wrong number, as if more of one meant less of the other)',
      step: S(1),
      reveals: ['RATIO-8.04'],
      feedback: 'Here both quantities grow together: more of one means more of the other, so the answer must be bigger than the known amount.',
    },
    [M(2)]: {
      id: M(2),
      did: 'stopped after finding the value of one unit',
      step: S(3),
      reveals: [N],
      feedback: 'That is the value of ONE unit, so you are not finished. For the value of several units, multiply. For how many units, divide.',
    },
    [M(3)]: {
      id: M(3),
      did: 'took the difference between the two numbers instead of scaling',
      step: S(3),
      reveals: ['RATIO-8.04'],
      feedback: 'Do not just add or take away the difference. Find the value of one unit first, then scale it.',
    },
    [M(4)]: {
      id: M(4),
      did: 'multiplied the whole known amount instead of finding one unit first',
      step: S(2),
      reveals: [N],
      feedback: 'The known amount is for several units. Find the value of one unit first.',
    },
  },
  templates: [
    // ---------------- easy ----------------
    {
      id: `${N}/t-easy-books`,
      band: 'easy',
      kind: 'word',
      wording: 'Cost of more books',
      sample: (rng) => moreSample(rng, 3, 4, 8, 18, 10),
      build({ n1, unit, c1, n2 }) {
        const lab = { many: 'books', one: 'book', b: 'KSh' };
        return {
          wording: 'Cost of more books',
          context: 'exercise-books-in-a-shop',
          stem: `Imagine ${n1} exercise books cost ${money(c1)}.`,
          parts: [{ prompt: `Find the cost of ${n2} books. ${NUM}`, ...moreKit(n1, unit, n2, lab) }],
        };
      },
    },
    {
      id: `${N}/t-easy-sugar`,
      band: 'easy',
      kind: 'word',
      wording: 'Cost of more sugar',
      sample: (rng) => moreSample(rng, 2, 6, 10, 30),
      build({ n1, unit, c1, n2 }) {
        const lab = { many: 'kg', one: 'kg', b: 'KSh' };
        return {
          wording: 'Cost of more sugar',
          context: 'sugar-on-a-scale',
          stem: `Imagine ${n1} kg of sugar cost ${money(c1)}.`,
          parts: [{ prompt: `How much do ${n2} kg cost? ${NUM}`, ...moreKit(n1, unit, n2, lab) }],
        };
      },
    },
    {
      id: `${N}/t-easy-oranges`,
      band: 'easy',
      kind: 'word',
      wording: 'How many oranges for the money',
      sample: (rng) => howManySample(rng, 5, 12, 3, 9, 2, 4),
      build({ n1, unit, c1, pay }) {
        const lab = { many: 'oranges', one: 'orange', b: 'KSh' };
        return {
          wording: 'How many oranges for the money',
          context: 'oranges-at-a-market-stall',
          stem: `Imagine ${n1} oranges cost ${money(c1)}.`,
          parts: [{ prompt: `How many oranges can you buy with ${money(pay)}? ${NUM}`, ...howManyKit(n1, unit, pay, lab) }],
        };
      },
    },
    {
      id: `${N}/t-easy-bus`,
      band: 'easy',
      kind: 'word',
      wording: 'Distance at a steady speed',
      sample: (rng) => moreSample(rng, 2, 5, 12, 40),
      build({ n1, unit, c1, n2 }) {
        const lab = { many: 'hours', one: 'hour', b: 'km' };
        return {
          wording: 'Distance at a steady speed',
          context: 'bus-on-a-journey',
          stem: `A bus travels ${c1} km in ${n1} hours at a steady speed.`,
          parts: [{ prompt: `How far does it travel in ${n2} hours? ${NUM}`, ...moreKit(n1, unit, n2, lab) }],
        };
      },
    },
    // ---------------- standard ----------------
    {
      id: `${N}/t-std-cloth`,
      band: 'standard',
      kind: 'word',
      wording: 'Cost of more cloth',
      sample: (rng) => moreSample(rng, 5, 9, 20, 60, 10),
      build({ n1, unit, c1, n2 }) {
        const lab = { many: 'metres', one: 'metre', b: 'KSh' };
        return {
          wording: 'Cost of more cloth',
          context: 'cloth-in-a-tailor-shop',
          stem: `Imagine ${n1} m of cloth cost ${money(c1)}.`,
          parts: [{ prompt: `Find the cost of ${n2} m of the same cloth. ${NUM}`, ...moreKit(n1, unit, n2, lab) }],
        };
      },
    },
    {
      id: `${N}/t-std-machine`,
      band: 'standard',
      kind: 'word',
      wording: 'Output of a machine',
      sample: (rng) => moreSample(rng, 2, 8, 6, 20),
      build({ n1, unit, c1, n2 }) {
        const lab = { many: 'minutes', one: 'minute', b: 'packets' };
        return {
          wording: 'Output of a machine',
          context: 'factory-packing-machine',
          stem: `A machine packs ${c1} packets in ${n1} minutes. It works at the same rate all the time.`,
          parts: [{ prompt: `How many packets does it pack in ${n2} minutes? ${NUM}`, ...moreKit(n1, unit, n2, lab) }],
        };
      },
    },
    {
      id: `${N}/t-std-fuel`,
      band: 'standard',
      kind: 'word',
      wording: 'Distance on more fuel',
      sample: (rng) => moreSample(rng, 4, 12, 2, 6),
      build({ n1, unit, c1, n2 }) {
        const lab = { many: 'litres', one: 'litre', b: 'km' };
        return {
          wording: 'Distance on more fuel',
          context: 'car-on-a-highway',
          stem: `A car uses ${n1} litres of petrol to travel ${c1} km. It uses petrol at the same rate throughout.`,
          parts: [{ prompt: `How far does it travel on ${n2} litres? ${NUM}`, ...moreKit(n1, unit, n2, lab) }],
        };
      },
    },
    {
      id: `${N}/t-std-pens`,
      band: 'standard',
      kind: 'word',
      wording: 'How many pens for the money',
      sample: (rng) => howManySample(rng, 5, 10, 4, 8, 2, 5),
      build({ n1, unit, c1, pay }) {
        const lab = { many: 'pens', one: 'pen', b: 'KSh' };
        return {
          wording: 'How many pens for the money',
          context: 'pens-at-a-bookshop',
          stem: `Imagine ${n1} pens cost ${money(c1)}.`,
          parts: [{ prompt: `How many pens can be bought with ${money(pay)}? ${NUM}`, ...howManyKit(n1, unit, pay, lab) }],
        };
      },
    },
    {
      id: `${N}/t-std-bar`,
      band: 'standard',
      kind: 'word',
      wording: 'Two quantities directly proportional',
      sample: (rng) => moreSample(rng, 4, 8, 4, 12, 6),
      build({ n1, unit, c1, n2 }) {
        const lab = { many: 'metres', one: 'metre', b: 'kg' };
        return {
          wording: 'Two quantities directly proportional',
          context: 'metal-bar-in-a-workshop',
          stem: `The mass of a metal bar is directly proportional to its length. A bar ${n1} m long has a mass of ${c1} kg.`,
          parts: [{ prompt: `Find the mass of a bar of the same metal that is ${n2} m long. ${NUM}`, unit: 'kg', ...moreKit(n1, unit, n2, lab) }],
        };
      },
    },
    // ---------------- exam ----------------
    {
      id: `${N}/t-exam-pump`,
      band: 'exam',
      kind: 'word',
      wording: 'A pump filling a tank',
      sample: (rng) => bothWaysSample(rng, 3, 9, 4, 12, 2, 4, 5),
      build({ n1, unit, c1, n2, pay }) {
        const lab = { many: 'minutes', one: 'minute', b: 'litres' };
        return {
          wording: 'A pump filling a tank',
          context: 'water-pump-filling-a-tank',
          stem: `A pump delivers ${c1} litres of water in ${n1} minutes. It delivers water at a steady rate.`,
          parts: [
            { label: '(a)', marks: 1, prompt: `How many litres does it deliver in one minute? ${NUM}`, unit: 'litres', ...unitKit(n1, unit, lab) },
            { label: '(b)', marks: 1, prompt: `How many litres does it deliver in ${n2} minutes? ${NUM}`, unit: 'litres', ...moreKit(n1, unit, n2, lab) },
            { label: '(c)', marks: 2, prompt: `How long does it take to deliver ${nf(pay)} litres? Give your answer in minutes. ${NUM}`, unit: 'minutes', ...howManyKit(n1, unit, pay, lab) },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-farm`,
      band: 'exam',
      kind: 'word',
      wording: 'A farmer and the size of the shamba',
      sample: (rng) => bothWaysSample(rng, 4, 8, 4, 12, 2, 4, 2),
      build({ n1, unit, c1, n2, pay }) {
        const lab = { many: 'acres', one: 'acre', b: 'bags' };
        return {
          wording: 'A farmer and the size of the shamba',
          context: 'farmer-harvesting-maize',
          stem: `A farmer harvests ${c1} bags of maize from ${n1} acres. Every acre gives the same number of bags.`,
          parts: [
            { label: '(a)', marks: 1, prompt: `How many bags does one acre give? ${NUM}`, unit: 'bags', ...unitKit(n1, unit, lab) },
            { label: '(b)', marks: 1, prompt: `How many bags will ${n2} acres give? ${NUM}`, unit: 'bags', ...moreKit(n1, unit, n2, lab) },
            { label: '(c)', marks: 2, prompt: `How many acres are needed to get ${nf(pay)} bags? ${NUM}`, unit: 'acres', ...howManyKit(n1, unit, pay, lab) },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-sugar`,
      band: 'exam',
      kind: 'word',
      wording: 'Sugar bought and sold by the kilogram',
      sample: (rng) => bothWaysSample(rng, 3, 8, 8, 24, 2, 4, 5),
      build({ n1, unit, c1, n2, pay }) {
        const lab = { many: 'kg', one: 'kg', b: 'KSh' };
        return {
          wording: 'Sugar bought and sold by the kilogram',
          context: 'sugar-in-a-shop',
          stem: `Imagine ${n1} kg of sugar cost ${money(c1)} at a shop. Every kilogram is sold at the same price.`,
          parts: [
            { label: '(a)', marks: 1, prompt: `Find the cost of one kilogram. ${NUM}`, unit: 'KSh', ...unitKit(n1, unit, lab) },
            { label: '(b)', marks: 1, prompt: `Find the cost of ${n2} kg. ${NUM}`, unit: 'KSh', ...moreKit(n1, unit, n2, lab) },
            { label: '(c)', marks: 2, prompt: `How many kilograms can a customer buy with ${money(pay)}? ${NUM}`, unit: 'kg', ...howManyKit(n1, unit, pay, lab) },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-matatu`,
      band: 'exam',
      kind: 'word',
      wording: 'A matatu and its fuel',
      sample: (rng) => bothWaysSample(rng, 4, 12, 2, 6, 2, 4, 5),
      build({ n1, unit, c1, n2, pay }) {
        const lab = { many: 'litres', one: 'litre', b: 'km' };
        return {
          wording: 'A matatu and its fuel',
          context: 'matatu-using-diesel',
          stem: `A matatu travels ${c1} km on ${n1} litres of diesel. It uses diesel at the same rate on every trip.`,
          parts: [
            { label: '(a)', marks: 1, prompt: `How far does it travel on one litre? ${NUM}`, unit: 'km', ...unitKit(n1, unit, lab) },
            { label: '(b)', marks: 1, prompt: `How far does it travel on ${n2} litres? ${NUM}`, unit: 'km', ...moreKit(n1, unit, n2, lab) },
            { label: '(c)', marks: 2, prompt: `How many litres does it use to travel ${nf(pay)} km? ${NUM}`, unit: 'litres', ...howManyKit(n1, unit, pay, lab) },
          ],
        };
      },
    },
  ],
};
