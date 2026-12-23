// INT-9.04 Combined operations on integers in the correct order.
// answer = worked out with the order rule and sign rules from the numbers; check = the printed sum evaluated by JavaScript's own order of operations.
import { realMinus } from '../lib/minus.js';
import { rat } from '../lib/answers.js';

const N = 'INT-9.04';
const M = (n) => `${N}/m${n}`;
const GIRLS = ['Sarah', 'Grace', 'Ruth', 'Mary'];
const BOYS = ['David', 'Daniel', 'James', 'Peter'];
const abs = (x) => Math.abs(x);

// ---- independent route: evaluate the printed sum text ----
const ev = (s) => {
  const t = s.replace(/×/g, '*').replace(/÷/g, '/');
  if (!/^[0-9+\-*/() ]+$/.test(t)) throw new Error(`bad sum text ${s}`);
  const v = Function(`"use strict"; return (${t});`)();
  if (!Number.isInteger(v)) throw new Error(`not a whole number: ${s}`);
  return v === 0 ? 0 : v;
};
const nz = (v) => { if (v === 0) throw new Error('zero answer'); return v; };

// ---- slips on the last step x + y when x and y have different signs ----
const droppedSign = (x, y) => abs(abs(x) - abs(y)); // m3: took the sizes away and lost the sign
const addedSizes = (x, y) => -(abs(x) + abs(y)); // m4: added the sizes and kept minus

// Wrong answers from named mistakes, in the order given; keeps up to three that are whole, new values.
function pick(list, ans) {
  const out = [];
  const seen = new Set([ans]);
  for (const [k, v] of list) {
    if (v === null || v === undefined || !Number.isInteger(v)) continue;
    const w = v === 0 ? 0 : v;
    if (seen.has(w)) continue;
    seen.add(w);
    out.push({ value: rat(w), mistake: M(k) });
    if (out.length === 3) break;
  }
  if (out.length < 2) throw new Error('too few distractors');
  return out;
}
// The same slip carried into the next part of a question.
const carry = (list, fn) => list.map(([k, v]) => [k, v === null ? null : fn(v)]);
// Number-filled why lines for the four steps, from the question's own numbers.
// int() writes a negative number in brackets, as the questions do.
const int = (v) => (v < 0 ? `(${v})` : `${v}`);
// one × or ÷ job done first: `text` as written in the question, its value, the line with
// that value put back, and the two numbers the last + or - joins
const firstWhy = (text, value, line, x, y) => {
  const worked = `${text} = ${int(value)}`;
  return {
    [`${N}/s1`]: `Do ${text} first, before the last + or -.`,
    [`${N}/s2`]: `Work out the signs: ${worked}.`,
    [`${N}/s3`]: `${worked}. Put it back: ${line}.`,
    [`${N}/s4`]: `${worked}, then ${line} = ${x + y}.`,
  };
};

