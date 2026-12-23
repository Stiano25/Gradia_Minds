// FRAC-8.02 Combined operations on fractions without brackets (order of operations).
// answer = do the x and / parts first, then + and - from the left (step by step with exact rationals);
// check = the whole expression written as text and read by a precedence parser (a different route).
import { rat } from '../lib/answers.js';

const N = 'FRAC-8.02';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const lcm2 = (a, b) => (a / gcd(a, b)) * b;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function take(answer, cands, n = 3) {
  const out = [];
  for (const c of cands) {
    if (c.value.n < 0) continue;            // keep the wrong answers positive (plain to read and type)
    if (same(c.value, answer)) continue;
    if (out.some((o) => same(o.value, c.value))) continue;
    out.push(c);
    if (out.length === n) break;
  }
  return out;
}
const rot = (arr, k) => arr.map((_, i) => arr[(i + k) % arr.length]);

// exact rational helpers (answer route)
const add = (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d);
const sub = (a, b) => rat(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a, b) => rat(a.n * b.n, a.d * b.d);
const div = (a, b) => rat(a.n * b.d, a.d * b.n);
const apply = (x, op, y) => (op === '+' ? add(x, y) : op === '-' ? sub(x, y) : op === '×' ? mul(x, y) : div(x, y));

// independent route: write the sum as text and read it with a precedence parser on plain integer pairs
function evalText(s) {
  let i = 0;
  const fr = (p, q) => { const g = gcd(p, q) || 1; return [p / g, q / g]; };
  const factor = () => {
    if (s[i] === '(') { i++; const v = expr(); i++; return v; }
    const j = i;
    while (/\d/.test(s[i] || '')) i++;
    return [Number(s.slice(j, i)), 1];
  };
  const term = () => {
    let v = factor();
    while (s[i] === '*' || s[i] === '/') {
      const o = s[i++]; const t = factor();
      v = o === '*' ? fr(v[0] * t[0], v[1] * t[1]) : fr(v[0] * t[1], v[1] * t[0]);
    }
    return v;
  };
  const expr = () => {
    let v = term();
    while (s[i] === '+' || s[i] === '-') {
      const o = s[i++]; const t = term();
      v = o === '+' ? fr(v[0] * t[1] + t[0] * v[1], v[1] * t[1]) : fr(v[0] * t[1] - t[0] * v[1], v[1] * t[1]);
    }
    return v;
  };
  const v = expr();
  return rat(v[0], v[1]);
}

// an operand is { w, n, d }; a whole number k is { w: k, n: 0, d: 1 }
const show = ({ w, n, d }) => (n === 0 ? `${w}` : w ? `${w} ${n}/${d}` : `${n}/${d}`);
const whole = (k) => ({ w: k, n: 0, d: 1 });
const val = (o) => rat(o.w * o.d + o.n, o.d);
const asText = (o) => (o.n === 0 ? `${o.w}` : `(${o.w}+${o.n}/${o.d})`);
const OPTXT = { '+': '+', '-': '-', '×': '*', '÷': '/' };
const exprText = (terms, ops) => terms.map((t, i) => (i ? OPTXT[ops[i - 1]] : '') + asText(t)).join('');
// The learner reads a real minus sign; '-' stays the operator inside this file.
const sign = (op) => (op === '-' ? '−' : op);
const exprShow = (terms, ops) => terms.map((t, i) => (i ? ` ${sign(ops[i - 1])} ` : '') + show(t)).join('');
function fracOp(rng, ds, w = 0, minTop = 1) {
  for (let i = 0; i < 300; i++) {
    const d = rng.pick(ds);
    const n = rng.int(minTop, d - 1);
    if (n >= 1 && gcd(n, d) === 1) return { w, n, d };
  }
  return { w, n: 1, d: ds[0] };
}

