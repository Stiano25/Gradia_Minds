// INT-8.04 Subtract integers on a number line.
// answer = x - y; check = walk the line one jump at a time from x (left to take away a positive, right to take away a negative).
import { rat } from '../lib/answers.js';

const N = 'INT-8.04';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
const GIRLS = ['Mary', 'Sarah', 'Ruth', 'Faith', 'Grace', 'Esther'];

const abs = Math.abs;
const mn = (x) => (x < 0 ? `−${-x}` : `${x}`);
const br = (x) => (x < 0 ? `(−${-x})` : `${x}`);
const walk = (x, y) => { let p = x; for (let i = 0; i < abs(y); i++) p += y > 0 ? -1 : 1; return p; };

// Number-filled why lines for the four steps, from the two numbers in the question.
// Taking away a positive moves left; taking away a negative moves right.
const whyDiff = (x, y) => {
  const ans = x - y;
  const out = {
    [S(1)]: `You put the dot at ${mn(x)}, on the ${x < 0 ? 'left' : 'right'} side of zero.`,
  };
  if (y !== 0) {
    out[S(2)] = y > 0
      ? `You took away ${y}, a positive, so you moved left.`
      : `You took away a negative, ${mn(y)}, so you moved right.`;
    out[S(3)] = `You counted ${abs(y)} jump${abs(y) === 1 ? '' : 's'} along the line.`;
  }
  out[S(4)] = `You landed on ${mn(ans)} and read its sign there.`;
  return out;
};

