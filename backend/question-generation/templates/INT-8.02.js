// INT-8.02 Represent and order integers on a number line.
// Answers are single numbers (smallest, greater, a position, a number of steps) or lists (an order, one box per number).
// answer = sort / min / max / subtraction; check = counting (rank by how many are smaller, or stepping along the line).
import { rat, list } from '../lib/answers.js';

const N = 'INT-8.02';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const abs = Math.abs;
const mn = (x) => (x < 0 ? `−${-x}` : `${x}`); // display with a real minus sign
const asList = (xs) => xs.map(mn).join(', ');
const key = (v) => JSON.stringify(v);

// ---- why-line helpers: every number here is read off the question's own numbers ----
// s1: the line itself, drawn to cover the numbers used (0 sits between numbers of both signs).
const spanWhy = (...vals) => {
  const lo = Math.min(...vals), hi = Math.max(...vals);
  if (hi < 0) return `You drew the line with 0 and the numbers to its left: ${mn(lo)} and ${mn(hi)}.`;
  if (lo > 0) return `You drew the line with 0 and the numbers to its right: ${mn(lo)} and ${mn(hi)}.`;
  return `You drew the line from ${mn(lo)} to ${mn(hi)} with 0 in the middle.`;
};
// s2: how many numbers went on each side of zero.
const sideWhy = (xs) => {
  const neg = xs.filter((x) => x < 0).length, pos = xs.filter((x) => x > 0).length, z = xs.filter((x) => x === 0).length;
  const how = (k, side) => `${k} number${k === 1 ? '' : 's'} ${side} of 0`;
  if (neg && pos) return `You placed ${how(neg, 'left')} and ${how(pos, 'right')}${z ? ', with 0 in the middle' : ''}.`;
  if (neg) return `You placed ${how(neg, 'left')} and none on the right.`;
  return `You placed ${how(pos, 'right')} and none on the left.`;
};
// s2 for a gap: two numbers on the same side of 0 mean the sizes are subtracted.
const gapSideWhy = (a, b) => {
  if (a < 0 && b > 0) return `You placed ${mn(a)} left of 0 and ${mn(b)} right of 0, so the steps add.`;
  if ((a < 0 && b < 0) || (a > 0 && b > 0)) return `You placed ${mn(a)} and ${mn(b)} on the same side of 0, so the steps subtract.`;
  return `You placed ${mn(a)} and ${mn(b)} on the line and counted between them.`;
};

// n different numbers in lo..hi with at least `negs` negatives
function numbers(rng, n, lo, hi, negs, zero = 'maybe') {
  for (let t = 0; t < 500; t++) {
    const xs = [];
    while (xs.length < n) { const x = rng.int(lo, hi); if (!xs.includes(x)) xs.push(x); }
    if (xs.filter((x) => x < 0).length < negs) continue;
    if (zero === 'no' && xs.includes(0)) continue;
    if (xs.filter((x) => x > 0).length < 1) continue;
    return xs;
  }
  throw new Error('no numbers');
}

// ---- two routes to an order ----
const sortAsc = (xs) => [...xs].sort((a, b) => a - b);
const rankAsc = (xs) => { const out = []; for (const x of xs) out[xs.filter((y) => y < x).length] = x; return out; };

