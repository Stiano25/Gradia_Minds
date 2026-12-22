// FRAC-7.11 Divide mixed numbers.
// answer = both numbers as improper fractions, then keep-flip-multiply; check = common bottom, divide the tops.
import { rat } from '../lib/answers.js';
import { top, show, pair, mixedTxt, take, proper, frac, whole, unit, gcd, lcm2, R } from '../lib/qkit.js';

const N = 'FRAC-7.11';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

// One "mixed ÷ mixed (or fraction, or whole)" question.
function divMix(a, b, prompt, extra = {}) {
  const A = rat(top(a), a.d), B = rat(top(b), b.d);
  const ans = R.mul(A, R.inv(B));
  // second route: same-size pieces (common bottom), then divide the tops
  const L = lcm2(a.d, b.d);
  const check = rat((top(a) * L) / a.d, (top(b) * L) / b.d);
  const cancels = gcd(top(a), top(b)) > 1 || gcd(a.d, b.d) > 1;
  const why = {
    [S(1)]: `As improper fractions: ${[a, b].map((o) => (show(o) === `${top(o)}/${o.d}` ? show(o) : `${show(o)} = ${top(o)}/${o.d}`)).join(' and ')}.`,
    [S(2)]: `${show(a) === `${top(a)}/${a.d}` ? '' : `${show(a)} = ${top(a)}/${a.d}. `}Keep ${top(a)}/${a.d}, flip ${show(b)} to ${b.d}/${top(b)}, and multiply.`,
    [S(3)]: cancels
      ? `You cancelled, then multiplied the tops and the bottoms.`
      : `Nothing cancels, so you multiplied the tops and the bottoms.`,
    [S(4)]:
      ans.d === 1
        ? `Your answer came out as the whole number ${pair(ans)}, so no mixed number was needed.`
        : ans.n < ans.d
          ? `Your answer ${pair(ans)} is less than 1, so it stays a fraction.`
          : `${show(a)} ÷ ${show(b)} = ${pair(ans)}, which is the mixed number ${mixedTxt(ans)}.`,
  };
  const cands = [
    // split the mixed numbers into whole parts and fraction parts
    b.w > 0 && {
      value: R.add(rat(a.w, b.w), b.n > 0 ? R.mul(rat(a.n, a.d), rat(b.d, b.n)) : rat(a.n, a.d)),
      mistake: M(1),
    },
    // divided only the whole parts
    b.w > 0 && a.n > 0 && { value: rat(a.w, b.w), mistake: M(1) },
    // dropped the whole part of the first number and divided the fraction on its own
    a.n > 0 && { value: R.mul(rat(a.n, a.d), R.inv(B)), mistake: M(1) },
    // did not flip
    { value: R.mul(A, B), mistake: M(2) },
    // flipped the wrong fraction (the first one)
    { value: R.mul(R.inv(A), B), mistake: M(3) },
    // flipped both fractions
    { value: R.mul(R.inv(A), R.inv(B)), mistake: M(4) },
  ].filter((c) => c && c.value && c.value.d > 0);
  return { ...extra, prompt, answer: ans, check, why, distractors: take(ans, cands, 4) };
}

// A story that needs a whole number: only full pieces count ('down'), or a part left over needs one more ('up').
function wholeMix(a, b, way, prompt, extra = {}) {
  const exact = divMix(a, b, prompt);
  const q = exact.answer;
  const down = Math.floor(q.n / q.d);
  const n = way === 'up' ? Math.ceil(q.n / q.d) : down;
  // second route: both lengths in same-size pieces, then whole-number division with a remainder
  const L = lcm2(a.d, b.d);
  const t1 = (top(a) * L) / a.d, t2 = (top(b) * L) / b.d;
  const rem = t1 % t2;
  const check = rat((t1 - rem) / t2 + (way === 'up' && rem ? 1 : 0));
  const sum = `${show(a)} ÷ ${show(b)} = ${mixedTxt(q)}`;
  const why = {
    ...exact.why,
    [S(4)]: q.d === 1
      ? `${sum} exactly, so the answer is ${n}.`
      : way === 'up'
        ? `${sum}. The part left over needs one more, so the answer is ${n}.`
        : `${sum}. Only full ones count, so the answer is ${n}.`,
  };
  const cands = [
    q.d !== 1 && { value: q, mistake: M(5) },
    q.d !== 1 && { value: rat(way === 'up' ? down : down + 1), mistake: M(5) },
    ...exact.distractors,
  ].filter(Boolean);
  return { ...extra, prompt, answer: rat(n), check, why, distractors: take(rat(n), cands, 4) };
}

