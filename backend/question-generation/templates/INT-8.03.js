// INT-8.03 Add integers on a number line.
// answer = x + y; check = walk the line one jump at a time from x (right for a plus, left for a minus).
import { rat } from '../lib/answers.js';

const N = 'INT-8.03';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
const GIRLS = ['Wanjiku', 'Akinyi', 'Njeri', 'Zawadi', 'Wanjiru', 'Amina'];
const BOYS = ['Wekesa', 'Mwangi', 'Kamau', 'Otieno', 'Baraka'];

const abs = Math.abs;
const mn = (x) => (x < 0 ? `−${-x}` : `${x}`);
const br = (x) => (x < 0 ? `(−${-x})` : `${x}`);
const walk = (x, y) => { let p = x; for (let i = 0; i < abs(y); i++) p += y < 0 ? -1 : 1; return p; };

// Number-filled why lines for the four steps, from the two numbers in the question.
// The sign of the number being added picks the direction; the answer is where you land.
const whySum = (x, y) => {
  const ans = x + y;
  const way = y < 0 ? 'left' : 'right';
  const out = {
    [S(1)]: `You put the dot at ${mn(x)}, on the ${x < 0 ? 'left' : 'right'} side of zero.`,
  };
  if (y !== 0) {
    out[S(2)] = `Adding ${mn(y)} moved you ${way}, because a ${y < 0 ? 'minus' : 'plus'} moves ${way}.`;
    out[S(3)] = `You counted ${abs(y)} jump${abs(y) === 1 ? '' : 's'} along the line.`;
  }
  out[S(4)] = `You landed on ${mn(ans)} and read its sign there.`;
  return out;
};

