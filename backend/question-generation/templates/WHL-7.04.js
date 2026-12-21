// WHL-7.04 Operations on large whole numbers in real life (multiply for a total, then divide into groups).
// answer = formula (multiply, then divide); check = repeated addition for the total, repeated subtraction to count the groups.
import { rat } from '../lib/answers.js';

const N = 'WHL-7.04';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const num = (n) => n.toLocaleString('en-US');
const NOTE = '(Leave out the commas and units when you type.)';

// ---- check routes (different from the formulas) ----
const addUp = (p, c) => { let t = 0; for (let i = 0; i < c; i++) t += p; return t; };      // p added c times
const fits = (total, s) => { let k = 0, r = total; while (r >= s) { r -= s; k++; } return k; }; // s taken away until none left

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function take(answer, cands, n = 3) {
  const out = [];
  for (const c of cands) {
    if (!c || same(c.value, answer)) continue;
    if (out.some((o) => same(o.value, c.value))) continue;
    out.push(c);
    if (out.length === n) break;
  }
  return out;
}
const d = (id, v) => (Number.isInteger(v) && v > 0 ? { value: rat(v), mistake: M(id) } : null);

// ---- s4 why lines: the size check. Round down to one figure and say what that proves ----
const floor1 = (n) => { const k = 10 ** Math.floor(Math.log10(n)); return Math.floor(n / k) * k; };
// a total: round the first number down, work it out (passed in as the worked line), and compare
const sizeWhy = (est, A, worked) => (est === A
  ? `You checked the size: ${worked}, the same as the answer.`
  : `You checked the size: ${worked}, so ${num(A)} is about the size you expect.`);
// a division: the rounded answer times the divisor still fits inside the number divided
const divWhy = (est, by, total, A, byTxt = num(by)) => (est === A
  ? `You checked the size: ${num(A)} × ${byTxt} = ${num(total)}, back to the total.`
  : `You checked the size: ${num(est)} × ${byTxt} = ${num(est * by)} fits inside ${num(total)}, so ${num(A)} is the right size.`);

// one multiply: p per group, c groups
function multPart(p, c, prompt, extra = {}) {
  const A = p * c;
  const exact = p % c === 0 ? d(3, p / c) : null;
  return {
    ...extra, prompt,
    answer: rat(A), check: rat(addUp(p, c)),
    // s3 is left out: one multiplication only, so nothing is shared or put into groups
    why: {
      [S(1)]: `You underlined ${num(p)} and ${c} and multiplied.`,
      [S(2)]: `You multiplied first to get the total: ${num(p)} × ${c} = ${num(A)}.`,
      [S(4)]: sizeWhy(floor1(p) * c, A, `${num(floor1(p))} × ${c} = ${num(floor1(p) * c)}`),
    },
    distractors: take(rat(A), [d(2, p), exact, d(3, p + c), d(3, Math.abs(p - c))]),
  };
}
// one share: total split into groups of size s (exact)
function shareOnly(total, s, prompt, extra = {}) {
  const A = total / s;
  return {
    ...extra, prompt,
    answer: rat(A), check: rat(fits(total, s)),
    // s2 is left out: the total is given, so the only operation is the one division
    why: {
      [S(1)]: `You underlined ${num(total)} and ${s} and divided.`,
      [S(3)]: `You shared ${num(total)} into ${s} groups: ${num(A)} in each.`,
      [S(4)]: divWhy(floor1(A), s, total, A),
    },
    distractors: take(rat(A), [d(5, total * s), d(3, total - s), s % 10 === 0 ? d(4, A * 10) : null, d(3, total + s)]),
  };
}
// multiply then divide: p per group, c groups, groups of s
function twoStep(p, c, s, prompt, extra = {}) {
  const T = p * c, A = T / s;
  return {
    ...extra, prompt,
    answer: rat(A), check: rat(fits(addUp(p, c), s)),
    why: {
      [S(1)]: `You used all three numbers: ${num(p)}, ${c} and ${num(s)}.`,
      [S(2)]: `You multiplied first to get the total: ${num(p)} × ${c} = ${num(T)}.`,
      [S(3)]: `You multiplied ${num(p)} by ${c} and divided by ${num(s)}: ${num(A)}.`,
      [S(4)]: divWhy(floor1(A), s, T, A),
    },
    distractors: take(rat(A), [
      d(1, T), d(2, p % s === 0 ? p / s : 0), d(3, p % c === 0 ? p / c : p + c),
      s % 10 === 0 ? d(4, A * 10) : null, d(5, T * s),
    ]),
  };
}

