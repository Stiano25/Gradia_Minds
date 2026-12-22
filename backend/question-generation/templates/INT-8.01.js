// INT-8.01 Identify integers in real situations (debt, temperature below zero, floors below ground).
// Every question gives two amounts (start and move, or money and debt); the position is start - move.
// answer = the subtraction; check = walk the move one step at a time from the start.
import { rat } from '../lib/answers.js';

const N = 'INT-8.01';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
const GIRLS = ['Esther', 'Mary', 'Sarah', 'Ruth', 'Faith', 'Grace'];
const BOYS = ['John', 'Peter', 'David', 'James', 'Daniel'];

const abs = Math.abs;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// position when you have s and owe (or move down) d
const pos = (s, d) => s - d;
const walk = (s, d) => { let p = s; for (let i = 0; i < d; i++) p -= 1; return p; };
const mn = (x) => (x < 0 ? `−${-x}` : `${x}`); // display with a real minus sign

// Number-filled why lines for the three steps, from the two amounts in the question.
// size = how far the position is from zero; the sign says which side of zero it is on.
const whyPos = (s, d) => {
  const ans = pos(s, d);
  const big = Math.max(s, d), small = Math.min(s, d);
  const out = { [S(2)]: `You took the smaller amount from the bigger: ${big} − ${small} = ${big - small}.` };
  if (ans < 0) out[S(3)] = `It was below zero, so you gave the number a minus sign: ${mn(ans)}.`;
  else if (ans > 0) out[S(3)] = `It was above zero, so the number kept a plus sign: ${ans}.`;
  return out;
};

// wrong answers from the mistake map, tried in the order given; up to 3 different values
function wrongs(s, d, order) {
  const ans = pos(s, d);
  const make = {
    1: () => (ans < 0 ? -ans : null), // found the size, left off the minus sign
    2: () => s + d, // added the two amounts
    3: () => -(s + d), // added, then put a minus on the total
    4: () => -d, // used only the debt (or the move)
    5: () => s, // used only the money they have (or the start)
  };
  const out = [];
  const seen = [ans];
  for (const k of order) {
    const v = make[k]();
    if (v === null || seen.includes(v)) continue;
    seen.push(v);
    out.push({ value: rat(v), mistake: M(k) });
    if (out.length === 3) break;
  }
  if (out.length < 2) throw new Error('too few distractors');
  return out;
}
const part = (s, d, prompt, order, extra = {}) => ({
  ...extra, prompt, answer: rat(pos(s, d)), check: rat(walk(s, d)), distractors: wrongs(s, d, order), why: whyPos(s, d),
});
const tens = (rng, lo, hi) => 10 * rng.int(lo, hi);

