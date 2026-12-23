// "Show me" for WHL-7.13: prime factors. Divide by the smallest prime until 1 is left.
import { num, mark, asks, key, check, work, notes, yn, build } from './whl-lib.js';

const NOTES = { 1: 'Do not stop at one split. Keep dividing.', 2: 'A factor that splits is not a prime.', 3: 'Keep every prime, even the repeats.', 4: 'Try two first, then go up.', 5: 'Factors are multiplied, not added.' };

const factors = (n) => { const out = []; for (let p = 2, m = n; m > 1;) { if (m % p) p++; else { out.push(p); m /= p; } } return out; };
const groups = (n) => [...new Set(factors(n))].map((p) => ({ p, k: factors(n).filter((x) => x === p).length }));
const form = (n) => groups(n).map(({ p, k }) => (k > 1 ? `${p}^${k}` : `${p}`)).join(' × ');
const long = (n) => factors(n).join(' × ');

// The divisions, one screen for each prime.
function divide(n, served, ask = true) {
  const s = [];
  let m = n;
  groups(n).forEach(({ p, k }, i) => {
    const lines = [];
    for (let j = 0; j < k; j++) { lines.push(`${num(m)} ÷ ${p} = ${num(m / p)}`); m /= p; }
    s.push(work(`Divide by ${p} while it goes exactly.`, { lines }, m === 1 ? 'You reached one, so stop.' : `${p} does not go in again.`, { step: i ? 1 : 0, ...notes(served, NOTES) }));
    if (!i && ask && m > 1) {
      const prime = factors(m).length === 1;
      s.push(yn(`Is ${num(m)} a prime number?`, prime, prime ? 'Yes. It divides only by itself and one.' : 'No. It still splits, so keep going.', 'Try small primes on it.', { step: 2, draw: { lines: [num(m)] }, ...notes(served, NOTES) }));
    }
  });
  return s;
}
const first = (n, served) => yn(`Is ${num(n)} an even number?`, n % 2 === 0, n % 2 ? 'No. It is odd, so try three next.' : 'Yes. It is even, so two goes in.', 'Look at the last digit.', { step: 0, only: 1, draw: { lines: [num(n)] }, ...notes(served, NOTES) });

// Put the primes in index form.
function index(n, served) {
  const g = groups(n).find((x) => x.k > 1);
  const s = [];
  if (g) {
    const { p, k } = g;
    const right = `${p}^${k}`;
    const opts = p === k ? [right, `${p}^1`, `${p}^4`] : [right, `${k}^${p}`, `${p} × ${k}`];
    s.push(check('How do you write these copies shortly?', opts, right, `${right}. ${p} is used ${k} times.`, 'The small raised number counts the copies.', { step: 3, draw: { lines: [Array(k).fill(p).join(' × ')] } }));
    s.push(work('Write each prime once, with its power.', { lines: [`${long(n)} = [${form(n)}]`] }, 'The power counts how often it appears.', { step: 3, ans: form(n), ...notes(served, NOTES) }));
  } else {
    s.push(work('No prime repeats here.', { lines: [`[${form(n)}]`] }, 'So no powers are needed.', { step: 3, ...notes(served, NOTES) }));
  }
  return s;
}

const numMark = (n) => mark('n', num(n), 'g', 'Tap the number.', `The number is ${num(n)}.`, { last: true });
const lead = (part, text) => `${part.earlier.map((e) => e.prompt.replace(/^([a-h]) /, '($1) ')).join(' ')} ${text}`;

function factorise(n, part, shown) {
  const phrase = /product of prime factors/.exec(shown)[0];
  return build({
    part, shown,
    marks: [numMark(n), asks(phrase, 'Primes multiplied together.'), mark('f', 'index form', 'g', 'Tap how to write it.', 'Repeats become powers.')],
    short: ['Write ', key('n', num(n), 'g'), ' as a ', key('asked', phrase, 'u'), ' in ', key('f', 'index form', 'g'), '.'],
    s: [first(n, part), ...divide(n, part), ...index(n, part)], lines: [`[${form(n)}]`], sub: `${num(n)} is ${form(n)}.`,
  });
}

function count(n, part, shown, hence) {
  const c = factors(n).length;
  const s = [
    ...(hence ? divide(n, part, false) : [first(n, part), ...divide(n, part)]),
    check('Which primes do you count?', ['Every one, repeats too', 'Only the different ones'], 'Every one, repeats too', 'Yes. Each copy counts.', 'Read the question about repeats.', { step: 3, ...notes(part, NOTES) }),
    work('List every prime you divided by.', { lines: [long(n)] }, 'One prime for each division.', { step: 3 }),
    work('Count the primes in that list.', { lines: [`Primes in ${long(n)}: ${c}`, `[${c}]`] }, 'Each copy counts once.', { step: 3, ans: String(c), ...notes(part, NOTES) }),
  ];
  const phrase = /[Hh]ow many primes/.exec(shown)[0];
  return build({
    part, shown,
    marks: [...(hence ? [] : [numMark(n)]), asks(phrase, 'Count the primes.'), mark('r', 'Count repeats too', 'g', 'Tap the rule for copies.', 'Every copy counts.')],
    short: [key('asked', phrase, 'u'), ` are in ${num(n)}? `, key('r', 'Count repeats too', 'g'), '.'],
    s, lines: [`[${c}]`], sub: `There are ${c} primes.`,
  });
}

