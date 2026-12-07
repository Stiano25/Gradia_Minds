// INT-9.03 Divide integers.
// answer = sign rule on the sizes; check = multiply back (find the whole number x with x times the divisor equal to the first number).
import { rat } from '../lib/answers.js';

const N = 'INT-9.03';
const M = (n) => `${N}/m${n}`;
const GIRLS = ['Akinyi', 'Wanjiru', 'Njeri', 'Wanjiku'];
const BOYS = ['Otieno', 'Kamau', 'Mutua', 'Kiprono'];
const abs = (x) => Math.abs(x);
const br = (x) => (x < 0 ? `(${x})` : `${x}`);

// ---- two independent routes to a quotient ----
const quot = (a, b) => ((a < 0) !== (b < 0) ? -1 : 1) * (abs(a) / abs(b)); // sign rule on the sizes
const mulBack = (a, b) => { // the number that times b gives a
  for (let x = -300; x <= 300; x++) if (x * b === a) return x;
  throw new Error(`no whole quotient for ${a} and ${b}`);
};
const ev = (s) => { // the printed sum read by JavaScript, left to right
  const t = s.replace(/÷/g, '/');
  if (!/^[0-9+\-*/() ]+$/.test(t)) throw new Error(`bad sum text ${s}`);
  const v = Function(`"use strict"; return (${t});`)();
  if (!Number.isInteger(v)) throw new Error(`not a whole number: ${s}`);
  return v === 0 ? 0 : v;
};

// Wrong answers for a ÷ b from named mistakes, in the order given; keeps up to three that are new values.
function wrongs(a, b, order) {
  const ans = quot(a, b);
  const same = (a < 0) === (b < 0);
  const make = {
    1: () => (same ? -ans : null), // two negatives stay negative
    2: () => abs(a) - abs(b), // took the sizes away
    3: () => a * b, // multiplied
    4: () => a - b, // subtracted with the signs
  };
  const out = [];
  const seen = new Set([ans]);
  for (const k of order) {
    const v = make[k]();
    if (v === null || seen.has(v)) continue;
    seen.add(v);
    out.push({ value: rat(v), mistake: M(k) });
    if (out.length === 3) break;
  }
  if (out.length < 2) throw new Error('too few distractors');
  return out;
}
// signs for a division with at least one negative
const signsOf = (rng) => rng.pick([[-1, 1], [1, -1], [-1, -1]]);
// Number-filled why lines for the three steps, from the question's own numbers.
const signWhy = (xs) => {
  const k = xs.filter((x) => x < 0).length;
  if (k === 1) return 'One minus sign, so the answer is negative.';
  if (k === 2) return 'Two minus signs cancel, so the answer is positive.';
  return `${k} minus signs leave the answer ${k % 2 ? 'negative' : 'positive'}.`;
};
// a ÷ d, or a ÷ d ÷ e when e is given.
const divWhy = (a, d, e) => {
  const out = {};
  if (e === undefined) {
    out[`${N}/s1`] = `You divided the sizes: ${abs(a)} ÷ ${abs(d)} = ${abs(a) / abs(d)}.`;
    out[`${N}/s2`] = signWhy([a, d]);
    out[`${N}/s3`] = `You multiplied back: ${br(quot(a, d))} × ${br(d)} = ${br(a)}.`;
    return out;
  }
  const x1 = quot(a, d), ans = quot(x1, e);
  out[`${N}/s1`] = `You divided the sizes: ${abs(a)} ÷ ${abs(d)} ÷ ${abs(e)} = ${abs(a) / abs(d) / abs(e)}.`;
  out[`${N}/s2`] = signWhy([a, d, e]);
  out[`${N}/s3`] = `You multiplied back: ${br(ans)} × ${br(e)} = ${br(x1)}, then × ${br(d)} = ${br(a)}.`;
  return out;
};