// wrong answers for x - y, tried in the order given
function wrongs(x, y, order) {
  const ans = x - y;
  const make = {
    1: () => x + y, // moved the wrong way (or turned it round)
    2: () => (x < 0 ? abs(x) - y : null), // ignored the minus on the first number
    3: () => abs(x) + abs(y), // added the sizes and lost the sign
    4: () => x - Math.sign(y) * (abs(y) - 1), // counted the start as step 1: one jump short
  };
  const out = [], seen = [ans];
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
const part = (x, y, prompt, order, extra = {}) => ({ ...extra, prompt, answer: rat(x - y), check: rat(walk(x, y)), distractors: wrongs(x, y, order), why: whyDiff(x, y) });

export default {
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'moved the wrong way for the number you take away', step: S(2), reveals: ['INT-8.03'], feedback: 'Taking away a positive goes left. Taking away a negative goes right.' },
    [M(2)]: { id: M(2), did: 'ignored the minus sign on the first number', step: S(1), reveals: ['INT-8.02'], feedback: 'Where does the dot start? Is the first number left or right of zero?' },
    [M(3)]: { id: M(3), did: 'added the two sizes and lost the sign', step: S(4), reveals: ['INT-8.02'], feedback: 'Which side of zero did you finish? Check which way you moved.' },
    [M(4)]: { id: M(4), did: 'counted the starting dot as a step, so moved one step too few', step: S(3), reveals: ['ROOT-whole-number-line'], feedback: 'Count the jumps, not the dots. Do not count where you start.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-below-zero`, band: 'easy', kind: 'plain', wording: 'Work out',
      sample: (rng) => { const a = rng.int(1, 5); return { a, b: a + rng.int(1, 5) }; },
      build({ a, b }) {
        return { wording: 'Work out', parts: [part(a, b, `Work out ${a} − ${b}.`, [1, 4, 3])] };
      },
    },
    {
      id: `${N}/t-easy-subtract-from`, band: 'easy', kind: 'plain', wording: 'Subtract ... from ...',
      sample: (rng) => { const a = rng.int(1, 4); return { a, b: a + rng.int(2, 5) }; },
      build({ a, b }) {
        return { wording: 'Subtract ... from ...', parts: [part(a, b, `Subtract ${b} from ${a}.`, [1, 4, 3])] };
      },
    },
    {
      id: `${N}/t-easy-take-negative`, band: 'easy', kind: 'plain', wording: 'Take away',
      sample: (rng) => ({ a: rng.int(1, 6), b: rng.int(2, 6) }),
      build({ a, b }) {
        return { wording: 'Take away', parts: [part(a, -b, `Take away ${br(-b)} from ${a}.`, [1, 4, 3])] };
      },
    },
    {
      id: `${N}/t-easy-negative-first`, band: 'easy', kind: 'plain', wording: 'Use the number line to subtract',
      sample: (rng) => ({ a: rng.int(1, 6), b: rng.int(1, 6) }),
      build({ a, b }) {
        return { wording: 'Use the number line to subtract', parts: [part(-a, b, `Use the number line to subtract ${br(-a)} − ${b}.`, [1, 2, 3, 4])] };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-two-negatives-up`, band: 'standard', kind: 'plain', wording: 'Work out',
      sample: (rng) => { const a = rng.int(1, 6); return { a, b: a + rng.int(1, 5) }; },
      build({ a, b }) {
        return { wording: 'Work out', parts: [part(-a, -b, `Work out ${br(-a)} − ${br(-b)}.`, [1, 2, 4])] };
      },
    },
    {
      id: `${N}/t-std-negative-minus-positive`, band: 'standard', kind: 'plain', wording: 'Find ... minus ...',
      sample: (rng) => ({ a: rng.int(2, 9), b: rng.int(2, 9) }),
      build({ a, b }) {
        return { wording: 'Find ... minus ...', parts: [part(-a, b, `Find ${mn(-a)} minus ${b}.`, [3, 1, 2, 4])] };
      },
    },
    {
      id: `${N}/t-std-two-negatives-down`, band: 'standard', kind: 'plain', wording: 'Subtract ... from ...',
      sample: (rng) => { const b = rng.int(2, 7); return { a: b + rng.int(1, 4), b }; },
      build({ a, b }) {
        return { wording: 'Subtract ... from ...', parts: [part(-a, -b, `Subtract ${br(-b)} from ${br(-a)}.`, [1, 2, 4, 3])] };
      },
    },
    {
      id: `${N}/t-std-freezer`, band: 'standard', kind: 'word', wording: 'Find the new temperature',
      sample: (rng) => { const s = rng.int(1, 6); return { s, d: s + rng.int(2, 9) }; },
      build({ s, d }) {
        return {
          wording: 'Find the new temperature', context: 'freezer',
          parts: [part(s, d, `A freezer is at ${s} °C. The temperature drops by ${d} degrees. Write the subtraction and find the new temperature. Leave out the units when you type.`, [1, 4, 3])],
        };
      },
    },
    {
      id: `${N}/t-std-hill-pit`, band: 'standard', kind: 'word', wording: 'How many metres higher?',
      sample: (rng) => ({ h: rng.int(3, 15), p: rng.int(2, 9) }),
      build({ h, p }) {
        return {
          wording: 'How many metres higher?', context: 'hill-and-pit',
          parts: [part(h, -p, `The top of a hill is ${h} m above sea level and the bottom of a pit is ${mn(-p)} m. How many metres higher is the hill than the pit? Work out ${h} − ${br(-p)}. Leave out the units when you type.`, [1, 4, 3])],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-nyahururu`, band: 'exam', kind: 'word', wording: 'Write a subtraction, then use your answer',
      sample: (rng) => { const n = rng.int(1, 5); return { n, f: rng.int(2, 8), T: rng.int(4, 12) }; },
      build({ n, f, T }) {
        const a = -n - f;
        return {
          wording: 'Write a subtraction, then use your answer',
          context: 'nyahururu',
          stem: `Imagine the temperature at 6 a.m. in Nyahururu is ${mn(-n)} °C.`,
          parts: [
            part(-n, f, `It falls by ${f} degrees by 7 a.m. Write this as a subtraction and find the temperature. Type the temperature, without the units.`, [1, 2, 4, 3], { label: '(a)', marks: 2 }),
            part(T, a, `At noon it is ${T} °C. Write a subtraction to find how many degrees higher noon is than 7 a.m. Use your answer to (a). Type the number of degrees.`, [1, 4, 3], { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-nairobi`, band: 'exam', kind: 'word', wording: 'How many degrees warmer, then use it',
      sample: (rng) => ({ n: rng.int(15, 26), m: rng.int(2, 9) }),
      build({ n, m }) {
        const a = n + m;
        return {
          wording: 'How many degrees warmer, then use it',
          context: 'nairobi-mt-kenya',
          stem: `Imagine Nairobi is ${n} °C at noon and the top of Mt Kenya is ${mn(-m)} °C.`,
          parts: [
            part(n, -m, `How many degrees warmer is Nairobi than the top of Mt Kenya? Work out ${n} − ${br(-m)}. Type the number of degrees.`, [1, 4, 3], { label: '(a)', marks: 2 }),
            part(-m, a, `Later the temperature on Mt Kenya falls by the same number of degrees as your answer to (a). Write a subtraction and find the new temperature. Use your answer to (a). Type the temperature, without the units.`, [1, 2, 3, 4], { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-tower-lift`, band: 'exam', kind: 'word', wording: 'Find the number of floors, then use it',
      sample: (rng) => ({ p: rng.int(2, 8), q: rng.int(2, 6), g: rng.int(1, 6) }),
      build({ p, q, g }) {
        const a = p + q;
        return {
          wording: 'Find the number of floors, then use it',
          context: 'tower-lift',
          stem: `The ground floor of a tower is 0. Floors below it have a minus sign. Floor ${p} is above the ground and floor ${mn(-q)} is a basement.`,
          parts: [
            part(p, -q, `How many floors higher is floor ${p} than floor ${mn(-q)}? Work out ${p} − ${br(-q)}. Type the number of floors.`, [1, 4, 3], { label: '(a)', marks: 2 }),
            part(g, a, `A lift starts on floor ${g} and goes down the same number of floors as your answer to (a). Write a subtraction and find the floor it reaches. Use your answer to (a).`, [1, 4, 3], { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-cancelled-debt`, band: 'exam', kind: 'word', wording: 'Take away a debt, then take away another',
      sample: (rng) => { const a = rng.int(4, 9) * 10; const b = rng.int(1, a / 10 - 2) * 10; return { name: rng.pick(GIRLS), a, b, c: rng.int(1, Math.min(6, (a - b) / 10 - 1)) * 10 }; },
      build({ name, a, b, c }) {
        const r1 = -a + b;
        return {
          wording: 'Take away a debt, then take away another',
          context: 'cancelled-debt',
          stem: `${name}'s money position is ${mn(-a)} (she owes KSh ${a}). A debt is a negative amount. When a debt is taken away, you subtract a negative number.`,
          parts: [
            part(-a, -b, `The shop takes away a debt of KSh ${b} from her. Work out ${br(-a)} − ${br(-b)} to find her new money position. Type it as an integer, without the units.`, [1, 2, 4, 3], { label: '(a)', marks: 2 }),
            part(r1, -c, `Then a friend takes away another debt of KSh ${c}. Write a subtraction starting from your answer to (a) and find her money position. Type it as an integer.`, [1, 4, 3, 2], { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
  ],
};
