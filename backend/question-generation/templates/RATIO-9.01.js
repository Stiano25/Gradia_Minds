// RATIO-9.01 Compound proportion by the ratio method.
// Two (or more) quantities change at once. Each one gets its OWN factor: direct is
// new / old, indirect is old / new. Multiply the starting value by every factor.
// Hand-written (no `pending` flag), so concept-brain/lessons/build-modules.js skips it.
import { rat } from '../lib/answers.js';
import { take, whys } from '../lib/ratioq.js';

const N = 'RATIO-9.01';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
const NUM = 'Type the number only.';

// One quantity changes from `from` to `to`, the other stays put.
function single(s, from, to, dir) {
  return dir === 'direct' ? (s * to) / from : (s * from) / to;
}
// Pick two changing quantities plus a starting value that keeps EVERY answer a whole number.
// cfg = { sLo, sHi, aLo, aHi, bLo, bHi, dirA, dirB, aStep, bStep, needSteps }
function compoundSample(rng, cfg) {
  const { sLo, sHi, aLo, aHi, bLo, bHi, dirA, dirB, aStep = 1, bStep = 1, needSteps = false, whole = false } = cfg;
  for (;;) {
    const a1 = rng.int(aLo, aHi) * aStep;
    const a2 = rng.int(aLo, aHi) * aStep;
    const b1 = rng.int(bLo, bHi) * bStep;
    const b2 = rng.int(bLo, bHi) * bStep;
    if (a1 === a2 || b1 === b2) continue;
    const fA = dirA === 'direct' ? [a2, a1] : [a1, a2];
    const fB = dirB === 'direct' ? [b2, b1] : [b1, b2];
    const num = fA[0] * fB[0];
    const den = fA[1] * fB[1];
    const ss = [];
    for (let s = sLo; s <= sHi; s++) {
      if ((s * num) % den !== 0) continue;
      if (whole && s % (a1 * b1) !== 0) continue;
      if (needSteps && ((s * fA[0]) % fA[1] !== 0 || (s * fB[0]) % fB[1] !== 0)) continue;
      ss.push(s);
    }
    if (!ss.length) continue;
    const s = rng.pick(ss);
    const ans = (s * num) / den;
    if (ans === s || ans < 1 || ans > 2000) continue;
    return { s, a1, a2, b1, b2, dirA, dirB, ans, partA: single(s, a1, a2, dirA), partB: single(s, b1, b2, dirB) };
  }
}
// The factors of a sample, written the way the learner writes them.
function factors(p) {
  return {
    fA: p.dirA === 'direct' ? [p.a2, p.a1] : [p.a1, p.a2],
    fB: p.dirB === 'direct' ? [p.b2, p.b1] : [p.b1, p.b2],
  };
}
// ---------------- the two answers of this node ----------------
// Only one quantity changes here: one factor, one multiplication. lab = { q, want }.
function stepKit(s, from, to, dir, lab) {
  const answer = rat(single(s, from, to, dir));
  const wrongWay = rat(single(s, from, to, dir === 'direct' ? 'indirect' : 'direct'));
  const f = dir === 'direct' ? [to, from] : [from, to];
  const all = [
    { value: wrongWay, mistake: M(4) }, // used the change the wrong way round
    { value: rat(s), mistake: M(2) }, // left this quantity alone
    { value: rat(f[0], f[1]), mistake: M(6) }, // wrote the factor and forgot the start value
  ];
  const k = (s + from + to) % all.length;
  return {
    answer,
    check: dir === 'direct' ? rat(s * to, from) : rat(s * from, to),
    distractors: take(answer, [...all.slice(k), ...all.slice(0, k)]),
    why: whys(N, {
      s1: `You listed what changes here: the ${lab.q} go from ${from} to ${to}, and you want the ${lab.want} (start at ${s}).`,
      s2: dir === 'indirect'
        ? `More ${lab.q} means fewer ${lab.want}, so this quantity is indirectly proportional.`
        : `More ${lab.q} means more ${lab.want}, so this quantity is directly proportional.`,
      s3: `You wrote the factor ${f[0]}/${f[1]}, because ${dir === 'direct' ? 'direct is new ÷ old' : 'indirect is old ÷ new'}.`,
      s4: `You multiplied the starting value by that factor: ${s} × ${f[0]}/${f[1]} = ${single(s, from, to, dir)} ${lab.want}.`,
    }),
  };
}
// Both quantities change: one factor each, then multiply the starting value by both.
// lab = { a, b, want }.
function compoundKit(p, lab) {
  const { s, a1, a2, b1, b2, dirA, dirB } = p;
  const { fA, fB } = factors(p);
  const num = fA[0] * fB[0];
  const den = fA[1] * fB[1];
  const ans = (s * num) / den;
  const answer = rat(num * s, den);
  const all = [
    { value: rat(s * a2 * b2, a1 * b1), mistake: M(1) }, // both direct
    { value: rat(s * fB[0], fB[1]), mistake: M(2) }, // ignored the first quantity
    { value: rat(s * fA[0], fA[1]), mistake: M(3) }, // ignored the second quantity
    { value: rat(s * a2 * b1, a1 * b2), mistake: M(4) }, // first direct, second indirect
    { value: rat(s * fA[0] * b2, fA[1] * b1), mistake: M(5) }, // first right, second direct
    { value: rat(num, den), mistake: M(6) }, // multiplied the factors only
  ];
  const k = (s + a1 + a2 + b1 + b2) % all.length;
  return {
    answer,
    check: rat(s * (dirA === 'direct' ? a2 : a1) * (dirB === 'direct' ? b2 : b1), (dirA === 'direct' ? a1 : a2) * (dirB === 'direct' ? b1 : b2)),
    distractors: take(answer, [...all.slice(k), ...all.slice(0, k)]),
    why: whys(N, {
      s1: `The ${lab.a} go ${a1} to ${a2} and the ${lab.b} ${b1} to ${b2}; you want the ${lab.want} (start ${s}).`,
      s2: `For the ${lab.want}, the ${lab.a} are ${dirA} and the ${lab.b} are ${dirB}.`,
      s3: `You wrote one factor for each: ${lab.a} ${fA[0]}/${fA[1]} and ${lab.b} ${fB[0]}/${fB[1]}.`,
      s4: `You multiplied the starting value by both factors: ${s} × ${fA[0]}/${fA[1]} × ${fB[0]}/${fB[1]} = ${ans} ${lab.want}.`,
    }),
  };
}
// ---------------- samples ----------------
// Exam: rice for more learners, the same learners for more days, then a whole store of rice.
function riceSample(rng) {
  for (;;) {
    const rate = rng.pick([4, 5]); // tenths of a kg per learner per day
    const l1 = rng.pick([20, 30, 40]);
    const l2 = rng.pick([30, 40, 50]);
    const days1 = rng.int(4, 6);
    const days2 = days1 + rng.pick([2, 3]);
    const kids = (l2 * rate) / 10; // kg the new group eats in one day
    const kg1 = (l1 * rate * days1) / 10;
    if (l1 === l2 || !Number.isInteger(kids) || !Number.isInteger(kg1)) continue;
    const hold = rng.pick([8, 10, 12, 14]);
    const store = kids * hold;
    if (kg1 <= 0 || days2 > 12) continue;
    return { rate, l1, l2, days1, days2, kg1, partA: kids * days1, partB: kids * days2, store, hold };
  }
}
export default {
  nodeId: N,
  displayStyle: 'decimal',
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'treated every changing quantity as direct, so each factor was new ÷ old',
      step: S(2),
      reveals: ['RATIO-8.09'],
      feedback: 'Not every quantity pulls the same way. More hands on the same job finish it sooner, so that factor must turn the answer down.',
    },
    [M(2)]: {
      id: M(2),
      did: 'changed one quantity and ignored another quantity that also changed',
      step: S(1),
      reveals: [N],
      feedback: 'Did every quantity change? List them all, old value and new value, before you write any factor.',
    },
    [M(3)]: {
      id: M(3),
      did: 'changed one quantity but left the first one alone',
      step: S(1),
      reveals: [N],
      feedback: 'One quantity was left at its old value. Every quantity that changes gets its own factor.',
    },
    [M(4)]: {
      id: M(4),
      did: 'flipped the direction of one quantity, using new ÷ old where it had to be old ÷ new',
      step: S(2),
      reveals: ['RATIO-8.09'],
      feedback: 'Ask the same question for that quantity on its own: when it goes up, does the answer go up or down? Down means old ÷ new.',
    },
    [M(5)]: {
      id: M(5),
      did: 'got the first quantity right but treated the second one as direct',
      step: S(2),
      reveals: ['RATIO-8.09'],
      feedback: 'Longer hours each day finish the job in fewer days. That quantity is indirect, so its factor is old ÷ new.',
    },
    [M(6)]: {
      id: M(6),
      did: 'multiplied the two factors and forgot the starting value',
      step: S(4),
      reveals: [N],
      feedback: 'The factors only scale something. Multiply them by the starting value you were given, not on their own.',
    },
  },
  templates: [
    // ---------------- easy ----------------
    {
      id: `${N}/t-easy-bricks`,
      band: 'easy',
      kind: 'word',
      wording: 'Bricks from more workers and more hours',
      sample: (rng) => compoundSample(rng, { sLo: 40, sHi: 120, aLo: 2, aHi: 5, bLo: 2, bHi: 4, dirA: 'direct', dirB: 'direct', whole: true }),
      build({ s, a1, a2, b1, b2, dirA, dirB }) {
        const lab = { a: 'workers', b: 'hours', want: 'bricks' };
        return {
          wording: 'Bricks from more workers and more hours',
          context: 'workers-making-bricks',
          stem: `Imagine ${a1} workers make ${s} bricks in ${b1} hours.`,
          parts: [{ prompt: `How many bricks do ${a2} workers make in ${b2} hours, each worker going at the same rate? ${NUM}`, unit: 'bricks', ...compoundKit({ s, a1, a2, b1, b2, dirA, dirB }, lab) }],
        };
      },
    },
    {
      id: `${N}/t-easy-wall`,
      band: 'easy',
      kind: 'word',
      wording: 'A wall, with the men and the hours both changing',
      sample: (rng) => compoundSample(rng, { sLo: 6, sHi: 14, aLo: 2, aHi: 6, bLo: 4, bHi: 10, dirA: 'indirect', dirB: 'indirect' }),
      build({ s, a1, a2, b1, b2, dirA, dirB }) {
        const lab = { a: 'men', b: 'hours a day', want: 'days' };
        return {
          wording: 'A wall, with the men and the hours both changing',
          context: 'men-building-a-wall',
          stem: `Imagine ${a1} men working ${b1} hours a day build a wall in ${s} days.`,
          parts: [{ prompt: `How many days will ${a2} men working ${b2} hours a day need to build the same wall? ${NUM}`, unit: 'days', ...compoundKit({ s, a1, a2, b1, b2, dirA, dirB }, lab) }],
        };
      },
    },
    {
      id: `${N}/t-easy-tractors`,
      band: 'easy',
      kind: 'word',
      wording: 'Tractors ploughing longer days',
      sample: (rng) => compoundSample(rng, { sLo: 10, sHi: 16, aLo: 4, aHi: 8, bLo: 6, bHi: 10, dirA: 'indirect', dirB: 'indirect' }),
      build({ s, a1, a2, b1, b2, dirA, dirB }) {
        const lab = { a: 'tractors', b: 'hours a day', want: 'days' };
        return {
          wording: 'Tractors ploughing longer days',
          context: 'tractors-ploughing-a-farm',
          stem: `Imagine ${a1} tractors ploughing ${b1} hours a day take ${s} days to plough a field.`,
          parts: [{ prompt: `How many days will ${a2} tractors ploughing ${b2} hours a day take on the same field? ${NUM}`, unit: 'days', ...compoundKit({ s, a1, a2, b1, b2, dirA, dirB }, lab) }],
        };
      },
    },
    {
      id: `${N}/t-easy-lorries`,
      band: 'easy',
      kind: 'word',
      wording: 'Lorries carrying maize over more trips',
      sample: (rng) => compoundSample(rng, { sLo: 100, sHi: 300, aLo: 2, aHi: 5, bLo: 3, bHi: 6, dirA: 'direct', dirB: 'direct', whole: true }),
      build({ s, a1, a2, b1, b2, dirA, dirB }) {
        const lab = { a: 'lorries', b: 'trips', want: 'bags' };
        return {
          wording: 'Lorries carrying maize over more trips',
          context: 'lorries-carrying-bags-of-maize',
          stem: `Imagine ${a1} lorries carry ${s} bags of maize in ${b1} trips.`,
          parts: [{ prompt: `How many bags do ${a2} lorries carry in ${b2} trips, each lorry loading the same number of bags? ${NUM}`, unit: 'bags', ...compoundKit({ s, a1, a2, b1, b2, dirA, dirB }, lab) }],
        };
      },
    },
    // ---------------- standard ----------------
    {
      id: `${N}/t-std-classroom`,
      band: 'standard',
      kind: 'word',
      wording: 'A classroom block, men and hours per day',
      sample: (rng) => compoundSample(rng, { sLo: 8, sHi: 16, aLo: 4, aHi: 9, bLo: 6, bHi: 10, dirA: 'indirect', dirB: 'indirect' }),
      build({ s, a1, a2, b1, b2, dirA, dirB }) {
        const lab = { a: 'men', b: 'hours a day', want: 'days' };
        return {
          wording: 'A classroom block, men and hours per day',
          context: 'county-classroom-block',
          stem: `A contractor says ${a1} men working ${b1} hours a day can finish a classroom block in ${s} days.`,
          parts: [{ prompt: `Working at the same rate, how many days do ${a2} men working ${b2} hours a day need for the same block? ${NUM}`, unit: 'days', ...compoundKit({ s, a1, a2, b1, b2, dirA, dirB }, lab) }],
        };
      },
    },
    {
      id: `${N}/t-std-boxes`,
      band: 'standard',
      kind: 'word',
      wording: 'Packing more boxes with more workers',
      sample: (rng) => compoundSample(rng, { sLo: 3, sHi: 6, aLo: 4, aHi: 12, bLo: 2, bHi: 8, bStep: 40, dirA: 'indirect', dirB: 'direct' }),
      build({ s, a1, a2, b1, b2, dirA, dirB }) {
        const lab = { a: 'workers', b: 'boxes', want: 'days' };
        return {
          wording: 'Packing more boxes with more workers',
          context: 'factory-packing-boxes',
          stem: `${a1} workers pack ${b1} boxes in ${s} days.`,
          parts: [{ prompt: `How many days do ${a2} workers need to pack ${b2} boxes, each worker packing at the same rate? ${NUM}`, unit: 'days', ...compoundKit({ s, a1, a2, b1, b2, dirA, dirB }, lab) }],
        };
      },
    },
    {
      id: `${N}/t-std-chairs`,
      band: 'standard',
      kind: 'word',
      wording: 'Carpenters making chairs',
      sample: (rng) => compoundSample(rng, { sLo: 60, sHi: 160, aLo: 3, aHi: 7, bLo: 3, bHi: 7, dirA: 'direct', dirB: 'direct', whole: true }),
      build({ s, a1, a2, b1, b2, dirA, dirB }) {
        const lab = { a: 'carpenters', b: 'days', want: 'chairs' };
        return {
          wording: 'Carpenters making chairs',
          context: 'carpenters-making-school-chairs',
          stem: `${a1} carpenters make ${s} chairs in ${b1} days.`,
          parts: [{ prompt: `How many chairs do ${a2} carpenters make in ${b2} days, each working at the same rate? ${NUM}`, unit: 'chairs', ...compoundKit({ s, a1, a2, b1, b2, dirA, dirB }, lab) }],
        };
      },
    },
    {
      id: `${N}/t-std-printers`,
      band: 'standard',
      kind: 'word',
      wording: 'Printing newspapers with more machines',
      sample: (rng) => compoundSample(rng, { sLo: 300, sHi: 900, aLo: 3, aHi: 6, bLo: 3, bHi: 6, dirA: 'direct', dirB: 'direct', whole: true }),
      build({ s, a1, a2, b1, b2, dirA, dirB }) {
        const lab = { a: 'machines', b: 'hours', want: 'newspapers' };
        return {
          wording: 'Printing newspapers with more machines',
          context: 'printing-newspapers',
          stem: `A press with ${a1} machines prints ${s} newspapers in ${b1} hours.`,
          parts: [{ prompt: `How many newspapers do ${a2} machines print in ${b2} hours, all working at the same speed? ${NUM}`, unit: 'newspapers', ...compoundKit({ s, a1, a2, b1, b2, dirA, dirB }, lab) }],
        };
      },
    },
    {
      id: `${N}/t-std-water`,
      band: 'standard',
      kind: 'word',
      wording: 'A water tank for more households',
      sample: (rng) => compoundSample(rng, { sLo: 4, sHi: 10, aLo: 2, aHi: 6, aStep: 10, bLo: 2, bHi: 10, bStep: 50, dirA: 'indirect', dirB: 'direct' }),
      build({ s, a1, a2, b1, b2, dirA, dirB }) {
        const lab = { a: 'households', b: 'litres', want: 'days' };
        return {
          wording: 'A water tank for more households',
          context: 'water-tank-for-households',
          stem: `A water tank holding ${b1} litres lasts ${a1} households ${s} days.`,
          parts: [{ prompt: `How many days will ${b2} litres last ${a2} households, each household using the same amount every day? ${NUM}`, unit: 'days', ...compoundKit({ s, a1, a2, b1, b2, dirA, dirB }, lab) }],
        };
      },
    },
    // ---------------- exam ----------------
    {
      id: `${N}/t-exam-rice`,
      band: 'exam',
      kind: 'word',
      wording: 'The school feeding programme and its rice store',
      sample: (rng) => riceSample(rng),
      build({ l1, l2, days1, days2, kg1, partA, store }) {
        return {
          wording: 'The school feeding programme and its rice store',
          context: 'school-feeding-programme-rice',
          stem: `A school feeding programme finds that ${l1} learners eat ${kg1} kg of rice in ${days1} days. Every learner eats the same amount every day.`,
          parts: [
            {
              label: '(a)',
              marks: 2,
              prompt: `How many kg of rice do ${l2} learners eat in ${days1} days? ${NUM}`,
              unit: 'kg',
              ...stepKit(kg1, l1, l2, 'direct', { q: 'learners', want: 'kg' }),
            },
            {
              label: '(b)',
              marks: 2,
              prompt: `Using your answer to (a), how many kg of rice do ${l2} learners eat in ${days2} days? ${NUM}`,
              unit: 'kg',
              ...stepKit(partA, days1, days2, 'direct', { q: 'days', want: 'kg' }),
            },
            {
              label: '(c)',
              marks: 2,
              prompt: `The store holds ${store} kg of rice. For how many days can ${l2} learners eat from it? ${NUM}`,
              unit: 'days',
              ...compoundKit({ s: days1, a1: l1, a2: l2, b1: kg1, b2: store, dirA: 'indirect', dirB: 'direct' }, { a: 'learners', b: 'kg of rice', want: 'days' }),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-boxes`,
      band: 'exam',
      kind: 'word',
      wording: 'A warehouse, one quantity at a time then both',
      sample: (rng) => compoundSample(rng, { sLo: 3, sHi: 6, aLo: 4, aHi: 10, bLo: 2, bHi: 6, bStep: 40, dirA: 'indirect', dirB: 'direct', needSteps: true }),
      build({ s, a1, a2, b1, b2, dirA, dirB }) {
        const lab = { a: 'workers', b: 'boxes', want: 'days' };
        return {
          wording: 'A warehouse, one quantity at a time then both',
          context: 'warehouse-packing-boxes',
          stem: `In a warehouse ${a1} workers pack ${b1} boxes in ${s} days.`,
          parts: [
            {
              label: '(a)',
              marks: 2,
              prompt: `How many days do ${a2} workers need to pack the same ${b1} boxes? ${NUM}`,
              unit: 'days',
              ...stepKit(s, a1, a2, 'indirect', { q: 'workers', want: 'days' }),
            },
            {
              label: '(b)',
              marks: 2,
              prompt: `How many days do ${a1} workers need to pack ${b2} boxes? ${NUM}`,
              unit: 'days',
              ...stepKit(s, b1, b2, 'direct', { q: 'boxes', want: 'days' }),
            },
            {
              label: '(c)',
              marks: 2,
              prompt: `How many days do ${a2} workers need to pack ${b2} boxes? ${NUM}`,
              unit: 'days',
              ...compoundKit({ s, a1, a2, b1, b2, dirA, dirB }, lab),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-tractors`,
      band: 'exam',
      kind: 'word',
      wording: 'A county farm, tractors and hours per day',
      sample: (rng) => compoundSample(rng, { sLo: 10, sHi: 16, aLo: 4, aHi: 8, bLo: 6, bHi: 10, dirA: 'indirect', dirB: 'indirect', needSteps: true }),
      build({ s, a1, a2, b1, b2 }) {
        const lab = { a: 'tractors', b: 'hours a day', want: 'days' };
        return {
          wording: 'A county farm, tractors and hours per day',
          context: 'county-farm-ploughing',
          stem: `On a county farm ${a1} tractors ploughing ${b1} hours a day take ${s} days to plough a field.`,
          parts: [
            {
              label: '(a)',
              marks: 2,
              prompt: `How many days would ${a2} tractors ploughing ${b1} hours a day take on the same field? ${NUM}`,
              unit: 'days',
              ...stepKit(s, a1, a2, 'indirect', { q: 'tractors', want: 'days' }),
            },
            {
              label: '(b)',
              marks: 2,
              prompt: `How many days would ${a1} tractors ploughing ${b2} hours a day take on the same field? ${NUM}`,
              unit: 'days',
              ...stepKit(s, b1, b2, 'indirect', { q: 'hours a day', want: 'days' }),
            },
            {
              label: '(c)',
              marks: 2,
              prompt: `How many days would ${a2} tractors ploughing ${b2} hours a day take on the same field? ${NUM}`,
              unit: 'days',
              ...compoundKit({ s, a1, a2, b1, b2, dirA: 'indirect', dirB: 'indirect' }, lab),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-road`,
      band: 'exam',
      kind: 'word',
      wording: 'A road gang, workers and hours per day',
      sample: (rng) => compoundSample(rng, { sLo: 10, sHi: 18, aLo: 5, aHi: 15, aStep: 2, bLo: 5, bHi: 8, dirA: 'indirect', dirB: 'indirect', needSteps: true }),
      build({ s, a1, a2, b1, b2 }) {
        const lab = { a: 'workers', b: 'hours a day', want: 'days' };
        return {
          wording: 'A road gang, workers and hours per day',
          context: 'county-road-gang',
          stem: `A road gang of ${a1} workers working ${b1} hours a day take ${s} days to grade a road.`,
          parts: [
            {
              label: '(a)',
              marks: 2,
              prompt: `How many days would ${a2} workers take, still working ${b1} hours a day? ${NUM}`,
              unit: 'days',
              ...stepKit(s, a1, a2, 'indirect', { q: 'workers', want: 'days' }),
            },
            {
              label: '(b)',
              marks: 2,
              prompt: `How many days would ${a1} workers take working ${b2} hours a day? ${NUM}`,
              unit: 'days',
              ...stepKit(s, b1, b2, 'indirect', { q: 'hours a day', want: 'days' }),
            },
            {
              label: '(c)',
              marks: 2,
              prompt: `How many days would ${a2} workers working ${b2} hours a day take? ${NUM}`,
              unit: 'days',
              ...compoundKit({ s, a1, a2, b1, b2, dirA: 'indirect', dirB: 'indirect' }, lab),
            },
          ],
        };
      },
    },
  ],
};


