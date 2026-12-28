// RATIO-9.03 Combined rate of work: two or three workers (or pipes) together.
// Turn every time into a rate (1/time), add the helpers (subtract the one that drains), flip the rate.
// Hand-written (no `pending` flag), so concept-brain/lessons/build-modules.js skips it.
import { rat } from '../lib/answers.js';
import { take, whys, lcmAll, people } from '../lib/ratioq.js';

const N = 'RATIO-9.03';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
const NUM = 'Type the number only.';
const FRAC = 'Type a fraction in its simplest form, like 3/8.';

// ---------------- fractions as [n, d], always in lowest terms ----------------
const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
function F(n, d = 1) {
  if (d === 0) throw new Error('zero denominator');
  const s = d < 0 ? -1 : 1;
  const g = gcd(n, d) || 1;
  return [(s * n) / g, (s * d) / g];
}
const addF = ([a, b], [c, d]) => F(a * d + c * b, b * d);
const subF = ([a, b], [c, d]) => F(a * d - c * b, b * d);
const mulF = ([a, b], k) => F(a * k, b);
// The combined rate when the given times all help: 1/t1 + 1/t2 (+ 1/t3).
const rateOf = (times) => times.reduce((r, t) => addF(r, F(1, t)), [0, 1]);
// The whole number of units that rate needs, or null when it is not a whole number.
const timeOf = (rate) => (rate[1] % rate[0] === 0 ? rate[1] / rate[0] : null);
const fTxt = ([n, d]) => (d === 1 ? `${n}` : `${n}/${d}`);
const isPos = (x) => Number.isInteger(x) && x > 0;

// ---------------- samplers ----------------
const divisorsOf = (n) => {
  const out = [];
  for (let d = 1; d * d <= n; d++) if (n % d === 0) { out.push(d); if (d !== n / d) out.push(n / d); }
  return out.sort((x, y) => x - y);
};
// 1/(T + u) + 1/(T + T²/u) = 1/T, so T is the whole number of units they take together.
const pairFor = (T, u) => [T + u, T + (T * T) / u];
// 1/(T − x) − 1/(T²/x − T) = 1/T: the first fills, the second drains, the net time is T.
const drainFor = (T, x) => [T - x, (T * T) / x - T];

