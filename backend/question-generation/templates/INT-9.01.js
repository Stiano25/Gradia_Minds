// INT-9.01 Add and subtract integers without a number line.
// answer = signs cleared, then same signs add / different signs take away; check = the printed sum evaluated by JavaScript.
import { realMinus } from '../lib/minus.js';
import { rat } from '../lib/answers.js';

const N = 'INT-9.01';
const M = (n) => `${N}/m${n}`;
const GIRLS = ['Sarah', 'Grace', 'Ruth', 'Mary'];
const abs = (x) => Math.abs(x);
const br = (x) => (x < 0 ? `(${x})` : `${x}`);

// A sum is { n0, ops: [[op, n], ...] } with op '+' or '-' and n a whole number (may be negative).
const text = (e) => e.ops.reduce((s, [op, n]) => `${s} ${op} ${br(n)}`, `${e.n0}`);
// route A: clear each sign into "add this much" (minus a negative = plus), then add the plus and minus piles
const solve = (e) => {
  let plus = Math.max(e.n0, 0), minus = Math.max(-e.n0, 0);
  for (const [op, n] of e.ops) {
    const gain = op === '+' ? n : -n; // what this term adds to the total
    if (gain >= 0) plus += gain; else minus += -gain;
  }
  return plus - minus;
};
// route B: the printed sum read by JavaScript
const ev = (s) => {
  if (!/^[0-9+\- ()]+$/.test(s)) throw new Error(`bad sum text ${s}`);
  const v = Function(`"use strict"; return (${s});`)();
  return v === 0 ? 0 : v;
};
const nz = (v) => { if (v === 0) throw new Error('zero answer'); return v; };

// Wrong answers for one sum, tied to the mistake map.
function slips(e) {
  const gain = (op, n, readMinusNeg) => (op === '+' ? n : readMinusNeg && n < 0 ? -abs(n) : -n);
  const rest = (from, read) => e.ops.slice(from).reduce((s, [op, n]) => s + gain(op, n, read), 0);
  const hasMN = e.ops.some(([op, n]) => op === '-' && n < 0);
  const swap = abs(abs(e.n0) - abs(e.ops[0][1])); // bigger size minus smaller size, sign lost
  return [
    [1, hasMN ? e.n0 + rest(0, true) : null], // minus a negative read as plain minus
    [2, abs(e.n0) + e.ops.reduce((s, [, n]) => s + abs(n), 0)], // added all the sizes
    [3, swap + rest(1, true)], // swapped the sizes, then took away
    [4, swap + rest(1, false)], // swapped the sizes, then added
  ];
}
function pick(list, ans) {
  const out = [];
  const seen = new Set([ans]);
  for (const [k, v] of list) {
    if (v === null || v === undefined || seen.has(v)) continue;
    seen.add(v);
    out.push({ value: rat(v), mistake: M(k) });
    if (out.length === 3) break;
  }
  if (out.length < 2) throw new Error('too few distractors');
  return out;
}
const carry = (list, fn) => list.map(([k, v]) => [k, v === null ? null : fn(v)]);
// Number-filled why lines for the four steps, from the question's own numbers.
// Each term is read as what it adds to the total (taking away a negative adds), then the
// numbers below zero and the numbers above zero are put together. Every line shows its working.
const pileWhy = (e) => {
  const t = [e.n0, ...e.ops.map(([op, n]) => (op === '+' ? n : -n))];
  const plus = t.filter((x) => x > 0), minus = t.filter((x) => x < 0).map(abs);
  const total = (xs) => xs.reduce((s, x) => s + x, 0);
  const working = (xs) => (xs.length > 1 ? `${xs.join(' + ')} = ${total(xs)}` : `${xs[0]}`);
  const P = total(plus), Mi = total(minus);
  let line;
  if (P && Mi) line = `Below zero: ${working(minus)}. Above zero: ${working(plus)}. ${Math.max(P, Mi)} - ${Math.min(P, Mi)} = ${Math.abs(P - Mi)}, so ${P - Mi}.`;
  else {
    const side = Mi ? minus : plus;
    line = `${side.length === 2 ? 'Both' : 'All'} are ${Mi ? 'below' : 'above'} zero: ${working(side)}, so ${P - Mi}.`;
  }
  const out = { [`${N}/s2`]: line, [`${N}/s3`]: line, [`${N}/s4`]: line };
  const cleared = e.ops.filter(([op, n]) => op === '-' && n < 0).map(([, n]) => `- (${n}) is + ${abs(n)}`);
  if (cleared.length) {
    // show the rewritten sum, so no number is called "above zero" when the question shows it below
    const [, n] = e.ops.find(([op, m]) => op === '-' && m < 0);
    const added = e.ops.reduce((s, [op, m]) => (op === '-' && m < 0 ? `${s} + ${abs(m)}` : `${s} ${op} ${br(m)}`), `${e.n0}`);
    const flip = `Taking away (${n}) is adding ${abs(n)}: ${added} = ${P - Mi}.`;
    for (const s of ['s2', 's3', 's4']) out[`${N}/${s}`] = flip;
    out[`${N}/s1`] = `Taking away a negative adds: ${cleared.join(' and ')}.`;
  }
  return out;
};
// the whole part: answer (both routes), text and distractors for one sum
const part = (e, extra = [], order = [1, 2, 3, 4]) => {
  const ans = nz(solve(e));
  const own = slips(e);
  return { ans, check: ev(text(e)), why: pileWhy(e), distractors: pick([...order.map((k) => own.find(([id]) => id === k)), ...extra], ans), text: text(e) };
};