export default {
  nodeId: N,
  displayStyle: 'mixed',
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'split the mixed numbers into whole parts and fraction parts',
      step: S(1),
      reveals: ['ROOT-mixed-numbers-to-improper-fractions'],
      feedback: 'Turn every mixed number into an improper fraction first, then divide.',
    },
    [M(2)]: {
      id: M(2),
      did: 'did not flip the second number',
      step: S(2),
      reveals: ['FRAC-7.10'],
      feedback: 'How many times does the second number fit into the first? Flip it before you multiply.',
    },
    [M(3)]: {
      id: M(3),
      did: 'flipped the wrong fraction (the first one)',
      step: S(2),
      reveals: ['FRAC-7.10'],
      feedback: 'Keep the first improper fraction. Only the one you divide by is flipped.',
    },
    [M(4)]: {
      id: M(4),
      did: 'flipped both fractions',
      step: S(2),
      reveals: ['FRAC-7.10'],
      feedback: 'Flip only the second fraction. Flipping both makes the answer far too small.',
    },
    [M(5)]: {
      id: M(5),
      did: 'did not turn the division into the whole number the story needs',
      step: S(4),
      reveals: [N],
      feedback: 'The question needs a whole number. Think about what happens to the part left over.',
    },
  },
  templates: [
    // ---- easy ----
    {
      id: `${N}/t-easy-mixed-by-unit`,
      band: 'easy',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => {
        const a = frac(rng, [2, 3, 4, 5], rng.int(1, 2));
        return { a, b: unit(a.d) };
      },
      build({ a, b }) {
        return { wording: 'Work out', parts: [divMix(a, b, `Work out ${show(a)} ÷ ${show(b)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-easy-mixed-by-two`,
      band: 'easy',
      kind: 'plain',
      wording: 'Divide',
      sample: (rng) => ({ a: frac(rng, [2, 3, 4, 5], rng.int(1, 2)), b: whole(2) }),
      build({ a, b }) {
        return { wording: 'Divide', parts: [divMix(a, b, `Divide ${show(a)} by 2. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-easy-mixed-by-small-whole`,
      band: 'easy',
      kind: 'plain',
      wording: 'Divide',
      sample: (rng) => ({
        a: frac(rng, [2, 3, 4], rng.int(1, 2)),
        b: whole(rng.int(3, 5)),
      }),
      build({ a, b }) {
        return {
          wording: 'Divide',
          parts: [divMix(a, b, `Divide ${show(a)} by ${show(b)}. Type the answer.`)],
        };
      },
    },
    {
      id: `${N}/t-easy-jug-word`,
      band: 'easy',
      kind: 'word',
      wording: 'How many cups',
      sample: (rng) => {
        const a = frac(rng, [2, 3, 4], rng.int(1, 2));
        return { a, b: unit(a.d) };
      },
      build({ a, b }) {
        return {
          wording: 'How many cups',
          context: `jug-${top(a)}-${a.d}`,
          stem: `Imagine a jug holds ${show(a)} litres of juice. Each cup holds ${show(b)} of a litre.`,
          parts: [divMix(a, b, `How many cups can be filled from the jug? Type the answer.`)],
        };
      },
    },
    // ---- standard ----
    {
      id: `${N}/t-std-mixed-frac`,
      band: 'standard',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => ({ a: frac(rng, [2, 3, 4], 1), b: proper(rng, [3, 4, 5]) }),
      build({ a, b }) {
        return { wording: 'Work out', parts: [divMix(a, b, `Work out ${show(a)} ÷ ${show(b)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-std-two-mixed`,
      band: 'standard',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => ({ a: frac(rng, [2, 3, 4], rng.int(1, 2)), b: frac(rng, [2, 3], 1) }),
      build({ a, b }) {
        return {
          wording: 'Work out',
          parts: [divMix(a, b, `Work out ${show(a)} ÷ ${show(b)}. Type the answer.`)],
        };
      },
    },
    {
      id: `${N}/t-std-mixed-whole`,
      band: 'standard',
      kind: 'plain',
      wording: 'Divide',
      sample: (rng) => ({ a: frac(rng, [2, 3, 4], rng.int(1, 3)), b: whole(rng.int(2, 7)) }),
      build({ a, b }) {
        return {
          wording: 'Divide',
          parts: [divMix(a, b, `Divide ${show(a)} by ${show(b)}. Type the answer.`)],
        };
      },
    },
    {
      id: `${N}/t-std-mixed-number-answer`,
      band: 'standard',
      kind: 'plain',
      wording: 'Give a mixed number',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const a = frac(rng, [2, 3, 4], 1);
          const b = proper(rng, [3, 4, 5, 6]);
          const ans = rat(top(a) * b.d, a.d * b.n);
          if (ans.n <= ans.d || ans.d === 1) continue; // bigger than 1 and not whole, so a mixed number makes sense
          return { a, b };
        }
        return { a: { w: 2, n: 1, d: 2 }, b: { w: 0, n: 3, d: 4 } };
      },
      build({ a, b }) {
        return {
          wording: 'Give a mixed number',
          parts: [divMix(a, b, `Work out ${show(a)} ÷ ${show(b)}. Give your answer as a mixed number.`)],
        };
      },
    },
    {
      id: `${N}/t-std-wire-word`,
      band: 'standard',
      kind: 'word',
      wording: 'How many pieces',
      sample: (rng) => ({ a: frac(rng, [3, 4, 5], rng.int(4, 9)), b: frac(rng, [2, 3], 1) }),
      build({ a, b }) {
        return {
          wording: 'How many pieces',
          context: `wire-${top(a)}-${a.d}-${top(b)}-${b.d}`,
          stem: `Imagine a roll of fencing wire is ${show(a)} metres long. It is cut into pieces ${show(b)} metres long.`,
          parts: [wholeMix(a, b, 'down', `How many full pieces can be cut from the roll? Type the answer.`)],
        };
      },
    },
    // ---- exam ----
    {
      id: `${N}/t-exam-juice`,
      band: 'exam',
      kind: 'word',
      wording: 'Cups from a jug',
      sample: (rng) => {
        const a = frac(rng, [3, 4, 5], 1);
        const b = proper(rng, [3, 4]);
        // the second cup must differ from the first, or part (b) repeats part (a)
        let b2 = unit(rng.pick([3, 4, 6]));
        while (top(b2) * b.d === top(b) * b2.d) b2 = unit(rng.pick([3, 4, 6]));
        return { a, b, b2 };
      },
      build({ a, b, b2 }) {
        return {
          wording: 'Cups from a jug',
          context: `juice-${top(a)}-${a.d}-${b.n}-${b.d}`,
          stem: `Imagine a jug holds ${show(a)} litres of juice. Each cup holds ${show(b)} of a litre.`,
          parts: [
            wholeMix(a, b, 'down', `How many full cups can be filled from the jug? Type the answer.`, { label: 'a', marks: 2 }),
            wholeMix(a, b2, 'down', `How many full cups could be filled if each cup held ${show(b2)} of a litre?`, {
              label: 'b',
              marks: 2,
            }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-wire`,
      band: 'exam',
      kind: 'word',
      wording: 'Pieces of wire',
      sample: (rng) => {
        // The roll must be longer than one piece, or the story makes no sense.
        for (let i = 0; i < 80; i++) {
          const a = frac(rng, [3, 4, 5], rng.int(4, 9));
          const b = frac(rng, [2, 3], 1);
          const b2 = { w: 1, n: 1, d: rng.pick([2, 3]) };
          if (top(a) * b.d <= top(b) * a.d) continue;
          if (top(a) * b2.d <= top(b2) * a.d) continue;
          if (top(b) * b2.d === top(b2) * b.d) continue;
          return { a, b, b2 };
        }
        return { a: { w: 1, n: 3, d: 4 }, b: { w: 1, n: 1, d: 2 }, b2: { w: 1, n: 1, d: 3 } };
      },
      build({ a, b, b2 }) {
        return {
          wording: 'Pieces of wire',
          context: `wire2-${top(a)}-${a.d}-${top(b)}-${b.d}`,
          stem: `Imagine a roll of fencing wire is ${show(a)} metres long. Pieces of ${show(b)} metres are cut from it.`,
          parts: [
            wholeMix(a, b, 'down', `How many full pieces are cut from the roll? Type the answer.`, { label: 'a', marks: 2 }),
            wholeMix(a, b2, 'down', `How many full pieces would be cut if each piece were ${show(b2)} metres long?`, {
              label: 'b',
              marks: 2,
            }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-shifts`,
      band: 'exam',
      kind: 'word',
      wording: 'Equal work shifts',
      sample: (rng) => {
        const a = frac(rng, [2, 3, 4], 1);
        const b = proper(rng, [3, 4, 5]);
        let b2 = proper(rng, [5, 6, 8]);
        while (b2.n * b.d === b.n * b2.d) b2 = proper(rng, [5, 6, 8]);
        return { a, b, b2 };
      },
      build({ a, b, b2 }) {
        return {
          wording: 'Equal work shifts',
          context: `shifts-${top(a)}-${a.d}-${b.n}-${b.d}`,
          stem: `Imagine a rover has ${show(a)} hours of power left. Each work shift uses ${show(b)} of an hour of power.`,
          parts: [
            wholeMix(a, b, 'down', `How many full shifts can the rover work? Type the answer.`, { label: 'a', marks: 2 }),
            wholeMix(a, b2, 'down', `How many full shifts could it work if each shift used ${show(b2)} of an hour?`, {
              label: 'b',
              marks: 2,
            }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-bus`,
      band: 'exam',
      kind: 'word',
      wording: 'Trips to cover a distance',
      sample: (rng) => {
        // The route must be longer than one trip, or the story makes no sense.
        for (let i = 0; i < 120; i++) {
          const a = frac(rng, [2, 3, 4], 1);
          const b = rng.pick([
            { w: 1, n: 1, d: 4 },
            { w: 1, n: 1, d: 2 },
            { w: 1, n: 3, d: 4 },
          ]);
          const b2 = rng.pick([
            { w: 0, n: 3, d: 4 },
            { w: 0, n: 2, d: 3 },
            { w: 0, n: 4, d: 5 },
          ]);
          if (top(a) * b.d <= top(b) * a.d) continue;
          return { a, b, b2 };
        }
        return { a: { w: 1, n: 3, d: 4 }, b: { w: 1, n: 1, d: 4 }, b2: { w: 0, n: 4, d: 5 } };
      },
      build({ a, b, b2 }) {
        return {
          wording: 'Trips to cover a distance',
          context: `bus-${top(a)}-${a.d}-${top(b)}-${b.d}`,
          stem: `Imagine a bus route is ${show(a)} kilometres long. On each trip the bus covers ${show(b)} kilometres.`,
          parts: [
            wholeMix(a, b, 'up', `How many trips are needed to cover the route? Type the answer.`, {
              label: 'a',
              marks: 2,
            }),
            wholeMix(a, b2, 'up', `How many trips would be needed if each trip covered ${show(b2)} km?`, {
              label: 'b',
              marks: 2,
            }),
          ],
        };
      },
    },
  ],
};
