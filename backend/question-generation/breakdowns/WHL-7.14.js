// "Show me" for WHL-7.14: highest common factor. Break into primes, keep the shared ones, lowest count.
import { num, mark, asks, key, check, work, notes, list, yn, build, primeRows, abbreviate } from './whl-lib.js';

const NOTES = { 1: 'For the highest common factor, take the fewer copies.', 2: 'Do not multiply the numbers themselves.', 3: 'Use the fewer copies of each shared prime.', 4: 'Look for every prime that both have.', 5: 'Do not stop at one shared prime.' };

const factors = (n) => { const out = []; for (let p = 2, m = n; m > 1;) { if (m % p) p++; else { out.push(p); m /= p; } } return out; };
const times = (p, k) => Array(k).fill(p);
const countIn = (n, p) => factors(n).filter((x) => x === p).length;
const shared = (xs) => [...new Set(factors(xs[0]))].filter((p) => xs.every((x) => countIn(x, p))).map((p) => ({ p, k: Math.min(...xs.map((x) => countIn(x, p))) }));
const kept = (xs) => shared(xs).flatMap(({ p, k }) => times(p, k));
const gcdOf = (xs) => kept(xs).reduce((a, b) => a * b, 1);
const form = (xs) => shared(xs).map(({ p, k }) => (k > 1 ? `${p}^${k}` : `${p}`)).join(' × ');
const long = (n) => factors(n).join(' × ');
const named = (ps) => (ps.length > 1 ? list(ps) : `Only ${ps[0]}`);

const define = (served, then = 'Break each number into primes to find it.') => work('What the highest common factor means.', { lines: ['The biggest number that divides them all'] }, then, { step: 0, ...notes(served, NOTES) });
const primes = (xs, served) => xs.map((x, i) => work(`Break ${num(x)} into primes.`, { lines: [`${long(x)} = ${num(x)}`] }, i ? 'Do the same for this number.' : 'Divide by small primes until one is left.', { step: 0, ...notes(served, NOTES) }));

function sharedScreens(xs, served) {
  const ps = shared(xs).map((x) => x.p);
  const all = [...new Set(xs.flatMap(factors))].sort((a, b) => a - b);
  const wrong = [all, [ps[0]], [...ps, [2, 3, 5, 7, 11].find((p) => !ps.includes(p))].sort((a, b) => a - b)].map(named).filter((o) => o !== named(ps));
  return [
    check('Which primes are in every number?', [named(ps), ...[...new Set(wrong)].slice(0, 2)], named(ps), 'Yes. Every number has them.', 'A shared prime must be in each line.', { step: 1, ...notes(served, NOTES) }),
  ];
}
// Keep the fewest copies of each shared prime.
function keep(xs, served) {
  const differ = shared(xs).some(({ p }) => new Set(xs.map((x) => countIn(x, p))).size > 1);
  return [
    ...sharedScreens(xs, served),
    ...(differ ? [check('The counts differ. Which do you keep?', ['The fewest copies', 'The most copies', 'All copies added'], 'The fewest copies', 'Yes. Each number must hold them.', 'Every number must be able to give them.', { step: 2, draw: primeRows(xs), ...notes(served, NOTES) })] : []),
    ...(shared(xs).every((g) => g.k === 1) ? [] : [work('Keep the shared primes, fewest copies.', { lines: shared(xs).map(({ p, k }) => `${times(p, k).join(' × ')}${k > 1 ? ` = ${p ** k}` : ''}`) }, 'One line for each shared prime.', { step: 2, ...notes(served, NOTES) })]),
  ];
}
const multiply = (xs, served, last = true) => work('Multiply the primes you kept.', { lines: [last ? `${kept(xs).join(' × ')} = [${num(gcdOf(xs))}]` : `${kept(xs).join(' × ')} = ${num(gcdOf(xs))}`] }, 'This is the highest common factor.', { step: 3, ...(last ? { ans: String(gcdOf(xs)) } : {}), ...notes(served, NOTES) });