const pick = (rng, xs) => rng.pick(xs);

export default {
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'stopped after the total and never did the last step (here: dividing into bags)', step: S(3), reveals: ['ROOT-long-division'], feedback: 'That is only the first step. Read the last sentence again: what does the question ask you to find?' },
    [M(2)]: { id: M(2), did: 'left out one of the numbers (here: the 18 days) and divided one day by 90', step: S(1), reveals: ['WHL-7.04'], feedback: 'Underline every number in the question. Did your calculation use all of them?' },
    [M(3)]: { id: M(3), did: 'used the wrong operation: divided 4,500 by 18 (or added) instead of multiplying', step: S(1), reveals: ['WHL-7.04'], feedback: 'Each day gives the same amount, and we want all the days together. Is the total bigger or smaller than one day?' },
    [M(4)]: { id: M(4), did: 'divided by 9 instead of 90, losing a zero', step: S(3), reveals: ['ROOT-long-division'], feedback: 'Round to check: is your answer about the size you expect? Count the zeros in the number you divide by.' },
    [M(5)]: { id: M(5), did: 'multiplied by the size of one bag instead of dividing into bags', step: S(1), reveals: ['WHL-7.04'], feedback: 'Putting things into bags makes fewer bags than kilograms. Should the answer be bigger or smaller than the total?' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-hall`, band: 'easy', kind: 'word', wording: 'Find the total',
      sample: (rng) => ({ p: pick(rng, [2000, 3000, 4000, 5000, 6000, 8000]), c: rng.int(6, 20) }),
      build({ p, c }) {
        return {
          wording: 'Find the total', context: 'hall',
          parts: [multPart(p, c, `A hall has ${num(p)} seats and every seat is used in each of ${c} matches. How many seats are used in all? ${NOTE}`)],
        };
      },
    },
    {
      id: `${N}/t-easy-prize`, band: 'easy', kind: 'word', wording: 'Share equally',
      sample: (rng) => ({ s: rng.int(3, 9), q: pick(rng, [12000, 15000, 24000, 35000, 40000, 55000]) }),
      build({ s, q }) {
        return {
          wording: 'Share equally', context: 'prize',
          parts: [shareOnly(q * s, s, `KSh ${num(q * s)} is shared equally among ${s} groups. How much does each group get? ${NOTE}`)],
        };
      },
    },
    {
      id: `${N}/t-easy-multiply`, band: 'easy', kind: 'plain', wording: 'Multiply',
      sample: (rng) => ({ p: pick(rng, [1250, 2350, 3400, 4500, 7200, 9600]), c: pick(rng, [20, 30, 40, 50, 12, 15]) }),
      build({ p, c }) {
        return { wording: 'Multiply', parts: [multPart(p, c, `Multiply ${num(p)} by ${c}.`)] };
      },
    },
    {
      id: `${N}/t-easy-divide`, band: 'easy', kind: 'plain', wording: 'Divide',
      sample: (rng) => ({ s: pick(rng, [12, 15, 18, 20, 30, 40]), q: pick(rng, [100, 120, 150, 200, 250, 300]) }),
      build({ s, q }) {
        return { wording: 'Divide', parts: [shareOnly(s * q, s, `Divide ${num(s * q)} by ${s}.`)] };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-maize`, band: 'standard', kind: 'word', wording: 'Work out the number of bags that can be filled',
      sample: (rng) => {
        const s = pick(rng, [20, 25, 40, 50, 60, 80, 90]);
        return { s, p: s * pick(rng, [20, 30, 40, 50, 60, 80]), c: rng.int(12, 30) };
      },
      build({ s, p, c }) {
        return {
          wording: 'Work out the number of bags that can be filled', context: 'maize',
          parts: [twoStep(p, c, s, `A cooperative collects ${num(p)} kg of maize each day for ${c} days. It then packs all of it into bags of ${s} kg. How many bags does it fill? ${NOTE}`)],
        };
      },
    },
    {
      id: `${N}/t-std-matatu`, band: 'standard', kind: 'word', wording: 'How much is left',
      sample: (rng) => {
        const e = pick(rng, [12500, 14500, 16000, 18000, 21000]), c = rng.int(20, 30);
        return { e, c, x: pick(rng, [60000, 80000, 100000, 120000, 150000]) };
      },
      build({ e, c, x }) {
        const A = e * c - x;
        return {
          wording: 'How much is left', context: 'matatu',
          parts: [{
            prompt: `A matatu earns KSh ${num(e)} a day for ${c} days and then spends KSh ${num(x)} on fuel and repairs. How much is left? ${NOTE}`,
            answer: rat(A), check: rat(addUp(e, c) - x),
            why: {
              [S(1)]: `You multiplied ${num(e)} by ${c}, then took away ${num(x)}.`,
              [S(2)]: `You multiplied first to get the total: ${num(e)} × ${c} = ${num(e * c)}.`,
              [S(3)]: `You did not stop at ${num(e * c)}: the ${num(x)} for fuel and repairs came off.`,
              [S(4)]: sizeWhy(floor1(e) * c - x, A, `${num(floor1(e))} × ${c} − ${num(x)} = ${num(floor1(e) * c - x)}`),
            },
            distractors: take(rat(A), [d(1, e * c), d(3, e * c + x), d(2, e - x), d(3, e * c - x + e)]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-tanks`, band: 'standard', kind: 'word', wording: 'How many are needed',
      sample: (rng) => {
        const t = pick(rng, [500, 800, 1000, 1200, 1500, 2000]), n = pick(rng, [4, 5, 6, 8]);
        return { t, n, k: rng.int(3, 12) };
      },
      build({ t, n, k }) {
        // each village gets k tanks' worth; whole supply = n villages
        const V = t * k * n;
        const A = k;
        return {
          wording: 'How many are needed', context: 'tanks',
          parts: [{
            prompt: `${num(V)} litres of water is shared equally among ${n} villages. Each village fills tanks of ${num(t)} litres. How many tanks does one village fill? ${NOTE}`,
            answer: rat(A), check: rat(fits(V / n, t)),
            // s2 is left out: the litres are given, so both operations are divisions
            why: {
              [S(1)]: `You used all three numbers: ${num(V)}, ${n} and ${num(t)}.`,
              [S(3)]: `You shared ${num(V)} litres among ${n} villages, then by ${num(t)}: ${A} tanks.`,
              [S(4)]: divWhy(floor1(A), n * t, V, A, `(${n} × ${num(t)})`),
            },
            distractors: take(rat(A), [d(1, V / n), d(2, V / t), d(5, V * n / t), t % 10 === 0 ? d(4, A * 10) : null]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-calc`, band: 'standard', kind: 'plain', wording: 'Calculate',
      sample: (rng) => {
        const s = pick(rng, [20, 30, 40, 50, 60, 90]);
        return { s, p: s * pick(rng, [15, 25, 35, 45, 60]), c: rng.int(12, 40) };
      },
      build({ s, p, c }) {
        return { wording: 'Calculate', parts: [twoStep(p, c, s, `Calculate (${num(p)} × ${c}) ÷ ${s}.`)] };
      },
    },
    {
      id: `${N}/t-std-books`, band: 'standard', kind: 'word', wording: 'How many cartons must be ordered',
      sample: (rng) => {
        const b = pick(rng, [6, 8, 9, 12]), l = pick(rng, [800, 950, 1250, 1400, 1600]);
        const carton = pick(rng, [50, 100, 120]);
        const need = l * b;
        const k = rng.int(20, 80);
        const stock = need - carton * k;
        return { b, l, carton, stock };
      },
      build({ b, l, carton, stock }) {
        const need = l * b, A = (need - stock) / carton;
        return {
          wording: 'How many cartons must be ordered', context: 'books',
          parts: [{
            prompt: `A school has ${num(l)} learners and each needs ${b} exercise books. The store already has ${num(stock)} books. The rest come in cartons of ${carton}. How many cartons must be ordered?`,
            answer: rat(A), check: rat(fits(addUp(l, b) - stock, carton)),
            why: {
              [S(1)]: `You used the ${num(l)} learners, ${b} books each and ${num(stock)} in the store.`,
              [S(2)]: `You multiplied first to get the total: ${num(l)} × ${b} = ${num(need)}.`,
              [S(3)]: `You took ${num(stock)} from ${num(need)} and divided by ${carton}: ${A} cartons.`,
              [S(4)]: divWhy(floor1(A), carton, need - stock, A),
            },
            distractors: take(rat(A), [d(1, need - stock), d(2, need / carton), d(3, (need + stock) / carton), carton % 10 === 0 ? d(4, A * 10) : null]),
          }],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-nursery`, band: 'exam', kind: 'word', wording: 'Find the total',
      sample: (rng) => {
        const T = rng.int(12, 40), P = pick(rng, [800, 1000, 1250, 1500]), R = pick(rng, [20, 25, 40, 50, 60]);
        for (let i = 0; i < 100; i++) {
          const k = rng.int(100, 700), left = R * k, total = T * P, D = total - left;
          if (D >= 1000 && D <= total / 2) return { T, P, R, D };
        }
        return { T: 24, P: 1250, R: 60, D: 4500 };
      },
      build({ T, P, R, D }) {
        const total = T * P, left = total - D;
        return {
          wording: 'Find the total', context: 'nursery',
          stem: `A nursery has ${T} trays with ${num(P)} seedlings in each tray.`,
          parts: [
            multPart(P, T, `How many seedlings are there altogether? ${NOTE}`, { label: '(a)', marks: 1 }),
            {
              label: '(b)', marks: 1,
              prompt: `Hence find how many are left after ${num(D)} die.`,
              answer: rat(left), check: rat(addUp(P, T) - D),
              why: {
                [S(1)]: `You took ${num(D)} away from ${num(total)}: ${num(left)}.`,
                [S(2)]: `You multiplied first to get the total: ${num(P)} × ${T} = ${num(total)}.`,
                [S(3)]: `You did not stop at ${num(total)}: you took away the ${num(D)} that died.`,
                [S(4)]: sizeWhy(floor1(total) - D, left, `${num(floor1(total))} − ${num(D)} = ${num(floor1(total) - D)}`),
              },
              distractors: take(rat(left), [d(1, total), d(3, total + D), d(2, D)]),
            },
            {
              label: '(c)', marks: 2,
              prompt: `The seedlings left are planted in rows of ${R}. How many rows are there?`,
              answer: rat(left / R), check: rat(fits(left, R)),
              why: {
                [S(1)]: `You underlined ${num(left)} and rows of ${R} and divided.`,
                [S(2)]: `You multiplied first to get the total: ${num(P)} × ${T} = ${num(total)}, less the ${num(D)} = ${num(left)}.`,
                [S(3)]: `You shared ${num(left)} into rows of ${R}: ${num(left / R)} rows.`,
                [S(4)]: divWhy(floor1(left / R), R, left, left / R),
              },
              distractors: take(rat(left / R), [d(1, left), d(2, total / R), d(5, left * R), R % 10 === 0 ? d(4, (left / R) * 10) : null]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-bus`, band: 'exam', kind: 'word', wording: 'Work out the money collected',
      sample: (rng) => ({ q: pick(rng, [1800, 2200, 2350, 2600, 3100]), c: rng.int(20, 30), f: pick(rng, [50, 60, 70, 80, 100, 120]), b: pick(rng, [4, 5, 6, 8, 10]) }),
      build({ q, c, f, b }) {
        const total = q * c, money = total * f;
        return {
          wording: 'Work out the money collected', context: 'bus-company',
          stem: `Imagine a bus company carries ${num(q)} passengers every day. Each passenger pays KSh ${f}.`,
          parts: [
            multPart(q, c, `How many passengers does it carry in ${c} days?`, { label: '(a)', marks: 1 }),
            {
              label: '(b)', marks: 1,
              prompt: `Hence find the money collected in ${c} days, in KSh.`,
              answer: rat(money), check: rat(addUp(f, total)),
              why: {
                [S(1)]: `You multiplied ${num(total)} passengers by KSh ${f}: KSh ${num(money)}.`,
                [S(2)]: `You multiplied first to get the total: ${num(total)} × ${f} = ${num(money)}.`,
                [S(3)]: `You did not stop at one day's money: you multiplied by all ${c} days.`,
                [S(4)]: sizeWhy(floor1(total) * f, money, `${num(floor1(total))} × ${f} = ${num(floor1(total) * f)}`),
              },
              distractors: take(rat(money), [d(1, total), d(3, total + f), d(2, q * f)]),
            },
            {
              label: '(c)', marks: 2,
              prompt: `The money is shared equally among ${b} buses. How much does each bus get? ${NOTE}`,
              answer: rat(money / b), check: rat(fits(money, b)),
              why: {
                [S(1)]: `You underlined KSh ${num(money)} and the ${b} buses and divided.`,
                [S(2)]: `You multiplied first to get the total: ${num(total)} × ${f} = ${num(money)}.`,
                [S(3)]: `You shared KSh ${num(money)} among ${b} buses: KSh ${num(money / b)} each.`,
                [S(4)]: divWhy(floor1(money / b), b, money, money / b),
              },
              distractors: take(rat(money / b), [d(1, money), d(5, money * b), d(2, total / b), b % 10 === 0 ? d(4, (money / b) * 10) : null]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-solar`, band: 'exam', kind: 'word', wording: 'Find the number of batteries',
      sample: (rng) => {
        for (let i = 0; i < 200; i++) {
          const e = pick(rng, [1200, 1500, 1800, 2400, 3000]), w = pick(rng, [200, 300, 400, 500, 600]);
          const c = rng.int(10, 30), cap = pick(rng, [50, 60, 100, 120, 150, 200]);
          if (((e - w) * c) % cap === 0) return { e, c, w, cap };
        }
        return { e: 1500, c: 20, w: 300, cap: 100 };
      },
      build({ e, c, w, cap }) {
        const total = e * c, stored = (e - w) * c;
        return {
          wording: 'Find the number of batteries', context: 'solar-farm',
          stem: `A solar farm makes ${num(e)} kWh of energy every day. A village uses ${num(w)} kWh of it each day.`,
          parts: [
            {
              label: '(a)', marks: 2,
              prompt: `How much energy is left for storage in ${c} days? ${NOTE}`,
              answer: rat(stored), check: rat(addUp(e - w, c)),
              why: {
                [S(1)]: `You took ${num(w)} from ${num(e)} and multiplied by ${c}: ${num(stored)}.`,
                [S(2)]: `You multiplied first to get the total: ${num(e)} × ${c} = ${num(total)}.`,
                [S(3)]: `You did not stop at ${num(total)} kWh: you took away the village's ${num(w)} each day.`,
                [S(4)]: sizeWhy(floor1(e - w) * c, stored, `${num(floor1(e - w))} × ${c} = ${num(floor1(e - w) * c)}`),
              },
              distractors: take(rat(stored), [d(1, total), d(3, (e + w) * c), d(2, e - w), d(3, total - w)]),
            },
            {
              label: '(b)', marks: 2,
              prompt: `Hence find how many batteries of ${cap} kWh are needed to store all of it. ${NOTE}`,
              answer: rat(stored / cap), check: rat(fits(addUp(e - w, c), cap)),
              why: {
                [S(1)]: `You underlined ${num(stored)} kWh and ${cap} kWh batteries and divided.`,
                [S(2)]: `You multiplied first to get the total: ${num(e - w)} × ${c} = ${num(stored)} kWh.`,
                [S(3)]: `You divided ${num(stored)} kWh by ${cap}: ${num(stored / cap)} batteries.`,
                [S(4)]: divWhy(floor1(stored / cap), cap, stored, stored / cap),
              },
              distractors: take(rat(stored / cap), [d(1, stored), d(2, total / cap), d(5, stored * cap), cap % 10 === 0 ? d(4, (stored / cap) * 10) : null]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-port`, band: 'exam', kind: 'word', wording: 'Work out the number of trucks',
      sample: (rng) => {
        for (let i = 0; i < 200; i++) {
          const ships = rng.int(8, 25), per = pick(rng, [120, 150, 200, 240, 300]), truck = pick(rng, [2, 3, 4, 5, 6]);
          if ((ships * per) % truck === 0 && per % truck !== 0) return { ships, per, truck };
        }
        return { ships: 15, per: 200, truck: 6 };
      },
      build({ ships, per, truck }) {
        const total = ships * per;
        return {
          wording: 'Work out the number of trucks', context: 'port',
          stem: `${ships} ships arrive at a port and each carries ${per} containers.`,
          parts: [
            multPart(per, ships, 'How many containers arrive altogether?', { label: '(a)', marks: 1 }),
            {
              label: '(b)', marks: 2,
              prompt: `Hence find the number of trucks needed to carry them all if each truck carries ${truck} containers.`,
              answer: rat(total / truck), check: rat(fits(addUp(per, ships), truck)),
              why: {
                [S(1)]: `You underlined ${num(total)} containers and ${truck} per truck and divided.`,
                [S(2)]: `You multiplied first to get the total: ${num(per)} × ${ships} = ${num(total)}.`,
                [S(3)]: `You divided ${num(total)} containers by ${truck}: ${num(total / truck)} trucks.`,
                [S(4)]: divWhy(floor1(total / truck), truck, total, total / truck),
              },
              distractors: take(rat(total / truck), [d(1, total), d(5, total * truck), d(3, total - truck), d(3, total + truck)]),
            },
          ],
        };
      },
    },
  ],
};