export default realMinus({
  nodeId: N,
  steps: [`${N}/s1`, `${N}/s2`, `${N}/s3`, `${N}/s4`],
  mistakes: {
    [M(1)]: { id: M(1), did: 'did the steps in the wrong order, or ignored the brackets', step: `${N}/s1`, reveals: [N], feedback: 'Brackets first, then times and divide, then add and take away. What comes first?' },
    [M(2)]: { id: M(2), did: 'used the wrong sign on one number or one part', step: `${N}/s2`, reveals: ['INT-9.02'], feedback: 'Check each sign again, one part at a time.' },
    [M(3)]: { id: M(3), did: 'dropped the minus sign on the last step', step: `${N}/s4`, reveals: ['INT-9.01'], feedback: 'Should your answer be above zero or below zero? Check its sign.' },
    [M(4)]: { id: M(4), did: 'added the sizes and put a minus sign on the total', step: `${N}/s4`, reveals: ['INT-9.01'], feedback: 'Are both numbers on the last step negative? If not, do not just add the sizes.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-plus-times`, band: 'easy', kind: 'plain', wording: 'Work out',
      sample: (rng) => ({ a: rng.int(2, 9), b: rng.int(2, 5), c: rng.int(2, 5) }),
      build({ a, b, c }) {
        const p = b * -c;
        const ans = nz(a + p);
        return {
          wording: 'Work out',
          parts: [{
            prompt: `Work out ${a} + ${b} × (-${c}).`,
            answer: rat(ans), check: rat(ev(`${a} + ${b} × (-${c})`)), why: firstWhy(`${b} × (-${c})`, p, `${a} + (${p})`, a, p),
            distractors: pick([[1, (a + b) * -c], [2, a + b * c], [3, droppedSign(a, p)], [4, addedSizes(a, p)]], ans),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-minus-divide`, band: 'easy', kind: 'plain', wording: 'Evaluate',
      sample: (rng) => ({ e: rng.int(2, 5), q: rng.int(2, 6), k: rng.int(1, 4) }),
      build({ e, q, k }) {
        const d = e * q, a = e * k;
        const ans = nz(a + q);
        return {
          wording: 'Evaluate',
          parts: [{
            prompt: `Evaluate ${a} - ${d} ÷ (-${e}).`,
            answer: rat(ans), check: rat(ev(`${a} - ${d} ÷ (-${e})`)), why: firstWhy(`${d} ÷ (-${e})`, -q, `${a} - (-${q})`, a, q),
            distractors: pick([[1, (a - d) / -e], [2, a - q]], ans),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-minus-times`, band: 'easy', kind: 'plain', wording: 'Find the value of',
      sample: (rng) => ({ a: rng.int(5, 12), b: rng.int(2, 5), c: rng.int(2, 5) }),
      build({ a, b, c }) {
        const ans = nz(a + b * c);
        return {
          wording: 'Find the value of',
          parts: [{
            prompt: `Find the value of ${a} - ${b} × (-${c}).`,
            answer: rat(ans), check: rat(ev(`${a} - ${b} × (-${c})`)), why: firstWhy(`${b} × (-${c})`, -b * c, `${a} - (-${b * c})`, a, b * c),
            distractors: pick([[1, (a - b) * -c], [2, a - b * c]], ans),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-bracket`, band: 'easy', kind: 'plain', wording: 'Calculate',
      sample: (rng) => { const a = rng.int(1, 5); return { a, b: rng.int(a + 1, 9), c: rng.int(2, 5) }; },
      build({ a, b, c }) {
        const ans = nz((a - b) * c);
        return {
          wording: 'Calculate',
          parts: [{
            prompt: `Calculate (${a} - ${b}) × ${c}.`,
            answer: rat(ans), check: rat(ev(`(${a} - ${b}) × ${c}`)),
            why: {
              [`${N}/s1`]: `You did the bracket first: ${a} - ${b} = ${int(a - b)}.`,
              [`${N}/s2`]: `${a} - ${b} = ${int(a - b)}, then ${int(a - b)} × ${c} = ${int(ans)}.`,
            },
            distractors: pick([[1, a - b * c], [2, -ans]], ans),
          }],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-bracket-negative`, band: 'standard', kind: 'plain', wording: 'Work out',
      sample: (rng) => { const a = rng.int(1, 9); let b = rng.int(1, 9); if (b === a) b = a === 9 ? 8 : a + 1; return { a, b, c: rng.int(2, 5) }; },
      build({ a, b, c }) {
        const ans = nz((a - b) * -c);
        return {
          wording: 'Work out',
          parts: [{
            prompt: `Work out (${a} - ${b}) × (-${c}).`,
            answer: rat(ans), check: rat(ev(`(${a} - ${b}) × (-${c})`)),
            why: {
              [`${N}/s1`]: `You did the bracket first: ${a} - ${b} = ${int(a - b)}.`,
              [`${N}/s2`]: `${a} - ${b} = ${int(a - b)}, then ${int(a - b)} × (-${c}) = ${int(ans)}.`,
            },
            distractors: pick([[1, a + b * c], [2, -ans]], ans),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-divide-then-times`, band: 'standard', kind: 'plain', wording: 'Evaluate',
      sample: (rng) => ({ b: rng.int(2, 4), q: rng.int(2, 5), c: rng.int(2, 5), d: rng.int(2, 5) }),
      build({ b, q, c, d }) {
        const a = b * q, y = c * d;
        const ans = nz(-q + y);
        return {
          wording: 'Evaluate',
          parts: [{
            prompt: `Evaluate (-${a}) ÷ ${b} + ${c} × ${d}.`,
            answer: rat(ans), check: rat(ev(`(-${a}) ÷ ${b} + ${c} × ${d}`)),
            why: {
              [`${N}/s1`]: `You did the ÷ and the × before the +.`,
              [`${N}/s2`]: `Different signs: (-${a}) ÷ ${b} = (-${q}). Same signs: ${c} × ${d} = ${y}.`,
              [`${N}/s3`]: `(-${a}) ÷ ${b} = (-${q}) and ${c} × ${d} = ${y}. Put them back: (-${q}) + ${y}.`,
              [`${N}/s4`]: `(-${a}) ÷ ${b} = (-${q}) and ${c} × ${d} = ${y}, so (-${q}) + ${y} = ${ans}.`,
            },
            distractors: pick([[1, (-q + c) * d], [2, q + y], [3, droppedSign(-q, y)], [4, addedSizes(-q, y)]], ans),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-bracket-first`, band: 'standard', kind: 'plain', wording: 'Simplify',
      sample: (rng) => { const a = rng.int(1, 5); return { k: rng.int(2, 9), a, b: rng.int(a + 1, 9), c: rng.int(2, 5) }; },
      build({ k, a, b, c }) {
        const p = (a - b) * c;
        const ans = nz(k + p);
        return {
          wording: 'Simplify',
          parts: [{
            prompt: `Simplify ${k} + (${a} - ${b}) × ${c}.`,
            answer: rat(ans), check: rat(ev(`${k} + (${a} - ${b}) × ${c}`)),
            why: {
              [`${N}/s1`]: `You did the bracket first: ${a} - ${b} = ${int(a - b)}.`,
              [`${N}/s2`]: `${a} - ${b} = ${int(a - b)}, then ${int(a - b)} × ${c} = ${int(p)}.`,
              [`${N}/s3`]: `(${a} - ${b}) × ${c} = ${int(p)}. Put it back: ${k} + ${int(p)}.`,
              [`${N}/s4`]: `(${a} - ${b}) × ${c} = ${int(p)}, then ${k} + ${int(p)} = ${ans}.`,
            },
            distractors: pick([[1, k + a - b * c], [2, k - p], [3, droppedSign(k, p)], [4, addedSizes(k, p)]], ans),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-quiz-points`, band: 'standard', kind: 'word', wording: 'Write a calculation and work out',
      sample: (rng) => ({ name: rng.pick(GIRLS), c: rng.int(3, 8), pts: rng.int(3, 5), w: rng.int(2, 5), pen: rng.int(2, 4) }),
      build({ name, c, pts, w, pen }) {
        const x = c * pts, y = w * -pen;
        const ans = nz(x + y);
        return {
          wording: 'Write a calculation and work out',
          context: 'quiz-points',
          stem: `A quiz game gives ${pts} points for each right answer and takes away ${pen} points for each wrong answer. ${name} gets ${c} right and ${w} wrong.`,
          parts: [{
            prompt: `Write a calculation and work out ${name}'s total points. Leave out the units when you type.`,
            answer: rat(ans), check: rat(ev(`${c} × ${pts} + ${w} × (-${pen})`)),
            why: {
              [`${N}/s1`]: `Do both × parts before the +: ${c} × ${pts}, then ${w} × (-${pen}).`,
              [`${N}/s2`]: `Same signs: ${c} × ${pts} = ${x}. Different signs: ${w} × (-${pen}) = ${int(y)}.`,
              [`${N}/s3`]: `${c} × ${pts} = ${x} and ${w} × (-${pen}) = ${int(y)}. Put them back: ${x} + ${int(y)}.`,
              [`${N}/s4`]: `${c} × ${pts} = ${x} and ${w} × (-${pen}) = ${int(y)}, so ${x} + ${int(y)} = ${ans}.`,
            },
            distractors: pick([[1, (x + w) * -pen], [2, x + w * pen], [3, droppedSign(x, y)], [4, addedSizes(x, y)]], ans),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-shared-bill`, band: 'standard', kind: 'word', wording: 'Write a calculation and work out',
      sample: (rng) => ({ name: rng.pick(BOYS), n: rng.int(2, 4), q: rng.int(3, 8), k: rng.int(1, 6) }),
      build({ name, n, q, k }) {
        const D = n * q, a = n * k;
        const ans = nz(a - q);
        return {
          wording: 'Write a calculation and work out',
          context: 'shared-bill',
          stem: `${n} friends share a bill of KSh ${D} equally. ${name} had KSh ${a} in his mobile-money account before paying his share.`,
          parts: [{
            prompt: `Write a calculation and work out ${name}'s balance after paying his share. A payment is a negative amount. Leave out the units when you type.`,
            answer: rat(ans), check: rat(ev(`${a} + (-${D}) ÷ ${n}`)), why: firstWhy(`(-${D}) ÷ ${n}`, -q, `${a} + (-${q})`, a, -q),
            distractors: pick([[1, (a - D) / n], [2, a + q], [3, droppedSign(a, -q)], [4, addedSizes(a, -q)]], ans),
          }],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-mountain`, band: 'exam', kind: 'word', wording: 'Write a calculation and work out',
      sample: (rng) => ({ T: rng.int(4, 9), f: rng.int(3, 6), h: rng.int(3, 6), g: rng.int(8, 20) }),
      build({ T, f, h, g }) {
        const p = h * -f;
        const ansA = nz(T + p), ansB = nz(ansA - g), ansC = T - ansB;
        const candA = [[1, (T + h) * -f], [2, T + h * f], [3, droppedSign(T, p)], [4, addedSizes(T, p)]];
        // (b) and (c) are one take-away each: wrong sign, lost sign, or sizes added and kept minus
        const candB = [[2, ansA + g], [3, -ansB]];
        const candC = [[2, T + ansB], [4, ansB - T], [3, abs(T + ansB)]];
        return {
          wording: 'Write a calculation and work out',
          context: 'mountain',
          stem: `The temperature on a mountain at 3 p.m. is ${T} °C. It falls ${f} °C every hour for ${h} hours.`,
          parts: [
            {
              label: '(a)', marks: 2,
              prompt: `Write a calculation and work out the temperature at ${3 + h} p.m. Leave out the units when you type.`,
              answer: rat(ansA), check: rat(ev(`${T} + ${h} × (-${f})`)), distractors: pick(candA, ansA), why: firstWhy(`${h} × (-${f})`, p, `${T} + (${p})`, T, p),
            },
            {
              label: '(b)', marks: 1,
              prompt: `After that, the temperature falls a further ${g} °C. Find the new temperature. Leave out the units when you type.`,
              answer: rat(ansB), check: rat(ev(`${T} + ${h} × (-${f}) - ${g}`)), distractors: pick(candB, ansB),
              why: {
                [`${N}/s1`]: `No × or ÷ here: start from your answer to (a), ${int(ansA)}.`,
                [`${N}/s2`]: `Just one step: it fell ${g} more, so take ${g} away from ${int(ansA)}.`,
                [`${N}/s4`]: `You took ${g} away from ${int(ansA)}: ${int(ansA)} - ${g} = ${int(ansB)}.`,
              },
            },
            {
              label: '(c)', marks: 1,
              prompt: 'Find how many degrees colder the new temperature is than at 3 p.m. Leave out the units when you type.',
              answer: rat(ansC), check: rat(ev(`${T} - (${T} + ${h} × (-${f}) - ${g})`)), distractors: pick(candC, ansC),
              why: {
                [`${N}/s1`]: `No × or ÷ here: compare ${T} with the new temperature, ${int(ansB)}.`,
                [`${N}/s2`]: `Just one step: find how far ${int(ansB)} is from ${T}.`,
                [`${N}/s4`]: `You took the colder temperature from ${T}: ${T} - ${int(ansB)} = ${ansC}.`,
              },
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-account`, band: 'exam', kind: 'word', wording: 'Write a calculation and work out',
      sample: (rng) => {
        const e = rng.int(2, 4), n = rng.int(2, 4), p = e * rng.int(3, 9) * 5, c1 = rng.int(3, 9) * 5;
        return { name: rng.pick(GIRLS), e, n, p, C: e * c1, B: n * p + c1 + rng.int(10, 80) };
      },
      build({ name, e, n, p, C, B }) {
        const c1 = C / e;
        const ansA = n * -p + -c1, ansB = B + ansA;
        const candA = [[1, (n * -p + -C) / e], [2, n * p - c1]];
        const candB = [[2, B - ansA], [4, ansA - B]]; // added the wrong way, or added the sizes and kept minus
        return {
          wording: 'Write a calculation and work out',
          context: 'account',
          stem: `${name}'s mobile-money account holds KSh ${B}. She pays ${n} bills of KSh ${p} each. The bank also charges KSh ${C} in total, split equally over ${e} months, and takes one part now.`,
          parts: [
            {
              label: '(a)', marks: 2,
              prompt: 'Write a calculation and work out the total change in her balance. A payment is a negative change. Leave out the units when you type.',
              answer: rat(ansA), check: rat(ev(`${n} × (-${p}) + (-${C}) ÷ ${e}`)), distractors: pick(candA, ansA),
              why: {
                [`${N}/s1`]: `You did the × and the ÷ before the +.`,
                [`${N}/s2`]: `Different signs: ${n} × (-${p}) = (-${n * p}). Different signs: (-${C}) ÷ ${e} = (-${c1}).`,
                [`${N}/s3`]: `${n} × (-${p}) = (-${n * p}) and (-${C}) ÷ ${e} = (-${c1}). Add them: (-${n * p}) + (-${c1}).`,
                [`${N}/s4`]: `${n} × (-${p}) = (-${n * p}), (-${C}) ÷ ${e} = (-${c1}), and (-${n * p}) + (-${c1}) = ${int(ansA)}.`,
              },
            },
            {
              label: '(b)', marks: 1,
              prompt: 'Find her balance after these payments. Leave out the units when you type.',
              answer: rat(ansB), check: rat(ev(`${B} + ${n} × (-${p}) + (-${C}) ÷ ${e}`)), distractors: pick(candB, ansB),
              why: {
                [`${N}/s1`]: `No × or ÷ here: you already have the change, ${int(ansA)}.`,
                [`${N}/s2`]: `Just one step: add the change to ${B}.`,
                [`${N}/s4`]: `Add the change to ${B}: ${B} + ${int(ansA)} = ${ansB}.`,
              },
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-chain`, band: 'exam', kind: 'plain', wording: 'Work out, then use your answer',
      sample: (rng) => { const a = rng.int(1, 8); return { a, b: rng.int(a + 1, 9), c: rng.int(2, 5), k: rng.int(10, 30) }; },
      build({ a, b, c, k }) {
        const ansA = nz((a - b) * -c), ansB = nz(k - ansA);
        const candA = [[1, a + b * c], [2, -ansA]];
        const candB = carry(candA, (v) => k - v);
        return {
          wording: 'Work out, then use your answer',
          parts: [
            {
              label: '(a)', marks: 2,
              prompt: `Work out (${a} - ${b}) × (-${c}).`,
              answer: rat(ansA), check: rat(ev(`(${a} - ${b}) × (-${c})`)), distractors: pick(candA, ansA),
              why: {
                [`${N}/s1`]: `You did the bracket first: ${a} - ${b} = ${int(a - b)}.`,
                [`${N}/s2`]: `You used the sign rule: ${int(a - b)} × (-${c}) = ${int(ansA)}.`,
              },
            },
            {
              label: '(b)', marks: 2,
              prompt: `Use your answer to (a) to work out ${k} - (${a} - ${b}) × (-${c}).`,
              answer: rat(ansB), check: rat(ev(`${k} - (${a} - ${b}) × (-${c})`)), distractors: pick(candB, ansB),
              why: {
                [`${N}/s1`]: `You did the bracket and the × before the -.`,
                [`${N}/s2`]: `${a} - ${b} = ${int(a - b)}, then ${int(a - b)} × (-${c}) = ${int(ansA)}.`,
                [`${N}/s3`]: `(${a} - ${b}) × (-${c}) = ${int(ansA)}. Put it back: ${k} - ${int(ansA)}.`,
                [`${N}/s4`]: `(${a} - ${b}) × (-${c}) = ${int(ansA)}, then ${k} - ${int(ansA)} = ${ansB}.`,
              },
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-diver`, band: 'exam', kind: 'word', wording: 'Write a calculation and work out',
      sample: (rng) => { const r = rng.int(2, 3), t = rng.int(2, 3); return { name: rng.pick(BOYS), s: rng.int(r * t + 1, 12), r, t, v: rng.int(2, 8) }; }, // he stays below the surface
      build({ name, s, r, t, v }) {
        const y = t * r;
        const ansA = nz(-s + y), ansB = nz(ansA - v);
        let depth = -s; for (let i = 0; i < t; i++) depth += r; // minute by minute
        const candA = [[1, (-s + t) * r], [2, -s - y], [3, droppedSign(-s, y)], [4, addedSizes(-s, y)]];
        const candB = [[2, ansA + v], [3, -ansB]]; // added instead of taking away, or lost the minus sign
        return {
          wording: 'Write a calculation and work out',
          context: 'diver',
          stem: `${name} is a diver at -${s} m, which is ${s} m below the surface. He swims up ${r} m every minute for ${t} minutes.`,
          parts: [
            {
              label: '(a)', marks: 2,
              prompt: 'Write a calculation and work out his depth now. Use a negative number for below the surface. Leave out the units when you type.',
              answer: rat(ansA), check: rat(depth), distractors: pick(candA, ansA), why: firstWhy(`${t} × ${r}`, y, `(-${s}) + ${y}`, -s, y),
            },
            {
              label: '(b)', marks: 1,
              prompt: `Then he dives ${v} m. Find his depth. Leave out the units when you type.`,
              answer: rat(ansB), check: rat(depth - v), distractors: pick(candB, ansB),
              why: {
                [`${N}/s1`]: `No × or ÷ here: start from the depth in (a), ${int(ansA)}.`,
                [`${N}/s2`]: `Just one step: he went ${v} m further down, so take ${v} away.`,
                [`${N}/s4`]: `He dived ${v} m further down: ${int(ansA)} - ${v} = ${int(ansB)}.`,
              },
            },
          ],
        };
      },
    },
  ],
});