// shapes: A1 = a (+|-) b (x|/) c      A2 = a (x|/) b (+|-) c      A3 = a - b (x|/) c + d
function answerOf(terms, ops) {
  const v = terms.map(val);
  if (terms.length === 3 && (ops[0] === '+' || ops[0] === '-')) return apply(v[0], ops[0], apply(v[1], ops[1], v[2]));
  if (terms.length === 3) return apply(apply(v[0], ops[0], v[1]), ops[1], v[2]);
  return add(sub(v[0], apply(v[1], ops[1], v[2])), v[3]);
}
function wrongAnswers(terms, ops) {
  const v = terms.map(val);
  const out = [];
  if (terms.length === 3 && (ops[0] === '+' || ops[0] === '-')) { // A1
    const [X, B, C] = v, [o1, o2] = ops;
    const P = apply(B, o2, C);
    out.push({ value: apply(apply(X, o1, B), o2, C), mistake: M(1) });
    if (o1 === '+') out.push({ value: rat(X.n + P.n, X.d + P.d), mistake: M(2) });
    out.push({ value: apply(X, o1, div(C, B)), mistake: M(3) });
    out.push({ value: P, mistake: M(4) });
    if (o2 === '÷') out.push({ value: apply(X, o1, mul(B, C)), mistake: M(6) });
    out.push({ value: rat(o1 === '+' ? X.n + P.n : X.n - P.n, lcm2(X.d, P.d)), mistake: M(7) });
  } else if (terms.length === 3) { // A2
    const [A, B, C] = v, [o1, o2] = ops;
    const P = apply(A, o1, B);
    out.push({ value: apply(A, o1, apply(B, o2, C)), mistake: M(1) });
    if (o2 === '+') out.push({ value: rat(P.n + C.n, P.d + C.d), mistake: M(2) });
    out.push({ value: apply(div(B, A), o2, C), mistake: M(3) });
    out.push({ value: P, mistake: M(4) });
    if (o1 === '÷') out.push({ value: apply(mul(A, B), o2, C), mistake: M(6) });
    out.push({ value: rat(o2 === '+' ? P.n + C.n : P.n - C.n, lcm2(P.d, C.d)), mistake: M(7) });
  } else { // A3
    const [A, B, C, D] = v, o2 = ops[1];
    const P = apply(B, o2, C);
    out.push({ value: add(apply(apply(A, '-', B), o2, C), D), mistake: M(1) });
    out.push({ value: add(sub(A, div(C, B)), D), mistake: M(3) });
    out.push({ value: P, mistake: M(4) });
    out.push({ value: sub(A, add(P, D)), mistake: M(5) });
    if (o2 === '÷') out.push({ value: add(sub(A, mul(B, C)), D), mistake: M(6) });
  }
  return out;
}
const seedOf = (terms) => terms.reduce((s, t) => s + t.w + t.n + t.d, 0);

// Number-filled why lines, written from the same numbers the question was built from.
const pair = (r) => (r.d === 1 ? `${r.n}` : `${r.n}/${r.d}`); // a rational as it is typed
const mixedTxt = (r) => (r.d === 1 ? `${r.n}` : `${Math.floor(r.n / r.d)} ${r.n % r.d}/${r.d}`);
const top = (o) => o.w * o.d + o.n;
const flipped = (o) => `${o.d}/${top(o)}`;
// the simplify step: say what actually had to be done to the answer
const simplifyWhy = (ans) => (ans.d === 1
  ? `You saw the answer came out as the whole number ${ans.n}.`
  : ans.n > ans.d
    ? `You wrote ${ans.n}/${ans.d} as the mixed number ${mixedTxt(ans)}.`
    : `You checked ${ans.n}/${ans.d} had no common factor left to cancel.`);
