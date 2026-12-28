// RATIO-8.05 Divide a quantity in a given ratio.
// answer = one-part method (total / parts, then times each ratio number);
// check  = fraction-of-total method (total x ratio number / parts).
import { rat, list } from '../lib/answers.js';

const N = 'RATIO-8.05';
const M = (n) => `${N}/m${n}`;
const NAMES = ['Grace', 'Peter', 'Sarah', 'Ruth', 'David', 'Mary'];
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const money = (n) => n.toLocaleString('en-US');

// k distinct ratio numbers from 1..max with no common factor, in random order.
function pickRatio(rng, k, max) {
  for (;;) {
    const t = [];
    while (t.length < k) { const x = rng.int(1, max); if (!t.includes(x)) t.push(x); }
    if (t.reduce(gcd) === 1) return t;
  }
}
const sum = (xs) => xs.reduce((s, x) => s + x, 0);
// Number-filled why lines for s1 (add the ratio numbers), s2 (one part) and s3 (each share), from the question's own numbers.
const ratioWhy = (rs, T, steps) => {
  const parts = sum(rs);
  const one = T / parts;
  const all = {
    [`${N}/s1`]: `You added the ratio numbers: ${rs.join(' + ')} = ${parts} parts.`,
    [`${N}/s2`]: `${rs.join(' + ')} = ${parts} parts, so one part is ${T} ÷ ${parts} = ${one}.`,
    [`${N}/s3`]: `One part is ${T} ÷ ${parts} = ${one}. Then ${rs.map((r) => `${r} x ${one} = ${r * one}`).join(' and ')}.`,
  };
  const out = {};
  for (const s of steps) out[`${N}/${s}`] = all[`${N}/${s}`];
  return out;
};

// Wrong lists (one box per share, always the same length as the answer), from named mistakes.
function wrongLists(T, rs, order) {
  const n = rs.length, one = T / sum(rs);
  const make = {
    1: () => rs, // gave the ratio numbers as the shares
    2: () => (rs.every((r) => T % r === 0) ? rs.map((r) => T / r) : null), // divided by each ratio number
    4: () => (T % n === 0 ? rs.map(() => T / n) : null), // shared equally
    5: () => rs.map((r) => r * (one + 1)), // slip in the one-part division
    6: () => rs.map((r) => r * (one - 1)), // slip the other way (also mistake 5)
  };
  const mistakeOf = (k) => (k === 6 ? 5 : k);
  const ans = rs.map((r) => r * one);
  const seen = new Set([JSON.stringify(ans)]);
  const out = [];
  for (const k of order) {
    const v = make[k]();
    if (!v || v.some((x) => x <= 0)) continue;
    const key = JSON.stringify(v);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ value: list(...v.map((x) => rat(x))), mistake: M(mistakeOf(k)) });
    if (out.length === 3) break;
  }
  if (out.length < 2) throw new Error('too few distractors');
  return out;
}

// Wrong single numbers. mult = what the answer multiplies one part by (a ratio number or a difference).
function wrongNumbers(T, rs, mult, order, diffOf = null) {
  const n = rs.length, one = T / sum(rs);
  const make = {
    1: () => mult, // gave the ratio number (or ratio difference) as the answer
    2: () => (diffOf ? (rs.every((r) => T % r === 0) ? Math.abs(T / diffOf[0] - T / diffOf[1]) : null) : (T % mult === 0 ? T / mult : null)), // divided by the ratio number
    3: () => one, // stopped at one part
    4: () => (diffOf ? null : (T % n === 0 ? T / n : null)), // shared equally
    5: () => mult * (one + 1), // slip in the one-part division
  };
  const ans = mult * one;
  const seen = new Set([ans]);
  const out = [];
  for (const k of order) {
    const v = make[k]();
    if (v === null || v <= 0 || seen.has(v)) continue;
    seen.add(v);
    out.push({ value: rat(v), mistake: M(k) });
    if (out.length === 3) break;
  }
  if (out.length < 2) throw new Error('too few distractors');
  return out;
}

const sharesAnswer = (T, rs) => { const one = T / sum(rs); return list(...rs.map((r) => rat(r * one))); }; // one-part method
const sharesCheck = (T, rs) => list(...rs.map((r) => rat((T * r) / sum(rs)))); // fraction-of-total method
const numAnswer = (T, rs, mult) => rat(mult * (T / sum(rs)));
const numCheck = (T, rs, mult) => rat((T * mult) / sum(rs));