const numsMark = (xs, shown) => {
  const t = [list(xs), xs.length === 2 ? new RegExp(`${num(xs[0])} (cm )?[a-z ]*?(and|by) ${num(xs[1])}( cm| [a-z]+)?`).exec(shown)?.[0] : null].find((x) => x && shown.includes(x));
  return mark('n', t, 'g', 'Tap the numbers.', `Work with ${list(xs)}.`, { last: true });
};
// The short question reads as words: "highest common factor of 12 and 18".
const joining = (phrase) => (/^highest common factor/.test(phrase) || phrase === 'GCD' ? ' of ' : /^lowest power/.test(phrase) ? ' in ' : ': ');
const frame = (xs, part, shown, phrase, say, extra, s, line, sub) => {
  const n = numsMark(xs, shown);
  return build({
    part, shown,
    marks: [n, asks(phrase, say), ...extra],
    short: [key('asked', phrase, 'u'), joining(phrase), key('n', n.t, 'g'), ...extra.flatMap((m) => [', ', key(m.k, m.t, 'g')]), '.'],
    s, lines: [line], sub,
  });
};

function whole(xs, part, shown, phrase) {
  const g = gcdOf(xs);
  return frame(xs, part, shown, phrase, 'The biggest number that divides them all.', [],
    [define(part), ...primes(xs, part), ...keep(xs, part), multiply(xs, part)], `[${num(g)}]`, `The highest common factor is ${num(g)}.`);
}
function inForm(xs, part, shown) {
  const answer = form(xs);
  const s = [define(part), ...primes(xs, part), ...keep(xs, part),
    shared(xs).every((x) => x.k === 1)
      ? work('No prime repeats, so just join them.', { lines: [`[${answer}]`] }, 'So no powers are needed.', { step: 3, ans: answer, ...notes(part, NOTES) })
      : work('Join the kept primes in index form.', { lines: [`${kept(xs).join(' × ')} = [${answer}]`] }, 'A small raised number counts the copies.', { step: 3, ans: answer, ...notes(part, NOTES) })];
  return frame(xs, part, shown, /(GCD|highest common factor)[^?.]*?as a product of prime factors/.exec(shown)[0].match(/product of prime factors/)[0], 'Only the shared primes, multiplied.', [mark('f', 'index form', 'g', 'Tap how to write it.', 'Repeats become powers.')], s, `[${answer}]`, `It is ${answer}.`);
}
function divisor(xs, part, shown) {
  const [a, b] = xs;
  const s = [
    define(part, 'Look at the smaller number first.'),
    check(`Does ${a} divide itself exactly?`, ['Yes', 'No'], 'Yes', 'Yes. Every number divides itself.', 'Share it into one group of itself.', { step: 0, only: 1 }),
    work(`Check that ${a} goes into ${b}.`, { lines: [`${a} × ${b / a} = ${b}`] }, `So ${a} divides both numbers.`, { step: 1, ...notes(part, NOTES) }),
    check(`Can a factor of ${a} be above ${a}?`, ['No', 'Yes'], 'No', `No. Nothing above ${a} divides it.`, 'A factor is never bigger than its number.', { step: 2, ...notes(part, NOTES) }),
    work('Take the biggest shared factor.', { lines: [`[${a}]`] }, 'The smaller number is the answer.', { step: 3, ans: String(a), ...notes(part, NOTES) }),
  ];
  return frame(xs, part, shown, /highest common factor \(GCD\)/.exec(shown)[0], 'The biggest number that divides both.', [], s, `[${a}]`, `The highest common factor is ${a}.`);
}
function lowest(xs, part, shown, p) {
  const low = Math.min(...xs.map((x) => countIn(x, p)));
  const word = { 2: 'twos', 3: 'threes', 5: 'fives', 7: 'sevens' }[p];
  const s = [
    ...primes(xs, part),
    work(`Count the ${word} in each number.`, { lines: xs.map((x) => `${times(p, countIn(x, p)).join(' × ')} = ${p}^${countIn(x, p)}`) }, `The raised number counts the ${word}.`, { step: 1, ...notes(part, NOTES) }),
    check('Which power is the lowest?', [`The one with fewer ${word}`, `The one with more ${word}`], `The one with fewer ${word}`, `Yes. Fewer ${word}, lower power.`, 'Lowest means the smaller raised number.', { step: 2, ...notes(part, NOTES) }),
    work('Write the lowest power.', { lines: [`[${low}]`] }, 'Only the raised number is wanted.', { step: 2, ans: String(low), ...notes(part, NOTES) }),
  ];
  return frame(xs, part, shown, `lowest power of ${p}`, `The fewer count of ${word}.`, [], s, `[${low}]`, `The lowest power of ${p} is ${low}.`);
}
function each(xs, who, part, shown) {
  const g = gcdOf(xs), q = xs[0] / g;
  const s = [define(part), ...primes(xs, part), ...keep(xs, part), multiply(xs, part, false),
    check('How do you find the tomatoes per basket?', ['Share the tomatoes between the baskets', 'Multiply tomatoes by baskets'], 'Share the tomatoes between the baskets', 'Yes. Each basket gets an equal share.', 'The tomatoes are split, not grown.', { step: 3, ...notes(part, NOTES) }),
    work('Share the tomatoes out.', { lines: [`${xs[0]} ÷ ${g} = [${q}]`] }, 'That is one basket.', { step: 3, ans: String(q), ...notes(part, NOTES) })];
  return frame(xs, part, shown, 'How many tomatoes go into each basket', 'One basket holds an equal share.', [], s, `${xs[0]} ÷ ${g} = [${q}]`, `Each basket has ${q} tomatoes.`);
}
function tiles(xs, part, shown) {
  const g = gcdOf(xs), [a, b] = xs.map((x) => x / g);
  const s = [define(part), ...primes(xs, part), ...keep(xs, part), multiply(xs, part, false),
    work('Fit tiles along each side.', { lines: [`${xs[0]} ÷ ${g} = ${a}`, `${xs[1]} ÷ ${g} = ${b}`] }, 'The tile side is the highest common factor.', { step: 3, ...notes(part, NOTES) }),
    check('How do you count all the tiles?', ['Rows times tiles in a row', 'Add the two sides'], 'Rows times tiles in a row', 'Yes. Rows times tiles in a row.', 'Picture rows of tiles on the floor.', { step: 3 }),
    work('Multiply the tiles on each side.', { lines: [`${a} × ${b} = [${a * b}]`] }, 'Rows times tiles in each row.', { step: 3, ans: String(a * b), ...notes(part, NOTES) })];
  return frame(xs, part, shown, 'how many tiles cover the floor', 'Count every tile.', [], s, `${a} × ${b} = [${a * b}]`, `${a * b} tiles cover the floor.`);
}