// Two helpers together: both times whole, and the together time T whole as well.
function pairSample(rng, { tLo, tHi, maxTime }) {
  for (;;) {
    const T = rng.int(tLo, tHi);
    const u = rng.pick(divisorsOf(T * T).filter((v) => v !== T)); // u = T would make both times 2T
    const [a, b] = pairFor(T, u);
    if (!isPos(a) || !isPos(b) || Math.max(a, b) > maxTime) continue;
    return { T, a, b };
  }
}
// A tap that fills with a drain open: the drain is the slower of the two.
function drainSample(rng, { tLo, tHi, maxTime }) {
  for (;;) {
    const T = rng.int(tLo, tHi);
    const xs = divisorsOf(T * T).filter((x) => x < T);
    if (!xs.length) continue;
    const v = rng.pick(xs);
    const [a, b] = drainFor(T, v);
    if (a < 2 || !isPos(b) || Math.max(a, b) > maxTime) continue;
    return { T, a, b };
  }
}
// Three helpers whose together time is a whole number of units.
const TRIO_RAW = [
  [10, 15, 30], [6, 12, 4], [2, 3, 6], [4, 6, 12], [12, 15, 20], [8, 12, 24], [9, 18, 6],
  [20, 30, 60], [6, 9, 18], [12, 15, 10], [15, 20, 12], [8, 24, 12], [5, 20, 4], [3, 12, 4],
  [16, 48, 24], [18, 9, 6], [25, 100, 20], [7, 42, 6], [10, 20, 20], [30, 20, 60], [24, 8, 12],
];
const trioT = (ts) => timeOf(rateOf(ts));
// Two hours or more together: one helper alone is never a "together" question.
const TRIOS = TRIO_RAW.filter((ts) => isPos(trioT(ts)) && trioT(ts) >= 2);
// The two that are left when one of the three is called away.
function pairOf(ts) {
  for (let i = 0; i < ts.length; i++) {
    const two = ts.filter((_, j) => j !== i);
    const t = timeOf(rateOf(two));
    if (isPos(t) && t >= 2) return { out: ts[i], two, t };
  }
  return null;
}
const TRIOS_PAIR = TRIOS.filter((ts) => pairOf(ts));
const TRIOS_EVEN = TRIOS.filter((ts) => trioT(ts) % 2 === 0);
// ---------------- kits ----------------
// The common-denominator line, e.g. "2/6 + 1/6 = 3/6 = 1/2".
function addLine(times, rate) {
  const L = lcmAll(times);
  const tops = times.map((t) => L / t);
  return { L, txt: `${tops.map((x) => `${x}/${L}`).join(' + ')} = ${tops.reduce((s, x) => s + x, 0)}/${L} = ${fTxt(rate)}` };
}
// Times that all work together: the answer is the whole-job time.
function togetherKit(times, lab) {
  const rate = rateOf(times);
  const T = timeOf(rate);
  const { L, txt } = addLine(times, rate);
  const answer = rat(T);
  const all = [
    { value: rat(times.reduce((s, t) => s + t, 0)), mistake: M(1) }, // added the times
    { value: rat(times.length, times.reduce((s, t) => s + t, 0)), mistake: M(2) }, // tops and bottoms added
    { value: rat(rate[0], rate[1]), mistake: M(3) }, // stopped at the combined rate
    { value: rat(L), mistake: M(4) }, // stopped at the common denominator
    { value: rat(rate[0]), mistake: M(5) }, // took the top number
  ];
  const k = (T + times.reduce((s, t) => s + t, 0)) % all.length;
  return {
    answer,
    check: rat(rate[1], rate[0]),
    distractors: take(answer, [...all.slice(k), ...all.slice(0, k)]),
    why: whys(N, {
      s1: `You turned each time into the share of the ${lab.job} done in one ${lab.unit}: ${times.map((t) => `1/${t}`).join(' and ')}.`,
      s2: `You added those shares: ${txt} of the ${lab.job} in one ${lab.unit}.`,
      s3: `Together: ${times.map((t) => `1/${t}`).join(' + ')} = ${fTxt(rate)}. Then 1 ÷ ${fTxt(rate)} = ${T} ${lab.units}.`,
      s4: `You checked ${T} ${lab.units} is quicker than ${Math.min(...times)} ${lab.units}, the quickest one alone.`,
    }),
  };
}
// How much of the job they finish in one unit (a fraction answer).
function rateKit(times, lab) {
  const R = rateOf(times);
  const T = timeOf(R);
  const { L, txt } = addLine(times, R);
  const answer = rat(R[0], R[1]);
  const all = [
    { value: rat(times.length, times.reduce((s, t) => s + t, 0)), mistake: M(2) }, // tops and bottoms added
    { value: rat(times.reduce((s, t) => s + t, 0)), mistake: M(1) }, // added the times
    { value: rat(L), mistake: M(4) }, // stopped at the common denominator
    { value: rat(T), mistake: M(3) }, // flipped when the question did not ask for a time
  ];
  const k = (R[0] + R[1]) % all.length;
  return {
    answer,
    check: rat(times.reduce((s, t) => s + L / t, 0), L), // the same share, added over the common denominator
    distractors: take(answer, [...all.slice(k), ...all.slice(0, k)]),
    why: whys(N, {
      s1: `You turned each time into a share of the ${lab.job} done in one ${lab.unit}: ${times.map((t) => `1/${t}`).join(' and ')}.`,
      s2: `You added them over the common denominator ${L}: ${txt} of the ${lab.job}.`,
      s4: `You checked the share is less than 1: the whole ${lab.job} is not done in one ${lab.unit}.`,
    }),
  };
}
// A filling rate and a drain: subtract the drain's rate and flip.
function tapDrainKit(fillT, drainT, fillWho, lab) {
  const rate = subF(F(1, fillT), F(1, drainT));
  const T = timeOf(rate);
  const L = lcmAll([fillT, drainT]);
  const line = `${L / fillT}/${L} − ${L / drainT}/${L} = ${L / fillT - L / drainT}/${L} = ${fTxt(rate)}`;
  const answer = rat(T);
  const all = [
    { value: rat(fillT + drainT), mistake: M(1) }, // added the times
    { value: rat(2, fillT + drainT), mistake: M(2) }, // tops and bottoms added
    { value: rat(rate[0], rate[1]), mistake: M(3) }, // stopped at the net rate
    { value: rat(L), mistake: M(4) }, // stopped at the common denominator
    { value: rat(rate[0]), mistake: M(5) }, // took the top number
  ];
  const k = (fillT + drainT + rate[0]) % all.length;
  return {
    answer,
    check: rat(rate[1], rate[0]),
    distractors: take(answer, [...all.slice(k), ...all.slice(0, k)]),
    why: whys(N, {
      s1: `Each ${lab.unit}, 1/${fillT} goes in from ${fillWho} and the drain lets 1/${drainT} out.`,
      s2: `You subtracted over the common denominator ${L}: ${line} of the ${lab.job} in one ${lab.unit}.`,
      s3: `1/${fillT} − 1/${drainT} = ${fTxt(rate)} stays in each ${lab.unit}, so 1 ÷ ${fTxt(rate)} = ${T} ${lab.units}.`,
      s4: `You checked ${T} ${lab.units} is slower than ${fillT} ${lab.units}, as it must be with the drain open.`,
    }),
  };
}
// One works alone, the two together, and the answer is the second one's own time.
function aloneKit(a, T, lab) {
  const rate = subF(F(1, T), F(1, a));
  const b = timeOf(rate);
  const L = lcmAll([a, T]);
  const line = `${L / T}/${L} − ${L / a}/${L} = ${L / T - L / a}/${L} = ${fTxt(rate)}`;
  const answer = rat(b);
  const all = [
    { value: rat(a + T), mistake: M(1) }, // added the times
    { value: rat(2, a + T), mistake: M(2) }, // tops and bottoms added
    { value: rat(rate[0], rate[1]), mistake: M(3) }, // stopped at the rate
    { value: rat(L), mistake: M(4) }, // stopped at the common denominator
    { value: rat(rate[0]), mistake: M(5) }, // took the top number
  ];
  const k = (a + T + rate[0]) % all.length;
  return {
    answer,
    check: rat(rate[1], rate[0]),
    distractors: take(answer, [...all.slice(k), ...all.slice(0, k)]),
    why: whys(N, {
      s1: `You turned the together time into a rate: the two of them do 1/${T} of the ${lab.job} in one ${lab.unit}.`,
      s2: `Take the first one's share from both together: 1/${T} − 1/${a} = ${fTxt(rate)}.`,
      s3: `1/${T} − 1/${a} = ${fTxt(rate)}, and 1 ÷ ${fTxt(rate)} = ${b} ${lab.units}.`,
      s4: `You checked ${b} ${lab.units} alone is slower than ${T} ${lab.units} together.`,
    }),
  };
}
// What is still to do after k units of working together (a fraction answer).
function leftKit(times, k, lab) {
  const rate = rateOf(times);
  const T = timeOf(rate);
  const used = mulF(rate, k);
  const left = subF([1, 1], used);
  const { L, txt } = addLine(times, rate);
  const answer = rat(left[0], left[1]);
  const all = [
    { value: rat(used[0], used[1]), mistake: M(3) }, // gave the share done, not the share left
    { value: rat(left[0]), mistake: M(5) }, // took the top number
    { value: rat(times.length, times.reduce((s, t) => s + t, 0)), mistake: M(2) }, // tops and bottoms added
    { value: rat(L), mistake: M(4) }, // stopped at the common denominator
  ];
  const j = (T + used[0] + left[0]) % all.length;
  return {
    answer,
    check: rat(used[1] - used[0], used[1]),
    distractors: take(answer, [...all.slice(j), ...all.slice(0, j)]),
    why: whys(N, {
      s1: `You turned each time into a share of the ${lab.job} done in one ${lab.unit}: ${times.map((t) => `1/${t}`).join(' and ')}.`,
      s2: `Together they do ${txt} of the ${lab.job} in one ${lab.unit}.`,
      s3: `${k} × (${times.map((t) => `1/${t}`).join(' + ')}) = ${fTxt(used)}, so 1 − ${fTxt(used)} = ${fTxt(left)} is still to do.`,
      s4: `${k} × (${times.map((t) => `1/${t}`).join(' + ')}) = ${fTxt(used)}, and ${fTxt(used)} + ${fTxt(left)} = 1.`,
    }),
  };
}
export default {
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'added the times instead of the rates',
      step: S(1),
      reveals: [N],
      feedback: 'Do not just use the times. Find the share of the job each one does in one hour or one day. Add the shares that help. Subtract any share that is taken away.',
    },
    [M(2)]: {
      id: M(2),
      did: 'added the tops and the bottoms of the fractions and then flipped',
      step: S(2),
      reveals: ['FRAC-7.02'],
      feedback: 'You need the same denominator before you add or subtract. What is the smallest number both denominators go into?',
    },
    [M(3)]: {
      id: M(3),
      did: 'stopped at the share of the job and did not turn it into what was asked',
      step: S(3),
      reveals: [N],
      feedback: 'Check what the question asks for. Is it a share of the job or a time? Is it the whole job, a part, or what is left?',
    },
    [M(4)]: {
      id: M(4),
      did: 'stopped at the common denominator',
      step: S(2),
      reveals: ['FRAC-7.02'],
      feedback: 'The common denominator is a label on the fractions, not a time. First add the shares that help and subtract any taken away.',
    },
    [M(5)]: {
      id: M(5),
      did: 'read the top number of the fraction as the answer',
      step: S(3),
      reveals: [N],
      feedback: 'The top number of a fraction only counts parts. It is not the whole answer. Check what the question asks for.',
    },
  },
  templates: [
    // ---------------------------------------------------------------- easy
    {
      id: `${N}-t-easy-two-taps`,
      band: 'easy',
      kind: 'word',
      wording: 'Two taps filling one tank',
      sample: (rng) => pairSample(rng, { tLo: 2, tHi: 8, maxTime: 40 }),
      build({ a, b }) {
        const lab = { job: 'tank', unit: 'hour', units: 'hours' };
        return {
          stem: `One tap fills a water tank in ${a} hours. A second tap fills the same tank in ${b} hours.`,
          parts: [
            {
              prompt: `Both taps are turned on at the same time. How many hours does the tank take to fill? ${NUM}`,
              unit: 'hours',
              ...togetherKit([a, b], lab),
            },
          ],
        };
      },
    },
    {
      id: `${N}-t-easy-two-painters`,
      band: 'easy',
      kind: 'word',
      wording: 'Two painters on one wall',
      sample: (rng) => {
        const [p1, p2] = people(rng, 2);
        return { ...pairSample(rng, { tLo: 2, tHi: 8, maxTime: 36 }), p1, p2 };
      },
      build({ a, b, p1, p2 }) {
        const lab = { job: 'wall', unit: 'hour', units: 'hours' };
        return {
          stem: `${p1} can paint a wall in ${a} hours. ${p2} can paint the same wall in ${b} hours.`,
          parts: [
            {
              prompt: `They work together on the wall. How many hours do they take? ${NUM}`,
              unit: 'hours',
              ...togetherKit([a, b], lab),
            },
          ],
        };
      },
    },
    {
      id: `${N}-t-easy-same-time`,
      band: 'easy',
      kind: 'word',
      wording: 'Two diggers who work at the same speed',
      sample: (rng) => {
        const [p1, p2] = people(rng, 2);
        const T = rng.int(2, 10);
        return { a: 2 * T, T, p1, p2 };
      },
      build({ a, p1, p2 }) {
        const lab = { job: 'plot', unit: 'day', units: 'days' };
        return {
          stem: `${p1} can dig a plot in ${a} days. ${p2} works at exactly the same speed, so ${p2} also needs ${a} days.`,
          parts: [
            {
              prompt: `How many days do they take if they dig the same plot together? ${NUM}`,
              unit: 'days',
              ...togetherKit([a, a], lab),
            },
          ],
        };
      },
    },
    {
      id: `${N}-t-easy-drain`,
      band: 'easy',
      kind: 'word',
      wording: 'A tap filling a tank that leaks',
      sample: (rng) => drainSample(rng, { tLo: 3, tHi: 12, maxTime: 60 }),
      build({ a, b }) {
        const lab = { job: 'tank', unit: 'hour', units: 'hours' };
        return {
          stem: `A tap fills a tank in ${a} hours. A leak at the bottom of the tank empties a full tank in ${b} hours.`,
          parts: [
            {
              prompt: `The tap is opened while the leak is still there. How many hours does the tank take to fill? ${NUM}`,
              unit: 'hours',
              ...tapDrainKit(a, b, 'the tap', lab),
            },
          ],
        };
      },
    },
    // ---------------------------------------------------------------- standard
    {
      id: `${N}-t-std-three-pipes`,
      band: 'standard',
      kind: 'word',
      wording: 'Three inlet pipes filling a tank',
      sample: (rng) => ({ ts: rng.pick(TRIOS) }),
      build({ ts }) {
        const lab = { job: 'tank', unit: 'hour', units: 'hours' };
        return {
          stem: `A tank has three inlet pipes. On its own, the first pipe fills the tank in ${ts[0]} hours, the second in ${ts[1]} hours and the third in ${ts[2]} hours.`,
          parts: [
            {
              prompt: `All three pipes are opened together on an empty tank. How many hours does it take to fill? ${NUM}`,
              unit: 'hours',
              ...togetherKit(ts, lab),
            },
          ],
        };
      },
    },
    {
      id: `${N}-t-std-share-one-hour`,
      band: 'standard',
      kind: 'word',
      wording: 'The share of the job done in one hour',
      sample: (rng) => pairSample(rng, { tLo: 2, tHi: 8, maxTime: 30 }),
      build({ a, b }) {
        const lab = { job: 'tank', unit: 'hour', units: 'hours' };
        return {
          stem: `Tap A fills a tank in ${a} hours. Tap B fills the same tank in ${b} hours.`,
          parts: [
            {
              prompt: `Both taps run together for one hour. What fraction of the tank do they fill in that hour? ${FRAC}`,
              ...rateKit([a, b], lab),
            },
          ],
        };
      },
    },
    {
      id: `${N}-t-std-other-alone`,
      band: 'standard',
      kind: 'word',
      wording: 'Finding the other worker\'s own time',
      sample: (rng) => {
        const [p1, p2] = people(rng, 2);
        return { ...pairSample(rng, { tLo: 2, tHi: 6, maxTime: 30 }), p1, p2 };
      },
      build({ a, T, p1, p2 }) {
        const lab = { job: 'wall', unit: 'day', units: 'days' };
        return {
          stem: `${p1} can build a wall alone in ${a} days. ${p1} and ${p2} working together build the same wall in ${T} days.`,
          parts: [
            {
              prompt: `How many days would ${p2} need to build the wall alone? ${NUM}`,
              unit: 'days',
              ...aloneKit(a, T, lab),
            },
          ],
        };
      },
    },
    {
      id: `${N}-t-std-farm-together`,
      band: 'standard',
      kind: 'word',
      wording: 'Weeding a shamba together',
      sample: (rng) => {
        const [p1, p2] = people(rng, 2);
        return { ...pairSample(rng, { tLo: 2, tHi: 7, maxTime: 36 }), p1, p2 };
      },
      build({ a, b, p1, p2 }) {
        const lab = { job: 'shamba', unit: 'day', units: 'days' };
        return {
          stem: `${p1} can weed a shamba in ${a} days. ${p2} can weed the same shamba in ${b} days.`,
          parts: [
            {
              prompt: `They weed the shamba together. How many days do they take? ${NUM}`,
              unit: 'days',
              ...togetherKit([a, b], lab),
            },
          ],
        };
      },
    },
    {
      id: `${N}-t-std-printers`,
      band: 'standard',
      kind: 'word',
      wording: 'Two printers copying one book',
      sample: (rng) => pairSample(rng, { tLo: 2, tHi: 6, maxTime: 30 }),
      build({ a, b }) {
        const lab = { job: 'book', unit: 'hour', units: 'hours' };
        return {
          stem: `An old printer can copy a whole book in ${a} hours. A new printer can copy the same book in ${b} hours.`,
          parts: [
            {
              prompt: `Both printers copy the book at the same time. How many hours does it take? ${NUM}`,
              unit: 'hours',
              ...togetherKit([a, b], lab),
            },
          ],
        };
      },
    },
    // ---------------------------------------------------------------- exam
    {
      id: `${N}-t-exam-taps`,
      band: 'exam',
      kind: 'word',
      wording: 'Two taps, a drain and a water tank',
      sample: (rng) => pairSample(rng, { tLo: 3, tHi: 8, maxTime: 40 }),
      build({ a, b, T }) {
        const lab = { job: 'tank', unit: 'hour', units: 'hours' };
        const c = 2 * T; // the drain is slower than the two taps together
        return {
          stem: `A water tank has two taps. Tap A fills the empty tank on its own in ${a} hours. Tap B fills the empty tank on its own in ${b} hours.`,
          parts: [
            {
              label: '(a)',
              marks: 2,
              prompt: `What fraction of the tank do the two taps fill in one hour? ${FRAC}`,
              ...rateKit([a, b], lab),
            },
            {
              label: '(b)',
              marks: 1,
              prompt: `How many hours do the two taps need to fill the empty tank together? ${NUM}`,
              unit: 'hours',
              ...togetherKit([a, b], lab),
            },
            {
              label: '(c)',
              marks: 2,
              prompt: `There is also a drain pipe that empties a full tank in ${c} hours. Both taps and the drain are open. How many hours does the tank take to fill? ${NUM}`,
              unit: 'hours',
              ...tapDrainKit(T, c, 'the two taps together', lab),
            },
          ],
        };
      },
    },
    {
      id: `${N}-t-exam-farm`,
      band: 'exam',
      kind: 'word',
      wording: 'Digging over a shamba, then stopping',
      sample: (rng) => {
        const [p1, p2] = people(rng, 2);
        return { ...pairSample(rng, { tLo: 4, tHi: 9, maxTime: 48 }), p1, p2 };
      },
      build({ a, b, p1, p2 }) {
        const lab = { job: 'shamba', unit: 'day', units: 'days' };
        return {
          stem: `${p1} can dig over a shamba alone in ${a} days. ${p2} can dig over the same shamba alone in ${b} days.`,
          parts: [
            {
              label: '(a)',
              marks: 2,
              prompt: `Working together, what fraction of the shamba do they dig over in one day? ${FRAC}`,
              ...rateKit([a, b], lab),
            },
            {
              label: '(b)',
              marks: 1,
              prompt: `How many days do they need to dig over the whole shamba together? ${NUM}`,
              unit: 'days',
              ...togetherKit([a, b], lab),
            },
            {
              label: '(c)',
              marks: 2,
              prompt: `They work together for 2 days and then stop. What fraction of the shamba is still to be dug? ${FRAC}`,
              ...leftKit([a, b], 2, lab),
            },
          ],
        };
      },
    },
    {
      id: `${N}-t-exam-three-weavers`,
      band: 'exam',
      kind: 'word',
      wording: 'Three weavers when one falls sick',
      sample: (rng) => ({ ts: rng.pick(TRIOS_PAIR) }),
      build({ ts }) {
        const lab = { job: 'mat', unit: 'day', units: 'days' };
        const pr = pairOf(ts);
        return {
          stem: `Three weavers work on mats. Alone, the first weaver needs ${ts[0]} days for a mat, the second needs ${ts[1]} days and the third needs ${ts[2]} days.`,
          parts: [
            {
              label: '(a)',
              marks: 2,
              prompt: `If all three work together, what fraction of a mat do they weave in one day? ${FRAC}`,
              ...rateKit(ts, lab),
            },
            {
              label: '(b)',
              marks: 1,
              prompt: `How many days do all three need for one mat? ${NUM}`,
              unit: 'days',
              ...togetherKit(ts, lab),
            },
            {
              label: '(c)',
              marks: 2,
              prompt: `The weaver who needs ${pr.out} days falls sick, so only the other two work. How many days do those two need for one mat? ${NUM}`,
              unit: 'days',
              ...togetherKit(pr.two, lab),
            },
          ],
        };
      },
    },
    {
      id: `${N}-t-exam-robots`,
      band: 'exam',
      kind: 'word',
      wording: 'Robots building half a wall',
      sample: (rng) => ({ ts: rng.pick(TRIOS_EVEN) }),
      build({ ts }) {
        const lab = { job: 'wall', unit: 'hour', units: 'hours' };
        const T = trioT(ts);
        const half = T / 2;
        return {
          stem: `A workshop has three robots that build a brick wall. Alone, the first robot needs ${ts[0]} hours, the second needs ${ts[1]} hours and the third needs ${ts[2]} hours.`,
          parts: [
            {
              label: '(a)',
              marks: 2,
              prompt: `With all three robots working, what fraction of the wall is built in one hour? ${FRAC}`,
              ...rateKit(ts, lab),
            },
            {
              label: '(b)',
              marks: 1,
              prompt: `How many hours do the three robots need for the whole wall? ${NUM}`,
              unit: 'hours',
              ...togetherKit(ts, lab),
            },
            {
              label: '(c)',
              marks: 2,
              prompt: `The wall that has to be built is only half the usual size. How many hours do the three robots need for it? ${NUM}`,
              unit: 'hours',
              answer: rat(half),
              check: rat(T, 2), // half of the whole-job time, written as a fraction
              distractors: take(rat(half), [
                { value: rat(T), mistake: M(3) }, // gave the time for the whole job
                { value: rat(2 * T), mistake: M(3) }, // doubled instead of halving
                { value: rat(ts[0]), mistake: M(1) }, // used one robot's own time
              ]),
              why: whys(N, {
                s1: `You turned each time into a share of the ${lab.job} done in one ${lab.unit}: ${ts.map((t) => `1/${t}`).join(', ')}.`,
                s2: `Together they do ${addLine(ts, rateOf(ts)).txt} of the ${lab.job} in one ${lab.unit}, so the whole ${lab.job} needs ${T} ${lab.units}.`,
                s3: `All of it takes 1 ÷ (${ts.map((t) => `1/${t}`).join(' + ')}) = ${T}, so half takes ${T} ÷ 2 = ${half}.`,
                s4: `You checked ${half} ${half === 1 ? lab.unit : lab.units} is less than ${T} ${lab.units}, the time for the whole ${lab.job}.`,
              }),
            },
          ],
        };
      },
    },
  ],
};