const node = {
  nodeId: N,
  steps: [`${N}/s1`, `${N}/s2`, `${N}/s3`, `${N}/s4`],
  mistakes: {
    [M(1)]: { id: M(1), did: 'gave the ratio numbers as the shares', step: `${N}/s1`, reveals: ['RATIO-8.02'], feedback: 'Add the ratio numbers to get the number of parts. Do your shares add up to the total?' },
    [M(2)]: { id: M(2), did: 'divided by each ratio number', step: `${N}/s2`, reveals: [N], feedback: 'Find the value of one part first. Then use it for every share.' },
    [M(3)]: { id: M(3), did: 'stopped at one part', step: `${N}/s3`, reveals: ['FRAC-7.04'], feedback: 'That is only one part. Multiply it by the ratio number.' },
    [M(4)]: { id: M(4), did: 'shared equally', step: `${N}/s1`, reveals: ['RATIO-8.02'], feedback: 'The shares are not equal. Read the ratio again.' },
    [M(5)]: { id: M(5), did: 'arithmetic slip when finding one part', step: `${N}/s4`, reveals: ['ROOT-long-division'], feedback: 'Check: add your shares. Do they make the total?' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-share-two`, band: 'easy', kind: 'plain', wording: 'Share in the ratio',
      sample: (rng) => { const rs = pickRatio(rng, 2, 5); return { rs, T: sum(rs) * rng.int(4, 20) }; },
      build({ rs, T }) {
        return {
          wording: 'Share in the ratio',
          parts: [{
            prompt: `Share ${T} in the ratio ${rs[0]} : ${rs[1]}. Type the two shares in order, with and between them.`,
            answer: sharesAnswer(T, rs), check: sharesCheck(T, rs),
            distractors: wrongLists(T, rs, [1, 2, 4, 5, 6]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-divide-two`, band: 'easy', kind: 'plain', wording: 'Divide in the ratio',
      sample: (rng) => { const rs = pickRatio(rng, 2, 6); return { rs, T: sum(rs) * rng.int(5, 15) }; },
      build({ rs, T }) {
        return {
          wording: 'Divide in the ratio',
          parts: [{
            prompt: `Divide ${T} in the ratio ${rs[0]} to ${rs[1]}. Type the two shares in order, with and between them.`,
            answer: sharesAnswer(T, rs), check: sharesCheck(T, rs),
            distractors: wrongLists(T, rs, [4, 1, 5, 2, 6]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-money-share`, band: 'easy', kind: 'word', wording: 'How much does each get',
      sample: (rng) => { const rs = pickRatio(rng, 2, 5); const [n1, n2] = rng.shuffle(NAMES).slice(0, 2); return { rs, n1, n2, T: sum(rs) * rng.pick([50, 100, 150, 200]) }; },
      build({ rs, n1, n2, T }) {
        return {
          wording: 'How much does each get',
          context: 'money-share',
          parts: [{
            prompt: `${n1} and ${n2} share KSh ${money(T)} in the ratio ${rs[0]} : ${rs[1]}. How much does each get? Type ${n1}'s share first. Leave out the units when you type.`,
            answer: sharesAnswer(T, rs), check: sharesCheck(T, rs),
            distractors: wrongLists(T, rs, [5, 1, 2, 4, 6]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-for-every`, band: 'easy', kind: 'word', wording: 'For every ... there are ...',
      sample: (rng) => { let rs; do { rs = pickRatio(rng, 2, 5); } while (Math.min(...rs) < 2); return { rs, T: sum(rs) * rng.int(4, 12) }; },
      build({ rs, T }) {
        return {
          wording: 'For every ... there are ...',
          context: 'garden',
          parts: [{
            prompt: `A garden where for every ${rs[0]} maize plants there are ${rs[1]} bean plants. There are ${T} plants altogether. How many plants of each kind are there? Type the maize first.`,
            answer: sharesAnswer(T, rs), check: sharesCheck(T, rs),
            distractors: wrongLists(T, rs, [1, 2, 6, 4, 5]),
          }],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-three-way`, band: 'standard', kind: 'plain', wording: 'Share in the ratio',
      sample: (rng) => { const rs = pickRatio(rng, 3, 6); return { rs, T: sum(rs) * rng.int(10, 40) }; },
      build({ rs, T }) {
        return {
          wording: 'Share in the ratio',
          parts: [{
            prompt: `Share ${money(T)} in the ratio ${rs.join(' : ')}. Type the three shares in order, with and between them.`,
            answer: sharesAnswer(T, rs), check: sharesCheck(T, rs),
            distractors: wrongLists(T, rs, [1, 5, 2, 4, 6]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-larger-share`, band: 'standard', kind: 'word', wording: 'Find the larger share',
      sample: (rng) => { const rs = pickRatio(rng, 2, 7); const [n1, n2] = rng.shuffle(NAMES).slice(0, 2); return { rs, n1, n2, T: sum(rs) * rng.int(20, 60) * 5 }; },
      build({ rs, n1, n2, T }) {
        const k = Math.max(...rs);
        return {
          wording: 'Find the larger share',
          context: 'prize',
          parts: [{
            prompt: `${n1} and ${n2} share a prize of KSh ${money(T)} in the ratio ${rs[0]} : ${rs[1]}. Find the larger share. Leave out the units when you type.`,
            answer: numAnswer(T, rs, k), check: numCheck(T, rs, k),
            distractors: wrongNumbers(T, rs, k, [3, 4, 1, 2, 5]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-how-much-more`, band: 'standard', kind: 'word', wording: 'How much more',
      sample: (rng) => { const rs = pickRatio(rng, 2, 7); const [n1, n2] = rng.shuffle(NAMES).slice(0, 2); return { rs, n1, n2, T: sum(rs) * rng.int(10, 40) * 10 }; },
      build({ rs, n1, n2, T }) {
        const d = Math.abs(rs[0] - rs[1]);
        const [big, small] = rs[0] > rs[1] ? [n1, n2] : [n2, n1];
        return {
          wording: 'How much more',
          context: 'profit',
          parts: [{
            prompt: `${n1} and ${n2} share a profit of KSh ${money(T)} in the ratio ${rs[0]} : ${rs[1]}. How much more does ${big} get than ${small}? Leave out the units when you type.`,
            answer: rat(Math.abs(rs[0] * (T / sum(rs)) - rs[1] * (T / sum(rs)))),
            check: rat(Math.abs((T * rs[0]) / sum(rs) - (T * rs[1]) / sum(rs))),
            distractors: wrongNumbers(T, rs, d, [3, 5, 2, 1], [rs[0], rs[1]]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-paint`, band: 'standard', kind: 'word', wording: 'How many litres',
      sample: (rng) => { const rs = pickRatio(rng, 2, 6); return { rs, T: sum(rs) * rng.int(4, 12) * 2 }; },
      build({ rs, T }) {
        const k = rs[1];
        return {
          wording: 'How many litres',
          context: 'paint',
          parts: [{
            prompt: `Red and white paint are mixed in the ratio ${rs[0]} : ${rs[1]}. The mixture is ${T} litres. How many litres of white paint are there? Leave out the units when you type.`,
            answer: numAnswer(T, rs, k), check: numCheck(T, rs, k),
            distractors: wrongNumbers(T, rs, k, [3, 1, 4, 5, 2]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-farm`, band: 'standard', kind: 'word', wording: 'Find the area for each crop',
      sample: (rng) => { const rs = pickRatio(rng, 3, 5); return { rs, T: sum(rs) * rng.int(10, 50) * 2 }; },
      build({ rs, T }) {
        return {
          wording: 'Find the area for each crop',
          context: 'farm',
          parts: [{
            prompt: `A farmer plants maize, beans and sukuma wiki on ${T} m² in the ratio ${rs.join(' : ')}. Find the area for each crop. Type the areas in that order. Leave out the units when you type.`,
            answer: sharesAnswer(T, rs), check: sharesCheck(T, rs),
            distractors: wrongLists(T, rs, [5, 2, 1, 4, 6]),
          }],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-three-share`, band: 'exam', kind: 'word', wording: 'Share among three people',
      sample: (rng) => { const rs = pickRatio(rng, 3, 6); return { rs, T: sum(rs) * rng.int(5, 20) * 10 }; },
      build({ rs, T }) {
        return {
          wording: 'Share among three people',
          context: 'abc-share',
          stem: `KSh ${money(T)} is shared among A, B and C in the ratio ${rs.join(' : ')}.`,
          parts: [{
            marks: 3,
            prompt: 'Find the share of each person. Type the shares for A, B and C in order, with and between them. Leave out the units when you type.',
            answer: sharesAnswer(T, rs), check: sharesCheck(T, rs),
            distractors: wrongLists(T, rs, [1, 5, 2, 4, 6]),
          }],
        };
      },
    },
    {
      id: `${N}/t-exam-school`, band: 'exam', kind: 'word', wording: 'How many girls',
      sample: (rng) => {
        const rs = pickRatio(rng, 2, 7);
        return { rs, pct: rng.pick([20, 40, 60]), T: sum(rs) * rng.int(2, 8) * 10 };
      },
      build({ rs, pct, T }) {
        const girls = rs[1];
        const girlsAns = numAnswer(T, rs, girls);
        const g = girlsAns.n;
        const one = T / sum(rs);
        // part (b): the same slips carried into the percentage
        const carried = [
          { v: pct * one / 100, m: 3 },
          { v: pct * girls / 100, m: 1 },
          { v: pct * (one + 1) * girls / 100, m: 5 },
          { v: pct * T / sum(rs.map(() => 1)) / 100, m: 4 },
        ].filter((x) => Number.isInteger(x.v) && x.v > 0 && x.v !== (g * pct) / 100);
        const uniq = [];
        for (const c of carried) if (!uniq.some((u) => u.v === c.v)) uniq.push(c);
        if (uniq.length < 2) throw new Error('too few distractors');
        return {
          wording: 'How many girls',
          context: 'school',
          stem: `A school has ${T} learners. The ratio of boys to girls is ${rs[0]} : ${rs[1]}.`,
          parts: [
            {
              label: '(a)', marks: 2,
              prompt: 'Find the number of girls.',
              answer: girlsAns, check: numCheck(T, rs, girls),
              distractors: wrongNumbers(T, rs, girls, [3, 1, 4, 5, 2]),
            },
            {
              label: '(b)', marks: 2,
              prompt: `${pct}% of the girls play football. How many girls play football?`,
              answer: rat((g * pct) / 100), check: rat((g / 5) * (pct / 20)),
              distractors: uniq.slice(0, 3).map((c) => ({ value: rat(c.v), mistake: M(c.m) })),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-maize-more`, band: 'exam', kind: 'word', wording: 'Find each share, then how much more',
      sample: (rng) => { const rs = pickRatio(rng, 2, 7); const [n1, n2] = rng.shuffle(NAMES).slice(0, 2); return { rs, n1, n2, T: sum(rs) * rng.int(4, 15) * 5 }; },
      build({ rs, n1, n2, T }) {
        const d = Math.abs(rs[0] - rs[1]);
        const [big, small] = rs[0] > rs[1] ? [n1, n2] : [n2, n1];
        const one = T / sum(rs);
        return {
          wording: 'Find each share, then how much more',
          context: 'harvest',
          stem: `${n1} and ${n2} share ${T} kg of maize in the ratio ${rs[0]} : ${rs[1]}.`,
          parts: [
            {
              label: '(a)', marks: 2,
              prompt: `Find each share. Type ${n1}'s share first. Leave out the units when you type.`,
              answer: sharesAnswer(T, rs), check: sharesCheck(T, rs),
              distractors: wrongLists(T, rs, [1, 5, 2, 4, 6]),
            },
            {
              label: '(b)', marks: 1,
              prompt: `How much more maize does ${big} get than ${small}? Leave out the units when you type.`,
              answer: rat(Math.abs(rs[0] * one - rs[1] * one)), check: rat(Math.abs((T * rs[0]) / sum(rs) - (T * rs[1]) / sum(rs))),
              distractors: wrongNumbers(T, rs, d, [3, 5, 2, 1], [rs[0], rs[1]]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-livestock`, band: 'exam', kind: 'word', wording: 'For every ... there are ..., how many more',
      sample: (rng) => { let rs; do { rs = pickRatio(rng, 2, 7).sort((x, y) => x - y); } while (rs[0] < 2); return { rs, name: rng.pick(NAMES), T: sum(rs) * rng.int(4, 15) * 2 }; },
      build({ rs, name, T }) {
        const d = rs[1] - rs[0];
        const one = T / sum(rs);
        return {
          wording: 'For every ... there are ..., how many more',
          context: 'livestock',
          stem: `${name} keeps goats and sheep. For every ${rs[0]} goats there are ${rs[1]} sheep. There are ${T} animals altogether.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: 'How many sheep are there?',
              answer: numAnswer(T, rs, rs[1]), check: numCheck(T, rs, rs[1]),
              distractors: wrongNumbers(T, rs, rs[1], [3, 1, 4, 5, 2]),
            },
            {
              label: '(b)', marks: 2,
              prompt: 'How many more sheep than goats are there?',
              answer: rat(rs[1] * one - rs[0] * one), check: rat((T * rs[1]) / sum(rs) - (T * rs[0]) / sum(rs)),
              distractors: wrongNumbers(T, rs, d, [3, 5, 2, 1], [rs[0], rs[1]]),
            },
          ],
        };
      },
    },
  ],
};

// Add the number-filled why lines to each template whose numbers allow a true line.
const RATIO_WHY = {
  [`${N}/t-easy-share-two`]: ['s1', 's2', 's3'],
  [`${N}/t-easy-divide-two`]: ['s1', 's2', 's3'],
  [`${N}/t-easy-money-share`]: ['s1', 's2', 's3'],
  [`${N}/t-easy-for-every`]: ['s1', 's2', 's3'],
  [`${N}/t-std-three-way`]: ['s1', 's2', 's3'],
  [`${N}/t-std-larger-share`]: ['s1', 's2'],
  [`${N}/t-std-how-much-more`]: ['s1', 's2'],
  [`${N}/t-std-paint`]: ['s1', 's2'],
  [`${N}/t-std-farm`]: ['s1', 's2', 's3'],
  [`${N}/t-exam-three-share`]: ['s1', 's2', 's3'],
  [`${N}/t-exam-school`]: ['s1', 's2'],
  [`${N}/t-exam-maize-more`]: ['s1', 's2', 's3'],
  [`${N}/t-exam-livestock`]: ['s1', 's2'],
};

// The last line, for questions that ask for one number: it goes on from one part to the answer.
const times = (r, one) => `${r} x ${one} = ${r * one}`;
const moreLine = (rs, one) => {
  const hi = Math.max(...rs), lo = Math.min(...rs);
  return `${times(hi, one)} and ${times(lo, one)}. Then ${hi * one} − ${lo * one} = ${(hi - lo) * one}.`;
};
const LAST_WHY = {
  [`${N}/t-std-larger-share`]: [({ rs }, one) => `The larger share is ${times(Math.max(...rs), one)}.`],
  [`${N}/t-std-how-much-more`]: [({ rs }, one) => moreLine(rs, one)],
  [`${N}/t-std-paint`]: [({ rs }, one) => `White paint is ${times(rs[1], one)} litres.`],
  [`${N}/t-exam-school`]: [
    ({ rs }, one) => `The number of girls is ${times(rs[1], one)}.`,
    ({ rs, pct }, one) => `There are ${rs[1] * one} girls, so ${pct}% of them is ${rs[1] * one} × ${pct} ÷ 100 = ${(rs[1] * one * pct) / 100}.`,
  ],
  [`${N}/t-exam-maize-more`]: [null, ({ rs }, one) => moreLine(rs, one)],
  [`${N}/t-exam-livestock`]: [
    ({ rs }, one) => `The number of sheep is ${times(rs[1], one)}.`,
    ({ rs }, one) => moreLine(rs, one),
  ],
};
for (const tpl of node.templates) {
  const steps = RATIO_WHY[tpl.id];
  if (!steps) continue;
  const build = tpl.build;
  tpl.build = (params) => {
    const out = build(params);
    const one = params.T / sum(params.rs);
    out.parts.forEach((part, i) => {
      // later parts work from the same ratio, so they start with the same "parts" lines
      const why = ratioWhy(params.rs, params.T, i === 0 ? steps : ['s1', 's2']);
      const last = LAST_WHY[tpl.id]?.[i];
      if (last) why[`${N}/s3`] = last(params, one);
      part.why = why;
    });
    return out;
  };
}

export default node;
