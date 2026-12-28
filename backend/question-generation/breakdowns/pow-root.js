// Shared by the square-root recipes: how a whole-number square root is found. The checker must not import this.
import { num, check, work, mineFor, times } from './pow-lib.js';

export const factors = (n) => { const out = []; for (let p = 2, m = n; m > 1;) { if (m % p) p++; else { out.push(p); m /= p; } } return out; };

export const rootSlips = (n, r) => ({
  1: `Halving is not a root. What times itself gives ${num(n)}?`,
  2: `√ goes backwards. Do not multiply ${num(n)} by itself.`,
  4: `Square your answer. It must give ${num(n)} back.`,
  5: 'That goes round the square. You want one side.',
  6: `${num(n)} is the area. A side is its square root.`,
});

export const MEANING = (n) => [
  work('What the root sign asks.', { lines: ['√ undoes squaring', 'Find one number that makes it, times itself'] }, 'The same number is used twice.', { step: 0 }),
  check(`What does √${n} ask?`, [`Which number × itself makes ${num(n)}?`, `What is half of ${num(n)}?`, `What is ${num(n)} × ${num(n)}?`], `Which number × itself makes ${num(n)}?`,
    'Yes. It goes backwards from a square.', 'A root asks what was squared.', { step: 0 }),
];

// At most five divisions on one screen, or the card scrolls on a tablet.
const chunks = (lines) => {
  const size = Math.ceil(lines.length / Math.ceil(lines.length / 5));
  return Array.from({ length: Math.ceil(lines.length / size) }, (_, i) => lines.slice(i * size, (i + 1) * size));
};

/** The steps that find √n = r, ending on the answer (`final` false when more screens follow). */
export function findRoot(n, r, part, { final = true, notes = rootSlips(n, r), answer = String(r) } = {}) {
  const ps = factors(r);
  const ans = final ? { ans: answer } : {};
  const checkBack = (extra = {}) => work('Check: square your answer.', { lines: final ? [...times(r, r), `√${num(n)} = [${r}]`] : times(r, r, true) }, final ? `It gives ${num(n)} back, so ${r} is right.` : `It gives ${num(n)} back, so √${num(n)} = ${r}.`, { step: 3, ...ans, ...mineFor(part, notes), ...extra });
  if (r <= 12) {
    const near = [r - 1, r, r + 1];
    return [
      check(`Which number times itself makes ${num(n)}?`, near.map(String), String(r), `${r}. It is in your times table.`,
        `Try each one times itself. Which gives ${num(n)}?`, { step: 1, is: `${n} ÷ ${r}`, draw: { lines: [`□ × □ makes ${num(n)}`] }, ...mineFor(part, notes) }),
      checkBack(),
    ];
  }
  if (ps.length > 1 && Math.max(...ps) <= 11) {
    const lines = [];
    let m = n;
    for (const p of ps.flatMap((x) => [x, x]).sort((a, b) => a - b)) { lines.push(`${num(m)} ÷ ${p} = ${num(m / p)}`); m /= p; }
    const pairs = ps.map((p) => `(${p} × ${p})`).join(' × ');
    return [
      ...chunks(lines).map((some, i, all) => work(i ? 'Carry on dividing.' : `Split ${num(n)} into small primes.`, { lines: some }, i === all.length - 1 ? 'Now only 1 is left.' : 'Divide until only 1 is left.', { step: 1 })),
      work('Put the same primes in pairs.', { lines: [`${num(n)} = ${pairs}`] }, 'Each pair is one number twice.', { step: 1, ...mineFor(part, notes) }),
      check('How many from each pair do you take?', ['One', 'Both'], 'One', 'One. The other one is its twin.', 'The root is used only once here.', { step: 2 }),
      work('Multiply the ones you took.', { lines: [`${ps.join(' × ')} = ${r}`] }, 'One from every pair.', { step: 2, ...mineFor(part, { ...notes, 3: 'Take one from every pair, then multiply them all.' }) }),
      checkBack(),
    ];
  }
  // A large prime inside: close in with tens, then use the last digit.
  const t = Math.floor(r / 10) * 10;
  const end = n % 10;
  const others = [r - 2, r - 1, r + 1, r + 2, r - 3, r + 3].filter((x) => x > t && x < t + 10 && (x * x) % 10 !== end).slice(0, 2);
  return [
    work('Big primes are hard. Use the last digit.', { lines: [`Last digit of ${num(n)}: ${end}`] }, 'The root times itself must end the same way.', { step: 1 }),
    check(`Which one, squared, ends in ${end}?`, [r, ...others].sort((a, b) => a - b).map(String), String(r), `${r}. Its last digit times itself ends in ${end}.`,
      'Multiply only the last digit by itself.', { step: 1, is: `${n} ÷ ${r}`, draw: { lines: [`□ × □ makes ${num(n)}`] }, ...mineFor(part, notes) }),
    checkBack(),
  ];
}

/** Divide by the smallest prime until 1 is left, then write the powers. */
export function indexForm(n, part, { answer, notes, step }) {
  const ps = factors(n);
  const groups = [...new Set(ps)].map((p) => ({ p, k: ps.filter((x) => x === p).length }));
  const s = [];
  let m = n;
  for (const { p, k } of groups) {
    const lines = [];
    for (let j = 0; j < k; j++) { lines.push(`${num(m)} ÷ ${p} = ${num(m / p)}`); m /= p; }
    const end = m === 1 ? 'You reached one, so stop.' : `${p} does not go in again.`;
    chunks(lines).forEach((part_, i, all) => s.push(work(i ? `Keep dividing by ${p}.` : `Divide by ${p} while it goes.`, { lines: part_ }, i === all.length - 1 ? end : `${p} still goes in.`, { step, ...mineFor(part, notes) })));
  }
  const { p, k } = groups.find((g) => g.k > 1);
  s.push(check(`How many times did you divide by ${p}?`, ['two', 'four', 'six', 'eight'].includes(WORDS[k]) ? ['two', 'four', 'six', 'eight'] : [WORDS[k - 1], WORDS[k], WORDS[k + 1]], WORDS[k],
    `${WORDS[k]}. That is its small number.`.replace(/^./, (c) => c.toUpperCase()), `Count the lines that divide by ${p}.`, { step }));
  s.push(work('Write each prime once, with its power.', { lines: [`${num(n)} = [${answer}]`] }, 'The small number counts the copies.', { step, ans: answer, ...mineFor(part, notes) }));
  return { s, groups };
}
export const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen'];