export default realMinus({
  nodeId: N,
  steps: [`${N}/s1`, `${N}/s2`, `${N}/s3`, `${N}/s4`],
  mistakes: {
    [M(1)]: { id: M(1), did: 'read taking away a negative as plain take away', step: `${N}/s1`, reveals: ['INT-8.04'], feedback: 'Taking away a negative makes the answer go up. Check that sign.' },
    [M(2)]: { id: M(2), did: 'added all the sizes and ignored the signs', step: `${N}/s3`, reveals: ['INT-8.03'], feedback: 'Do not just add all the sizes. Look at each sign first.' },
    [M(3)]: { id: M(3), did: 'found the gap between the first two sizes and ignored their signs', step: `${N}/s4`, reveals: ['INT-8.04'], feedback: 'Check the first two numbers. Do you add them or take one away? What sign do you get?' },
    [M(4)]: { id: M(4), did: 'found the gap between the first two sizes, ignored their signs, then carried on', step: `${N}/s4`, reveals: ['INT-8.04'], feedback: 'Look at the first two numbers again. Which has the bigger size, and what is its sign?' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-different-signs`, band: 'easy', kind: 'plain', wording: 'Work out',
      sample: (rng) => { const big = rng.int(6, 15); return { big, small: rng.int(2, big - 2), negFirst: rng.pick([true, false]) }; },
      build({ big, small, negFirst }) {
        const e = negFirst ? { n0: -big, ops: [['+', small]] } : { n0: small, ops: [['+', -big]] };
        const p = part(e);
        return { wording: 'Work out', parts: [{ prompt: `Work out ${p.text}.`, answer: rat(p.ans), check: rat(p.check), distractors: p.distractors, why: p.why }] };
      },
    },
    {
      id: `${N}/t-easy-both-negative`, band: 'easy', kind: 'plain', wording: 'Find the value of',
      sample: (rng) => ({ a: rng.int(2, 9), b: rng.int(2, 9) }),
      build({ a, b }) {
        const p = part({ n0: -a, ops: [['-', b]] });
        return { wording: 'Find the value of', parts: [{ prompt: `Find the value of ${p.text}.`, answer: rat(p.ans), check: rat(p.check), distractors: p.distractors, why: p.why }] };
      },
    },
    {
      id: `${N}/t-easy-minus-negative`, band: 'easy', kind: 'plain', wording: 'Evaluate',
      sample: (rng) => ({ a: rng.int(2, 6), b: rng.int(3, 9) }),
      build({ a, b }) {
        const p = part({ n0: -a, ops: [['-', -b]] });
        return { wording: 'Evaluate', parts: [{ prompt: `Evaluate ${p.text}.`, answer: rat(p.ans), check: rat(p.check), distractors: p.distractors, why: p.why }] };
      },
    },
    {
      id: `${N}/t-easy-take-away-bigger`, band: 'easy', kind: 'plain', wording: 'Calculate',
      sample: (rng) => { const a = rng.int(2, 6); return { a, b: rng.int(a + 1, 12) }; },
      build({ a, b }) {
        const p = part({ n0: a, ops: [['-', -b]] });
        return { wording: 'Calculate', parts: [{ prompt: `Calculate ${p.text}.`, answer: rat(p.ans), check: rat(p.check), distractors: p.distractors, why: p.why }] };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-three-numbers`, band: 'standard', kind: 'plain', wording: 'Work out',
      sample: (rng) => { const a = rng.int(2, 8); return { a, b: rng.int(a + 2, 12), c: rng.int(2, 8) }; },
      build({ a, b, c }) {
        const p = part({ n0: a, ops: [['-', b], ['-', -c]] }, [], [4, 1, 2, 3]);
        return { wording: 'Work out', parts: [{ prompt: `Work out ${p.text}.`, answer: rat(p.ans), check: rat(p.check), distractors: p.distractors, why: p.why }] };
      },
    },
    {
      id: `${N}/t-std-plus-minus`, band: 'standard', kind: 'plain', wording: 'Simplify',
      sample: (rng) => { const a = rng.int(6, 12); return { a, b: rng.int(2, a - 2), c: rng.int(2, 9) }; },
      build({ a, b, c }) {
        const p = part({ n0: -a, ops: [['+', b], ['-', c]] });
        return { wording: 'Simplify', parts: [{ prompt: `Simplify ${p.text}.`, answer: rat(p.ans), check: rat(p.check), distractors: p.distractors, why: p.why }] };
      },
    },
    {
      id: `${N}/t-std-subtract-from`, band: 'standard', kind: 'plain', wording: 'Subtract ... from ...',
      sample: (rng) => ({ m: rng.int(3, 9), n: rng.int(10, 20) }),
      build({ m, n }) {
        const e = { n0: -n, ops: [['-', -m]] };
        const p = part(e);
        return { wording: 'Subtract ... from ...', parts: [{ prompt: `Subtract ${-m} from ${-n}.`, answer: rat(p.ans), check: rat(p.check), distractors: p.distractors, why: p.why }] };
      },
    },
    {
      id: `${N}/t-std-lift`, band: 'standard', kind: 'word', wording: 'Find the floor',
      sample: (rng) => { const f = rng.int(2, 5); return { f, down: rng.int(f + 2, 9), up: rng.int(1, 3) }; },
      build({ f, down, up }) {
        const p = part({ n0: f, ops: [['-', down], ['+', up]] });
        return {
          wording: 'Find the floor',
          context: 'lift',
          stem: `A lift is on floor ${f} of a building with basement floors below the ground. It goes down ${down} floors, then up ${up} ${up === 1 ? 'floor' : 'floors'}.`,
          parts: [{
            prompt: 'Find the floor it ends on. Use a negative number for a basement floor. Leave out the units when you type.',
            answer: rat(p.ans), check: rat(p.check), distractors: p.distractors, why: p.why,
          }],
        };
      },
    },
    {
      id: `${N}/t-std-cancelled-debt`, band: 'standard', kind: 'word', wording: 'Work out the balance',
      sample: (rng) => { const a = rng.int(20, 50); return { name: rng.pick(GIRLS), a, b: rng.int(5, 18), c: rng.int(a - 10, a + 25) }; },
      build({ name, a, b, c }) {
        const p = part({ n0: -a, ops: [['-', -b], ['-', c]] });
        return {
          wording: 'Work out the balance',
          context: 'cancelled-debt',
          stem: `${name}'s account owes KSh ${a}, so her balance is -${a}. A shop cancels a debt of KSh ${b}, which takes away -${b}. She then pays out KSh ${c}.`,
          parts: [{
            prompt: `Work out ${p.text} to find her balance. Leave out the units when you type.`,
            answer: rat(p.ans), check: rat(p.check), distractors: p.distractors, why: p.why,
          }],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-temperature`, band: 'exam', kind: 'word', wording: 'Find the temperature, then compare',
      sample: (rng) => { const f = rng.int(2, 6); return { m: rng.int(2, 8), f, r: rng.int(f + 3, 14) }; },
      build({ m, f, r }) {
        const eA = { n0: -m, ops: [['-', f]] };
        const a = part(eA);
        const eB = { n0: a.ans, ops: [['+', r]] };
        const b = part(eB, carry(slips(eA), (v) => v + r));
        const eC = { n0: b.ans, ops: [['-', -m]] };
        const c = part(eC, carry(slips(eB), (v) => v + m));
        return {
          wording: 'Find the temperature, then compare',
          context: 'temperature',
          stem: `The temperature in a town at midnight is -${m} °C.`,
          parts: [
            { label: '(a)', marks: 1, prompt: `By 6 a.m. it has fallen by ${f} °C. Find the temperature at 6 a.m. Leave out the units when you type.`, answer: rat(a.ans), check: rat(a.check), distractors: a.distractors, why: a.why },
            { label: '(b)', marks: 1, prompt: `By noon it has risen by ${r} °C. Find the temperature at noon. Leave out the units when you type.`, answer: rat(b.ans), check: rat(b.check), distractors: b.distractors, why: b.why },
            { label: '(c)', marks: 2, prompt: 'Find how many degrees warmer noon is than midnight. Leave out the units when you type.', answer: rat(c.ans), check: rat(c.check), distractors: c.distractors, why: c.why },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-robot`, band: 'exam', kind: 'word', wording: 'Find the depth, then the distance',
      sample: (rng) => { const d = rng.int(8, 16); return { d, u: rng.int(2, d - 3), s: rng.int(d + 2, 30) }; },
      build({ d, u, s }) {
        const a = part({ n0: -d, ops: [['+', u]] });
        const eB = { n0: a.ans, ops: [['-', -s]] };
        const b = part(eB);
        return {
          wording: 'Find the depth, then the distance',
          context: 'robot',
          stem: `A diving robot is at -${d} m. The sea bed is at -${s} m.`,
          parts: [
            { label: '(a)', marks: 1, prompt: `The robot rises ${u} m. Find its new depth. Use a negative number for below the surface. Leave out the units when you type.`, answer: rat(a.ans), check: rat(a.check), distractors: a.distractors, why: a.why },
            { label: '(b)', marks: 2, prompt: 'Find how far the robot is above the sea bed now. Leave out the units when you type.', answer: rat(b.ans), check: rat(b.check), distractors: b.distractors, why: b.why },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-chain`, band: 'exam', kind: 'plain', wording: 'Work out, then use your answer',
      sample: (rng) => { const a = rng.int(2, 8); return { a, b: rng.int(a + 2, 12), c: rng.int(2, 8), k: rng.int(3, 9) }; },
      build({ a, b, c, k }) {
        const eA = { n0: a, ops: [['-', b], ['-', -c]] };
        const eB = { n0: a, ops: [['-', b], ['-', -c], ['-', k]] };
        const pa = part(eA), pb = part(eB);
        return {
          wording: 'Work out, then use your answer',
          parts: [
            { label: '(a)', marks: 2, prompt: `Work out ${pa.text}.`, answer: rat(pa.ans), check: rat(pa.check), distractors: pa.distractors, why: pa.why },
            { label: '(b)', marks: 2, prompt: `Use your answer to (a) to work out ${pb.text}.`, answer: rat(pb.ans), check: rat(pb.check), distractors: pb.distractors, why: pb.why },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-two-steps`, band: 'exam', kind: 'plain', wording: 'Find the value of, then extend',
      sample: (rng) => { const a = rng.int(5, 12); return { a, b: rng.int(2, a - 2), c: rng.int(3, 9) }; },
      build({ a, b, c }) {
        const pa = part({ n0: -a, ops: [['+', b]] }, []);
        const pb = part({ n0: -a, ops: [['+', b], ['-', -c]] });
        return {
          wording: 'Find the value of, then extend',
          parts: [
            { label: '(a)', marks: 1, prompt: `Find the value of ${pa.text}.`, answer: rat(pa.ans), check: rat(pa.check), distractors: pa.distractors, why: pa.why },
            { label: '(b)', marks: 2, prompt: `Use your answer to (a) to find the value of ${pb.text}.`, answer: rat(pb.ans), check: rat(pb.check), distractors: pb.distractors, why: pb.why },
          ],
        };
      },
    },
  ],
});
