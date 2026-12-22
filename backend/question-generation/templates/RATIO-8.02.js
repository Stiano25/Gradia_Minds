// RATIO-8.02 Express a fraction as a ratio and a ratio as a fraction.
// A ratio compares part with part; a fraction compares part with the whole.
// answer = part over (all the parts added);  fraction to ratio = part : (whole - part).
// Hand-written (no `pending` flag), so concept-brain/lessons/build-modules.js skips it.
import { rat } from '../lib/answers.js';
import { gcd, reduce, listOf, take, whys, byFactors, pickRatio, pickRatioSorted, someone } from '../lib/ratioq.js';

const N = 'RATIO-8.02';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
const BOX2 = 'Type the two numbers in order, with and between them.';
const FRAC = 'Type the fraction only, like 3/100.';
const total = (ns) => ns.reduce((s, n) => s + n, 0);
const partsOf = (n) => `${n} part${n === 1 ? '' : 's'}`;

// ratio a : b -> the fraction of the whole that one part fills (pick 0 = a, pick 1 = b)
function partFrac(a, b, pick) {
  const p = pick === 0 ? a : b, o = pick === 0 ? b : a, t = a + b;
  const answer = rat(p, t);
  const [cp, ct] = byFactors([p, t]);
  const g = gcd(p, t) || 1;
  return {
    answer,
    check: rat(cp, ct),
    distractors: take(answer, [
      { value: rat(p, o), mistake: M(1) },
      { value: rat(o, t), mistake: M(2) },
      { value: rat(o, p), mistake: M(3) },
      { value: rat(t, p), mistake: M(4) },
    ]),
    why: whys(N, {
      s1: `You added ${a} + ${b} = ${t} parts in the whole.`,
      s2: `You put ${partsOf(p)} over the whole of ${partsOf(t)}.`,
      s4: g > 1 ? `You divided ${p} and ${t} by ${g} to get ${answer.n}/${answer.d}.` : `You checked ${p} and ${t} share no factor except 1.`,
    }),
  };
}

// ratio r1 : r2 : r3 -> the fraction of the whole that part `pick` fills, in simplest form
function partFrac3(rs, pick) {
  const t = total(rs), p = rs[pick], o = rs.filter((_, i) => i !== pick);
  const answer = rat(p, t);
  const [cp, ct] = byFactors([p, t]);
  const g = gcd(p, t) || 1;
  return {
    answer,
    check: rat(cp, ct),
    distractors: take(answer, [
      { value: rat(p, o[0] + o[1]), mistake: M(1) },
      { value: rat(o[0], t), mistake: M(2) },
      { value: rat(p, o[0]), mistake: M(3) },
      { value: rat(t, p), mistake: M(4) },
    ]),
    why: whys(N, {
      s1: `You added ${rs.join(' + ')} = ${t} parts in the whole.`,
      s2: `You put ${partsOf(p)} over the whole of ${partsOf(t)}.`,
      s4: g > 1 ? `You divided ${p} and ${t} by ${g} to get ${answer.n}/${answer.d}.` : `You checked ${p} and ${t} share no factor except 1.`,
    }),
  };
}

// the fraction of the whole that is NOT the picked part
function notFrac(rs, pick) {
  const t = total(rs), p = rs[pick], rest = t - p;
  const answer = rat(rest, t);
  const [cp, ct] = byFactors([rest, t]);
  const g = gcd(rest, t) || 1;
  return {
    answer,
    check: rat(cp, ct),
    distractors: take(answer, [
      { value: rat(p, t), mistake: M(2) },
      { value: rat(t, rest), mistake: M(4) },
      { value: rat(p, rest), mistake: M(1) },
    ]),
    why: whys(N, {
      s1: `You added ${rs.join(' + ')} = ${t} parts in the whole.`,
      s2: `You took ${partsOf(rest)} that are left over the whole of ${partsOf(t)}.`,
      s4: g > 1 ? `You divided ${rest} and ${t} by ${g} to get ${answer.n}/${answer.d}.` : `You checked ${rest} and ${t} share no factor except 1.`,
    }),
  };
}
// the fraction g/w of a group is one part -> that part : the rest, in simplest form
function restPair(g, w) {
  const rest = w - g, d = gcd(g, rest) || 1;
  const answer = listOf(reduce([g, rest]));
  return {
    answer,
    check: listOf(byFactors([g, rest])),
    distractors: take(answer, [
      { value: listOf(reduce([g, w])), mistake: M(1) },
      { value: listOf(reduce([rest, g])), mistake: M(2) },
      { value: listOf(reduce([w, g])), mistake: M(4) },
    ]),
    why: whys(N, {
      s3: `You took ${w} − ${g} = ${rest} for the rest, so the ratio was ${g} : ${rest}.`,
      s4: d > 1 ? `You divided ${g} and ${rest} by ${d} to get ${g / d} : ${rest / d}.` : `You checked ${g} and ${rest} share no factor except 1.`,
    }),
  };
}

