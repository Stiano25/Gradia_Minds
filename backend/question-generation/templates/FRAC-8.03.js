// FRAC-8.03 Combined operations on fractions with brackets and mixed numbers, in real life.
// answer = the brackets worked first, then the outer operation; check = every piece written over one common bottom.
import { rat } from '../lib/answers.js';
import { val, top, pair, mixedTxt, take, proper, frac, whole, unit, lcmAll, R } from '../lib/qkit.js';

const N = 'FRAC-8.03';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
const SYM = { '+': '+', '-': '−', '×': '×', '÷': '÷' };

const leaf = (o) => ({ t: 'leaf', o });
const br = (e) => ({ t: 'br', e });
const op = (sym, l, r) => ({ t: 'op', op: sym, l, r });

// "rest = total − (used + used)", the story of Example B as one expression.
function restTree(total, u1, u2) {
  return br(op('-', leaf(total), br(op('+', leaf(u1), leaf(u2)))));
}

// How the expression is printed in the prompt. A bracket at the very outside of
// the expression is not printed: it only groups the whole sum.
function text(nd, depth = 0) {
  if (nd.t === 'leaf') return mixedTxt(val(nd.o));
  if (nd.t === 'br') return depth === 0 ? text(nd.e, depth) : `(${text(nd.e, depth)})`;
  return `${text(nd.l, depth + 1)} ${SYM[nd.op]} ${text(nd.r, depth + 1)}`;
}

function hasDiv(nd) {
  if (nd.t === 'leaf') return false;
  if (nd.t === 'br') return hasDiv(nd.e);
  return nd.op === '÷' || hasDiv(nd.l) || hasDiv(nd.r);
}
function hasMixed(nd) {
  if (nd.t === 'leaf') return nd.o.w > 0 && nd.o.n > 0;
  if (nd.t === 'br') return hasMixed(nd.e);
  return hasMixed(nd.l) || hasMixed(nd.r);
}

// The operators that are not inside a bracket (a bracket around the whole sum is peeled off).
function outerOps(nd, root = true) {
  if (nd.t === 'leaf') return [];
  if (nd.t === 'br') return root ? outerOps(nd.e, true) : [];
  return [nd.op, ...outerOps(nd.l, false), ...outerOps(nd.r, false)];
}

// The answer route: brackets first, then the operation outside them.
function ev(nd, opt = {}) {
  if (nd.t === 'leaf') {
    const o = nd.o;
    if (opt.wrongConv && o.w > 0) return rat(o.w + o.n, o.d); // (whole + top) over bottom
    return val(o);
  }
  if (nd.t === 'br') return ev(nd.e, opt);
  const l = ev(nd.l, opt), r = ev(nd.r, opt);
  if (nd.op === '+') return R.add(l, r);
  if (nd.op === '-') return R.sub(l, r);
  if (nd.op === '×') return R.mul(l, r);
  if (opt.noFlip) return R.mul(l, r);
  if (opt.flipFirst) return R.mul(R.inv(l), r);
  return R.div(l, r);
}

function firstBracket(nd) {
  if (nd.t === 'leaf') return null;
  if (nd.t === 'br') return nd.e.t === 'op' ? nd.e : firstBracket(nd.e);
  return firstBracket(nd.l) || firstBracket(nd.r);
}

// The check route: write every number over one common bottom, then combine the tops.
// It keeps counts of equal pieces unreduced and only simplifies at the very end.
function evCheck(nd) {
  const pieces = [];
  const collect = (x) => {
    if (x.t === 'leaf') pieces.push(x.o.d);
    else if (x.t === 'br') collect(x.e);
    else { collect(x.l); collect(x.r); }
  };
  collect(nd);
  const L = lcmAll(pieces);
  const go = (x) => {
    if (x.t === 'leaf') return { n: top(x.o) * (L / x.o.d), d: L };
    if (x.t === 'br') return go(x.e);
    const l = go(x.l), r = go(x.r);
    if (x.op === '+') return { n: l.n * r.d + r.n * l.d, d: l.d * r.d };
    if (x.op === '-') return { n: l.n * r.d - r.n * l.d, d: l.d * r.d };
    if (x.op === '×') return { n: l.n * r.n, d: l.d * r.d };
    return { n: l.n * r.d, d: l.d * r.n };
  };
  const out = go(nd);
  return rat(out.n, out.d);
}