export default {
  nodeId: N,
  steps: [`${N}/s1`, `${N}/s2`, `${N}/s3`],
  mistakes: {
    [M(1)]: { id: M(1), did: 'two negatives stay negative', step: `${N}/s2`, reveals: ['INT-9.02'], feedback: 'Multiply back: (−8) × (−7) = 56, not −56. What sign makes it work?' },
    [M(2)]: { id: M(2), did: 'took the sizes away, 56 − 7, instead of dividing', step: `${N}/s1`, reveals: ['ROOT-whole-numbers-divide'], feedback: 'Divide asks how many 7s fit into 56. Check: 49 × 7 is far more than 56.' },
    [M(3)]: { id: M(3), did: 'multiplied instead of dividing', step: `${N}/s1`, reveals: ['INT-9.02'], feedback: 'The question says divide. Check: 392 × (−7) is far bigger than −56.' },
    [M(4)]: { id: M(4), did: 'worked out (−56) − (−7) by mixing up the signs', step: `${N}/s1`, reveals: ['INT-9.01'], feedback: 'Divide means how many 7s are in 56. Subtracting does not answer that. Multiply back to check.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-one-negative`, band: 'easy', kind: 'plain', wording: 'Work out',
      sample: (rng) => ({ q: rng.int(2, 9), b: rng.int(2, 9), negFirst: rng.pick([true, false]) }),
      build({ q, b, negFirst }) {
        const a = negFirst ? -q * b : q * b, d = negFirst ? b : -b;
        return {
          wording: 'Work out',
          parts: [{
            prompt: `Work out ${br(a)} ÷ ${br(d)}.`,
            answer: rat(quot(a, d)), check: rat(mulBack(a, d)), why: divWhy(a, d),
            distractors: wrongs(a, d, [2, 3, 4]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-two-negatives`, band: 'easy', kind: 'plain', wording: 'Divide',
      sample: (rng) => ({ q: rng.int(2, 9), b: rng.int(2, 9) }),
      build({ q, b }) {
        const a = -q * b, d = -b;
        return {
          wording: 'Divide',
          parts: [{
            prompt: `Divide ${br(a)} by ${br(d)}.`,
            answer: rat(quot(a, d)), check: rat(mulBack(a, d)), why: divWhy(a, d),
            distractors: wrongs(a, d, [1, 2, 3, 4]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-quotient-of`, band: 'easy', kind: 'plain', wording: 'Find the quotient of',
      sample: (rng) => { const s = signsOf(rng); return { q: rng.int(2, 9), b: rng.int(2, 9), sa: s[0], sb: s[1] }; },
      build({ q, b, sa, sb }) {
        const a = sa * q * b, d = sb * b;
        return {
          wording: 'Find the quotient of',
          parts: [{
            prompt: `Find the quotient of ${br(a)} and ${br(d)}.`,
            answer: rat(quot(a, d)), check: rat(mulBack(a, d)), why: divWhy(a, d),
            distractors: wrongs(a, d, [1, 2, 3, 4]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-fraction-bar`, band: 'easy', kind: 'plain', wording: 'Work out the fraction bar',
      sample: (rng) => { const s = signsOf(rng); return { q: rng.int(2, 9), b: rng.int(2, 9), sa: s[0], sb: s[1] }; },
      build({ q, b, sa, sb }) {
        const a = sa * q * b, d = sb * b;
        return {
          wording: 'Work out the fraction bar',
          parts: [{
            prompt: `A fraction bar means divide. Work out ${br(a)} ÷ ${br(d)}, written as ${br(a)}/${br(d)}.`,
            answer: rat(quot(a, d)), check: rat(mulBack(a, d)), why: divWhy(a, d),
            distractors: wrongs(a, d, [4, 1, 2, 3]),
          }],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-two-digit`, band: 'standard', kind: 'plain', wording: 'What is ... divided by ...',
      sample: (rng) => { const s = signsOf(rng); return { q: rng.int(4, 9), b: rng.int(6, 12), sa: s[0], sb: s[1] }; },
      build({ q, b, sa, sb }) {
        const a = sa * q * b, d = sb * b;
        return {
          wording: 'What is ... divided by ...',
          parts: [{
            prompt: `What is ${br(a)} divided by ${br(d)}?`,
            answer: rat(quot(a, d)), check: rat(mulBack(a, d)), why: divWhy(a, d),
            distractors: wrongs(a, d, [1, 2, 3, 4]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-big-two-negatives`, band: 'standard', kind: 'plain', wording: 'Work out',
      sample: (rng) => ({ q: rng.int(4, 9), b: rng.int(11, 15) }),
      build({ q, b }) {
        const a = -q * b, d = -b;
        return {
          wording: 'Work out',
          parts: [{
            prompt: `Work out ${br(a)} ÷ ${br(d)}.`,
            answer: rat(quot(a, d)), check: rat(mulBack(a, d)), why: divWhy(a, d),
            distractors: wrongs(a, d, [1, 4, 2, 3]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-three-numbers`, band: 'standard', kind: 'plain', wording: 'Work out, left to right',
      sample: (rng) => ({ m: rng.int(2, 4), b: rng.int(2, 6), c: rng.int(2, 4), sa: rng.pick([-1, 1]), sb: rng.pick([-1, 1]), sc: rng.pick([-1, 1]) }),
      build({ m, b, c, sa, sb, sc }) {
        const a = sa * m * b * c, d = sb * b, e = sc * c;
        if (a > 0 && d > 0 && e > 0) throw new Error('needs a negative');
        const x1 = quot(a, d);
        const ans = quot(x1, e);
        const bad = (v) => (v === null ? null : v);
        const same1 = (a < 0) === (d < 0);
        const cands = [
          [1, same1 ? quot(-x1, e) : null], // first division keeps its sign wrong
          [2, abs(a) - abs(d) - abs(e)],
          [3, a * d * e],
          [4, a - d - e],
        ];
        const out = [];
        const seen = new Set([ans]);
        for (const [k, v] of cands) {
          if (bad(v) === null || seen.has(v)) continue;
          seen.add(v); out.push({ value: rat(v), mistake: M(k) });
        }
        if (out.length < 2) throw new Error('too few distractors');
        return {
          wording: 'Work out, left to right',
          parts: [{
            prompt: `Work out ${br(a)} ÷ ${br(d)} ÷ ${br(e)}.`,
            answer: rat(ans), check: rat(ev(`${br(a)} ÷ ${br(d)} ÷ ${br(e)}`)), why: divWhy(a, d, e),
            distractors: out.slice(0, 3),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-shared-debt`, band: 'standard', kind: 'word', wording: 'Write a division and work out',
      sample: (rng) => ({ name: rng.pick(GIRLS), n: rng.int(3, 6), q: rng.int(4, 9) }),
      build({ name, n, q }) {
        const D = n * q, a = -D;
        return {
          wording: 'Write a division and work out',
          context: 'shared-debt',
          stem: `Imagine ${n} friends, including ${name}, share a debt of KSh ${D} equally.`,
          parts: [{
            prompt: 'Write a division and work out each friend\'s share. A debt is a negative amount. Leave out the units when you type.',
            answer: rat(quot(a, n)), check: rat(mulBack(a, n)), why: divWhy(a, n),
            distractors: wrongs(a, n, [2, 3, 4]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-tank`, band: 'standard', kind: 'word', wording: 'Write a division and work out',
      sample: (rng) => ({ q: rng.int(3, 9), b: rng.int(3, 9) }),
      build({ q, b }) {
        const D = q * b, a = -D, d = -b;
        return {
          wording: 'Write a division and work out',
          context: 'tank',
          stem: `Imagine a water tank loses ${D} litres in total, so its change is -${D} litres. It loses ${b} litres every hour, a change of -${b} litres each hour.`,
          parts: [{
            prompt: 'Write a division and work out the number of hours. Leave out the units when you type.',
            answer: rat(quot(a, d)), check: rat(mulBack(a, d)), why: divWhy(a, d),
            distractors: wrongs(a, d, [1, 2, 3, 4]),
          }],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-freezer`, band: 'exam', kind: 'word', wording: 'Find the change each hour, then the time',
      sample: (rng) => ({ h: rng.int(3, 8), r: rng.int(2, 6), u: rng.int(3, 9) }),
      build({ h, r, u }) {
        const T = h * r, G = r * u;
        const a1 = -T, rate = quot(a1, h); // rate is -r
        const a2 = -G;
        return {
          wording: 'Find the change each hour, then the time',
          context: 'freezer',
          stem: `Imagine the temperature in a freezer falls by ${T} °C in ${h} hours, at an even rate. A fall is a negative change.`,
          parts: [
            {
              label: '(a)', marks: 2,
              prompt: 'Write the total change as a negative number, then find the change each hour. Leave out the units when you type.',
              answer: rat(rate), check: rat(mulBack(a1, h)), why: divWhy(a1, h), distractors: wrongs(a1, h, [2, 3, 4]),
            },
            {
              label: '(b)', marks: 2,
              prompt: `The temperature must fall a further ${G} °C at the same rate. Find the number of hours. Leave out the units when you type.`,
              answer: rat(quot(a2, rate)), check: rat(mulBack(a2, -r)), why: divWhy(a2, rate), distractors: wrongs(a2, rate, [1, 2, 3, 4]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-fees`, band: 'exam', kind: 'word', wording: 'Find the fee each month, then the time',
      sample: (rng) => ({ name: rng.pick(GIRLS), e: rng.int(3, 6), r: rng.int(2, 9), u: rng.int(2, 8) }),
      build({ name, e, r, u }) {
        const F = e * r * 5, f = r * 5, G = f * u;
        const a1 = -F, rate = quot(a1, e); // -f
        const a2 = -G;
        return {
          wording: 'Find the fee each month, then the time',
          context: 'fees',
          stem: `Imagine bank fees take KSh ${F} from ${name}'s account in total, spread over ${e} equal months. Each fee is a negative change.`,
          parts: [
            {
              label: '(a)', marks: 2,
              prompt: 'Write the total change as a negative number, then find the change each month. Leave out the units when you type.',
              answer: rat(rate), check: rat(mulBack(a1, e)), why: divWhy(a1, e), distractors: wrongs(a1, e, [2, 3, 4]),
            },
            {
              label: '(b)', marks: 2,
              prompt: `At the same monthly change, the fees reach KSh ${G} in total. Find the number of months. Leave out the units when you type.`,
              answer: rat(quot(a2, rate)), check: rat(mulBack(a2, -f)), why: divWhy(a2, rate), distractors: wrongs(a2, rate, [1, 2, 3, 4]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-use-answer`, band: 'exam', kind: 'plain', wording: 'Work out, then use your answer',
      sample: (rng) => ({ q: rng.int(2, 9), b: rng.int(3, 9), m: rng.int(2, 9), neg: rng.pick([true, false]) }),
      build({ q, b, m, neg }) {
        const a = -q * b, d = b; // (a) negative divided by positive
        const ansA = quot(a, d); // -q
        const c = neg ? -m * q : m * q; // (b) c divided by the answer to (a)
        const ansB = quot(c, ansA);
        return {
          wording: 'Work out, then use your answer',
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Work out ${br(a)} ÷ ${br(d)}.`,
              answer: rat(ansA), check: rat(mulBack(a, d)), why: divWhy(a, d), distractors: wrongs(a, d, [2, 3, 4]),
            },
            {
              label: '(b)', marks: 2,
              prompt: `Use your answer to (a) to work out ${br(c)} ÷ (${br(a)} ÷ ${br(d)}).`,
              answer: rat(ansB), check: rat(ev(`${br(c)} ÷ (${br(a)} ÷ ${br(d)})`)), why: divWhy(c, ansA), distractors: wrongs(c, ansA, [1, 2, 3, 4]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-divide-again`, band: 'exam', kind: 'plain', wording: 'Divide, then divide again',
      sample: (rng) => ({ q: rng.int(2, 6), b: rng.int(2, 9), c: rng.int(2, 4), sa: rng.pick([-1, 1]), sb: rng.pick([-1, 1]), sc: rng.pick([-1, 1]) }),
      build({ q, b, c, sa, sb, sc }) {
        const a = sa * q * c * b, d = sb * b, e = sc * c;
        const ansA = quot(a, d);
        const ansB = quot(ansA, e);
        return {
          wording: 'Divide, then divide again',
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Work out ${br(a)} ÷ ${br(d)}.`,
              answer: rat(ansA), check: rat(mulBack(a, d)), why: divWhy(a, d), distractors: wrongs(a, d, [1, 2, 3, 4]),
            },
            {
              label: '(b)', marks: 2,
              prompt: `Use your answer to (a) to work out ${br(a)} ÷ ${br(d)} ÷ ${br(e)}.`,
              answer: rat(ansB), check: rat(ev(`${br(a)} ÷ ${br(d)} ÷ ${br(e)}`)), why: divWhy(a, d, e), distractors: wrongs(ansA, e, [1, 2, 3, 4]),
            },
          ],
        };
      },
    },
  ],
};