// the other way round: the rest : that part, in simplest form
function restPairRev(g, w) {
  const rest = w - g, d = gcd(rest, g) || 1;
  const answer = listOf(reduce([rest, g]));
  return {
    answer,
    check: listOf(byFactors([rest, g])),
    distractors: take(answer, [
      { value: listOf(reduce([g, rest])), mistake: M(2) },
      { value: listOf(reduce([rest, w])), mistake: M(1) },
      { value: listOf(reduce([w, rest])), mistake: M(4) },
    ]),
    why: whys(N, {
      s3: `You took ${w} − ${g} = ${rest} for the rest and put it first: ${rest} : ${g}.`,
      s4: d > 1 ? `You divided ${rest} and ${g} by ${d} to get ${rest / d} : ${g / d}.` : `You checked ${rest} and ${g} share no factor except 1.`,
    }),
  };
}

// a fraction g/w with the whole w a bit bigger, and g not half of w (so part and rest differ)
const fractionOf = (rng, ws) => {
  for (;;) {
    const w = rng.pick(ws), g = rng.int(1, w - 1);
    if (2 * g !== w) return { g, w };
  }
};

export default {
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'mixed up one part out of the whole group with one part compared to the other part',
      step: S(2),
      reveals: ['ROOT-fractions-write-one-number-as-a-fraction-of-another'],
      feedback: 'Check what each number stands for: one part or the whole group. A fraction is a part out of the whole. A ratio of two groups is part to part.',
    },
    [M(2)]: {
      id: M(2),
      did: 'picked the other part instead of the part the question named',
      step: S(2),
      reveals: [N],
      feedback: 'Read again which group the question asks about. Use that group\'s number. In a ratio, keep the order of the names.',
    },
    [M(3)]: {
      id: M(3),
      did: 'forgot to add the parts, used the other part as the bottom',
      step: S(1),
      reveals: ['ROOT-add-whole-numbers'],
      feedback: 'The group is both parts together. Add the ratio numbers first.',
    },
    [M(4)]: {
      id: M(4),
      did: 'put the whole group where one part belongs',
      step: S(2),
      reveals: ['ROOT-fractions-write-one-number-as-a-fraction-of-another'],
      feedback: 'Check where the whole belongs. A fraction has the part on top and the whole below. A ratio of two groups uses only the two parts.',
    },
  },
  templates: [
    // ---------------- easy ----------------
    {
      id: `${N}/t-easy-class`,
      band: 'easy',
      kind: 'word',
      wording: 'Ratio to fraction: boys and girls',
      sample: (rng) => {
        const [a, b] = pickRatio(rng, 2, 7);
        return { a, b };
      },
      build({ a, b }) {
        return {
          wording: 'Ratio to fraction: boys and girls',
          context: 'class-of-learners',
          stem: `In a class the ratio of boys to girls is ${a} : ${b}.`,
          parts: [{ prompt: `What fraction of the class are girls? ${FRAC}`, ...partFrac(a, b, 1) }],
        };
      },
    },
    {
      id: `${N}/t-easy-flowers`,
      band: 'easy',
      kind: 'word',
      wording: 'Ratio to fraction: red flowers',
      sample: (rng) => {
        const [r, w] = pickRatio(rng, 2, 8);
        return { r, w };
      },
      build({ r, w }) {
        return {
          wording: 'Ratio to fraction: red flowers',
          context: 'flowers-in-a-vase',
          stem: `In a vase the ratio of red flowers to white flowers is ${r} : ${w}.`,
          parts: [{ prompt: `What fraction of the flowers are red? ${FRAC}`, ...partFrac(r, w, 0) }],
        };
      },
    },
    {
      id: `${N}/t-easy-farm`,
      band: 'easy',
      kind: 'word',
      wording: 'Fraction to ratio: maize and beans',
      sample: (rng) => fractionOf(rng, [5, 6, 8, 9, 10]),
      build({ g, w }) {
        return {
          wording: 'Fraction to ratio: maize and beans',
          context: 'maize-and-beans-on-a-plot',
          stem: `A farmer plants ${g}/${w} of a plot with maize and the rest with beans.`,
          parts: [{ prompt: `Write maize : beans as a ratio in its simplest form. ${BOX2}`, ...restPair(g, w) }],
        };
      },
    },
    {
      id: `${N}/t-easy-cats`,
      band: 'easy',
      kind: 'word',
      wording: 'Ratio to fraction: cats at a shelter',
      sample: (rng) => {
        const [c, d] = pickRatio(rng, 2, 9);
        return { c, d };
      },
      build({ c, d }) {
        return {
          wording: 'Ratio to fraction: cats at a shelter',
          context: 'cats-and-dogs',
          stem: `At a shelter the ratio of cats to dogs is ${c} : ${d}.`,
          parts: [{ prompt: `What fraction of the animals are cats? ${FRAC}`, ...partFrac(c, d, 0) }],
        };
      },
    },
    // ---------------- standard ----------------
    {
      id: `${N}/t-std-paint`,
      band: 'standard',
      kind: 'word',
      wording: 'Fraction to ratio: a paint mix',
      sample: (rng) => fractionOf(rng, [10, 12, 15, 16, 20, 24]),
      build({ g, w }) {
        return {
          wording: 'Fraction to ratio: a paint mix',
          context: 'paint-mix',
          stem: `A tin of paint is ${g}/${w} white and the rest is blue.`,
          parts: [{ prompt: `Write white : blue as a ratio in its simplest form. ${BOX2}`, ...restPair(g, w) }],
        };
      },
    },
    {
      id: `${N}/t-std-glasses`,
      band: 'standard',
      kind: 'word',
      wording: 'Fraction to ratio: learners with glasses',
      sample: (rng) => {
        for (;;) {
          const f = fractionOf(rng, [12, 15, 16, 18, 20, 25]);
          if (f.g > 1) return f;
        }
      },
      build({ g, w }) {
        return {
          wording: 'Fraction to ratio: learners with glasses',
          context: 'learners-with-glasses',
          stem: `${g}/${w} of the learners in a class wear glasses and the rest do not.`,
          parts: [{ prompt: `Write glasses : no glasses as a ratio in its simplest form. ${BOX2}`, ...restPair(g, w) }],
        };
      },
    },
    {
      id: `${N}/t-std-three`,
      band: 'standard',
      kind: 'word',
      wording: 'Three-part ratio to fraction',
      sample: (rng) => ({ rs: pickRatioSorted(rng, 3, 5) }),
      build({ rs }) {
        return {
          wording: 'Three-part ratio to fraction',
          context: 'ribbon-in-three-colours',
          stem: `A ribbon is cut into red, blue and green parts in the ratio ${rs.join(' : ')}.`,
          parts: [{ prompt: `What fraction of the ribbon is green? Give it in its simplest form. ${FRAC}`, ...partFrac3(rs, 2) }],
        };
      },
    },
    {
      id: `${N}/t-std-club`,
      band: 'standard',
      kind: 'word',
      wording: 'Ratio to fraction: club members',
      sample: (rng) => {
        const [b, g] = pickRatio(rng, 2, 12);
        return { b, g };
      },
      build({ b, g }) {
        return {
          wording: 'Ratio to fraction: club members',
          context: 'club-members',
          stem: `A club has boys and girls in the ratio ${b} : ${g}.`,
          parts: [{ prompt: `What fraction of the members are boys? ${FRAC}`, ...partFrac(b, g, 0) }],
        };
      },
    },
    {
      id: `${N}/t-std-juice`,
      band: 'standard',
      kind: 'word',
      wording: 'Fraction to ratio: juice and water',
      sample: (rng) => ({ ...fractionOf(rng, [15, 20, 24, 25, 30]), who: someone(rng) }),
      build({ g, w, who }) {
        return {
          wording: 'Fraction to ratio: juice and water',
          context: 'jug-of-mango-juice',
          stem: `${who} makes a drink that is ${g}/${w} mango juice and the rest water.`,
          parts: [{ prompt: `Write water : mango juice as a ratio in its simplest form. ${BOX2}`, ...restPairRev(g, w) }],
        };
      },
    },
    // ---------------- exam ----------------
    {
      id: `${N}/t-exam-paint`,
      band: 'exam',
      kind: 'word',
      wording: 'Exam: white and blue paint',
      sample: (rng) => fractionOf(rng, [8, 10, 12, 16, 20]),
      build({ g, w }) {
        const n = w - g;
        const [cp, ct] = byFactors([n, w]);
        const gb = gcd(n, w) || 1;
        return {
          wording: 'Exam: white and blue paint',
          context: 'paint-in-a-tin',
          stem: `Paint is mixed so that ${g}/${w} of it is white and the rest is blue.`,
          parts: [
            {
              label: '(a)',
              marks: 1,
              prompt: `What fraction of the paint is blue? ${FRAC}`,
              answer: rat(n, w),
              check: rat(cp, ct),
              distractors: take(rat(n, w), [
                { value: rat(g, w), mistake: M(2) },
                { value: rat(w, n), mistake: M(4) },
                { value: rat(g, n), mistake: M(1) },
              ]),
              why: whys(N, {
                s1: `You added the parts of the tin, ${g} + ${n} = ${w}.`,
                s3: `You took blue as ${w} − ${g} = ${n} out of the ${w} parts.`,
                s4: gb > 1 ? `You divided ${n} and ${w} by ${gb} to get ${cp}/${ct}.` : `You checked ${n} and ${w} share no factor except 1.`,
              }),
            },
            {
              label: '(b)',
              marks: 2,
              prompt: `Write white : blue as a ratio in its simplest form. ${BOX2}`,
              ...restPair(g, w),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-class`,
      band: 'exam',
      kind: 'word',
      wording: 'Exam: fraction of a class from a ratio',
      sample: (rng) => {
        const [a, b] = pickRatio(rng, 2, 8);
        return { a, b };
      },
      build({ a, b }) {
        return {
          wording: 'Exam: fraction of a class from a ratio',
          context: 'boys-and-girls-in-a-class',
          stem: `In a class the ratio of boys to girls is ${a} : ${b}.`,
          parts: [
            { label: '(a)', marks: 1, prompt: `What fraction of the class are girls? ${FRAC}`, ...partFrac(a, b, 1) },
            { label: '(b)', marks: 1, prompt: `What fraction of the class are boys? ${FRAC}`, ...partFrac(a, b, 0) },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-farm`,
      band: 'exam',
      kind: 'word',
      wording: 'Exam: a fraction of a farm, both orders',
      sample: (rng) => ({ ...fractionOf(rng, [9, 10, 12, 15, 20]), who: someone(rng) }),
      build({ g, w, who }) {
        return {
          wording: 'Exam: a fraction of a farm, both orders',
          context: 'farm-in-two-crops',
          stem: `${who} has a farm where ${g}/${w} of the land grows maize and the rest grows beans.`,
          parts: [
            {
              label: '(a)',
              marks: 1,
              prompt: `Write maize : beans as a ratio in its simplest form. ${BOX2}`,
              ...restPair(g, w),
            },
            {
              label: '(b)',
              marks: 2,
              prompt: `Now write beans : maize in its simplest form. ${BOX2}`,
              ...restPairRev(g, w),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-marbles`,
      band: 'exam',
      kind: 'word',
      wording: 'Exam: three colours of marbles',
      sample: (rng) => ({ rs: pickRatioSorted(rng, 3, 6) }),
      build({ rs }) {
        return {
          wording: 'Exam: three colours of marbles',
          context: 'bag-of-marbles',
          stem: `A bag holds red, yellow and blue marbles in the ratio ${rs.join(' : ')}.`,
          parts: [
            {
              label: '(a)',
              marks: 1,
              prompt: `What fraction of the marbles are red? Give it in its simplest form. ${FRAC}`,
              ...partFrac3(rs, 0),
            },
            {
              label: '(b)',
              marks: 2,
              prompt: `What fraction of the marbles are not red? Give it in its simplest form. ${FRAC}`,
              ...notFrac(rs, 0),
            },
          ],
        };
      },
    },
  ],
};