// The "ignored the brackets" route: the same numbers worked left to right with no brackets.
function evFlat(nd) {
  const vals = [], ops = [];
  const walk = (x) => {
    if (x.t === 'leaf') { vals.push(ev(x)); return; }
    if (x.t === 'br') { walk(x.e); return; }
    walk(x.l); ops.push(x.op); walk(x.r);
  };
  walk(nd);
  const vs = [vals[0]], os = [];
  for (let i = 0; i < ops.length; i++) {
    const sym = ops[i], v = vals[i + 1];
    if (sym === '×' || sym === '÷') {
      const last = vs[vs.length - 1];
      vs[vs.length - 1] = sym === '×' ? R.mul(last, v) : R.div(last, v);
    } else { os.push(sym); vs.push(v); }
  }
  let s = vs[0];
  for (let i = 0; i < os.length; i++) s = os[i] === '+' ? R.add(s, vs[i + 1]) : R.sub(s, vs[i + 1]);
  return s;
}

function rotate(xs, by) {
  const k = ((by % xs.length) + xs.length) % xs.length;
  return [...xs.slice(k), ...xs.slice(0, k)];
}

// One "work out the expression" question.
function exprPart(nd, prompt, extra = {}) {
  const ans = ev(nd);
  const check = evCheck(nd);
  const root = nd.t === 'br' ? nd.e : nd;
  const inner = firstBracket(root);
  const why = {
    [S(1)]: hasMixed(nd)
      ? `You changed every mixed number to an improper fraction before working anything out.`
      : `There were no mixed numbers to change, so you went straight to the sum.`,
    [S(2)]: inner
      ? `You worked the bracket ${text(inner)} out first and got ${mixedTxt(ev(inner))}.`
      : `You found what had to be worked out first before touching the rest of the sum.`,
    [S(3)]: outerOps(nd).includes('÷')
      ? `You flipped the fraction after the ÷ and multiplied, instead of dividing by it.`
      : outerOps(nd).includes('×')
        ? `You multiplied by the number sitting next to the bracket.`
        : `There was no × or ÷ outside the brackets, so you moved straight on.`,
    [S(4)]: outerOps(nd).some((o) => o === '+' || o === '-')
      ? `You finished with the add and subtract, left to right, on a common bottom.`
      : `There was no add or subtract left outside the brackets.`,
    [S(5)]:
      ans.d === 1
        ? `Your answer came out as the whole number ${pair(ans)}, in simplest form.`
        : `In simplest form the answer is ${mixedTxt(ans)}.`,
  };
  const cands = [
    { value: evFlat(nd), mistake: M(1) },
    hasDiv(nd) && { value: ev(nd, { noFlip: true }), mistake: M(2) },
    hasDiv(nd) && { value: ev(nd, { flipFirst: true }), mistake: M(3) },
    hasMixed(nd) && { value: ev(nd, { wrongConv: true }), mistake: M(4) },
  ].filter((c) => c && c.value && c.value.d > 0 && c.value.n > 0);
  const seed = (root.op === '÷' ? 3 : 0) + ans.n + ans.d;
  return { ...extra, prompt, answer: ans, check, why, distractors: take(ans, rotate(cands, seed), 4) };
}

// Only full plots count, so the division is rounded down.
function fullPlots(nd, prompt, extra = {}) {
  const exact = exprPart(nd, prompt);
  const q = exact.answer;
  const n = Math.floor(q.n / q.d);
  const check = rat((exact.check.n - (exact.check.n % exact.check.d)) / exact.check.d);
  const why = {
    ...exact.why,
    [S(5)]: q.d === 1 ? `The division gives ${n} exactly, so that is ${n} full plots.` : `The division gives ${mixedTxt(q)}. Only full plots count, so the answer is ${n}.`,
  };
  return { ...extra, prompt, answer: rat(n), check, why, distractors: take(rat(n), [
    q.d !== 1 && { value: q, mistake: M(5) },
    q.d !== 1 && { value: rat(n + 1), mistake: M(5) },
    ...exact.distractors,
  ].filter(Boolean), 4) };
}

