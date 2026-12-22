// FRAC-7.01 Compare fractions (unlike denominators).
// answer = rewrite both fractions over the LCM of the bottoms and compare the tops;
// check = compare the two values as decimals (a second, different route).
import { list, rat } from '../lib/answers.js';
import { lcm2, lcmAll, top, val, show, mixedTxt, listWords, take, frac, proper, R, denomWhy } from '../lib/qkit.js';

const N = 'FRAC-7.01';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

// A learner who compares tops and bottoms of unlike fractions picks the one with the bigger digits.
const digitsBigger = (o, a) => o.w > a.w || (o.w === a.w && o.n > a.n && o.d > a.d);

// Which is bigger / smaller. Wrong answers: the other fraction, the gap, the cross-multiplied product.
// A fraction rewritten over L, or just the fraction when it is already on L (no "5/6 = 5/6").
const conv = (o, n, L) => (show(o) === `${n}/${L}` ? show(o) : `${show(o)} = ${n}/${L}`);
// "1/4 is the same as 2/8. " for a fraction that had to be rewritten over L; nothing when it is already on L.
const sameAs = (o, n, L) => (show(o) === `${n}/${L}` ? '' : `${show(o)} is the same as ${n}/${L}. `);
// "7 eighths", "1 quarter": a count of pieces of size 1/L, for learner-facing feedback.
const SMALL = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = { 2: 'twent', 3: 'thirt', 4: 'fort', 5: 'fift', 6: 'sixt', 7: 'sevent', 8: 'eight', 9: 'ninet' };
const LAST = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth'];
const PIECE = { 2: 'half', 3: 'third', 4: 'quarter', 5: 'fifth', 6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth', 11: 'eleventh', 12: 'twelfth' };
const pieceWord = (L) => PIECE[L] || (L < 20 ? `${SMALL[L]}th` : L < 100 ? (L % 10 === 0 ? `${TENS[L / 10]}ieth` : `${TENS[Math.floor(L / 10)]}y-${LAST[L % 10]}`) : null);
const unitsTxt = (n, L) => {
  const w = pieceWord(L);
  if (!w) return `${n}/${L}`;
  return `${n} ${n === 1 ? w : w === 'half' ? 'halves' : `${w}s`}`;
};

function comparePart(x, y, pick, prompt, extra = {}) {
  const X = val(x), Y = val(y);
  const prod = top(x) * y.d - top(y) * x.d; // > 0 means x is the bigger fraction
  const xIsBig = prod > 0;
  const ans = pick === 'bigger' ? (xIsBig ? X : Y) : (xIsBig ? Y : X);
  const ansOp = pick === 'bigger' ? (xIsBig ? x : y) : (xIsBig ? y : x);
  const otherOp = pick === 'bigger' ? (xIsBig ? y : x) : (xIsBig ? x : y);
  const other = pick === 'bigger' ? (xIsBig ? Y : X) : (xIsBig ? X : Y);
  const fx = top(x) / x.d, fy = top(y) / y.d;
  const check = pick === 'bigger' ? (fx > fy ? X : Y) : (fx < fy ? X : Y);
  const L = lcm2(x.d, y.d);
  const nx = top(x) * (L / x.d), ny = top(y) * (L / y.d);
  const winRaw = pick === 'bigger' ? Math.max(nx, ny) : Math.min(nx, ny);
  const ansRaw = xIsBig === (pick === 'bigger') ? nx : ny;
  const gap = R.sub(X, Y);
  const s4 = `${ansRaw}/${L}` === mixedTxt(ans)
    ? `You kept the answer as the original fraction, ${mixedTxt(ans)}; it was already on ${L}ths.`
    : `${ansRaw}/${L} is the same as ${mixedTxt(ans)}. Give it the way the question wrote it: ${mixedTxt(ans)}.`;
  const why = {
    [S(1)]: denomWhy([x, y]),
    [S(3)]: `${sameAs(x, nx, L)}${sameAs(y, ny, L)}${unitsTxt(winRaw, L)} is ${pick === 'bigger' ? 'more' : 'less'} than ${unitsTxt(winRaw === nx ? ny : nx, L)}.`,
    [S(4)]: s4,
  };
  const cands = [
    { value: other, mistake: digitsBigger(otherOp, ansOp) ? M(1) : M(2) },
    { value: gap.n < 0 ? R.neg(gap) : gap, mistake: M(3) },
    { value: R.of(Math.max(top(x) * y.d, top(y) * x.d)), mistake: M(4) },
  ];
  return { ...extra, prompt, answer: ans, check, why, distractors: take(ans, cands) };
}

// Put three fractions in order. Wrong answers: the order reversed, or the first two swapped.
function orderPart(items, dir, prompt, extra = {}) {
  const vs = items.map((o) => ({ o, v: val(o), f: top(o) / o.d }));
  const byCross = [...vs].sort((a, b) => a.v.n * b.v.d - b.v.n * a.v.d);
  const byFloat = [...vs].sort((a, b) => a.f - b.f);
  const asc = dir === 'asc';
  const ordered = asc ? byCross : [...byCross].reverse();
  const ans = list(...ordered.map((z) => z.v));
  const check = list(...(asc ? byFloat : [...byFloat].reverse()).map((z) => z.v));
  const reversed = list(...[...ordered].reverse().map((z) => z.v));
  const swapped = list(...ordered.map((z, i) => (i === 0 ? ordered[1].v : i === 1 ? ordered[0].v : z.v)));
  const L = lcmAll(items.map((o) => o.d));
  const raws = ordered.map((z) => top(z.o) * (L / z.o.d));
  const why = {
    [S(1)]: denomWhy(items),
    [S(3)]: `In ${L}ths: ${listWords(ordered.map((z, i) => conv(z.o, raws[i], L)))}. That puts them in order.`,
    [S(4)]: `Answer with the fractions from the question: ${listWords(ordered.map((z) => show(z.o)))}.`,
  };
  const cands = [
    { value: reversed, mistake: M(2) },
    { value: swapped, mistake: M(2) },
  ];
  return { ...extra, prompt, answer: ans, check, why, distractors: take(ans, cands) };
}

// How much more one fraction is than the other. Wrong answers: the bigger fraction itself, the
// difference of the tops (a whole number instead of a fraction).
function gapPart(x, y, prompt, extra = {}) {
  const X = val(x), Y = val(y);
  const xIsBig = X.n * Y.d > Y.n * X.d;
  const big = xIsBig ? x : y, small = xIsBig ? y : x;
  const ans = R.sub(val(big), val(small));
  const L = lcm2(big.d, small.d);
  const nb = top(big) * (L / big.d), ns = top(small) * (L / small.d);
  const check = rat(Math.abs(X.n * Y.d - Y.n * X.d), X.d * Y.d);
  const why = {
    [S(1)]: denomWhy([x, y]),
    [S(2)]: `${conv(big, nb, L)} and ${conv(small, ns, L)}. Now take ${ns}/${L} from ${nb}/${L}.`,
    [S(4)]: `The gap is ${nb}/${L} - ${ns}/${L} = ${nb - ns}/${L}${`${nb - ns}/${L}` === mixedTxt(ans) ? '' : `, which is ${mixedTxt(ans)}`}.`,
  };
  const cands = [
    { value: val(big), mistake: M(3) },
    { value: R.of(Math.abs(top(big) - top(small))), mistake: M(4) },
  ];
  return { ...extra, prompt, answer: ans, check, why, distractors: take(ans, cands) };
}

const NAMES = ['Wanjiru', 'Otieno', 'Achieng', 'Kiprono', 'Mwajuma', 'Njoroge', 'Chebet', 'Barasa', 'Wekesa', 'Nasirumbi'];
const twoNames = (rng) => {
  const a = rng.pick(NAMES);
  let b = rng.pick(NAMES);
  while (b === a) b = rng.pick(NAMES);
  return [a, b];
};
// two proper fractions with coprime bottoms (so the LCM is the product)
function coprimePair(rng, ds) {
  for (let i = 0; i < 500; i++) {
    const a = proper(rng, ds), b = proper(rng, ds);
    if (a.d !== b.d && lcm2(a.d, b.d) === a.d * b.d) return [a, b];
  }
  return [{ w: 0, n: 1, d: 2 }, { w: 0, n: 1, d: 3 }];
}
// three different proper fractions whose LCM stays small
function threeFractions(rng, ds) {
  for (let i = 0; i < 900; i++) {
    const a = proper(rng, ds), b = proper(rng, ds), c = proper(rng, ds);
    const vals = [a, b, c].map((o) => top(o) / o.d);
    if (new Set(vals).size < 3) continue;
    if (new Set([a.d, b.d, c.d]).size < 2) continue;
    if (lcmAll([a.d, b.d, c.d]) > 60) continue;
    return [a, b, c];
  }
  return [{ w: 0, n: 1, d: 2 }, { w: 0, n: 1, d: 3 }, { w: 0, n: 2, d: 5 }];
}

// "How many fortieths is 5/8?" — rewrite one fraction over a bigger bottom and type the new top.
// Wrong answers: the sum of its digits, or the other fraction's new top.
function rewritePart(o, other, L, prompt, extra = {}) {
  const k = L / o.d;
  const ans = R.of(top(o) * k);
  const check = R.mul(R.of(L / o.d), R.of(top(o)));
  const why = {
    [S(2)]: `${show(o)} = ${ans.n}/${L}: multiply the top and the bottom by ${k}.`,
    [S(4)]: `The question asked for a number of ${L}ths, so type ${ans.n}.`,
  };
  const cands = [
    { value: R.of(o.n + o.d), mistake: M(1) },
    { value: R.of(top(other) * (L / other.d)), mistake: M(2) },
  ];
  return { ...extra, prompt, answer: ans, check, why, distractors: take(ans, cands) };
}

export default {
  nodeId: N,
  displayStyle: 'mixed',
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'used the tops and bottoms as written, without making the pieces the same size',
      step: S(1),
      reveals: ['ROOT-equivalent-fractions'],
      feedback: 'Do not use the tops and bottoms as they are written. Make the pieces the same size first, with the same bottom.',
    },
    [M(2)]: {
      id: M(2),
      did: 'picked the wrong fraction, or put the fractions in the wrong order',
      step: S(3),
      reveals: [N],
      feedback: 'Check what the question asks for. With the same bottom, a bigger top means a bigger fraction.',
    },
    [M(3)]: {
      id: M(3),
      did: 'mixed up which is bigger with how much bigger',
      step: S(4),
      reveals: [N],
      feedback: 'Read the question again. Which is bigger asks for an amount in the question. How much more asks for the difference.',
    },
    [M(4)]: {
      id: M(4),
      did: 'typed a whole number from the working instead of a fraction',
      step: S(4),
      reveals: [N],
      feedback: 'That whole number is only a step in the working. Finish it and write a fraction.',
    },
  },
  templates: [
    // ---- easy ----
    {
      id: `${N}/t-easy-multiple`,
      band: 'easy',
      kind: 'plain',
      wording: 'Which is bigger',
      sample: (rng) => {
        const d = rng.pick([2, 3, 4, 5]), k = rng.pick([2, 3]);
        const a = proper(rng, [d]), b = proper(rng, [d * k]);
        return rng.int(0, 1) ? { x: a, y: b } : { x: b, y: a };
      },
      build({ x, y }) {
        return {
          wording: 'Which is bigger',
          parts: [comparePart(x, y, 'bigger', `Which is bigger, ${show(x)} or ${show(y)}? Type the bigger fraction.`)],
        };
      },
    },
    {
      id: `${N}/t-easy-unit`,
      band: 'easy',
      kind: 'plain',
      wording: 'Which is smaller',
      sample: (rng) => {
        const d1 = rng.pick([2, 3, 4, 5]);
        const d2 = rng.pick([3, 4, 5, 6, 8].filter((d) => d !== d1));
        const a = { w: 0, n: 1, d: d1 }, b = { w: 0, n: 1, d: d2 };
        return rng.int(0, 1) ? { x: a, y: b } : { x: b, y: a };
      },
      build({ x, y }) {
        return {
          wording: 'Which is smaller',
          parts: [comparePart(x, y, 'smaller', `Which is smaller, ${show(x)} or ${show(y)}? Type the smaller fraction.`)],
        };
      },
    },
    {
      id: `${N}/t-easy-coprime`,
      band: 'easy',
      kind: 'plain',
      wording: 'Which is greater',
      sample: (rng) => {
        const [a, b] = coprimePair(rng, [2, 3, 4, 5]);
        return rng.int(0, 1) ? { x: a, y: b } : { x: b, y: a };
      },
      build({ x, y }) {
        return {
          wording: 'Which is greater',
          parts: [comparePart(x, y, 'bigger', `Which is greater, ${show(x)} or ${show(y)}? Type the greater fraction.`)],
        };
      },
    },
    {
      id: `${N}/t-easy-loaf-word`,
      band: 'easy',
      kind: 'word',
      wording: 'Who ate more',
      sample: (rng) => {
        const d = rng.pick([2, 3, 4, 5]), k = rng.pick([2, 3]);
        const a = proper(rng, [d]), b = proper(rng, [d * k]);
        const [p, q] = twoNames(rng);
        return rng.int(0, 1) ? { x: a, y: b, p, q } : { x: b, y: a, p, q };
      },
      build({ x, y, p, q }) {
        return {
          wording: 'Who ate more',
          context: `loaf-${p}-${q}`,
          stem: `Imagine ${p} ate ${show(x)} of a loaf and ${q} ate ${show(y)} of an identical loaf.`,
          parts: [comparePart(x, y, 'bigger', `Who ate more, ${p} or ${q}? Type the bigger fraction.`)],
        };
      },
    },
    // ---- standard ----
    {
      id: `${N}/t-std-bigger`,
      band: 'standard',
      kind: 'plain',
      wording: 'Which is bigger',
      sample: (rng) => {
        const ds = [3, 4, 5, 6, 7, 8, 10];
        const a = proper(rng, ds);
        let b = proper(rng, ds);
        while (top(a) * b.d === top(b) * a.d) b = proper(rng, ds);
        return rng.int(0, 1) ? { x: a, z: b } : { x: b, z: a };
      },
      build({ x, z }) {
        return {
          wording: 'Which is bigger',
          parts: [comparePart(x, z, 'bigger', `Which is bigger, ${show(x)} or ${show(z)}? Type the bigger fraction.`)],
        };
      },
    },
    {
      id: `${N}/t-std-ascending`,
      band: 'standard',
      kind: 'plain',
      wording: 'Arrange in ascending order',
      sample: (rng) => {
        const items = threeFractions(rng, [2, 3, 4, 5, 6, 8, 10]);
        return { items };
      },
      build({ items }) {
        return {
          wording: 'Arrange in ascending order',
          parts: [
            orderPart(items, 'asc', `Arrange these fractions in ascending order, smallest first: ${items.map(show).join(', ')}. Type them with a comma between each.`),
          ],
        };
      },
    },
    {
      id: `${N}/t-std-descending`,
      band: 'standard',
      kind: 'plain',
      wording: 'Put in order, largest first',
      sample: (rng) => {
        const items = threeFractions(rng, [2, 3, 4, 6, 8, 9, 12]);
        return { items };
      },
      build({ items }) {
        return {
          wording: 'Put in order, largest first',
          parts: [
            orderPart(items, 'desc', `Put these fractions in order, largest first: ${items.map(show).join(', ')}. Type them with a comma between each.`),
          ],
        };
      },
    },
    {
      id: `${N}/t-std-mixed`,
      band: 'standard',
      kind: 'plain',
      wording: 'Which is greater',
      sample: (rng) => {
        for (let i = 0; i < 300; i++) {
          const a = frac(rng, [2, 3, 4, 5], rng.int(1, 3));
          const b = frac(rng, [2, 3, 4, 5], rng.int(1, 3));
          if (a.d === b.d) continue;
          if (top(a) * b.d === top(b) * a.d) continue;
          return rng.int(0, 1) ? { x: a, y: b } : { x: b, y: a };
        }
        return { x: { w: 2, n: 1, d: 3 }, y: { w: 1, n: 3, d: 4 } };
      },
      build({ x, y }) {
        return {
          wording: 'Which is greater',
          parts: [comparePart(x, y, 'bigger', `Which is greater, ${show(x)} or ${show(y)}? Type the greater fraction.`)],
        };
      },
    },
    {
      id: `${N}/t-std-share-word`,
      band: 'standard',
      kind: 'word',
      wording: 'Who has more',
      sample: (rng) => {
        const ds = [3, 4, 5, 6, 8];
        const a = proper(rng, ds);
        let b = proper(rng, ds);
        while (top(a) * b.d === top(b) * a.d) b = proper(rng, ds);
        const [p, q] = twoNames(rng);
        return rng.int(0, 1) ? { x: a, y: b, p, q } : { x: b, y: a, p, q };
      },
      build({ x, y, p, q }) {
        return {
          wording: 'Who has more',
          context: `plot-${p}-${q}`,
          stem: `Imagine ${p} has planted ${show(x)} of a plot and ${q} has planted ${show(y)} of another plot, and the two plots are the same size.`,
          parts: [comparePart(x, y, 'bigger', `Who has more planted, ${p} or ${q}? Type the bigger fraction.`)],
        };
      },
    },
    // ---- exam ----
    {
      id: `${N}/t-exam-loaf-three`,
      band: 'exam',
      kind: 'word',
      wording: 'Which is bigger',
      sample: () => ({ x: { w: 0, n: 3, d: 5 }, y: { w: 0, n: 5, d: 8 } }),
      build({ x, y }) {
        return {
          wording: 'Which is bigger',
          context: 'loaf-wanjiru-otieno',
          stem: 'Imagine Wanjiru ate 3/5 of a loaf and Otieno ate 5/8 of an identical loaf.',
          parts: [
            { label: '(a)', marks: 1, ...comparePart(x, y, 'bigger', 'Which fraction of a loaf is bigger, 3/5 or 5/8? Type the bigger fraction.') },
            { label: '(b)', marks: 2, ...gapPart(x, y, 'What fraction of a loaf more did the person with the bigger share eat?') },
            { label: '(c)', marks: 1, ...rewritePart(y, x, 40, 'How many fortieths is 5/8? Type the number.') },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-order-three`,
      band: 'exam',
      kind: 'plain',
      wording: 'Arrange in descending order',
      sample: (rng) => ({ items: threeFractions(rng, [2, 3, 4, 5, 6, 9, 10]) }),
      build({ items }) {
        return {
          wording: 'Arrange in descending order',
          parts: [
            {
              marks: 3,
              ...orderPart(items, 'desc', `Arrange these fractions in descending order, largest first: ${items.map(show).join(', ')}. Type them with a comma between each.`),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-rover-word`,
      band: 'exam',
      kind: 'word',
      wording: 'Compare using <, > or =',
      sample: (rng) => {
        for (let i = 0; i < 300; i++) {
          const a = proper(rng, [3, 4, 5, 6, 8]), b = proper(rng, [3, 4, 5, 6, 8]);
          if (a.d === b.d || top(a) * b.d === top(b) * a.d) continue;
          return { x: a, y: b };
        }
        return { x: { w: 0, n: 2, d: 3 }, y: { w: 0, n: 3, d: 5 } };
      },
      build({ x, y }) {
        return {
          wording: 'Compare using <, > or =',
          context: `rover-battery-${show(x)}-${show(y)}`,
          stem: `Imagine two rovers: one has used ${show(x)} of its battery and the other has used ${show(y)} of its battery.`,
          parts: [
            { label: '(a)', marks: 1, ...comparePart(x, y, 'bigger', 'Which rover used more of its battery? Type the bigger fraction.') },
            { label: '(b)', marks: 2, ...gapPart(x, y, 'How much more of its battery did that rover use? Give your answer as a fraction.') },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-mixed-more`,
      band: 'exam',
      kind: 'plain',
      wording: 'How much more',
      sample: (rng) => {
        for (let i = 0; i < 300; i++) {
          const a = frac(rng, [2, 3, 4, 5], rng.int(1, 2));
          const b = frac(rng, [2, 3, 4, 5], rng.int(1, 2));
          if (a.d === b.d || top(a) * b.d === top(b) * a.d) continue;
          return { x: a, y: b };
        }
        return { x: { w: 2, n: 1, d: 3 }, y: { w: 1, n: 3, d: 4 } };
      },
      build({ x, y }) {
        return {
          wording: 'How much more',
          parts: [
            { label: '(a)', marks: 2, ...comparePart(x, y, 'bigger', `Which is bigger, ${show(x)} or ${show(y)}? Type the bigger fraction.`) },
            { label: '(b)', marks: 2, ...gapPart(x, y, `How much more is the bigger one than ${show(top(x) * y.d < top(y) * x.d ? x : y)}? Give your answer as a fraction.`) },
          ],
        };
      },
    },
  ],
};