// the four steps of an expression: order, the × or ÷ part, the + or -, then simplify
function exprWhy(terms, ops, ans) {
  const v = terms.map(val);
  if (terms.length === 4) { // a - b (x|/) c + d
    const P = apply(v[1], ops[1], v[2]);
    return {
      [S(1)]: `You did the ${ops[1]} in the middle before the − and the +.`,
      [S(2)]: `You worked ${show(terms[1])} ${ops[1]} ${show(terms[2])} = ${pair(P)}.`,
      [S(3)]: `${show(terms[1])} ${ops[1]} ${show(terms[2])} = ${pair(P)}, then ${show(terms[0])} − ${pair(P)} + ${show(terms[3])} = ${pair(ans)}.`,
      [S(4)]: simplifyWhy(ans),
    };
  }
  const [o1, o2] = ops;
  if (o1 === '+' || o1 === '-') { // a (+|-) b (x|/) c
    const P = apply(v[1], o2, v[2]);
    return {
      [S(1)]: `You did the ${o2} before the ${sign(o1)}: × and ÷ go before + and −.`,
      [S(2)]: `You worked the ${o2} part first: ${show(terms[1])} ${o2} ${show(terms[2])} = ${pair(P)}.`,
      [S(3)]: o1 === '+'
        ? `${show(terms[1])} ${o2} ${show(terms[2])} = ${pair(P)}, then ${show(terms[0])} + ${pair(P)} = ${pair(ans)}.`
        : `${show(terms[1])} ${o2} ${show(terms[2])} = ${pair(P)}, then ${show(terms[0])} − ${pair(P)} = ${pair(ans)}.`,
      [S(4)]: simplifyWhy(ans),
    };
  }
  // a (x|/) b (+|-) c
  const P = apply(v[0], o1, v[1]);
  return {
    [S(1)]: `You did the ${o1} before the ${sign(o2)}: × and ÷ go before + and −.`,
    [S(2)]: `You worked the ${o1} part first: ${show(terms[0])} ${o1} ${show(terms[1])} = ${pair(P)}.`,
    [S(3)]: o2 === '+'
      ? `${show(terms[0])} ${o1} ${show(terms[1])} = ${pair(P)}, then ${pair(P)} + ${show(terms[2])} = ${pair(ans)}.`
      : `${show(terms[0])} ${o1} ${show(terms[1])} = ${pair(P)}, then ${pair(P)} − ${show(terms[2])} = ${pair(ans)}.`,
    [S(4)]: simplifyWhy(ans),
  };
}
// a lone × or ÷: nothing to order, so the line goes on the working step and the simplify step
const pairWhy = (a, op, b, ans) => ({
  [S(2)]: op === '×'
    ? `You multiplied top by top and bottom by bottom: ${show(a)} × ${show(b)} = ${pair(ans)}.`
    : `${show(a)} ÷ ${show(b)} = ${show(a)} × ${flipped(b)} = ${pair(ans)}.`,
  [S(4)]: simplifyWhy(ans),
});

// one part for a whole expression
function exprPart(terms, ops, prompt, extra = {}) {
  const ans = answerOf(terms, ops);
  const check = evalText(exprText(terms, ops));
  const cands = wrongAnswers(terms, ops);
  return { ...extra, prompt, answer: ans, check, why: exprWhy(terms, ops, ans), distractors: take(ans, rot(cands, seedOf(terms) % cands.length)) };
}
// a lone x or / of two numbers (no order question): wrong = turned into the other sign (no flip) or divided the wrong way round
function pairPart(a, op, b, prompt, extra = {}) {
  const A = val(a), B = val(b);
  const ans = apply(A, op, B);
  const check = evalText(exprText([a, b], [op]));
  const cands = [
    { value: op === '÷' ? mul(A, B) : div(B, A), mistake: op === '÷' ? M(6) : M(3) },
    { value: div(B, A), mistake: M(3) },
  ];
  return { ...extra, prompt, answer: ans, check, why: pairWhy(a, op, b, ans), distractors: take(ans, cands) };
}

// pick random operands until a test passes
function search(rng, make, ok, fallback) {
  for (let i = 0; i < 3000; i++) {
    const s = make();
    if (ok(s)) return s;
  }
  return fallback;
}
// a spec is good when the answer is tame and there are 3 different wrong answers
function good(spec, { maxAns = 8, maxDen = 60, minAns = 0, whole: needWhole = false } = {}) {
  const { terms, ops } = spec;
  const ans = answerOf(terms, ops);
  if (ans.n <= 0 || ans.d > maxDen || ans.n / ans.d > maxAns) return false;
  if (needWhole && ans.n / ans.d < 1) return false;
  if (minAns && ans.n / ans.d < minAns) return false;
  if (terms.some((t) => val(t).n / val(t).d > 12)) return false;
  const inter = terms.length === 3 && (ops[0] === '+' || ops[0] === '-') ? apply(val(terms[1]), ops[1], val(terms[2])) : null;
  if (inter && inter.d > maxDen) return false;
  // a - b (x|/) c + d is read left to right: never below 0 on the way
  if (terms.length === 4 && sub(val(terms[0]), apply(val(terms[1]), ops[1], val(terms[2]))).n < 0) return false;
  // a wrong-route candidate can divide by zero (e.g. B - C = 0): reject that spec
  try { return take(ans, wrongAnswers(terms, ops)).length >= 3; } catch { return false; }
}

