// Small helpers shared by the whole-number "Show me" recipes. The checker must not import this.
import { mark, asks, key, check, work, finish, num, mineFor } from './lib.js';

export { mark, asks, key, check, work, num, mineFor };
export const list = (xs) => (xs.length < 2 ? xs.map(num).join('') : `${xs.slice(0, -1).map(num).join(', ')} and ${num(xs.at(-1))}`);
export const digits = (n) => String(n).split('').map(Number);
export const digitLine = (n) => `Digits of ${num(n)}: ${digits(n).join(', ')}`;
export const yn = (ins, yes, ok, no, extra = {}) => check(ins, ['Yes', 'No'], yes ? 'Yes' : 'No', ok, no, extra);
// The mistake numbers of a served question's wrong answers that have a line to say.
export const notes = (served, lines) => mineFor(served, lines);
// The breakdown: `shown` is the question, `marks` its tap phrases, `short` the essentials for a long one.
export const build = ({ part, shown, marks, short, s, lines, sub }) => finish({ part, shown, marks, short: short ?? [shown.slice(0, 90)], s, lines, sub });

// ---------- factors and multiples (WHL-7.15 and 7.16) ----------
export const factors = (n) => { const out = []; for (let p = 2, m = n; m > 1;) { if (m % p) p++; else { out.push(p); m /= p; } } return out; };
export const copies = (p, k) => Array(k).fill(p);
export const countIn = (n, p) => factors(n).filter((x) => x === p).length;
export const long = (n) => factors(n).join(' × ');
export const powers = (gs) => gs.map(({ p, k }) => (k > 1 ? `${p}^${k}` : `${p}`)).join(' × ');
export const groupsOf = (n) => [...new Set(factors(n))].map((p) => ({ p, k: countIn(n, p) }));
// The primes to keep: the shared ones with the fewest copies (hcf), or every one with the most copies (lcm).
export const chosen = (kind, xs) => [...new Set(xs.flatMap(factors))].sort((a, b) => a - b)
  .map((p) => ({ p, k: (kind === 'lcm' ? Math.max : Math.min)(...xs.map((x) => countIn(x, p))) })).filter((g) => g.k);
export const valueOf = (kind, xs) => chosen(kind, xs).reduce((v, { p, k }) => v * p ** k, 1);
export const primeRows = (xs) => ({ lines: xs.map((x) => `${long(x)} = ${num(x)}`) });
export const primeLines = (xs, served, mistakes, step) => xs.map((x, i) => work(`Break ${num(x)} into primes.`, { lines: [`${long(x)} = ${num(x)}`] },
  i ? 'Do the same for this number.' : 'Divide by small primes until one is left.', { step, ...notes(served, mistakes) }));
// Primes of each number, which to keep, how many copies, then multiply. `at` gives the four step numbers.
export function solve(kind, xs, served, mistakes, { at = [0, 1, 2, 3], last = true, end = true } = {}) {
  const lcm = kind === 'lcm';
  const gs = chosen(kind, xs);
  const value = valueOf(kind, xs);
  const some = [...new Set(xs.flatMap(factors))];
  const differ = some.some((p) => new Set(xs.map((x) => countIn(x, p)).filter((k) => lcm ? k : true)).size > 1);
  const which = lcm ? 'Every prime in any number' : 'Only primes that all numbers have';
  const count = lcm ? 'The most copies' : 'The fewest copies';
  const s = [
    work(lcm ? 'What the lowest common multiple means.' : 'What the highest common factor means.',
      { lines: [lcm ? 'The smallest number that they all go into' : 'The biggest number that divides them all'] },
      'Break each number into primes to find it.', { step: at[0], ...notes(served, mistakes) }),
    ...primeLines(xs, served, mistakes, at[0]),
    check('Which primes do you take?', ['Every prime in any number', 'Only primes that all numbers have'], which,
      lcm ? 'Yes. Each number must fit inside it.' : 'Yes. It must divide every number.',
      lcm ? 'Each number must go into the answer.' : 'The answer must divide every number.', { step: at[1], draw: primeRows(xs), ...notes(served, mistakes) }),
    ...(differ ? [check('The counts differ. Which do you keep?', ['The fewest copies', 'The most copies', 'All copies added'], count, lcm ? 'Yes. That fits every number.' : 'Yes. Every number can give them.',
      lcm ? 'The answer must hold each number.' : 'Every number must be able to give them.', { step: at[2], draw: primeRows(xs), ...notes(served, mistakes) })] : []),
    ...(gs.every((g) => g.k === 1) ? [] : [work(`Keep ${lcm ? 'each prime, most copies' : 'the shared primes, fewest copies'}.`,
      { lines: gs.map(({ p, k }) => copies(p, k).join(' × ')) }, 'One line for each prime.', { step: at[2], ...notes(served, mistakes) })]),
    work('Multiply the primes you kept.', { lines: [`${gs.flatMap(({ p, k }) => copies(p, k)).join(' × ')} = ${end ? `[${num(value)}]` : num(value)}`] },
      lcm ? 'This is the lowest common multiple.' : 'This is the highest common factor.', { step: at[3], ...(last ? { ans: String(value) } : {}), ...notes(served, mistakes) }),
  ];
  return { s, value };
}

// Screens say GCD and LCM, as the lesson does. The full name is given once, the first time, unless the
// question itself already gave it. The question's own words are never touched.
const SHORT_NAMES = [['highest common factor', 'GCD'], ['lowest common multiple', 'LCM']];
export function abbreviate(bd) {
  if (!bd) return bd;
  const asked = JSON.stringify(bd.text).toLowerCase();
  const said = new Set(SHORT_NAMES.filter(([full]) => asked.includes(full)).map(([full]) => full));
  const say = (str) => SHORT_NAMES.reduce((out, [full, tag]) => out.replace(new RegExp(`${full}( \\(${tag}\\))?`, 'gi'), (hit, tagged) => {
    if (said.has(full)) return tag;
    said.add(full);
    return `${tagged ? hit.slice(0, -tagged.length) : hit} (${tag})`;
  }), str);
  const walk = (x) => (typeof x === 'string' ? say(x) : Array.isArray(x) ? x.map(walk)
    : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([key, y]) => [key, key === 'k' || key === 't' ? y : walk(y)])) : x);
  bd.s = walk(bd.s);
  bd.done = walk(bd.done);
  return bd;
}