// wrong answers for x + y, tried in the order given
function wrongs(x, y, order) {
  const ans = x + y;
  const make = {
    1: () => (x < 0 ? abs(x) + y : null), // ignored the minus on the first number, started on the right of 0
    2: () => x - y, // moved the wrong way for the second number
    3: () => (ans < 0 ? -ans : null), // found the gap and left off the sign
    4: () => x + Math.sign(y) * (abs(y) - 1), // counted the start as step 1: one jump short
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
const part = (x, y, prompt, order, extra = {}) => ({ ...extra, prompt, answer: rat(x + y), check: rat(walk(x, y)), distractors: wrongs(x, y, order), why: whySum(x, y) });

export default {
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'ignored the minus and started at +5', step: S(1), reveals: ['INT-8.02'], feedback: 'Where is −5 on the line, left or right of 0?' },
    [M(2)]: { id: M(2), did: 'moved left for the 3, so both moves went left', step: S(2), reveals: [N], feedback: 'You are adding +3. Which way does a plus move you?' },
    [M(3)]: { id: M(3), did: 'found the gap 5 − 3 = 2 and wrote it without the sign', step: S(4), reveals: ['INT-8.02'], feedback: 'Did you finish left or right of 0? Check your landing point.' },
    [M(4)]: { id: M(4), did: 'counted the starting dot as step 1, so moved only 2 steps', step: S(3), reveals: ['ROOT-whole-number-line'], feedback: 'Count jumps, not dots. 3 jumps from −5 is where?' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-cross`, band: 'easy', kind: 'plain', wording: 'Work out',
      sample: (rng) => { const a = rng.int(1, 5); return { a, b: a + rng.int(1, 4) }; },
      build({ a, b }) {
        return { wording: 'Work out', parts: [part(-a, b, `Work out ${br(-a)} + ${b}.`, [1, 2, 4])] };
      },
    },
    {
      id: `${N}/t-easy-positive-first`, band: 'easy', kind: 'plain', wording: 'Find the sum of',
      sample: (rng) => { const a = rng.int(2, 6); return { a, b: a + rng.int(1, 4) }; },
      build({ a, b }) {
        return { wording: 'Find the sum of', parts: [part(a, -b, `Find the sum of ${a} and ${mn(-b)}.`, [3, 2, 4])] };
      },
    },
    {
      id: `${N}/t-easy-two-negatives`, band: 'easy', kind: 'plain', wording: 'Use the number line to add',
      sample: (rng) => ({ a: rng.int(1, 6), b: rng.int(1, 6) }),
      build({ a, b }) {
        return { wording: 'Use the number line to add', parts: [part(-a, -b, `Use the number line to add ${br(-a)} + ${br(-b)}.`, [1, 2, 4, 3])] };
      },
    },
    {
      id: `${N}/t-easy-plus-words`, band: 'easy', kind: 'plain', wording: 'What is ... plus ...?',
      sample: (rng) => { const b = rng.int(1, 5); return { a: b + rng.int(1, 4), b }; },
      build({ a, b }) {
        return { wording: 'What is ... plus ...?', parts: [part(-a, b, `What is ${mn(-a)} plus ${b}?`, [4, 2, 3, 1])] };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-positive-first`, band: 'standard', kind: 'plain', wording: 'Add',
      sample: (rng) => { const a = rng.int(3, 9); return { a, b: a + rng.int(1, 5) }; },
      build({ a, b }) {
        return { wording: 'Add', parts: [part(a, -b, `Add ${a} and ${mn(-b)}.`, [2, 4, 3])] };
      },
    },
    {
      id: `${N}/t-std-two-negatives`, band: 'standard', kind: 'plain', wording: 'Add and give the answer as an integer',
      sample: (rng) => ({ a: rng.int(4, 12), b: rng.int(3, 9) }),
      build({ a, b }) {
        return { wording: 'Add and give the answer as an integer', parts: [part(-a, -b, `Work out ${br(-a)} + ${br(-b)}.`, [2, 4, 1, 3])] };
      },
    },
    {
      id: `${N}/t-std-debt`, band: 'standard', kind: 'word', wording: 'What is her money position now?',
      sample: (rng) => { const a = rng.int(3, 9); let b = rng.int(2, 12); if (b === a) b += 1; return { name: rng.pick(GIRLS), a, b }; },
      build({ name, a, b }) {
        return {
          wording: 'What is her money position now?', context: 'debt',
          parts: [part(-a, b, `Imagine ${name} owes KSh ${a}, so her money position is ${mn(-a)}. A friend gives her KSh ${b}. Write her money position now as an integer. Leave out the units when you type.`, [1, 2, 3, 4])],
        };
      },
    },
    {
      id: `${N}/t-std-submarine`, band: 'standard', kind: 'word', wording: 'Find the new depth',
      sample: (rng) => { const a = rng.int(10, 40); return { a, b: rng.int(5, a + 15) }; },
      build({ a, b }) {
        return {
          wording: 'Find the new depth', context: 'submarine',
          parts: [part(-a, b, `Imagine a submarine is at ${mn(-a)} m, which is ${a} m below sea level. It rises ${b} m. Find its new position as an integer. Leave out the units when you type.`, [1, 4, 2, 3])],
        };
      },
    },
    {
      id: `${N}/t-std-football`, band: 'standard', kind: 'word', wording: 'Work out the new goal difference',
      sample: (rng) => { const a = rng.int(2, 6); return { a, b: rng.int(1, 8) }; },
      build({ a, b }) {
        return {
          wording: 'Work out the new goal difference', context: 'football',
          parts: [part(-a, b, `A football team's goal difference is ${mn(-a)}. In the next match it improves by ${b}. Work out the new goal difference.`, [1, 2, 4, 3])],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-basement-lift`, band: 'exam', kind: 'word', wording: 'Write the sum and find the floor, then use it',
      sample: (rng) => { const a = rng.int(2, 5); return { name: rng.pick(BOYS), a, u: a + rng.int(1, 5), d: rng.int(2, 9) }; },
      build({ name, a, u, d }) {
        const r1 = -a + u;
        return {
          wording: 'Write the sum and find the floor, then use it',
          context: 'basement-lift',
          stem: `Imagine ${name}'s lift starts on floor ${mn(-a)}, a basement. Floors below the ground floor have a minus sign.`,
          parts: [
            part(-a, u, `The lift goes up ${u} floors. Write a sum and find the floor it reaches. Type the floor.`, [1, 2, 4], { label: '(a)', marks: 2 }),
            part(r1, -d, `From there it goes down ${d} floors. Write a sum starting from your answer to (a) and find the floor. Type the floor.`, [2, 3, 4, 1], { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-day-temperature`, band: 'exam', kind: 'word', wording: 'Find each temperature, then the total change',
      sample: (rng) => { const n = rng.int(3, 8); return { n, r: n + rng.int(2, 7), f: rng.int(2, 9) }; },
      build({ n, r, f }) {
        const mid = -n + r;
        return {
          wording: 'Find each temperature, then the total change',
          context: 'day-temperature',
          stem: `Imagine the temperature at night is ${mn(-n)} °C. By midday it rises by ${r} degrees. In the evening it falls by ${f} degrees.`,
          parts: [
            part(-n, r, 'Find the midday temperature. Leave out the units when you type.', [1, 2, 4], { label: '(a)', marks: 1 }),
            part(mid, -f, 'Find the evening temperature. Use your answer to (a). Leave out the units when you type.', [2, 3, 4, 1], { label: '(b)', marks: 2 }),
            part(r, -f, `Find the total change in temperature from midday to evening, that is ${r} + ${br(-f)}. Leave out the units when you type.`, [2, 3, 4], { label: '(c)', marks: 1 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-trader`, band: 'exam', kind: 'word', wording: 'Find the profit or loss, then add the next day',
      sample: (rng) => { const a = rng.int(2, 9) * 10; return { name: rng.pick(GIRLS), a, b: a + rng.int(1, 8) * 10, c: rng.int(2, 9) * 10 }; },
      build({ name, a, b, c }) {
        const r1 = -a + b;
        return {
          wording: 'Find the profit or loss, then add the next day',
          context: 'trader-week',
          stem: `Imagine ${name} sells vegetables. A loss is a negative number and a profit is a positive number, in KSh. On Monday she makes a loss of KSh ${a}. On Tuesday she makes a profit of KSh ${b}.`,
          parts: [
            part(-a, b, 'Find her total profit or loss for Monday and Tuesday. Type it as an integer, without the units.', [1, 2, 4], { label: '(a)', marks: 2 }),
            part(r1, -c, `On Wednesday she makes a loss of KSh ${c}. Find her total for the three days. Use your answer to (a). Type it as an integer.`, [2, 3, 4, 1], { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-diver`, band: 'exam', kind: 'word', wording: 'Find the depth after each rise',
      sample: (rng) => { const m = rng.int(15, 30); const r = rng.int(5, 12); return { m, r, s: rng.int(3, m - r - 2) }; },
      build({ m, r, s }) {
        const r1 = -m + r;
        return {
          wording: 'Find the depth after each rise',
          context: 'diver-rise',
          stem: `Imagine a diver is at ${mn(-m)} m, which is ${m} m below sea level.`,
          parts: [
            part(-m, r, `She rises ${r} m. Find her new position as an integer. Leave out the units when you type.`, [1, 4, 2], { label: '(a)', marks: 2 }),
            part(r1, s, `She then rises another ${s} m. Find her position now. Use your answer to (a). Leave out the units when you type.`, [1, 4, 2, 3], { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
  ],
};