// ---- wrong lists, same length as the answer ----
function wrongLists(xs, dir, order) {
  const asc = dir === 'asc';
  const ans = asc ? sortAsc(xs) : sortAsc(xs).reverse();
  const bySize = (a, b) => (asc ? abs(a) - abs(b) : abs(b) - abs(a)) || a - b;
  const negs = xs.filter((x) => x < 0), rest = xs.filter((x) => x >= 0);
  const negBySize = [...negs].sort((a, b) => (asc ? abs(a) - abs(b) : abs(b) - abs(a)));
  const make = {
    1: () => (asc ? [...negBySize, ...sortAsc(rest)] : [...sortAsc(rest).reverse(), ...negBySize]), // bigger size means bigger number
    2: () => [...xs].sort(bySize), // sorted by size, signs ignored
    3: () => [...ans].reverse(), // read the line from the wrong end
  };
  const out = [], seen = [key(ans)];
  for (const k of order) {
    const v = make[k]();
    if (seen.includes(key(v))) continue;
    seen.push(key(v));
    out.push({ value: list(...v.map((x) => rat(x))), mistake: M(k) });
    if (out.length === 3) break;
  }
  if (out.length < 2) throw new Error('too few distractors');
  return out;
}
const orderPart = (xs, dir, prompt, order, extra = {}) => {
  const asc = sortAsc(xs);
  const first = dir === 'asc' ? asc[0] : asc[asc.length - 1];
  const last = dir === 'asc' ? asc[asc.length - 1] : asc[0];
  return {
    ...extra, prompt,
    answer: list(...(dir === 'asc' ? asc : [...asc].reverse()).map((x) => rat(x))),
    check: list(...(dir === 'asc' ? rankAsc(xs) : rankAsc(xs).reverse()).map((x) => rat(x))),
    distractors: wrongLists(xs, dir, order),
    // Number-filled why lines: the number furthest left is always the smallest.
    why: {
      [S(1)]: spanWhy(...xs),
      [S(2)]: sideWhy(xs),
      [S(3)]: dir === 'asc'
        ? `You knew ${mn(asc[0])} was smallest, because it is furthest left on the line.`
        : `You knew ${mn(asc[asc.length - 1])} was greatest, because it is furthest right on the line.`,
      [S(4)]: `You put ${mn(first)} first and ${mn(last)} last, the way the question asked.`,
    },
  };
};