export default {
  nodeId: N,
  steps: [S(1), S(2), S(3)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'found the size but left off the minus sign', step: S(3), reveals: [N], feedback: 'Is your answer above zero or below zero? Check its sign.' },
    [M(2)]: { id: M(2), did: 'added the two amounts instead of finding the gap', step: S(2), reveals: ['ROOT-whole-number-line-and-subtraction'], feedback: 'Do not add here. Find the gap between the two amounts.' },
    [M(3)]: { id: M(3), did: 'added the two amounts, then put a minus sign on the total', step: S(2), reveals: ['ROOT-whole-number-line-and-subtraction'], feedback: 'Do not add here. Find the gap between the amounts, then choose the sign.' },
    [M(4)]: { id: M(4), did: 'used only one of the two amounts', step: S(2), reveals: [N], feedback: 'There are two amounts in the question. Use both of them.' },
    [M(5)]: { id: M(5), did: 'used only one amount and left out what happens next', step: S(1), reveals: [N], feedback: 'There is a second amount. What does it do to the first?' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-money`, band: 'easy', kind: 'word', wording: 'Write it as an integer',
      sample: (rng) => { const has = tens(rng, 1, 8); return { name: rng.pick(GIRLS), other: rng.pick(BOYS), has, owes: has + tens(rng, 1, 8) }; },
      build({ name, other, has, owes }) {
        return {
          wording: 'Write it as an integer', context: 'money',
          parts: [part(has, owes, `${name} has KSh ${has} and owes ${other} KSh ${owes}. Her money position is the money she has minus the money she owes. Write it as an integer. Leave out the units when you type.`, [1, 2, 3, 4, 5])],
        };
      },
    },
    {
      id: `${N}/t-easy-lift`, band: 'easy', kind: 'plain', wording: 'Which floor does it stop at?',
      sample: (rng) => { const s = rng.int(1, 4); return { s, d: s + rng.int(1, 5) }; },
      build({ s, d }) {
        return {
          wording: 'Which floor does it stop at?',
          parts: [part(s, d, `The ground floor is 0. Floors below it have a minus sign. A lift starts on floor ${s} and goes down ${d} floors. Which floor does it stop at? Write it as an integer.`, [1, 4, 2, 3, 5])],
        };
      },
    },
    {
      id: `${N}/t-easy-temperature`, band: 'easy', kind: 'word', wording: 'Represent using a positive or negative number',
      sample: (rng) => { const s = rng.int(1, 6); return { s, d: s + rng.int(1, 6) }; },
      build({ s, d }) {
        return {
          wording: 'Represent using a positive or negative number', context: 'temperature',
          parts: [part(s, d, `Imagine the temperature at dawn in Nakuru is ${s} °C and it falls by ${d} degrees. Represent the new temperature using a positive or negative number. Leave out the units when you type.`, [1, 5, 3, 2, 4])],
        };
      },
    },
    {
      id: `${N}/t-easy-purse`, band: 'easy', kind: 'word', wording: 'What number shows ...',
      sample: (rng) => { const owes = tens(rng, 1, 6); return { name: rng.pick(GIRLS), other: rng.pick(BOYS), owes, has: owes + tens(rng, 1, 8) }; },
      build({ name, other, has, owes }) {
        return {
          wording: 'What number shows ...', context: 'purse',
          parts: [part(has, owes, `${name} has KSh ${has} in her purse and owes ${other} KSh ${owes}. Money position means the money she has minus the money she owes. What number shows her money position? Leave out the units when you type.`, [4, 2, 3, 5])],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-lift-tall`, band: 'standard', kind: 'plain', wording: 'Write the floor as an integer',
      sample: (rng) => { const s = rng.int(3, 9); return { s, d: s + rng.int(2, 6) }; },
      build({ s, d }) {
        return {
          wording: 'Write the floor as an integer',
          parts: [part(s, d, `A tower has floors above the ground and basements below it. The ground floor is 0. A lift starts on floor ${s} and goes down ${d} floors. Write the floor where it stops as an integer.`, [2, 1, 4, 5, 3])],
        };
      },
    },
    {
      id: `${N}/t-std-hawker`, band: 'standard', kind: 'word', wording: 'Write her position as an integer',
      sample: (rng) => { const t = tens(rng, 6, 45); let o = tens(rng, 5, 45); if (o === t) o += 10; return { name: rng.pick(GIRLS), t, o }; },
      build({ name, t, o }) {
        return {
          wording: 'Write her position as an integer', context: 'hawker',
          parts: [part(t, o, `${name}, a hawker, sold goods worth KSh ${t} today. She owes her supplier KSh ${o}. Her position is what she has minus what she owes. Write her position as an integer. Leave out the units when you type.`, [2, 4, 1, 3, 5])],
        };
      },
    },
    {
      id: `${N}/t-std-diver`, band: 'standard', kind: 'word', wording: 'Represent using a positive or negative number',
      sample: (rng) => { const s = rng.int(2, 9); return { name: rng.pick(GIRLS), s, d: s + rng.int(3, 15) }; },
      build({ name, s, d }) {
        return {
          wording: 'Represent using a positive or negative number', context: 'diver',
          parts: [part(s, d, `${name} is on a boat ${s} m above sea level. She then dives down ${d} m. Represent her new position, compared with sea level, using a positive or negative number. Leave out the units when you type.`, [1, 5, 2, 3, 4])],
        };
      },
    },
    {
      id: `${N}/t-std-mountain`, band: 'standard', kind: 'word', wording: 'What number shows ...',
      sample: (rng) => { const s = rng.int(2, 8); return { s, d: s + rng.int(3, 9) }; },
      build({ s, d }) {
        return {
          wording: 'What number shows ...', context: 'mountain',
          parts: [part(s, d, `Imagine the temperature on Mt Kenya at sunset is ${s} °C. By morning it has fallen by ${d} degrees. What number shows the morning temperature? Leave out the units when you type.`, [3, 1, 4, 5, 2])],
        };
      },
    },
    {
      id: `${N}/t-std-overdrawn`, band: 'standard', kind: 'word', wording: 'Write the balance as an integer',
      sample: (rng) => { const bal = tens(rng, 4, 20); return { name: rng.pick(GIRLS), bal, send: bal + tens(rng, 1, 15) }; },
      build({ name, bal, send }) {
        return {
          wording: 'Write the balance as an integer', context: 'overdrawn',
          parts: [part(bal, send, `${name}'s mobile-money account shows KSh ${bal}. She sends KSh ${send}, so the account is overdrawn. The balance is what she had minus what she sent. Write the balance as an integer. Leave out the units when you type.`, [2, 1, 3, 5, 4])],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-debts`, band: 'exam', kind: 'word', wording: 'Write her money position, then compare',
      sample: (rng) => {
        const has = tens(rng, 3, 12), owes = has + tens(rng, 3, 10);
        const gap = owes - has;
        const cut = 10 * rng.int(1, gap / 10 - 1);
        return { a: rng.pick(GIRLS), b: rng.pick(BOYS), has, owes, P: gap - cut };
      },
      build({ a, b, has, owes, P }) {
        const gap = owes - has;
        const posA = pos(has, owes), posB = pos(0, P);
        return {
          wording: 'Write her money position, then compare',
          context: 'debts',
          stem: `${a} has KSh ${has} and owes KSh ${owes}. A money position is the money a person has minus the money they owe.`,
          parts: [
            part(has, owes, `Write ${a}'s money position as an integer. Leave out the units when you type.`, [1, 2, 3, 4, 5], { label: '(a)', marks: 2 }),
            part(0, P, `${b} owes KSh ${P} and has no money. Write his money position as an integer.`, [1, 5, 2], { label: '(b)', marks: 1 }),
            {
              label: '(c)', marks: 1,
              prompt: `By how many shillings is ${a}'s position lower than ${b}'s? Use your answers to (a) and (b).`,
              answer: rat(posB - posA), check: rat(gap - P),
              why: {
                [S(2)]: `You found the gap between the two positions: ${gap} − ${P} = ${gap - P}.`,
                [S(3)]: 'Both positions were below zero, but the gap between them was positive.',
              },
              distractors: (() => {
                const out = [];
                for (const [v, k] of [[gap + P, 2], [-(gap + P), 3], [gap, 4], [P, 5]]) if (v !== gap - P && !out.some((o) => same(o.value, rat(v)))) out.push({ value: rat(v), mistake: M(k) });
                return out.slice(0, 3);
              })(),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-kiosk`, band: 'exam', kind: 'word', wording: 'Find her money position, then use it',
      sample: (rng) => {
        const has = tens(rng, 3, 12), owes = has + tens(rng, 3, 10);
        let G = tens(rng, 2, 25); if (G === owes - has) G += 10;
        return { name: rng.pick(GIRLS), has, owes, G };
      },
      build({ name, has, owes, G }) {
        const debt = owes - has;
        return {
          wording: 'Find her money position, then use it',
          context: 'kiosk',
          stem: `${name} runs a kiosk. She has KSh ${has} in the till and owes her supplier KSh ${owes}. Money position means the money she has minus the money she owes.`,
          parts: [
            part(has, owes, 'Write her money position as an integer. Leave out the units when you type.', [1, 2, 4, 3, 5], { label: '(a)', marks: 2 }),
            part(G, debt, `The next day customers pay her KSh ${G}. She sets all of it against the debt in (a). Write her money position now as an integer. Use your answer to (a).`, [1, 2, 4, 3, 5], { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-night`, band: 'exam', kind: 'word', wording: 'Write the temperature, then use it',
      sample: (rng) => {
        const s = rng.int(1, 6), d = s + rng.int(3, 9);
        let G = rng.int(2, 14); if (G === d - s) G += 1;
        return { s, d, G };
      },
      build({ s, d, G }) {
        const below = d - s;
        return {
          wording: 'Write the temperature, then use it',
          context: 'night-warming',
          stem: `Imagine the temperature in Nyahururu at 6 p.m. is ${s} °C. By midnight it has fallen by ${d} degrees.`,
          parts: [
            part(s, d, 'Write the midnight temperature as a positive or negative number. Leave out the units when you type.', [1, 5, 3, 2, 4], { label: '(a)', marks: 2 }),
            part(G, below, `By noon the next day it has warmed up by ${G} degrees from the midnight temperature in (a). Write the noon temperature as a positive or negative number. Use your answer to (a).`, [1, 4, 5, 2, 3], { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-basement`, band: 'exam', kind: 'word', wording: 'Find the floor, then use it',
      sample: (rng) => {
        const s = rng.int(3, 6), d = s + rng.int(3, 7);
        let G = rng.int(1, 10); if (G === d - s) G += 1;
        return { name: rng.pick(BOYS), s, d, G };
      },
      build({ name, s, d, G }) {
        const below = d - s;
        return {
          wording: 'Find the floor, then use it',
          context: 'basement-lift',
          stem: `The ground floor of a building is 0. Floors below it have a minus sign. ${name}'s lift starts on floor ${s} and goes down ${d} floors.`,
          parts: [
            part(s, d, 'Write the floor where the lift stops as an integer.', [1, 4, 2, 5, 3], { label: '(a)', marks: 1 }),
            part(G, below, `${name} then goes up ${G} floors from the floor in (a). Write the floor he reaches as an integer. Use your answer to (a).`, [1, 2, 3, 4, 5], { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
  ],
};
