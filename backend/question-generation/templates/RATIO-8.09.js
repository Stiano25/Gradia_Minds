// RATIO-8.09 Indirect proportion.
// One quantity goes up while the other goes down, so the PRODUCT stays the same:
// multiply the known pair to get the fixed total, then divide by the new number.
// Hand-written (no `pending` flag), so concept-brain/lessons/build-modules.js skips it.
import { rat } from '../lib/answers.js';
import { divisors, nf, take, whys } from '../lib/ratioq.js';

const N = 'RATIO-8.09';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
const NUM = 'Type the number only.';

// n1 of something take d1 days/hours; n2 is a bigger crew, so the time gets shorter.
// n2 divides the total AND (d1 x n2) / n1 is a whole number, so the direct-proportion wrong answer is usable.
function workSample(rng, nLo, nHi, dLo, dHi) {
  for (;;) {
    const n1 = rng.int(nLo, nHi);
    const d1 = rng.int(dLo, dHi);
    const total = n1 * d1;
    const ds = divisors(total).filter((d) => d > n1 && d <= n1 * 4 && total / d >= 2 && (d1 * d) % n1 === 0);
    if (!ds.length) continue;
    const n2 = rng.pick(ds);
    return { n1, d1, total, n2, ans: total / n2 };
  }
}
// The crew needed to finish in a shorter time: d2 < d1, so the answer is bigger than n1.
function shortSample(rng, nLo, nHi, dLo, dHi) {
  for (;;) {
    const n1 = rng.int(nLo, nHi);
    const d1 = rng.int(dLo, dHi);
    const total = n1 * d1;
    const ds = divisors(total).filter((d) => d < d1 && total / d > n1 && total / d <= n1 * 6 && (n1 * d) % d1 === 0);
    if (!ds.length) continue;
    const d2 = rng.pick(ds);
    return { n1, d1, total, d2, ans: total / d2 };
  }
}
// The Asked changes: `extra` more join the original group, so the new number is n1 + extra.
function joinSample(rng, nLo, nHi, dLo, dHi, steps) {
  for (;;) {
    const n1 = rng.int(nLo, nHi);
    const d1 = rng.int(dLo, dHi);
    const total = n1 * d1;
    const extra = rng.pick(steps);
    const n2 = n1 + extra;
    if (total % n2 !== 0 || (d1 * n2) % n1 !== 0) continue;
    const ans = total / n2;
    if (ans < 2 || ans >= d1) continue;
    return { n1, d1, total, n2, extra, ans };
  }
}
// ---------------- the two answers of this node ----------------
// "How long will n2 of them take?" -> total / n2. lab = { who, what, unit } names the quantities.
function daysKit(n1, d1, n2, lab) {
  const total = n1 * d1;
  const ans = total / n2;
  const answer = rat(total, n2);
  // "about" only when two decimal places cannot show the value exactly
  const shown = (total * 100) % n2 === 0 ? `${Number(ans.toFixed(2))}` : `about ${Number(ans.toFixed(2))}`;
  const all = [
    { value: total % n2 === 0 ? null : rat(total * 10, n2), mistake: M(5) }, // right digits, decimal point one place out
    { value: Number.isInteger((d1 * n2) / n1) ? rat(d1 * n2, n1) : null, mistake: M(1) }, // direct proportion: more crew, more time
    { value: rat(total), mistake: M(2) }, // stopped at the fixed total
    {
      value: lab.noDiff ? null : n2 > n1 ? rat(d1 + (n2 - n1)) : d1 - (n1 - n2) > 0 ? rat(d1 - (n1 - n2)) : null,
      mistake: M(3), // added (or took) the difference in the crew
    },
    { value: rat(n1), mistake: M(4) }, // divided the total by the old number instead of the new one
  ];
  const k = (n1 + d1 + n2) % all.length;
  return {
    answer,
    check: rat(n1 * d1, n2),
    distractors: take(answer, [...all.slice(k), ...all.slice(0, k)]),
    why: whys(N, {
      s1: lab.s1 || `The ${lab.who} go from ${n1} to ${n2}, so the ${lab.what} go the other way: indirect.`,
      s2: `You multiplied the known pair to get the total that stays the same: ${n1} × ${d1} = ${nf(total)} ${lab.unit}.`,
      s3: `${n1} × ${d1} = ${nf(total)}, and ${nf(total)} ÷ ${n2} = ${shown} ${lab.what}.`,
      s4: lab.s4 || `Check: ${n2} is ${n2 > n1 ? 'more' : 'fewer'} ${lab.who} than ${n1}, so ${shown} ${lab.what} is ${ans < d1 ? 'fewer' : 'more'} than ${d1}.`,
    }),
  };
}
// "How many are needed to finish in d2 days?" -> total / d2.
function crewKit(n1, d1, d2, lab) {
  const total = n1 * d1;
  const answer = rat(total, d2);
  const all = [
    { value: Number.isInteger((n1 * d2) / d1) ? rat(n1 * d2, d1) : null, mistake: M(1) }, // direct proportion: fewer days, fewer hands
    { value: rat(total), mistake: M(2) }, // stopped at the fixed total
    { value: n1 + (d1 - d2) > 0 ? rat(n1 + (d1 - d2)) : null, mistake: M(3) }, // added the difference in time
    { value: rat(n1), mistake: M(4) }, // divided the total by the old time instead of the new one
  ];
  const k = (n1 + d1 + d2) % all.length;
  return {
    answer,
    check: rat(n1 * d1, d2),
    distractors: take(answer, [...all.slice(k), ...all.slice(0, k)]),
    why: whys(N, {
      s1: `Finishing in ${d2} ${lab.what}, not ${d1}, needs more ${lab.who}: indirect.`,
      s2: `You multiplied the known pair to get the total that stays the same: ${n1} × ${d1} = ${nf(total)} ${lab.unit}.`,
      s3: `${n1} × ${d1} = ${nf(total)}, and ${nf(total)} ÷ ${d2} = ${total / d2} ${lab.who}.`,
      s4: `You checked that the answer moved the opposite way: fewer ${lab.what} needs more ${lab.who} (${total / d2} is more than ${n1}).`,
    }),
  };
}
// The work already done has to come off first: the rest of the job is finished by `crew` in `left` days.
function restKit({ n1, d1, total, worked, left, rest, crew, lab }) {
  const answer = rat(rest, left);
  const all = [
    { value: rat(total, left), mistake: M(2) }, // used the whole total, never took off the work already done
    { value: n1 + left > 0 ? rat(n1 + left) : null, mistake: M(3) }, // added the numbers instead of working out the rest
  ];
  return {
    answer,
    check: rat(n1 * (d1 - worked), left),
    distractors: take(answer, all),
    why: whys(N, {
      s2: `${n1} × ${d1} = ${nf(total)}. Take off ${n1} × ${worked} = ${n1 * worked}: ${nf(rest)} ${lab.unit} left.`,
      s3: `${n1} × ${d1} − ${n1} × ${worked} = ${nf(rest)} left, and ${nf(rest)} ÷ ${left} = ${crew} ${lab.who}.`,
      s4: `You checked that more ${lab.who} than the original ${n1} are needed, because the rest of the job must be done in fewer days.`,
    }),
  };
}
// Exam: one crew, two replacement crews, and a house that is already started.
function siteSample(rng) {
  for (;;) {
    const n1 = rng.int(10, 16);
    const d1 = rng.int(20, 36);
    const total = n1 * d1;
    const crews = divisors(total).filter((d) => d > n1 && d <= n1 * 3 && total / d >= 2 && (d1 * d) % n1 === 0);
    if (crews.length < 2) continue;
    const [n2, n3] = rng.shuffle(crews);
    const worked = rng.pick([4, 5, 6]);
    const left = rng.pick([8, 9, 10]);
    const rest = total - n1 * worked;
    if (rest <= 0 || rest % left !== 0 || left >= d1 - worked) continue;
    const crew = rest / left;
    if (crew === n1 || crew === n2 || crew === n3) continue;
    return { n1, d1, total, n2, n3, worked, left, rest, crew };
  }
}
// Exam: more pumps, the pumps needed for a shorter time, then some of them break down.
function pumpSite(rng) {
  for (;;) {
    const n1 = rng.int(3, 8);
    const d1 = rng.int(6, 18);
    const total = n1 * d1;
    const more = divisors(total).filter((d) => d > n1 && d <= n1 * 4 && total / d >= 2 && (d1 * d) % n1 === 0);
    const sooner = divisors(total).filter((d) => d < d1 && total / d > n1 && (n1 * d) % d1 === 0);
    const broken = rng.int(1, 2);
    const left3 = n1 - broken;
    if (!more.length || !sooner.length || left3 < 1 || (total * 100) % left3 !== 0) continue; // (c) ends by 2 decimal places
    const n2 = rng.pick(more);
    if (left3 === n2) continue;
    return { n1, d1, n2, d2: rng.pick(sooner), broken, left3 };
  }
}
// Exam: food for more learners, food for fewer days, then some learners go home.
function foodSite(rng) {
  for (;;) {
    const n1 = rng.int(20, 40);
    const d1 = rng.int(8, 20);
    const total = n1 * d1;
    const more = divisors(total).filter((d) => d > n1 && d <= n1 * 4 && total / d >= 2 && (d1 * d) % n1 === 0);
    const sooner = divisors(total).filter((d) => d < d1 && total / d > n1 && (n1 * d) % d1 === 0);
    const extra = rng.int(2, 8);
    const left3 = n1 - extra;
    if (!more.length || !sooner.length || left3 < 5 || (total * 100) % left3 !== 0) continue; // (c) ends by 2 decimal places
    const n2 = rng.pick(more);
    if (left3 === n2) continue;
    return { n1, d1, n2, d2: rng.pick(sooner), extra, left3 };
  }
}
// Exam: the journey at a faster speed, then the speed needed for a shorter time.
function speedSite(rng) {
  for (;;) {
    const s = workSample(rng, 4, 9, 3, 8);
    const ds = divisors(s.total).filter((d) => d < s.d1 && s.total / d > s.n1);
    if (!ds.length) continue;
    return { d1: s.d1, v1: s.n1 * 10, v2: s.n2 * 10, d2: rng.pick(ds) };
  }
}
export default {
  nodeId: N,
  displayStyle: 'decimal',
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'used direct proportion: more of one quantity, so more of the other',
      step: S(1),
      reveals: ['RATIO-8.08'],
      feedback: 'Here one quantity goes up while the other goes down. Check which way the answer should move.',
    },
    [M(2)]: {
      id: M(2),
      did: 'stopped at the fixed total instead of dividing it',
      step: S(3),
      reveals: [N],
      feedback: 'That total is what stays the same. Divide it by the new number to get the answer.',
    },
    [M(3)]: {
      id: M(3),
      did: 'added or took the difference between the two numbers instead of using the fixed total',
      step: S(2),
      reveals: [N],
      feedback: 'The difference between the numbers is not the answer here. Ask what stays the same, multiply that pair, then divide.',
    },
    [M(4)]: {
      id: M(4),
      did: 'divided the total by the old number instead of by the new one',
      step: S(3),
      reveals: [N],
      feedback: 'The new number is the one in the question. Divide the fixed total by that one.',
    },
    [M(5)]: {
      id: M(5),
      did: 'got the right digits but put the decimal point in the wrong place',
      step: S(3),
      reveals: [N],
      feedback: 'The digits are right. Check which way the answer should move and how big it should be. Then place the point.',
    },
  },
  templates: [
    // ---------------- easy ----------------
    {
      id: `${N}/t-easy-men`,
      band: 'easy',
      kind: 'word',
      wording: 'More men on the same field',
      sample: (rng) => workSample(rng, 2, 4, 6, 12),
      build({ n1, d1, n2 }) {
        const lab = { who: 'men', what: 'days', unit: 'man-days' };
        return {
          wording: 'More men on the same field',
          context: 'men-ploughing-a-field',
          stem: `Imagine ${n1} men can plough a field in ${d1} days.`,
          parts: [{ prompt: `How long will ${n2} men take to plough the same field, working at the same rate? ${NUM}`, unit: 'days', ...daysKit(n1, d1, n2, lab) }],
        };
      },
    },
    {
      id: `${N}/t-easy-taps`,
      band: 'easy',
      kind: 'word',
      wording: 'More taps filling a tank',
      sample: (rng) => workSample(rng, 2, 3, 8, 18),
      build({ n1, d1, n2 }) {
        const lab = { who: 'taps', what: 'hours', unit: 'tap-hours' };
        return {
          wording: 'More taps filling a tank',
          context: 'taps-filling-a-water-tank',
          stem: `Imagine ${n1} taps fill a water tank in ${d1} hours.`,
          parts: [{ prompt: `How long will ${n2} taps take to fill the same tank, all running at the same rate? ${NUM}`, unit: 'hours', ...daysKit(n1, d1, n2, lab) }],
        };
      },
    },
    {
      id: `${N}/t-easy-learners`,
      band: 'easy',
      kind: 'word',
      wording: 'The school food store',
      sample: (rng) => workSample(rng, 4, 8, 6, 12),
      build({ n1, d1, n2 }) {
        const lab = { who: 'learners', what: 'days', unit: 'learner-days' };
        return {
          wording: 'The school food store',
          context: 'school-food-store',
          stem: `A school store has enough food to feed ${n1} learners for ${d1} days.`,
          parts: [{ prompt: `How many days will the same food last if it feeds ${n2} learners every day? ${NUM}`, unit: 'days', ...daysKit(n1, d1, n2, lab) }],
        };
      },
    },
    {
      id: `${N}/t-easy-pumps`,
      band: 'easy',
      kind: 'word',
      wording: 'Enough pumps for a shorter time',
      sample: (rng) => shortSample(rng, 2, 4, 8, 16),
      build({ n1, d1, d2 }) {
        const lab = { who: 'pumps', what: 'hours', unit: 'pump-hours' };
        return {
          wording: 'Enough pumps for a shorter time',
          context: 'pumps-emptying-a-tank',
          stem: `Imagine ${n1} pumps empty a water tank in ${d1} hours.`,
          parts: [{ prompt: `How many such pumps are needed to empty the same tank in ${d2} hours? ${NUM}`, unit: 'pumps', ...crewKit(n1, d1, d2, lab) }],
        };
      },
    },
    // ---------------- standard ----------------
    {
      id: `${N}/t-std-workers`,
      band: 'standard',
      kind: 'word',
      wording: 'Workers building a classroom',
      sample: (rng) => workSample(rng, 8, 16, 10, 24),
      build({ n1, d1, n2 }) {
        const lab = { who: 'workers', what: 'days', unit: 'worker-days' };
        return {
          wording: 'Workers building a classroom',
          context: 'workers-building-a-classroom',
          stem: `A contractor says ${n1} workers will take ${d1} days to build a classroom. Every worker works at the same rate.`,
          parts: [{ prompt: `How long will ${n2} workers take to build the same classroom? ${NUM}`, unit: 'days', ...daysKit(n1, d1, n2, lab) }],
        };
      },
    },
    {
      id: `${N}/t-std-join`,
      band: 'standard',
      kind: 'word',
      wording: 'More learners join the school',
      sample: (rng) => joinSample(rng, 20, 40, 8, 16, [4, 6, 8, 12]),
      build({ n1, d1, n2, extra }) {
        const lab = { who: 'learners', what: 'days', unit: 'learner-days', s4: `Check: ${extra} more learners, so the food lasts fewer days (${Math.floor((n1 * d1) / n2)} is less than ${d1}).` };
        return {
          wording: 'More learners join the school',
          context: 'school-kitchen-food-store',
          stem: `A school kitchen has enough maize flour to feed ${n1} learners for ${d1} days. Then ${extra} more learners join the school.`,
          parts: [{ prompt: `How many days will the same flour now last? ${NUM}`, unit: 'days', ...daysKit(n1, d1, n2, lab) }],
        };
      },
    },
    {
      id: `${N}/t-std-speed`,
      band: 'standard',
      kind: 'word',
      wording: 'The same journey at a faster speed',
      sample: (rng) => {
        const s = workSample(rng, 4, 9, 3, 8);
        return { ...s, v1: s.n1 * 10, v2: s.n2 * 10 };
      },
      build({ d1, v1, v2 }) {
        const lab = {
          who: 'km/h',
          what: 'hours',
          unit: 'km',
          s1: `A faster speed means fewer hours, so speed and time are indirect.`,
          s4: `Check: ${v2} km/h is faster than ${v1} km/h, so fewer than ${d1} hours.`,
        };
        return {
          wording: 'The same journey at a faster speed',
          context: 'bus-on-the-same-journey',
          stem: `A bus takes ${d1} hours for a journey when it travels at ${v1} km/h.`,
          parts: [{ prompt: `How long will the same journey take at a steady speed of ${v2} km/h? ${NUM}`, unit: 'hours', ...daysKit(v1, d1, v2, lab) }],
        };
      },
    },
    {
      id: `${N}/t-std-crew`,
      band: 'standard',
      kind: 'word',
      wording: 'How many hands for a shorter time',
      sample: (rng) => shortSample(rng, 6, 14, 12, 24),
      build({ n1, d1, d2 }) {
        const lab = { who: 'workers', what: 'days', unit: 'worker-days' };
        return {
          wording: 'How many hands for a shorter time',
          context: 'road-work-in-a-village',
          stem: `A chief says ${n1} workers take ${d1} days to repair a road. Every worker works at the same rate.`,
          parts: [{ prompt: `How many workers are needed to repair the same road in ${d2} days? ${NUM}`, unit: 'workers', ...crewKit(n1, d1, d2, lab) }],
        };
      },
    },
    {
      id: `${N}/t-std-machines`,
      band: 'standard',
      kind: 'word',
      wording: 'Machines harvesting a field',
      sample: (rng) => workSample(rng, 4, 9, 6, 15),
      build({ n1, d1, n2 }) {
        const lab = { who: 'machines', what: 'days', unit: 'machine-days' };
        return {
          wording: 'Machines harvesting a field',
          context: 'machines-harvesting-maize',
          stem: `Imagine ${n1} machines harvest a field of maize in ${d1} days. Every machine works at the same rate.`,
          parts: [{ prompt: `How many days will ${n2} such machines take to harvest the same field? ${NUM}`, unit: 'days', ...daysKit(n1, d1, n2, lab) }],
        };
      },
    },
    // ---------------- exam ----------------
    {
      id: `${N}/t-exam-builders`,
      band: 'exam',
      kind: 'word',
      wording: 'Builders on a house',
      sample: (rng) => siteSample(rng),
      build({ n1, d1, total, n2, n3, worked, left, rest, crew }) {
        const lab = { who: 'builders', what: 'days', unit: 'builder-days' };
        return {
          wording: 'Builders on a house',
          context: 'builders-finishing-a-house',
          stem: `Imagine ${n1} builders can finish a house in ${d1} days. Every builder works at the same rate.`,
          parts: [
            { label: '(a)', marks: 1, prompt: `How long would ${n2} builders take to finish the same house? ${NUM}`, unit: 'days', ...daysKit(n1, d1, n2, lab) },
            { label: '(b)', marks: 1, prompt: `How long would ${n3} builders take to finish the same house? ${NUM}`, unit: 'days', ...daysKit(n1, d1, n3, lab) },
            {
              label: '(c)',
              marks: 2,
              prompt: `The ${n1} builders work for ${worked} days, then the remaining work must be finished in ${left} days. How many builders are needed for the remaining work? ${NUM}`,
              unit: 'builders',
              ...restKit({ n1, d1, total, worked, left, rest, crew, lab }),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-pumps`,
      band: 'exam',
      kind: 'word',
      wording: 'Pumps emptying a tank',
      sample: (rng) => pumpSite(rng),
      build({ n1, d1, n2, d2, broken, left3 }) {
        const lab = { who: 'pumps', what: 'hours', unit: 'pump-hours' };
        return {
          wording: 'Pumps emptying a tank',
          context: 'pumps-emptying-a-flooded-tank',
          stem: `Imagine ${n1} pumps empty a flooded tank in ${d1} hours. All the pumps work at the same rate.`,
          parts: [
            { label: '(a)', marks: 1, prompt: `How long will ${n2} pumps take to empty the same tank? ${NUM}`, unit: 'hours', ...daysKit(n1, d1, n2, lab) },
            { label: '(b)', marks: 1, prompt: `How many pumps are needed to empty the same tank in ${d2} hours? ${NUM}`, unit: 'pumps', ...crewKit(n1, d1, d2, lab) },
            { label: '(c)', marks: 2, prompt: `If ${broken} of the ${n1} pumps ${broken === 1 ? 'breaks' : 'break'} down, how long will the remaining pumps take to empty the tank? ${NUM}`, unit: 'hours', ...daysKit(n1, d1, left3, lab) },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-food`,
      band: 'exam',
      kind: 'word',
      wording: 'Food for a school',
      sample: (rng) => foodSite(rng),
      build({ n1, d1, n2, d2, extra, left3 }) {
        const lab = { who: 'learners', what: 'days', unit: 'learner-days' };
        return {
          wording: 'Food for a school',
          context: 'boarding-school-store',
          stem: `A boarding school store has enough food for ${n1} learners for ${d1} days. Each learner eats the same amount every day.`,
          parts: [
            { label: '(a)', marks: 1, prompt: `How many days will the food last for ${n2} learners? ${NUM}`, unit: 'days', ...daysKit(n1, d1, n2, lab) },
            { label: '(b)', marks: 1, prompt: `How many learners can the same food feed for ${d2} days? ${NUM}`, unit: 'learners', ...crewKit(n1, d1, d2, lab) },
            { label: '(c)', marks: 2, prompt: `Some learners go home, so only ${left3} learners remain. How many days will the same food now last? ${NUM}`, unit: 'days', ...daysKit(n1, d1, left3, lab) },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-speed`,
      band: 'exam',
      kind: 'word',
      wording: 'A journey at different speeds',
      sample: (rng) => speedSite(rng),
      build({ d1, v1, v2, d2 }) {
        const lab = { who: 'km/h', what: 'hours', unit: 'km', noDiff: true, s1: 'A faster speed means fewer hours and a slower one more: indirect.' };
        return {
          wording: 'A journey at different speeds',
          context: 'matatu-on-a-long-journey',
          stem: `A matatu takes ${d1} hours for a journey when it travels at a steady ${v1} km/h.`,
          parts: [
            { label: '(a)', marks: 1, prompt: `How long will the same journey take at a steady ${v2} km/h? ${NUM}`, unit: 'hours', ...daysKit(v1, d1, v2, lab) },
            { label: '(b)', marks: 2, prompt: `What steady speed is needed to complete the same journey in ${d2} hours? ${NUM}`, unit: 'km/h', ...crewKit(v1, d1, d2, lab) },
          ],
        };
      },
    },
  ],
};
