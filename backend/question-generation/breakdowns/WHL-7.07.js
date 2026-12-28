// "Show me" for WHL-7.07: prime numbers. Put evens aside, try the small primes, step to the next one.
import { num, mark, asks, key, check, work, notes, yn, build } from './whl-lib.js';

const NOTES = { 1: 'It has a factor. Try every small prime.', 2: 'Odd does not always mean prime.', 3: 'Numbers ending in five split by five.', 4: 'Check which way the question walks.' };
const TRY = [2, 3, 5, 7, 11, 13];
const PRIMES = 'Primes: 2, 3, 5, 7, 11, 13';
const isPrime = (n) => n > 1 && TRY.every((p) => p === n || n % p) && (n < 289);
const split = (n) => TRY.find((p) => p !== n && n % p === 0);
const primesBetween = (lo, hi) => Array.from({ length: hi - lo - 1 }, (_, i) => lo + 1 + i).filter(isPrime);
const andList = (xs) => xs.join(' and ');
const commas = (xs) => (xs.length < 2 ? String(xs[0]) : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

// The sums that show no small prime divides n.
function tries(n) {
  const out = [];
  for (const p of TRY.slice(1)) {
    if (p * p > n) { out.push(`${p} × ${p} = ${p * p} is too big`); break; }
    out.push(`${p} × ${Math.floor(n / p)} + ${n % p} = ${n}`);
  }
  return out;
}
function primeProof(n, served, extra = {}) {
  return work(`Try the small primes on ${n}.`, { lines: tries(n) }, `Each leaves a remainder, so ${n} is prime.`, { step: 2, ...notes(served, NOTES), ...extra });
}
const composite = (n, served) => {
  const p = split(n);
  return work(`${n} splits into two factors.`, { lines: [`${p} × ${n / p} = ${n}`] }, `So ${n} is not prime.`, { step: p === 2 ? 0 : 1, ...notes(served, NOTES) });
};
const method = (served) => [
  work('A prime has exactly two factors.', { lines: ['Its factors: 1 and itself', PRIMES] }, 'Try small primes to see if it splits.', { step: 1, ...notes(served, NOTES) }),
];
const evens = (served) => work('Even numbers split by two.', { lines: ['Only odd numbers are left to test'] }, 'Two is the only even prime.', { step: 0, ...notes(served, NOTES) });

// Walk up or down from n to the first prime.
function walkScreens(n, dir, served) {
  const cands = [];
  for (let k = n + dir; ; k += dir) { if (k % 2) cands.push(k); if (isPrime(k)) break; }
  const found = cands.at(-1);
  const gap = Math.abs(cands[0] - n);
  const s = [
    check('Which way do you walk?', ['Up, to bigger numbers', 'Down, to smaller numbers'], dir > 0 ? 'Up, to bigger numbers' : 'Down, to smaller numbers',
      `Yes. Walk ${dir > 0 ? 'up' : 'down'} one number at a time.`, 'Read the question: bigger or smaller?', { step: 3, ...notes(served, NOTES) }),
    ...method(served),
    evens(served),
    work('Go to the first odd number.', { lines: [`${n} ${dir > 0 ? '+' : '−'} ${gap} = ${cands[0]}`] }, `Walk ${dir > 0 ? 'up' : 'down'} from ${n}, then test it.`, { step: 3, ...notes(served, NOTES) }),
  ];
  cands.forEach((k, i) => {
    if (i) s.push(work('Move to the next odd number.', { lines: [`${cands[i - 1]} ${dir > 0 ? '+' : '−'} 2 = ${k}`] }, 'Skip the even one between.', { step: 3 }));
    if (!i) s.push(yn(`Is ${k} a prime number?`, isPrime(k), isPrime(k) ? 'Yes. No small prime divides it.' : `No. ${k} has another factor.`, 'Try three, five and seven on it.', { step: 1, draw: { lines: [String(k)] }, ...notes(served, NOTES) }));
    s.push(isPrime(k) ? primeProof(k, served, { ans: String(k) }) : composite(k, served));
  });
  return { s, found };
}

function walk(n, dir, part, shown, { phrase, say, who } = {}) {
  const w = walkScreens(n, dir, part);
  const start = shown.includes(`than ${n}`) ? `than ${n}` : shown.includes(`from ${n}`) ? `from ${n}` : null;
  const nm = start ? mark('n', start, 'g', 'Tap where you start.', `Start at ${n}.`, { last: true })
    : mark('n', 'your answer to (a)', 'g', 'Tap where you start.', `Your answer to (a) is ${n}.`);
  const line = `[${w.found}]`;
  return build({
    part, shown,
    marks: [asks(phrase, say), nm],
    short: [key('asked', phrase, 'u'), start ? ' ' : ' than ', key('n', nm.t, 'g'), '?'],
    s: w.s, lines: [line], sub: `${who ? `${who} finds ${w.found}` : `The prime number is ${w.found}`}.`,
  });
}

// Which of four numbers is the prime.
function which(q, part, shown) {
  const { order, p, who } = q;
  const s = [
    ...method(part), evens(part),
    ...order.filter((n) => n !== p).map((n) => composite(n, part)),
    check('Which number is left?', order.map(String), String(p), `${p} is left. Now test it.`, 'Which one has no split shown yet?', { step: 2, is: String(p), ...notes(part, NOTES) }),
    primeProof(p, part, { ans: String(p) }),
  ];
  const nums = new RegExp(`${order.slice(0, -1).join(', ')} or ${order.at(-1)}`).exec(shown)[0];
  const phrase = shown.includes('prime number? ') || /is prime:/.test(shown) ? /is prime|Only one of them is a prime number/.exec(shown)[0] : /Which of these numbers is prime|Only one of them is a prime number/.exec(shown)[0];
  return build({
    part, shown,
    marks: [asks(phrase, 'The one with only two factors.'), mark('n', nums, 'g', 'Tap the numbers to test.', 'Test them one by one.')],
    short: [key('n', nums, 'g'), '. Which one ', key('asked', phrase, 'u'), '?'],
    s, lines: [`[${p}]`], sub: who ? `The one that is prime: ${p}.` : `${p} is the prime number.`,
  });
}

// All the primes between two numbers: cross out the ones that split.
function sieve(lo, hi, served) {
  const odds = Array.from({ length: hi - lo - 1 }, (_, i) => lo + 1 + i).filter((n) => n % 2);
  const primes = odds.filter(isPrime);
  const s = [
    ...method(served), evens(served),
    work('Write the odd numbers in between.', { lines: [`Odd numbers between ${lo} and ${hi}: ${odds.join(', ')}`] }, 'Do not count the two end numbers.', { step: 0, ...notes(served, NOTES) }),
  ];
  let asked = false;
  for (const p of [3, 5, 7]) {
    const out = odds.filter((n) => n !== p && split(n) === p);
    if (!out.length) continue;
    if (!asked) s.push(yn(`Does ${out[0]} split by ${p}?`, true, `Yes. ${p} goes into ${out[0]} exactly.`, 'Count up in that number.', { step: 1, only: 1, draw: { lines: [String(out[0])] } }));
    asked = true;
    s.push(work(`Cross out the numbers ${p} goes into.`, { lines: out.map((n) => `${p} × ${n / p} = ${n}`) }, 'These are not prime.', { step: 1, ...notes(served, NOTES) }));
  }
  return { s, primes };
}
function listed(lo, hi, part, shown, { phrase, who } = {}) {
  const v = sieve(lo, hi, part);
  const line = `[${v.primes.join(', ')}]`;
  v.s.push(work('What is left is prime.', { lines: [`Primes: ${v.primes.join(', ')}`] }, 'Write them smallest first.', { step: 2, ans: andList(v.primes), ...notes(part, NOTES) }));
  const range = `between ${lo} and ${hi}`;
  return build({
    part, shown,
    marks: [asks(phrase, 'Every prime in the range.'), mark('n', range, 'g', 'Tap the range.', `Look from ${lo} to ${hi}.`)],
    short: [key('asked', phrase, 'u'), ' ', key('n', range, 'g'), '?'],
    s: v.s, lines: [line], sub: `${who ? `${who} writes` : 'The primes are'} ${commas(v.primes)}.`,
  });
}
function summed(lo, hi, part, shown) {
  const v = sieve(lo, hi, part);
  const total = v.primes.reduce((a, b) => a + b, 0);
  const line = `${v.primes.join(' + ')} = [${total}]`;
  v.s.push(
    work('What is left is prime.', { lines: [`Primes: ${v.primes.join(', ')}`] }, 'These are the ones to add.', { step: 2, ...notes(part, NOTES) }),
    work('Add the primes.', { lines: [line] }, 'Add them one at a time.', { step: 2, ans: String(total) }),
  );
  const onList = shown.includes('on your list');
  const range = `between ${lo} and ${hi}`;
  const phrase = /sum of all the prime numbers|sum of the prime numbers on your list/.exec(shown)[0];
  return build({
    part, shown,
    marks: [asks(phrase, 'Add all of those primes.'), mark('n', range, 'g', 'Tap the range.', `Look from ${lo} to ${hi}.`)],
    short: onList ? ['Find the ', key('asked', phrase, 'u'), '. Range: ', key('n', range, 'g'), '.'] : [key('asked', phrase, 'u'), ' ', key('n', range, 'g'), '?'],
    s: v.s, lines: [line], sub: `The sum is ${total}.`,
  });
}
// (c): put the two answers from (a) and (b) together.
function join([na, da], [nb, db], sum, part, shown, marks, short) {
  const x = da > 0 ? after(na) : before(na), y = db > 0 ? after(nb) : before(nb);
  const route = (n, d) => { const to = d > 0 ? after(n) : before(n); const out = []; let at = n; while (at !== to) { const by = out.length || !(at % 2) ? (at % 2 ? 2 : 1) : 2; out.push(`${at} ${d > 0 ? '+' : '−'} ${by} = ${at + d * by}`); at += d * by; } return out; };
  const [big, small] = x > y ? [x, y] : [y, x];
  const ans = sum ? x + y : big - small;
  const line = sum ? `${x} + ${y} = [${ans}]` : `${big} − ${small} = [${ans}]`;
  const s = [
    work('Walk again for (a).', { lines: [...route(na, da), `(a) gave ${x}`] }, `${x} is the first prime on that walk.`, { step: 3, ...notes(part, NOTES) }),
    work('Walk again for (b).', { lines: [...route(nb, db), `(b) gave ${y}`] }, `${y} is the first prime on that walk.`, { step: 3 }),
    check(`What does ${sum ? 'sum' : 'difference'} mean?`, ['Add them', 'Take one from the other', 'Multiply them'], sum ? 'Add them' : 'Take one from the other',
      sum ? 'Yes. Put them together.' : 'Yes. It is the gap between them.', sum ? 'A sum puts numbers together.' : 'A difference is how far apart.', {}),
    work(sum ? 'Add the two answers.' : 'Take the smaller from the bigger.', { lines: [line] }, sum ? 'That is the sum.' : 'That is the difference.', { ans: String(ans), ...notes(part, NOTES) }),
  ];
  const phrase = sum ? 'the sum of your two answers' : 'the difference between your two answers';
  return build({ part, shown, marks: [...marks, asks(phrase, sum ? 'Add the two answers.' : 'The gap between them.')], short, s, lines: [line], sub: `The ${sum ? 'sum' : 'difference'} is ${ans}.` });
}

const lead = (part, text) => `${part.earlier.map((e) => e.prompt.replace(/^([a-h]) /, '($1) ')).join(' ')} ${text}`;
const after = (n) => { let k = n + 1; while (!isPrime(k)) k++; return k; };
const before = (n) => { let k = n - 1; while (!isPrime(k)) k--; return k; };
const startMark = (k, t, say) => mark(k, t, 'g', 'Tap where a walk starts.', say);

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/t-')[1].split('#')[0];
  const { n, lo, hi, who, n1, n2 } = params;
  const bigger = { phrase: 'smallest prime number bigger', say: 'The first prime going up.' };
  const smaller = { phrase: 'largest prime number smaller', say: 'The first prime going down.' };
  if (id === 'easy-prev') return walk(n, -1, part, text, smaller);
  if (id === 'easy-next') return walk(n, 1, part, text, bigger);
  if (id === 'std-next-word') return walk(n, 1, part, text, { phrase: 'the first prime number', say: 'Go up until you meet a prime.', who });
  if (id === 'std-prev-word') return walk(n, -1, part, text, { phrase: 'the first prime number', say: 'Go down until you meet a prime.', who });
  if (id === 'easy-which' || id === 'std-which-word') return which(params, part, text);
  if (id === 'easy-list') return listed(lo, hi, part, text, { phrase: 'all the prime numbers' });
  if (id === 'std-list-word') return listed(lo, hi, part, text, { phrase: 'every prime number', who });
  if (id === 'std-sum') return summed(lo, hi, part, text);
  if (id === 'exam-list-sum') return index ? summed(lo, hi, part, lead(part, text)) : listed(lo, hi, part, text, { phrase: 'all the prime numbers' });
  if (id === 'exam-prev-next') {
    if (index === 0) return walk(n, -1, part, text, smaller);
    if (index === 1) return walk(n, 1, part, text, bigger);
    return join([n, -1], [n, 1], false, part, lead(part, text), [startMark('a', `smaller than ${n}`, `(a) walks down from ${n}.`), startMark('b', `bigger than ${n}`, `(b) walks up from ${n}.`)],
      ['Find ', key('asked', 'the difference between your two answers', 'u'), ' for ', key('a', `smaller than ${n}`, 'g'), ' and ', key('b', `bigger than ${n}`, 'g'), '.']);
  }
  if (id === 'exam-two-next') {
    if (index < 2) return walk(index ? n2 : n1, 1, part, text, bigger);
    return join([n1, 1], [n2, 1], true, part, lead(part, text), [startMark('a', `bigger than ${n1}`, `(a) walks up from ${n1}.`), startMark('b', `bigger than ${n2}`, `(b) walks up from ${n2}.`)],
      ['Find ', key('asked', 'the sum of your two answers', 'u'), ': next primes ', key('a', `bigger than ${n1}`, 'g'), ', ', key('b', `bigger than ${n2}`, 'g'), '.']);
  }
  if (id === 'exam-which-next') return index ? walk(params.p, 1, part, lead(part, text), bigger) : which(params, part, text);
  return null;
}

export default {
  nodeId: 'WHL-7.07',
  steps: ['Put evens aside', 'Try small primes', 'Nothing divides it', 'Walk to the next'],
  example: walk(24, 1, { answer: '29', distractors: [] }, 'Write down the smallest prime number bigger than 24.', { phrase: 'smallest prime number bigger', say: 'The first prime going up.' }),
  build: recipe,
};