function biggest(n, part, shown, hence) {
  const top = groups(n).at(-1).p;
  const s = [
    ...(hence ? divide(n, part, false) : [first(n, part), ...divide(n, part)]),
    check('Which one do you write?', ['The biggest prime', 'The smallest prime', 'All of the primes'], 'The biggest prime', 'Yes. Only the biggest one.', 'Read which one the question wants.', { step: 2, ...notes(part, NOTES) }),
    work('Take the biggest prime.', { lines: [`[${top}]`] }, 'It is a factor and it is prime.', { step: 2, ans: String(top), ...notes(part, NOTES) }),
  ];
  const phrase = /biggest prime factor/.exec(shown)[0];
  return build({
    part, shown,
    marks: [...(hence ? [] : [numMark(n)]), asks(phrase, 'The largest prime that divides it.')],
    short: ['Write the ', key('asked', phrase, 'u'), ` of ${num(n)}.`],
    s, lines: [`[${top}]`], sub: `The biggest prime factor is ${top}.`,
  });
}

// Multiply the factors back.
function back(n, part, shown, hence) {
  const g = groups(n);
  const pow = g.find((x) => x.k > 1);
  const s = [];
  if (hence) s.push(...divide(n, part, false), work('That is what part (a) asked for.', { lines: [`${long(n)} = ${form(n)}`] }, 'Now go back the other way.', { step: 3 }));
  s.push(check('What joins the factors?', ['Multiply them', 'Add them'], 'Multiply them', 'Yes. Prime factors are multiplied.', 'Look at the sign between them.', { step: 3, ...notes(part, NOTES) }));
  if (pow) {
    const { p, k } = pow;
    const right = Array(k).fill(p).join(' × ');
    s.push(check(`What does ${p}^${k} mean?`, [right, `${p} × ${k}`, Array(p === k ? k + 1 : p).fill(k).join(' × ')], right, `${right}. ${k} copies of ${p}.`, 'The raised number counts the copies.', { step: 3, only: 1 }));
    s.push(work('Work out each power.', { lines: g.filter((x) => x.k > 1).map((x) => `${Array(x.k).fill(x.p).join(' × ')} = ${x.p ** x.k}`) }, 'Do the powers first.', { step: 3 }));
  }
  const vals = g.map((x) => x.p ** x.k);
  const lines = [];
  let t = vals[0];
  for (const v of vals.slice(1)) { lines.push(`${num(t)} × ${v} = ${num(t * v)}`); t *= v; }
  lines[lines.length - 1] = lines.at(-1).replace(/= ([\d,]+)$/, '= [$1]');
  s.push(work('Multiply from the left.', { lines }, 'One factor at a time.', { step: 3, ans: String(n), ...notes(part, NOTES) }));
  const phrase = /What number (do they get|does it make)/.exec(shown)[0];
  const how = /Multiply the factors back|Multiply your answer to part \(a\) back out/.exec(shown)[0];
  return build({
    part, shown,
    marks: [mark('h', how, 'g', 'Tap what you must do.', 'Go from primes back to one number.'), asks(phrase, 'The single number.')],
    short: hence ? [key('h', how, 'g'), '. ', key('asked', phrase, 'u'), '?'] : [`${form(n)}: `, key('h', how, 'g'), '. ', key('asked', phrase, 'u'), '?'],
    s, lines: lines.slice(-1), sub: `The number is ${num(n)}.`,
  });
}

function recipe({ template, params, part, index: i, text }) {
  const id = template.id.split('/t-')[1].split('#')[0];
  const { n } = params;
  if (id === 'easy-count' || id === 'std-count') return count(n, part, text);
  if (id === 'easy-back') return back(n, part, text);
  if (['easy-factor-odd', 'easy-factor', 'std-factor-big', 'std-factor', 'std-word-oranges'].includes(id)) return factorise(n, part, text);
  if (id === 'std-biggest') return biggest(n, part, text);
  if (id === 'exam-word-code') return i ? biggest(n, part, text, true) : factorise(n, part, text);
  if (id.startsWith('exam-') && !i) return factorise(n, part, text);
  if (id === 'exam-factor-back') return back(n, part, lead(part, text), true);
  if (id === 'exam-factor-biggest') return biggest(n, part, lead(part, text), true);
  if (id === 'exam-factor-count') return count(n, part, lead(part, text), true);
  return null;
}

export default {
  nodeId: 'WHL-7.13',
  steps: ['Smallest prime first', 'Keep dividing', 'All prime?', 'Index form'],
  example: factorise(60, { answer: '2^2 × 3 × 5', distractors: [] }, 'Write 60 as a product of prime factors, in index form.'),
  build: recipe,
};
