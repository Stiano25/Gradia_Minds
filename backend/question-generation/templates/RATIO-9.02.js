// RATIO-9.02 Rate of work: workers, time and job size.
// Find what ONE worker does in ONE day, multiply by the new group, divide the job by that.
// Hand-written (no `pending` flag), so concept-brain/lessons/build-modules.js skips it.
import { rat } from '../lib/answers.js';
import { take, whys } from '../lib/ratioq.js';

const N = 'RATIO-9.02';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
const NUM = 'Type the number only.';
const sing = (w) => w.replace(/s$/, '');
// 'an hour', 'an apple', but 'a day'.
const art = (w) => (/^[aeiou]/i.test(w) || /^h(our|onest)/i.test(w) ? 'an' : 'a');

// A group of n1 does j1 units in d1 days; how many days does a group of n2 need for j2?
// lab = { who, unit, day, days }. Every value is worked out as an exact fraction.
function rateKit(n1, j1, d1, n2, j2, lab) {
  const per = j1 / (n1 * d1); // one worker, one day
  const aDay = (n2 * j1) / (n1 * d1); // the new group, one day
  const perTxt = Number.isInteger(per) ? `${per}` : `${j1}/${n1 * d1}`;
  const aDayTxt = Number.isInteger(aDay) ? `${aDay}` : `${n2 * j1}/${n1 * d1}`;
  const ansTxt = Number.isInteger(j2 / aDay) ? `${j2 / aDay}` : `${j2 * n1 * d1}/${j1 * n2}`;
  const answer = rat(j2 * n1 * d1, j1 * n2);
  const all = [
    { value: rat(j2 * n1 * d1, j1), mistake: M(1) }, // divided by one worker's day, never by the group
    { value: rat(j2 * n1, j1 * n2), mistake: M(2) }, // rate worked out with the workers only
    { value: rat(n1 * d1, n2), mistake: M(3) }, // used worker-days, ignored the new job size
    { value: rat(j1 * n2, n1 * d1), mistake: M(4) }, // stopped at the group's work in one day
    { value: rat(j1 * n2, n1 * d1 * j2), mistake: M(5) }, // divided the other way round
    { value: rat(d1 * j2, j1), mistake: M(6) }, // scaled the days by the job only
  ];
  const k = (n1 + d1 + n2 + j2) % all.length;
  return {
    answer,
    check: rat(j2 * n1 * d1, j1 * n2),
    distractors: take(answer, [...all.slice(k), ...all.slice(0, k)]),
    why: whys(N, {
      s1: `You found the work of one ${sing(lab.who)} in one ${lab.day}: ${j1} ÷ (${n1} × ${d1}) = ${perTxt} ${lab.unit}.`,
      s2: `One does ${j1} ÷ (${n1} × ${d1}) = ${perTxt}, so ${n2} do ${n2} × ${perTxt} = ${aDayTxt} ${art(lab.day)} ${lab.day}.`,
      s3: `One does ${j1} ÷ (${n1} × ${d1}) = ${perTxt}. Then ${j2} ÷ (${n2} × ${perTxt}) = ${ansTxt} ${lab.days}.`,
      s4: `One does ${j1} ÷ (${n1} × ${d1}) = ${perTxt}. Check: ${n2} × ${ansTxt} × ${perTxt} = ${j2}.`,
    }),
  };
}
// One worker's day on its own: j1 ÷ (n1 × d1).
function perKit(j1, n1, d1, lab) {
  const per = j1 / (n1 * d1);
  const perTxt = Number.isInteger(per) ? `${per}` : `${j1}/${n1 * d1}`;
  const answer = rat(j1, n1 * d1);
  const all = [
    { value: rat(j1, n1), mistake: M(2) }, // divided by the workers only, never by the days
    { value: rat(n1 * d1), mistake: M(3) }, // the worker-days, with no job in them
    { value: rat(j1), mistake: M(4) }, // stopped at the whole job
  ];
  const k = (n1 + d1 + j1) % all.length;
  return {
    answer,
    check: rat(j1, n1 * d1),
    distractors: take(answer, [...all.slice(k), ...all.slice(0, k)]),
    why: whys(N, {
      s1: `You divided the whole job by the ${lab.who} and then by the ${lab.days}: ${j1} ÷ (${n1} × ${d1}) = ${perTxt} ${lab.unit}.`,
      s2: `${j1} ÷ (${n1} × ${d1}) = ${perTxt} ${lab.unit} is what one ${sing(lab.who)} does in one ${lab.day}.`,
      s4: `${j1} ÷ (${n1} × ${d1}) = ${perTxt}. Check: ${perTxt} × ${n1} × ${d1} = ${j1}.`,
    }),
  };
}
// How much the new group gets through in d2 days: rate × n2 × d2.
function outputKit(n1, j1, d1, n2, d2, lab) {
  const answer = rat(j1 * n2 * d2, n1 * d1);
  const all = [
    { value: rat(j1 * d2, n1 * d1), mistake: M(1) }, // one worker for all those days
    { value: rat(j1 * n2, n1 * d1), mistake: M(4) }, // the group's one day, no extra days
    { value: rat(j1 * d2, d1), mistake: M(6) }, // scaled by the days only
    { value: rat(n1 * d1, j1 * n2 * d2), mistake: M(5) }, // divided the other way round
  ];
  const k = (n1 + d1 + n2 + d2) % all.length;
  return {
    answer,
    check: rat(j1 * n2 * d2, n1 * d1),
    distractors: take(answer, [...all.slice(k), ...all.slice(0, k)]),
    why: whys(N, {
      s1: `You found the work of one ${sing(lab.who)} in one ${lab.day}: ${j1} ÷ (${n1} × ${d1}) = ${j1 / (n1 * d1)} ${lab.unit}.`,
      s2: `One does ${j1} ÷ (${n1} × ${d1}) = ${j1 / (n1 * d1)}, so ${n2} do ${n2} × ${j1 / (n1 * d1)} = ${(j1 * n2) / (n1 * d1)} ${art(lab.day)} ${lab.day}.`,
      s3: `One does ${j1} ÷ (${n1} × ${d1}) = ${j1 / (n1 * d1)}. Then ${n2} × ${d2} × ${j1 / (n1 * d1)} = ${(j1 * n2 * d2) / (n1 * d1)} ${lab.unit}.`,
      s4: `Check: ${n2} × ${d2} × ${j1 / (n1 * d1)} = ${(j1 * n2 * d2) / (n1 * d1)}, and one does ${j1} ÷ (${n1} × ${d1}) = ${j1 / (n1 * d1)}.`,
    }),
  };
}
// The whole job counted in worker-days.
function jobKit(n1, d1, lab) {
  const answer = rat(n1 * d1);
  const all = [
    { value: rat(n1 + d1), mistake: M(2) }, // added the two numbers instead of multiplying
    { value: rat(d1), mistake: M(4) }, // stopped at the days
  ];
  const k = (n1 + d1) % all.length;
  return {
    answer,
    check: rat(n1 * d1),
    distractors: take(answer, [...all.slice(k), ...all.slice(0, k)]),
    why: whys(N, {
      s1: `You counted the job in worker-${lab.days}: each of the ${n1} ${lab.who} works for ${d1} ${lab.days}, so ${n1} × ${d1} = ${n1 * d1}.`,
      s4: `You checked it: ${n1} × ${d1} = ${n1 * d1} worker-${lab.days} is the whole job.`,
    }),
  };
}
// The rest of the job, after `worked` days and with only `crew` left.
// per = units one worker does in a day (1 when the job is counted in worker-days).
function restKit({ n1, d1, total, worked, per, crew, left, lab }) {
  const perTxt = per === 1 ? '' : ` × ${per}`;
  const days = left / (crew * per);
  const answer = rat(left, crew * per);
  const all = [
    { value: rat(total, crew * per), mistake: M(2) }, // used the whole job again
    { value: rat(left), mistake: M(4) }, // stopped at the work that is left
    { value: rat(left, n1 * per), mistake: M(3) }, // divided by the old crew
  ];
  const k = (n1 + worked + crew + left) % all.length;
  return {
    answer,
    check: rat(left, crew * per),
    distractors: take(answer, [...all.slice(k), ...all.slice(0, k)]),
    why: whys(N, {
      s1: `You found the whole job first: ${n1} × ${d1}${perTxt} = ${total} ${lab.unit}.`,
      s2: `Take off the work done: ${n1} × ${d1}${perTxt} − ${n1} × ${worked}${perTxt} = ${left} ${lab.unit} left.`,
      s3: `${n1} × ${d1}${perTxt} − ${n1} × ${worked}${perTxt} = ${left} left. ${left} ÷ ${per === 1 ? crew : `(${crew}${perTxt})`} = ${days} more ${lab.days}.`,
      s4: `Check: ${crew} × ${days}${perTxt} = ${left}, the same as ${n1} × ${d1}${perTxt} − ${n1} × ${worked}${perTxt}.`,
    }),
  };
}
// The crew that would finish a job counted in worker-days in `want` days.
function deadlineKit(total, want, lab) {
  const answer = rat(total, want);
  const all = [
    { value: rat(total), mistake: M(4) }, // stopped at the whole job
    { value: rat(total * want), mistake: M(2) }, // multiplied instead of dividing
  ];
  const k = (total + want) % all.length;
  return {
    answer,
    check: rat(total, want),
    distractors: take(answer, [...all.slice(k), ...all.slice(0, k)]),
    why: whys(N, {
      s1: `You counted the whole job: ${total} worker-${lab.days}.`,
      s2: `Spreading those worker-${lab.days} over the ${want} ${lab.days} of the deadline gives ${total} ÷ ${want} = ${total / want} ${lab.who}.`,
      s4: `You checked it: ${total / want} × ${want} = ${total} worker-${lab.days}.`,
    }),
  };
}
// The crew that would finish the job in `want` days.
function needKit(job, per, want, lab) {
  const answer = rat(job, per * want);
  const all = [
    { value: rat(job, per), mistake: M(4) }, // stopped at the job for one worker
    { value: rat(per * want), mistake: M(1) }, // one worker's share over the whole time
  ];
  const k = (job + want) % all.length;
  return {
    answer,
    check: rat(job, per * want),
    distractors: take(answer, [...all.slice(k), ...all.slice(0, k)]),
    why: whys(N, {
      s1: `You kept the one-${lab.day} rate of ${per} ${lab.unit} per ${sing(lab.who)}.`,
      s2: `Every ${lab.day} of the deadline adds one more worker's share, so the group must clear ${per} × ${want} = ${per * want} ${lab.unit} ${art(lab.day)} ${lab.day}.`,
      s3: `${job} ÷ (${per} × ${want}) = ${job / (per * want)} ${lab.who}.`,
      s4: `You checked it: ${job / (per * want)} × ${per} × ${want} = ${job} ${lab.unit}.`,
    }),
  };
}
// ---------------- samples ----------------
// `per` units per worker per day for n1 workers over d1 days, and for n2 workers it takes `ans` days.
// cfg = { nLo, nHi, dLo, dHi, perLo, perHi, ansLo, ansHi }
function rateSample(rng, cfg) {
  const { nLo, nHi, dLo, dHi, perLo, perHi, ansLo, ansHi } = cfg;
  for (;;) {
    const n1 = rng.int(nLo, nHi);
    const d1 = rng.int(dLo, dHi);
    const per = rng.int(perLo, perHi);
    const n2 = rng.int(nLo, nHi);
    const ans = rng.int(ansLo, ansHi);
    if (n1 === n2) continue;
    const j1 = n1 * d1 * per;
    const j2 = n2 * per * ans;
    if (j1 === j2 || j2 <= 0) continue;
    return { n1, d1, per, j1, n2, j2, ans };
  }
}
// The same, plus a deadline that gives a whole number of workers.
function rateExamSample(rng, cfg) {
  for (;;) {
    const p = rateSample(rng, cfg);
    const wants = [];
    for (let w = 2; w <= 12; w++) if (p.j1 % (p.per * w) === 0) wants.push(w);
    if (!wants.length) continue;
    const want = rng.pick(wants);
    const crew2 = p.j1 / (p.per * want);
    if (crew2 === p.n1 || crew2 === p.n2 || crew2 < 2) continue;
    return { ...p, want, crew2 };
  }
}
// Exam: the job in worker-days, some workers go home, then a crew for a deadline.
function harvestSample(rng) {
  for (;;) {
    const n1 = rng.int(10, 20);
    const d1 = rng.int(10, 20);
    const total = n1 * d1;
    const worked = rng.pick([3, 4, 5, 6]);
    const gone = rng.int(2, 5);
    const crew = n1 - gone;
    const left = total - n1 * worked;
    const want = d1 - rng.pick([2, 3, 4]);
    if (crew < 2 || left <= 0 || want < 2) continue;
    if (left % crew !== 0 || total % want !== 0) continue;
    const days = left / crew;
    const crew2 = total / want;
    if (days === d1 || crew2 === n1) continue;
    return { n1, d1, total, worked, gone, crew, left, days, want, crew2 };
  }
}
// Exam: metres of road, the rate per worker, some leaving, then a crew for a deadline.
function roadSample(rng) {
  for (;;) {
    const n1 = rng.int(8, 16);
    const d1 = rng.int(10, 20);
    const per = rng.int(2, 6);
    const j1 = n1 * d1 * per;
    const worked = rng.pick([4, 5, 6]);
    const gone = rng.int(2, 6);
    const crew = n1 - gone;
    const done = n1 * worked * per;
    const left = j1 - done;
    const want = d1 - rng.pick([2, 3, 4]);
    if (crew < 2 || left <= 0 || want < 2) continue;
    if (left % (crew * per) !== 0 || j1 % (per * want) !== 0) continue;
    const days = left / (crew * per);
    const crew2 = j1 / (per * want);
    if (days === d1 || crew2 === n1 || crew2 < 2) continue;
    return { n1, d1, per, j1, worked, gone, crew, done, left, days, want, crew2 };
  }
}
export default {
  nodeId: N,
  displayStyle: 'decimal',
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'divided by the work one worker does in a day and never multiplied by the new group',
      step: S(2),
      reveals: [N],
      feedback: 'That is what ONE worker does. Your new group has more hands than that, so multiply by the size of the group first.',
    },
    [M(2)]: {
      id: M(2),
      did: 'worked out the one-worker rate with the workers only and forgot the days',
      step: S(1),
      reveals: [N],
      feedback: 'The job did not take one day. Divide the job by the workers AND by the days to get one worker’s day.',
    },
    [M(3)]: {
      id: M(3),
      did: 'used worker-days and ignored that the size of the job changed',
      step: S(3),
      reveals: ['RATIO-9.01'],
      feedback: 'The job is a different size now. Did your answer use the new job size at all?',
    },
    [M(4)]: {
      id: M(4),
      did: 'stopped at how much the group gets through in one day',
      step: S(3),
      reveals: [N],
      feedback: 'That is one day of work. How many of those days fit into the job? Divide by it.',
    },
    [M(5)]: {
      id: M(5),
      did: 'divided the other way round, per day over the job',
      step: S(3),
      reveals: [N],
      feedback: 'Days = job ÷ job per day. Dividing the other way gives a sliver of a day, which cannot be right for a whole job.',
    },
    [M(6)]: {
      id: M(6),
      did: 'scaled the old days by the change in the job and ignored the change in the group',
      step: S(2),
      reveals: ['RATIO-9.01'],
      feedback: 'A bigger group works faster. Did your answer use the new group at all?',
    },
  },
  templates: [
    // ---------------- easy ----------------
    {
      id: `${N}/t-easy-pipe`,
      band: 'easy',
      kind: 'word',
      wording: 'Laying a water pipe',
      sample: (rng) => rateSample(rng, { nLo: 2, nHi: 4, dLo: 2, dHi: 4, perLo: 5, perHi: 15, ansLo: 2, ansHi: 6 }),
      build({ n1, j1, d1, n2, j2 }) {
        const lab = { who: 'workers', unit: 'm of pipe', day: 'day', days: 'days' };
        return {
          wording: 'Laying a water pipe',
          context: 'workers-laying-a-water-pipe',
          stem: `${n1} workers lay ${j1} m of pipe in ${d1} days.`,
          parts: [{ prompt: `How many days do ${n2} workers need to lay ${j2} m of pipe, each worker going at the same rate? ${NUM}`, unit: 'days', ...rateKit(n1, j1, d1, n2, j2, lab) }],
        };
      },
    },
    {
      id: `${N}/t-easy-trees`,
      band: 'easy',
      kind: 'word',
      wording: 'Planting trees on a school plot',
      sample: (rng) => rateSample(rng, { nLo: 3, nHi: 6, dLo: 3, dHi: 6, perLo: 5, perHi: 20, ansLo: 2, ansHi: 8 }),
      build({ n1, j1, d1, n2, j2 }) {
        const lab = { who: 'workers', unit: 'trees', day: 'day', days: 'days' };
        return {
          wording: 'Planting trees on a school plot',
          context: 'workers-planting-trees',
          stem: `${n1} workers plant ${j1} trees in ${d1} days.`,
          parts: [{ prompt: `How many days do ${n2} workers need to plant ${j2} trees, each planting at the same rate? ${NUM}`, unit: 'days', ...rateKit(n1, j1, d1, n2, j2, lab) }],
        };
      },
    },
    {
      id: `${N}/t-easy-weeding`,
      band: 'easy',
      kind: 'word',
      wording: 'Weeding a shamba',
      sample: (rng) => rateSample(rng, { nLo: 2, nHi: 5, dLo: 2, dHi: 5, perLo: 8, perHi: 20, ansLo: 2, ansHi: 7 }),
      build({ n1, j1, d1, n2, j2 }) {
        const lab = { who: 'workers', unit: 'm²', day: 'day', days: 'days' };
        return {
          wording: 'Weeding a shamba',
          context: 'workers-weeding-a-shamba',
          stem: `${n1} workers weed ${j1} m² of a shamba in ${d1} days.`,
          parts: [{ prompt: `How many days do ${n2} workers need to weed ${j2} m², each weeding at the same rate? ${NUM}`, unit: 'days', ...rateKit(n1, j1, d1, n2, j2, lab) }],
        };
      },
    },
    {
      id: `${N}/t-easy-pumps`,
      band: 'easy',
      kind: 'word',
      wording: 'Pumps lifting water',
      sample: (rng) => rateSample(rng, { nLo: 2, nHi: 4, dLo: 3, dHi: 6, perLo: 20, perHi: 60, ansLo: 2, ansHi: 6 }),
      build({ n1, j1, d1, n2, j2 }) {
        const lab = { who: 'pumps', unit: 'litres', day: 'hour', days: 'hours' };
        return {
          wording: 'Pumps lifting water',
          context: 'pumps-lifting-water-from-a-well',
          stem: `${n1} pumps lift ${j1} litres of water in ${d1} hours.`,
          parts: [{ prompt: `How many hours do ${n2} pumps need to lift ${j2} litres, each pump working at the same rate? ${NUM}`, unit: 'hours', ...rateKit(n1, j1, d1, n2, j2, lab) }],
        };
      },
    },
    // ---------------- standard ----------------
    {
      id: `${N}/t-std-trench`,
      band: 'standard',
      kind: 'word',
      wording: 'Digging a trench for a water pipe',
      sample: (rng) => rateSample(rng, { nLo: 4, nHi: 8, dLo: 3, dHi: 6, perLo: 10, perHi: 20, ansLo: 3, ansHi: 9 }),
      build({ n1, j1, d1, n2, j2 }) {
        const lab = { who: 'workers', unit: 'm of trench', day: 'day', days: 'days' };
        return {
          wording: 'Digging a trench for a water pipe',
          context: 'workers-digging-a-trench',
          stem: `${n1} workers dig ${j1} m of trench in ${d1} days.`,
          parts: [{ prompt: `Working at the same rate, how many days do ${n2} workers need to dig ${j2} m of trench? ${NUM}`, unit: 'days', ...rateKit(n1, j1, d1, n2, j2, lab) }],
        };
      },
    },
    {
      id: `${N}/t-std-fence`,
      band: 'standard',
      kind: 'word',
      wording: 'Building a school fence',
      sample: (rng) => rateSample(rng, { nLo: 6, nHi: 12, dLo: 4, dHi: 8, perLo: 6, perHi: 15, ansLo: 3, ansHi: 9 }),
      build({ n1, j1, d1, n2, j2 }) {
        const lab = { who: 'workers', unit: 'm of fence', day: 'day', days: 'days' };
        return {
          wording: 'Building a school fence',
          context: 'workers-building-a-school-fence',
          stem: `${n1} workers build ${j1} m of fence in ${d1} days.`,
          parts: [{ prompt: `How many days do ${n2} workers need to build ${j2} m of fence, each working at the same rate? ${NUM}`, unit: 'days', ...rateKit(n1, j1, d1, n2, j2, lab) }],
        };
      },
    },
    {
      id: `${N}/t-std-tea`,
      band: 'standard',
      kind: 'word',
      wording: 'Picking tea on an estate',
      sample: (rng) => rateSample(rng, { nLo: 8, nHi: 16, dLo: 4, dHi: 8, perLo: 10, perHi: 30, ansLo: 3, ansHi: 10 }),
      build({ n1, j1, d1, n2, j2 }) {
        const lab = { who: 'pickers', unit: 'kg of tea', day: 'day', days: 'days' };
        return {
          wording: 'Picking tea on an estate',
          context: 'tea-pickers-on-an-estate',
          stem: `${n1} tea pickers pick ${j1} kg of tea in ${d1} days.`,
          parts: [{ prompt: `How many days do ${n2} pickers need to pick ${j2} kg of tea, each picking at the same rate? ${NUM}`, unit: 'days', ...rateKit(n1, j1, d1, n2, j2, lab) }],
        };
      },
    },
    {
      id: `${N}/t-std-printers`,
      band: 'standard',
      kind: 'word',
      wording: 'Printing exercise books',
      sample: (rng) => {
        for (;;) {
          const p = rateSample(rng, { nLo: 3, nHi: 6, dLo: 3, dHi: 6, perLo: 20, perHi: 60, ansLo: 2, ansHi: 6 });
          const d2 = rng.pick([3, 4, 5]);
          if (d2 !== p.d1) return { ...p, d2 };
        }
      },
      build({ n1, j1, d1, n2, d2 }) {
        const lab = { who: 'machines', unit: 'books', day: 'day', days: 'days' };
        return {
          wording: 'Printing exercise books',
          context: 'machines-printing-exercise-books',
          stem: `${n1} machines print ${j1} exercise books in ${d1} days.`,
          parts: [{ prompt: `Working at the same rate, how many books do ${n2} machines print in ${d2} days? ${NUM}`, unit: 'books', ...outputKit(n1, j1, d1, n2, d2, lab) }],
        };
      },
    },
    {
      id: `${N}/t-std-cement`,
      band: 'standard',
      kind: 'word',
      wording: 'Filling a store with bags of cement',
      sample: (rng) => rateSample(rng, { nLo: 2, nHi: 5, dLo: 2, dHi: 5, perLo: 15, perHi: 40, ansLo: 2, ansHi: 7 }),
      build({ n1, j1, d1, n2, j2 }) {
        const lab = { who: 'porters', unit: 'bags of cement', day: 'day', days: 'days' };
        return {
          wording: 'Filling a store with bags of cement',
          context: 'porters-carrying-bags-of-cement',
          stem: `${n1} porters carry ${j1} bags of cement into a store in ${d1} days.`,
          parts: [{ prompt: `How many days do ${n2} porters need to carry ${j2} bags, each carrying at the same rate? ${NUM}`, unit: 'days', ...rateKit(n1, j1, d1, n2, j2, lab) }],
        };
      },
    },
    // ---------------- exam ----------------
    {
      id: `${N}/t-exam-harvest`,
      band: 'exam',
      kind: 'word',
      wording: 'Harvesting a farm before the rain',
      sample: (rng) => harvestSample(rng),
      build({ n1, d1, total, worked, gone, crew, left, want }) {
        const lab = { who: 'workers', unit: 'worker-days', day: 'day', days: 'days' };
        return {
          wording: 'Harvesting a farm before the rain',
          context: 'workers-harvesting-a-farm-before-the-rain',
          stem: `${n1} workers can harvest a farm in ${d1} days.`,
          parts: [
            { label: '(a)', marks: 2, prompt: `How many worker-days is the whole job? ${NUM}`, unit: 'worker-days', ...jobKit(n1, d1, lab) },
            {
              label: '(b)',
              marks: 3,
              prompt: `They work for ${worked} days. Then ${gone} of the workers are sent to another farm. How many more days does the crew that is left need? ${NUM}`,
              unit: 'days',
              ...restKit({ n1, d1, total, worked, per: 1, crew, left, lab }),
            },
            { label: '(c)', marks: 2, prompt: `The farmer now wants the whole job done in ${want} days. How many workers must she hire from the start? ${NUM}`, unit: 'workers', ...deadlineKit(total, want, lab) },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-road`,
      band: 'exam',
      kind: 'word',
      wording: 'Building a village access road',
      sample: (rng) => roadSample(rng),
      build({ n1, d1, per, j1, worked, gone, crew, left, want }) {
        const lab = { who: 'workers', unit: 'm of road', day: 'day', days: 'days' };
        return {
          wording: 'Building a village access road',
          context: 'workers-building-a-village-access-road',
          stem: `${n1} workers can build ${j1} m of road in ${d1} days.`,
          parts: [
            { label: '(a)', marks: 2, prompt: `How many metres of road does one worker build in one day? ${NUM}`, unit: 'm', ...perKit(j1, n1, d1, lab) },
            {
              label: '(b)',
              marks: 3,
              prompt: `After ${worked} days, ${gone} of the workers are moved to another site. How many more days do the workers who stay need to finish the road? ${NUM}`,
              unit: 'days',
              ...restKit({ n1, d1, total: j1, worked, per, crew, left, lab }),
            },
            { label: '(c)', marks: 2, prompt: `Suppose no one leaves and the chief wants the road finished in ${want} days instead. How many workers would the gang need from the start? ${NUM}`, unit: 'workers', ...needKit(j1, per, want, lab) },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-machines`,
      band: 'exam',
      kind: 'word',
      wording: 'A workshop making desks',
      sample: (rng) => rateExamSample(rng, { nLo: 4, nHi: 8, dLo: 4, dHi: 8, perLo: 5, perHi: 15, ansLo: 3, ansHi: 9 }),
      build({ n1, d1, per, j1, n2, j2, want }) {
        const lab = { who: 'carpenters', unit: 'desks', day: 'day', days: 'days' };
        return {
          wording: 'A workshop making desks',
          context: 'carpenters-making-school-desks',
          stem: `${n1} carpenters make ${j1} desks in ${d1} days.`,
          parts: [
            { label: '(a)', marks: 2, prompt: `How many desks does one carpenter make in one day? ${NUM}`, unit: 'desks', ...perKit(j1, n1, d1, lab) },
            { label: '(b)', marks: 3, prompt: `How many days do ${n2} carpenters need to make ${j2} desks, each working at the same rate? ${NUM}`, unit: 'days', ...rateKit(n1, j1, d1, n2, j2, lab) },
            { label: '(c)', marks: 2, prompt: `The school needs all ${j1} desks in ${want} days. How many carpenters must the workshop put on the job? ${NUM}`, unit: 'carpenters', ...needKit(j1, per, want, lab) },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-drones`,
      band: 'exam',
      kind: 'word',
      wording: 'Drones planting seedlings',
      sample: (rng) => rateExamSample(rng, { nLo: 3, nHi: 6, dLo: 4, dHi: 8, perLo: 20, perHi: 50, ansLo: 3, ansHi: 8 }),
      build({ n1, d1, per, j1, n2, j2, want }) {
        const lab = { who: 'drones', unit: 'seedlings', day: 'day', days: 'days' };
        return {
          wording: 'Drones planting seedlings',
          context: 'drones-planting-seedlings-on-a-hillside',
          stem: `In a trial, ${n1} drones plant ${j1} seedlings on a hillside in ${d1} days.`,
          parts: [
            { label: '(a)', marks: 2, prompt: `How many seedlings does one drone plant in one day? ${NUM}`, unit: 'seedlings', ...perKit(j1, n1, d1, lab) },
            { label: '(b)', marks: 3, prompt: `How many days would ${n2} drones need to plant ${j2} seedlings, each working at the same rate? ${NUM}`, unit: 'days', ...rateKit(n1, j1, d1, n2, j2, lab) },
            { label: '(c)', marks: 2, prompt: `The whole hillside needs ${j1} seedlings in ${want} days. How many drones would be needed? ${NUM}`, unit: 'drones', ...needKit(j1, per, want, lab) },
          ],
        };
      },
    },
  ],
};