// ---- smallest of a list ----
function wrongSmallest(xs, order) {
  const ans = Math.min(...xs);
  const negs = xs.filter((x) => x < 0);
  const make = {
    1: () => (negs.length >= 2 ? Math.max(...negs) : null), // the negative with the smallest size
    2: () => [...xs].sort((a, b) => abs(a) - abs(b))[0], // the number with the smallest size
    3: () => Math.max(...xs), // read from the right
    4: () => (ans < 0 ? -ans : null), // dropped the minus sign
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
const smallestPart = (xs, prompt, order, extra = {}) => {
  const ans = Math.min(...xs);
  return {
    ...extra, prompt, answer: rat(ans), check: rat(xs.find((x) => xs.every((y) => y >= x))), distractors: wrongSmallest(xs, order),
    // Number-filled why lines: the smallest number sits furthest left.
    why: {
      [S(1)]: spanWhy(...xs),
      [S(2)]: sideWhy(xs),
      [S(3)]: `You picked ${mn(ans)}, the number furthest left on the line.`,
      [S(4)]: `The question asked for one number, the smallest, so you wrote ${mn(ans)}.`,
    },
  };
};

// ---- a number k steps left or right of s ----
function stepPart(s, k, dir, prompt, extra = {}) {
  const ans = dir === 'left' ? s - k : s + k;
  let p = s; for (let i = 0; i < k; i++) p += dir === 'left' ? -1 : 1;
  const cands = dir === 'left'
    ? [[s + k, 3], [abs(ans), 4]] // moved right; dropped the minus sign
    : [[-s - k, 3], [abs(s) + k, 4], [abs(ans), 4]]; // moved left; started on the wrong side; dropped the sign
  const out = [], seen = [ans];
  for (const [v, m] of cands) { if (seen.includes(v)) continue; seen.push(v); out.push({ value: rat(v), mistake: M(m) }); }
  if (out.length < 2) throw new Error('too few distractors');
  return {
    ...extra, prompt, answer: rat(ans), check: rat(p), distractors: out,
    // Number-filled why lines: steps are counted from the starting number, not from 0.
    why: {
      [S(1)]: spanWhy(s, ans),
      [S(2)]: `You started at ${mn(s)} and counted ${k} step${k === 1 ? '' : 's'}.`,
      [S(3)]: `You moved ${dir}, so the number got ${dir === 'left' ? 'smaller' : 'bigger'}: ${mn(ans)}.`,
      [S(4)]: `You wrote the one number the question asked for: ${mn(ans)}.`,
    },
  };
}

// ---- number of steps from a to b (a < b) ----
function gapPart(a, b, prompt, extra = {}) {
  let c = 0; for (let p = a; p < b; p++) c++;
  const same = (a < 0) === (b < 0);
  const wrong = same ? abs(a) + abs(b) : abs(abs(a) - abs(b));
  const out = [], seen = [b - a];
  for (const v of [wrong, abs(a), abs(b)]) { if (seen.includes(v)) continue; seen.push(v); out.push({ value: rat(v), mistake: M(5) }); }
  if (out.length < 2) throw new Error('too few distractors');
  return {
    ...extra, prompt, answer: rat(b - a), check: rat(c), distractors: out.slice(0, 3),
    // Number-filled why lines: count the gaps between the two numbers, not from 0.
    why: {
      [S(1)]: spanWhy(a, b),
      [S(2)]: gapSideWhy(a, b),
      [S(3)]: `You counted the steps from ${mn(a)} up to ${mn(b)}: ${b - a}.`,
      [S(4)]: `You wrote the number of steps on its own: ${b - a}.`,
    },
  };
}

export default {
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'thought −5 is bigger than −2 because 5 is bigger than 2', step: S(3), reveals: [N], feedback: 'Which is further left, −5 or −2? Which is colder?' },
    [M(2)]: { id: M(2), did: 'picked the number with the smallest size, ignoring signs', step: S(3), reveals: [N], feedback: 'Is any number on your line to the left of 0?' },
    [M(3)]: { id: M(3), did: 'read the line from the right and chose the largest', step: S(3), reveals: [N], feedback: 'Smallest is on the left. Which end did you read from?' },
    [M(4)]: { id: M(4), did: 'dropped the minus sign on −5 and wrote it as 5', step: S(2), reveals: ['INT-8.01'], feedback: 'Is −5 above zero or below zero? Which side does it go?' },
    [M(5)]: { id: M(5), did: 'combined the sizes the wrong way: added them when both numbers are on the same side of 0, or gave only one of the sizes', step: S(2), reveals: [N], feedback: 'Count the steps from the first number to the second, not from 0. Are they on the same side of 0?' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-greater`, band: 'easy', kind: 'plain', wording: 'Which is greater, ... or ...?',
      sample: (rng) => { const a = rng.int(1, 9); let b = rng.int(1, 9); if (b === a) b = a === 9 ? 8 : a + 1; return { a: -a, b: -b }; },
      build({ a, b }) {
        const ans = Math.max(a, b), other = Math.min(a, b);
        return {
          wording: 'Which is greater, ... or ...?',
          parts: [{
            prompt: `Which is greater, ${mn(a)} or ${mn(b)}?`,
            answer: rat(ans), check: rat([a, b].sort((x, y) => y - x)[0]),
            why: {
              [S(1)]: spanWhy(a, b),
              [S(2)]: sideWhy([a, b]),
              [S(3)]: `You knew ${mn(ans)} was greater, because it is further right on the line.`,
              [S(4)]: `The question asked for one number, the greater, so you wrote ${mn(ans)}.`,
            },
            distractors: [{ value: rat(other), mistake: M(1) }, { value: rat(abs(ans)), mistake: M(4) }],
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-order3`, band: 'easy', kind: 'plain', wording: 'Write in order of size, smallest first',
      sample: (rng) => ({ xs: numbers(rng, 3, -6, 6, 2) }),
      build({ xs }) {
        return {
          wording: 'Write in order of size, smallest first',
          parts: [orderPart(xs, 'asc', `Write ${asList(xs)} in order of size, smallest first. Type the numbers with commas between them.`, [3, 1, 2])],
        };
      },
    },
    {
      id: `${N}/t-easy-left`, band: 'easy', kind: 'plain', wording: 'Which number is ... to the left of ...?',
      sample: (rng) => { const s = rng.int(1, 4); return { s, k: s + rng.int(1, 5) }; },
      build({ s, k }) {
        return {
          wording: 'Which number is ... to the left of ...?',
          parts: [stepPart(s, k, 'left', `Which number is ${k} ${k === 1 ? 'step' : 'steps'} to the left of ${s} on the number line?`)],
        };
      },
    },
    {
      id: `${N}/t-easy-smallest`, band: 'easy', kind: 'plain', wording: 'Which is the smallest of ...?',
      sample: (rng) => ({ xs: numbers(rng, 4, -9, 9, 2) }),
      build({ xs }) {
        return {
          wording: 'Which is the smallest of ...?',
          parts: [smallestPart(xs, `Which is the smallest of ${asList(xs)}?`, [1, 2, 3, 4])],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-order5`, band: 'standard', kind: 'plain', wording: 'Arrange in ascending order',
      sample: (rng) => ({ xs: numbers(rng, 5, -10, 9, 2) }),
      build({ xs }) {
        return {
          wording: 'Arrange in ascending order',
          parts: [orderPart(xs, 'asc', `Arrange ${asList(xs)} in ascending order. Type the numbers with commas between them.`, [1, 2, 3])],
        };
      },
    },
    {
      id: `${N}/t-std-descending`, band: 'standard', kind: 'plain', wording: 'Arrange in descending order',
      sample: (rng) => ({ xs: numbers(rng, 4, -10, 9, 2) }),
      build({ xs }) {
        return {
          wording: 'Arrange in descending order',
          parts: [orderPart(xs, 'desc', `Arrange ${asList(xs)} in descending order, largest first. Type the numbers with commas between them.`, [3, 1, 2])],
        };
      },
    },
    {
      id: `${N}/t-std-right`, band: 'standard', kind: 'plain', wording: 'Which number is ... to the right of ...?',
      sample: (rng) => { const s = rng.int(2, 9); return { s, k: rng.int(1, 12) }; },
      build({ s, k }) {
        return {
          wording: 'Which number is ... to the right of ...?',
          parts: [stepPart(-s, k, 'right', `Which number is ${k} ${k === 1 ? 'step' : 'steps'} to the right of ${mn(-s)} on the number line?`)],
        };
      },
    },
    {
      id: `${N}/t-std-hotel`, band: 'standard', kind: 'word', wording: 'Which is the lowest?',
      sample: (rng) => ({ xs: numbers(rng, 5, -6, 8, 2, 'no') }),
      build({ xs }) {
        return {
          wording: 'Which is the lowest?', context: 'hotel',
          parts: [smallestPart(xs, `A hotel in Mombasa has these floors in use: ${asList(xs)}. The ground floor is 0 and floors below it have a minus sign. Which floor is the lowest?`, [3, 1, 4, 2])],
        };
      },
    },
    {
      id: `${N}/t-std-steps`, band: 'standard', kind: 'plain', wording: 'How many steps from ... to ...?',
      sample: (rng) => { const a = rng.int(2, 9), b = rng.int(2, 9); return { a: -a, b: rng.pick([-1, 1]) * b }; },
      build({ a, b }) {
        const lo = Math.min(a, b), hi = Math.max(a, b);
        return {
          wording: 'How many steps from ... to ...?',
          parts: [gapPart(lo, hi, `How many steps are there on the number line from ${mn(lo)} to ${mn(hi)}?`)],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-temperatures`, band: 'exam', kind: 'word', wording: 'Write in order, coldest first, then count the steps',
      sample: (rng) => ({ mk: rng.int(6, 12), ny: rng.int(1, 5), ke: rng.int(1, 8), mo: rng.int(18, 26) }),
      build({ mk, ny, ke, mo }) {
        const temps = [-ny, ke, -mk, mo]; // Nyahururu, Kericho, Mt Kenya, Mombasa
        const asc = sortAsc(temps);
        return {
          wording: 'Write in order, coldest first, then count the steps',
          context: 'temperatures',
          stem: `Imagine at 5 a.m. the temperatures were: Nyahururu ${mn(-ny)} °C, Kericho ${ke} °C, Mt Kenya ${mn(-mk)} °C, Mombasa ${mo} °C.`,
          parts: [
            orderPart(temps, 'asc', 'Write the temperatures in order, coldest first. Type the numbers with commas between them. Leave out the units.', [3, 1, 2], { label: '(a)', marks: 2 }),
            gapPart(asc[0], asc[1], 'How many steps on the number line are there from the coldest temperature to the next one on your list?', { label: '(b)', marks: 1 }),
            gapPart(asc[0], asc[3], 'How many steps are there from the coldest temperature to the warmest? Use your answer to (b) if it helps.', { label: '(c)', marks: 1 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-shopkeepers`, band: 'exam', kind: 'word', wording: 'Arrange the money positions, then find the gap',
      sample: (rng) => ({ x: 10 * rng.int(2, 9), y: 10 * rng.int(1, 8), z: 10 * rng.int(1, 9) }),
      build({ x, y, z }) {
        const ps = [-x, y, -z];
        if (x === z) throw new Error('same');
        const asc = sortAsc(ps);
        return {
          wording: 'Arrange the money positions, then find the gap',
          context: 'shopkeepers',
          stem: `The money positions of three shopkeepers, in KSh, are: Mary ${mn(-x)}, David ${y}, Grace ${mn(-z)}. A minus sign means the shopkeeper owes money.`,
          parts: [
            orderPart(ps, 'asc', 'Write the money positions in order, lowest first. Type the numbers with commas between them. Leave out the units.', [3, 1, 2], { label: '(a)', marks: 2 }),
            gapPart(asc[0], asc[2], 'How many shillings more does the shopkeeper with the highest position have than the one with the lowest? Use your list in (a).', { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-sea`, band: 'exam', kind: 'word', wording: 'Arrange from highest to lowest, then find the distance',
      sample: (rng) => ({ d: rng.int(8, 15), b: rng.int(5, 12), f: rng.int(2, 6) }),
      build({ d, b, f }) {
        const hs = [-d, b, -f, 0]; // diver, bird, fish, boat
        const desc = sortAsc(hs).reverse();
        return {
          wording: 'Arrange from highest to lowest, then find the distance',
          context: 'sea',
          stem: `Sea level is 0 m. A diver is at ${mn(-d)} m, a bird is at ${b} m, a fish is at ${mn(-f)} m and a boat is at 0 m.`,
          parts: [
            orderPart(hs, 'desc', 'Write the heights in order, highest first. Type the numbers with commas between them. Leave out the units.', [3, 1, 2], { label: '(a)', marks: 2 }),
            gapPart(desc[3], desc[0], 'How many metres is it from the lowest of them to the highest? Use your list in (a).', { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-six`, band: 'exam', kind: 'plain', wording: 'Write in order, then use your list',
      sample: (rng) => ({ xs: numbers(rng, 6, -10, 9, 3) }),
      build({ xs }) {
        const lowest = Math.min(...xs);
        const ans = lowest + 3;
        let p = lowest; for (let i = 0; i < 3; i++) p += 1;
        const out = [], seen = [ans];
        for (const [v, m] of [[lowest - 3, 3], [abs(lowest) + 3, 4]]) { if (!seen.includes(v)) { seen.push(v); out.push({ value: rat(v), mistake: M(m) }); } }
        return {
          wording: 'Write in order, then use your list',
          parts: [
            orderPart(xs, 'asc', `Write ${asList(xs)} in order of size, smallest first. Type the numbers with commas between them.`, [1, 2, 3], { label: '(a)', marks: 2 }),
            { label: '(b)', marks: 1, prompt: 'Write the number that is 3 steps to the right of the smallest number in your list.', answer: rat(ans), check: rat(p), distractors: out,
              // Number-filled why lines: the steps are counted from the smallest number, and right means bigger.
              why: {
                [S(1)]: spanWhy(lowest, ans),
                [S(2)]: `You started at the smallest number, ${mn(lowest)}, and counted 3 steps.`,
                [S(3)]: `You moved right from ${mn(lowest)}, so the number got bigger: ${mn(ans)}.`,
                [S(4)]: `You wrote the one number the question asked for: ${mn(ans)}.`,
              },
            },
          ],
        };
      },
    },
  ],
};