function recipe({ template, params, part, index: i, text }) {
  const id = template.id.split('/t-')[1].split('#')[0];
  const { xs, name, p = 2 } = params;
  const asked = /highest common factor \(GCD\)|highest common factor/.exec(text)?.[0];
  if (id === 'easy-divisor') return divisor(xs, part, text);
  if (id === 'easy-gcd' || id === 'std-three' || id === 'std-gcd' || id === 'std-word-ribbon') return whole(xs, part, text, asked);
  if (id === 'easy-lowest' || id === 'std-lowest' || (id === 'exam-lowest-gcd' && !i)) return lowest(xs, part, text, p);
  if (id === 'easy-primes' || id === 'std-primes' || (id === 'exam-primes-gcd' && !i)) return inForm(xs, part, text);
  if (id === 'exam-word-baskets') return i ? each(xs, name, part, text) : whole(xs, part, text, asked);
  if (id === 'exam-word-tiles') return i ? tiles(xs, part, text) : whole(xs, part, text, asked);
  if (id === 'exam-primes-gcd') return whole(xs, part, text, text.includes('GCD of') ? 'GCD' : asked);
  if (id === 'exam-lowest-gcd') return whole(xs, part, text, asked);
  return null;
}

export default {
  nodeId: 'WHL-7.14',
  steps: ['Break into primes', 'Find shared primes', 'Choose the copies', 'Multiply them'],
  example: abbreviate(whole([12, 18], { answer: '6', distractors: [] }, 'Write the highest common factor of 12 and 18.', 'highest common factor')),
  build: (args) => abbreviate((recipe)(args)),
};