const NAMES = ['Grace', 'David', 'Sarah', 'Peter', 'Ruth', 'Daniel', 'Mary', 'James'];
const PER_UNIT = [{ n: 3, d: 4 }, { n: 2, d: 3 }, { n: 3, d: 5 }, { n: 3, d: 8 }, { n: 5, d: 6 }, { n: 2, d: 5 }];
const SMALL = [{ w: 0, n: 1, d: 2 }, { w: 0, n: 1, d: 4 }, { w: 0, n: 1, d: 3 }, { w: 0, n: 2, d: 5 }];
const BASE = [{ w: 1, n: 1, d: 2 }, { w: 2, n: 1, d: 2 }, { w: 1, n: 1, d: 4 }, { w: 2, n: 1, d: 4 }, { w: 3, n: 1, d: 2 }, { w: 2, n: 3, d: 4 }, { w: 3, n: 1, d: 4 }];

export default {
  displayStyle: 'mixed',
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'did an add or take away before the times or divide', step: S(1), reveals: ['FRAC-8.02'], feedback: 'Times and divide go before add and take away. Which part must be done first?' },
    [M(2)]: { id: M(2), did: 'added two fractions by adding the tops and adding the bottoms', step: S(3), reveals: ['FRAC-7.02'], feedback: 'Adding cannot make a number smaller. Use a common bottom, then add only the tops.' },
    [M(3)]: { id: M(3), did: 'turned a times into a divide, or divided the wrong way round', step: S(2), reveals: ['FRAC-7.05'], feedback: 'Check the sign. For times, flip nothing: multiply the tops and the bottoms. For divide, flip only the second fraction.' },
    [M(4)]: { id: M(4), did: 'did the times or divide part and stopped', step: S(3), reveals: ['FRAC-8.02'], feedback: 'You did the first step. What is still left in the sum?' },
    [M(5)]: { id: M(5), did: 'took away the last two amounts together', step: S(3), reveals: ['FRAC-8.02'], feedback: 'Add and take away go from left to right. Take away first, then add the last number.' },
    [M(6)]: { id: M(6), did: 'did the divide as a times: did not flip the second fraction', step: S(2), reveals: ['FRAC-7.10'], feedback: 'The sign is ÷, so flip the second fraction and multiply.' },
    [M(7)]: { id: M(7), did: 'found the common bottom but did not change the tops', step: S(3), reveals: ['FRAC-7.02'], feedback: 'When you change the bottom, change the top too. Do this to both fractions before you add or take away.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-add-times`, band: 'easy', kind: 'plain', wording: 'Work out',
      sample: (rng) => search(rng, () => ({ terms: [fracOp(rng, [2, 3, 4, 6]), fracOp(rng, [2, 3, 4]), fracOp(rng, [2, 3, 4])], ops: ['+', '×'] }), (s) => good(s, { maxAns: 3, maxDen: 12 }), { terms: [{ w: 0, n: 1, d: 4 }, { w: 0, n: 1, d: 2 }, { w: 0, n: 1, d: 2 }], ops: ['+', '×'] }),
      build({ terms, ops }) {
        return { wording: 'Work out', parts: [exprPart(terms, ops, `Work out ${exprShow(terms, ops)}.`)] };
      },
    },
    {
      id: `${N}/t-easy-sub-times`, band: 'easy', kind: 'plain', wording: 'Evaluate',
      sample: (rng) => search(rng, () => ({ terms: [fracOp(rng, [2, 3, 4, 6]), fracOp(rng, [2, 3, 4]), fracOp(rng, [2, 3, 4])], ops: ['-', '×'] }), (s) => good(s, { maxAns: 3, maxDen: 12 }), { terms: [{ w: 0, n: 3, d: 4 }, { w: 0, n: 1, d: 2 }, { w: 0, n: 1, d: 2 }], ops: ['-', '×'] }),
      build({ terms, ops }) {
        return { wording: 'Evaluate', parts: [exprPart(terms, ops, `Evaluate ${exprShow(terms, ops)}.`)] };
      },
    },
    {
      id: `${N}/t-easy-add-div`, band: 'easy', kind: 'plain', wording: 'Find the value of',
      sample: (rng) => search(rng, () => ({ terms: [fracOp(rng, [2, 3, 4]), fracOp(rng, [2, 3, 4, 6]), fracOp(rng, [2, 3, 4, 6])], ops: ['+', '÷'] }), (s) => good(s, { maxAns: 5, maxDen: 12 }), { terms: [{ w: 0, n: 1, d: 2 }, { w: 0, n: 1, d: 2 }, { w: 0, n: 1, d: 4 }], ops: ['+', '÷'] }),
      build({ terms, ops }) {
        return { wording: 'Find the value of', parts: [exprPart(terms, ops, `Find the value of ${exprShow(terms, ops)}.`)] };
      },
    },
    {
      id: `${N}/t-easy-times-whole`, band: 'easy', kind: 'plain', wording: 'Calculate',
      sample: (rng) => search(rng, () => ({ terms: [fracOp(rng, [2, 3, 4, 5]), fracOp(rng, [3, 4, 5, 6]), whole(rng.int(2, 4))], ops: ['+', '×'] }), (s) => good(s, { maxAns: 4, maxDen: 20 }), { terms: [{ w: 0, n: 2, d: 3 }, { w: 0, n: 1, d: 3 }, whole(2)], ops: ['+', '×'] }),
      build({ terms, ops }) {
        return { wording: 'Calculate', parts: [exprPart(terms, ops, `Calculate ${exprShow(terms, ops)}.`)] };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-add-times-unlike`, band: 'standard', kind: 'plain', wording: 'Work out',
      sample: (rng) => search(rng, () => ({ terms: [rng.int(0, 1) ? fracOp(rng, [3, 4, 5, 6, 8], rng.int(1, 2)) : fracOp(rng, [2, 3, 4, 5, 6, 8]), fracOp(rng, [2, 3, 4, 5, 6, 8]), fracOp(rng, [2, 3, 4, 5, 6, 8])], ops: ['+', '×'] }), (s) => good(s, { maxAns: 5, maxDen: 48 }), { terms: [{ w: 0, n: 2, d: 3 }, { w: 0, n: 1, d: 2 }, { w: 0, n: 3, d: 4 }], ops: ['+', '×'] }),
      build({ terms, ops }) {
        return { wording: 'Work out', parts: [exprPart(terms, ops, `Work out ${exprShow(terms, ops)}.`)] };
      },
    },
    {
      id: `${N}/t-std-sub-div-mixed`, band: 'standard', kind: 'plain', wording: 'Evaluate',
      sample: (rng) => search(rng, () => ({ terms: [fracOp(rng, [2, 3, 4, 5], rng.int(2, 5)), fracOp(rng, [2, 3, 4, 5]), fracOp(rng, [2, 3, 4, 5, 6, 8])], ops: ['-', '÷'] }), (s) => good(s, { maxAns: 6, maxDen: 40 }), { terms: [{ w: 3, n: 1, d: 4 }, { w: 0, n: 1, d: 2 }, { w: 0, n: 1, d: 4 }], ops: ['-', '÷'] }),
      build({ terms, ops }) {
        return { wording: 'Evaluate', parts: [exprPart(terms, ops, `Evaluate ${exprShow(terms, ops)}.`)] };
      },
    },
    {
      id: `${N}/t-std-times-add-mixed`, band: 'standard', kind: 'plain', wording: 'Calculate, giving your answer as a mixed number',
      sample: (rng) => search(rng, () => ({ terms: [fracOp(rng, [2, 3, 4], rng.int(1, 2)), fracOp(rng, [2, 3, 4, 5, 6]), fracOp(rng, [2, 3, 4, 5, 6, 8])], ops: ['×', '+'] }), (s) => good(s, { maxAns: 6, maxDen: 40, minAns: 1 }) && answerOf(s.terms, s.ops).d > 1, { terms: [{ w: 1, n: 1, d: 2 }, { w: 0, n: 2, d: 3 }, { w: 0, n: 3, d: 4 }], ops: ['×', '+'] }),
      build({ terms, ops }) {
        return { wording: 'Calculate, giving your answer as a mixed number', parts: [exprPart(terms, ops, `Calculate ${exprShow(terms, ops)}, giving your answer as a mixed number.`)] };
      },
    },
    {
      id: `${N}/t-std-div-sub`, band: 'standard', kind: 'plain', wording: 'Simplify',
      sample: (rng) => search(rng, () => ({ terms: [fracOp(rng, [2, 3, 4, 5, 6, 8]), fracOp(rng, [2, 3, 4, 5, 6, 8]), fracOp(rng, [2, 3, 4, 5, 6, 8])], ops: ['÷', '-'] }), (s) => good(s, { maxAns: 6, maxDen: 40 }), { terms: [{ w: 0, n: 3, d: 4 }, { w: 0, n: 1, d: 4 }, { w: 0, n: 1, d: 3 }], ops: ['÷', '-'] }),
      build({ terms, ops }) {
        return { wording: 'Simplify', parts: [exprPart(terms, ops, `Simplify ${exprShow(terms, ops)}.`)] };
      },
    },
    {
      id: `${N}/t-std-three-operations`, band: 'standard', kind: 'plain', wording: 'Find the value of',
      sample: (rng) => search(rng, () => ({ terms: [fracOp(rng, [2, 3, 4], rng.int(2, 4)), fracOp(rng, [2, 3, 4, 5, 6, 8]), fracOp(rng, [2, 3, 4, 5, 6, 8]), fracOp(rng, [2, 3, 4, 5, 6])], ops: ['-', rng.pick(['×', '÷']), '+'] }), (s) => good(s, { maxAns: 6, maxDen: 40 }), { terms: [{ w: 3, n: 1, d: 2 }, { w: 0, n: 3, d: 4 }, { w: 0, n: 3, d: 8 }, { w: 0, n: 1, d: 4 }], ops: ['-', '÷', '+'] }),
      build({ terms, ops }) {
        return { wording: 'Find the value of', parts: [exprPart(terms, ops, `Find the value of ${exprShow(terms, ops)}.`)] };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-hence-three-operations`, band: 'exam', kind: 'plain', wording: 'Hence, or otherwise, work out',
      sample: (rng) => {
        for (let i = 0; i < 3000; i++) {
          const c = fracOp(rng, [3, 4, 5, 8, 10]);
          const m = rng.int(2, 4);
          const b = rat(c.n * m, c.d);
          if (b.n >= b.d) continue;
          const bOp = { w: 0, n: b.n, d: b.d };
          const a = rng.pick(BASE);
          const d = fracOp(rng, [2, 3, 4]);
          const spec = { terms: [a, bOp, c, d], ops: ['-', '÷', '+'] };
          if (val(a).n / val(a).d > m + 1 && good(spec, { maxAns: 6, maxDen: 40 })) return { b: bOp, c, a, d };
        }
        return { b: { w: 0, n: 3, d: 4 }, c: { w: 0, n: 3, d: 8 }, a: { w: 2, n: 1, d: 4 }, d: { w: 0, n: 1, d: 2 } };
      },
      build({ a, b, c, d }) {
        return {
          wording: 'Hence, or otherwise, work out',
          parts: [
            pairPart(b, '÷', c, `Work out ${show(b)} ÷ ${show(c)}.`, { label: '(a)', marks: 2 }),
            exprPart([a, b, c, d], ['-', '÷', '+'], `Hence, or otherwise, work out ${exprShow([a, b, c, d], ['-', '÷', '+'])}.`, { label: '(b)', marks: 3 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-hence-divide-add`, band: 'exam', kind: 'plain', wording: 'Work out and hence work out',
      sample: (rng) => search(rng, () => ({ terms: [fracOp(rng, [3, 4, 5, 6, 8]), fracOp(rng, [2, 3, 4, 5, 6, 8]), fracOp(rng, [3, 4, 5, 6, 8])], ops: ['÷', rng.pick(['+', '-'])] }), (s) => good(s, { maxAns: 6, maxDen: 40 }) && !same(val(s.terms[2]), apply(val(s.terms[0]), '÷', val(s.terms[1]))), { terms: [{ w: 0, n: 3, d: 4 }, { w: 0, n: 3, d: 8 }, { w: 0, n: 1, d: 2 }], ops: ['÷', '+'] }),
      build({ terms, ops }) {
        const [a, b, c] = terms;
        return {
          wording: 'Work out and hence work out',
          parts: [
            pairPart(a, '÷', b, `Work out ${show(a)} ÷ ${show(b)}.`, { label: '(a)', marks: 2 }),
            exprPart([a, b, c], ops, `Hence work out ${exprShow(terms, ops)}.`, { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-scones-word`, band: 'exam', kind: 'word', wording: 'How much flour',
      sample: (rng) => {
        const per = rng.pick(PER_UNIT), t = rng.int(1, 3);
        const f = rng.pick(SMALL), a = rng.pick(BASE);
        return { name: rng.pick(NAMES), per, milk: per.n * t, f, a };
      },
      build({ name, per, milk, f, a }) {
        const batches = div(val(whole(milk)), val({ w: 0, n: per.n, d: per.d }));
        const nBatches = batches.n;
        return {
          wording: 'How much flour',
          context: 'scones',
          stem: `${name} has ${milk} cups of milk. One batch of scones needs ${per.n}/${per.d} cup of milk and ${show(f)} kg of flour. ${name} also needs ${show(a)} kg of flour for a cake. (Leave out the units when you type.)`,
          parts: [
            pairPart(whole(milk), '÷', { w: 0, n: per.n, d: per.d }, `How many batches of scones can ${name} make with the milk?`, { label: '(a)', marks: 2 }),
            exprPart([a, whole(nBatches), f], ['+', '×'], `Use your answer to (a) to find how many kg of flour ${name} needs for all the batches and the cake.`, { label: '(b)', marks: 3 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-bracelets-word`, band: 'exam', kind: 'word', wording: 'How many are left',
      sample: (rng) => {
        const per = rng.pick(PER_UNIT), t = rng.int(1, 2);
        const f = rng.pick(SMALL);
        const nB = per.d * t;
        for (let i = 0; i < 200; i++) {
          const a = { w: rng.int(2, 9), ...rng.pick([{ n: 1, d: 2 }, { n: 1, d: 4 }, { n: 3, d: 4 }, { n: 1, d: 3 }]) };
          if (val(a).n / val(a).d > (nB * f.n) / f.d + 0.3) return { name: rng.pick(NAMES), per, metres: per.n * t, f, a };
        }
        return { name: 'Grace', per: { n: 3, d: 4 }, metres: 3, f: { w: 0, n: 1, d: 4 }, a: { w: 3, n: 1, d: 2 } };
      },
      build({ name, per, metres, f, a }) {
        const nB = div(val(whole(metres)), val({ w: 0, n: per.n, d: per.d })).n;
        return {
          wording: 'How many are left',
          context: 'bracelets',
          stem: `${name} has ${metres} m of string. One bracelet needs ${per.n}/${per.d} m of string and ${show(f)} kg of beads. ${name} has ${show(a)} kg of beads. (Leave out the units when you type.)`,
          parts: [
            pairPart(whole(metres), '÷', { w: 0, n: per.n, d: per.d }, `How many bracelets can ${name} make with the string?`, { label: '(a)', marks: 2 }),
            exprPart([a, whole(nB), f], ['-', '×'], `Use your answer to (a) to find how many kg of beads are left after making all the bracelets.`, { label: '(b)', marks: 3 }),
          ],
        };
      },
    },
  ],
};