export default {
  nodeId: N,
  displayStyle: 'mixed',
  steps: [S(1), S(2), S(3), S(4), S(5)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'ignored the brackets and worked left to right',
      step: S(2),
      reveals: ['FRAC-8.02'],
      feedback: 'The brackets say what happens first. Work out the part inside them before the operation outside.',
    },
    [M(2)]: {
      id: M(2),
      did: 'multiplied by the second fraction instead of flipping it',
      step: S(3),
      reveals: ['FRAC-7.10'],
      feedback: 'The sign in front of the second fraction is ÷, so flip it and multiply. Is your answer the right size?',
    },
    [M(3)]: {
      id: M(3),
      did: 'flipped the wrong fraction',
      step: S(3),
      reveals: ['FRAC-7.10'],
      feedback: 'Only the number after the ÷ flips. The first number stays exactly as it is.',
    },
    [M(4)]: {
      id: M(4),
      did: 'changed the mixed number to an improper fraction wrongly',
      step: S(1),
      reveals: ['ROOT-mixed-numbers-to-improper-fractions'],
      feedback: 'Multiply the whole number by the bottom, then add the top. How many pieces are in the whole number?',
    },
    [M(5)]: {
      id: M(5),
      did: 'did not round down to full plots',
      step: S(5),
      reveals: ['FRAC-8.03'],
      feedback: 'Only full plots count. A part of a plot is not a full plot, so round down.',
    },
  },
  templates: [
    // ---- easy ----
    {
      id: `${N}/t-easy-add-times`,
      band: 'easy',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => {
        const a = frac(rng, [2, 3, 4], 1);
        return { a, b: unit(a.d), k: whole(rng.int(2, 3)) };
      },
      build({ a, b, k }) {
        const nd = br(op('×', br(op('+', leaf(a), leaf(b))), leaf(k)));
        return { wording: 'Work out', parts: [exprPart(nd, `Work out ${text(nd)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-easy-times-minus`,
      band: 'easy',
      kind: 'plain',
      wording: 'Evaluate',
      sample: (rng) => {
        for (let i = 0; i < 50; i++) {
          const a = frac(rng, [2, 3], 1);
          const b = proper(rng, [3]);
          if (b.n === a.n && b.d === a.d) continue; // the bracket must not collapse to a whole number
          return { a, b, k: whole(rng.int(3, 4)) };
        }
        return { a: { w: 1, n: 1, d: 2 }, b: { w: 0, n: 2, d: 3 }, k: whole(3) };
      },
      build({ a, b, k }) {
        const nd = br(op('×', leaf(k), br(op('-', leaf(a), leaf(b)))));
        return { wording: 'Evaluate', parts: [exprPart(nd, `Evaluate ${text(nd)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-easy-add-divide`,
      band: 'easy',
      kind: 'plain',
      wording: 'Find the value',
      sample: (rng) => ({
        a: unit(rng.pick([2, 3, 4])),
        b: unit(rng.pick([3, 6, 8])),
        c: unit(rng.pick([3, 4, 6, 12])),
      }),
      build({ a, b, c }) {
        const nd = br(op('÷', br(op('+', leaf(a), leaf(b))), leaf(c)));
        return { wording: 'Find the value', parts: [exprPart(nd, `Find the value of ${text(nd)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-easy-ribbon-word`,
      band: 'easy',
      kind: 'word',
      wording: 'Cutting ribbon',
      sample: (rng) => ({ a: frac(rng, [2], 1), u1: unit(4), u2: unit(4), p: unit(rng.pick([2, 3, 6])) }),
      build({ a, u1, u2, p }) {
        const nd = br(op('÷', restTree(a, u1, u2), leaf(p)));
        return {
          wording: 'Cutting ribbon',
          context: `ribbon-${a.n}-${a.d}-${u1.d}`,
          stem: `Imagine Wanjiru has ${mixedTxt(val(a))} m of ribbon. She uses ${mixedTxt(val(u1))} m for one gift and ${mixedTxt(val(u2))} m for another, then cuts the rest into pieces of ${mixedTxt(val(p))} m.`,
          parts: [exprPart(nd, `How many pieces does she cut? Type the answer.`)],
        };
      },
    },
    // ---- standard ----
    {
      id: `${N}/t-std-bracket-divide`,
      band: 'standard',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => ({
        a: frac(rng, [2, 4], 1),
        b: frac(rng, [3, 4], rng.int(1, 2)),
        c: proper(rng, [4, 5, 8]),
      }),
      build({ a, b, c }) {
        const nd = br(op('÷', br(op('+', leaf(a), leaf(b))), leaf(c)));
        return { wording: 'Work out', parts: [exprPart(nd, `Work out ${text(nd)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-std-times-bracket`,
      band: 'standard',
      kind: 'plain',
      wording: 'Calculate',
      sample: (rng) => {
        for (let i = 0; i < 100; i++) {
          const a = frac(rng, [2, 3], 1);
          const b = frac(rng, [3, 4], rng.int(2, 3));
          const c = proper(rng, [3, 4]);
          // a whole number answer cannot be given as a mixed number
          if (ev(op('×', leaf(a), br(op('-', leaf(b), leaf(c))))).d !== 1) return { a, b, c };
        }
        return { a: { w: 1, n: 1, d: 2 }, b: { w: 2, n: 1, d: 4 }, c: { w: 0, n: 1, d: 3 } };
      },
      build({ a, b, c }) {
        const nd = br(op('×', leaf(a), br(op('-', leaf(b), leaf(c)))));
        return {
          wording: 'Calculate',
          parts: [exprPart(nd, `Calculate ${text(nd)}, giving your answer as a mixed number.`)],
        };
      },
    },
    {
      id: `${N}/t-std-whole-minus-bracket`,
      band: 'standard',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => ({ k: whole(rng.int(4, 7)), a: frac(rng, [2, 4], 1), b: proper(rng, [4, 8]) }),
      build({ k, a, b }) {
        const nd = br(op('-', leaf(k), br(op('+', leaf(a), leaf(b)))));
        return { wording: 'Work out', parts: [exprPart(nd, `Work out ${text(nd)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-std-minus-divide`,
      band: 'standard',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => ({
        a: frac(rng, [2, 3], rng.int(2, 4)),
        b: frac(rng, [4, 5], 1),
        c: proper(rng, [3, 4, 6]),
      }),
      build({ a, b, c }) {
        const nd = br(op('÷', br(op('-', leaf(a), leaf(b))), leaf(c)));
        return { wording: 'Work out', parts: [exprPart(nd, `Work out ${text(nd)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-std-tank-word`,
      band: 'standard',
      kind: 'word',
      wording: 'Sharing a tank',
      sample: (rng) => ({
        total: whole(rng.int(9, 14)),
        u1: frac(rng, [4], rng.int(1, 2)),
        u2: unit(4),
        k: whole(rng.int(2, 4)),
      }),
      build({ total, u1, u2, k }) {
        const nd = br(op('÷', restTree(total, u1, u2), leaf(k)));
        return {
          wording: 'Sharing a tank',
          context: `tank-${total.w}-${u1.w}-${u2.d}`,
          stem: `Imagine a tank holds ${mixedTxt(val(total))} litres. Atieno uses ${mixedTxt(val(u1))} litres to wash and ${mixedTxt(val(u2))} litre to cook. She shares the rest equally into ${k.w} buckets.`,
          parts: [exprPart(nd, `How many litres are in each bucket? Type the answer.`)],
        };
      },
    },
    // ---- exam ----
    {
      id: `${N}/t-exam-farmer`,
      band: 'exam',
      kind: 'word',
      wording: 'Farmer with plots',
      sample: (rng) => {
        // the land left must hold at least one full plot
        for (;;) {
          const x = {
            total: frac(rng, [2], rng.int(7, 9)),
            u1: frac(rng, [4], rng.int(2, 3)),
            u2: frac(rng, [4], 1),
            plot: frac(rng, [2, 4], 1),
          };
          const q = ev(br(op('÷', restTree(x.total, x.u1, x.u2), leaf(x.plot))));
          if (q.n >= q.d) return x;
        }
      },
      build({ total, u1, u2, plot }) {
        const rest = restTree(total, u1, u2);
        return {
          wording: 'Farmer with plots',
          context: `farmer-${total.w}-${u1.w}-${u2.w}-${plot.d}`,
          stem: `Imagine a farmer has ${mixedTxt(val(total))} hectares. He plants maize on ${mixedTxt(val(u1))} hectares and beans on ${mixedTxt(val(u2))} hectares. The rest is divided into plots of ${mixedTxt(val(plot))} hectares each.`,
          parts: [
            exprPart(rest, `Find the area of land left. Type the answer in hectares.`, { label: 'a', marks: 2 }),
            fullPlots(br(op('÷', rest, leaf(plot))), `Hence find how many full plots the farmer makes.`, {
              label: 'b',
              marks: 2,
            }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-ribbon`,
      band: 'exam',
      kind: 'word',
      wording: 'Ribbon for gifts',
      sample: (rng) => {
        // pieces are counted in wholes, so the rest must cut up exactly
        for (let i = 0; i < 200; i++) {
          const x = {
            total: frac(rng, [2], rng.int(4, 6)),
            u1: frac(rng, [4], 1),
            u2: frac(rng, [4, 8], rng.int(0, 1) === 0 ? 1 : 1),
            piece: unit(rng.pick([2, 4])),
          };
          if (ev(br(op('÷', restTree(x.total, x.u1, x.u2), leaf(x.piece)))).d === 1) return x;
        }
        return { total: { w: 5, n: 1, d: 2 }, u1: { w: 1, n: 1, d: 4 }, u2: { w: 1, n: 3, d: 4 }, piece: unit(2) };
      },
      build({ total, u1, u2, piece }) {
        const rest = restTree(total, u1, u2);
        return {
          wording: 'Ribbon for gifts',
          context: `ribbon-gift-${total.w}-${u1.w}-${u2.d}-${piece.d}`,
          stem: `Imagine Wanjiru has ${mixedTxt(val(total))} m of ribbon. She uses ${mixedTxt(val(u1))} m for one gift and ${mixedTxt(val(u2))} m for another. The rest is cut into pieces of ${mixedTxt(val(piece))} m.`,
          parts: [
            exprPart(rest, `How much ribbon is left? Type the answer in metres.`, { label: 'a', marks: 2 }),
            exprPart(br(op('÷', rest, leaf(piece))), `How many pieces can she cut from the rest?`, {
              label: 'b',
              marks: 2,
            }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-buckets`,
      band: 'exam',
      kind: 'word',
      wording: 'Water into buckets',
      sample: (rng) => ({
        total: whole(rng.int(10, 16)),
        u1: frac(rng, [4], rng.int(1, 3)),
        u2: frac(rng, [4], 1),
        k: whole(rng.int(2, 4)),
      }),
      build({ total, u1, u2, k }) {
        const rest = restTree(total, u1, u2);
        return {
          wording: 'Water into buckets',
          context: `buckets-${total.w}-${u1.w}-${k.w}`,
          stem: `Imagine a tank holds ${mixedTxt(val(total))} litres of water. A family uses ${mixedTxt(val(u1))} litres for washing and ${mixedTxt(val(u2))} litres for cooking. The rest is shared equally into ${k.w} buckets.`,
          parts: [
            exprPart(rest, `How many litres are left in the tank? Type the answer.`, { label: 'a', marks: 2 }),
            exprPart(br(op('÷', rest, leaf(k))), `How many litres go into each bucket?`, {
              label: 'b',
              marks: 2,
            }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-rover`,
      band: 'exam',
      kind: 'word',
      wording: 'Rover battery',
      sample: (rng) => ({
        total: frac(rng, [2], rng.int(6, 8)),
        u1: frac(rng, [4], rng.int(1, 2)),
        u2: frac(rng, [4], 1),
        piece: unit(rng.pick([2, 4])),
      }),
      build({ total, u1, u2, piece }) {
        const rest = restTree(total, u1, u2);
        return {
          wording: 'Rover battery',
          context: `rover-bat-${total.w}-${u1.w}-${piece.d}`,
          stem: `Imagine a rover battery holds ${mixedTxt(val(total))} hours of charge. One mission uses ${mixedTxt(val(u1))} hours and another uses ${mixedTxt(val(u2))} hours. The rest is shared equally among tools that each need ${mixedTxt(val(piece))}${val(piece).n < val(piece).d ? ' of an hour' : ' hours'}.`,
          parts: [
            exprPart(rest, `How many hours of charge are left? Type the answer.`, { label: 'a', marks: 2 }),
            exprPart(br(op('÷', rest, leaf(piece))), `How many tools can share the charge that is left?`, {
              label: 'b',
              marks: 2,
            }),
          ],
        };
      },
    },
  ],
};
