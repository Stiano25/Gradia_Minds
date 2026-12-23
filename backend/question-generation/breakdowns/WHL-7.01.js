// "Show me" for WHL-7.01: place value and total value. Groups of three, the digit's place, digit × place.
import { num, mark, asks, key, check, work, notes, digitLine, build } from './whl-lib.js';

const PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions', 'ten millions'];
const NAMES = ['ones, tens, hundreds', 'thousands, ten thousands, hundred thousands', 'millions, ten millions'];
const ONE_OF = ['one', 'ten', 'one hundred', 'one thousand', 'ten thousand', 'one hundred thousand', 'one million', 'ten million'];
const GROUPS = ['ones', 'thousands', 'millions'];
const digitAt = (n, p) => Math.floor(n / 10 ** p) % 10;
const worth = (n, p) => digitAt(n, p) * 10 ** p;
// The number split just around place p: what is above, the digit's value, what is below.
const split = (n, p) => [n - (n % 10 ** (p + 1)), worth(n, p), n % 10 ** p].filter(Boolean);
const spread = (n, p) => `${num(n)} = ${split(n, p).map(num).join(' + ')}`;
const groups = (n) => [Math.floor(n / 1e6) * 1e6, Math.floor(n / 1000) % 1000 * 1000, n % 1000].filter(Boolean);
const timesLine = (n, p) => `${digitAt(n, p)} × ${num(10 ** p)} = [${num(worth(n, p))}]`;

const PLACE_NOTES = { 2: 'Count the places from the right. Say each name.', 3: 'The group has three places. Which one is it?', 4: 'You went one place too far. Start at ones.' };
const VALUE_NOTES = { 1: 'That is the digit. What is it worth here?' };

// Find the place of digit `d`: the groups, the names, then count.
function findPlace(n, p, served) {
  const d = digitAt(n, p), g = Math.floor(p / 3);
  const near = [p - 1, p, p + 1].filter((x) => x >= 0 && x <= 7);
  return [
    work('Split into groups of three from the right.', { lines: [`${num(n)} = ${groups(n).map(num).join(' + ')}`] },
      n >= 1e6 ? 'The groups are millions, thousands and ones.' : 'The groups are thousands and ones.', { step: 0 }),
    check(`Which group is the ${d} in?`, GROUPS.slice(0, n >= 1e6 ? 3 : 2), GROUPS[g], `Yes, the ${GROUPS[g]} group.`, 'Look at the commas. Each one starts a group.', { step: 0, draw: { lines: [num(n)] } }),
    work('Count places from the right.', { lines: [digitLine(n), ...NAMES.slice(0, g + 1)] }, 'Start at the last digit: ones, then tens.', { step: 1 }),
    check(`Which place is the ${d} in?`, near.map((x) => PLACES[x]), PLACES[p], `Yes, the ${PLACES[p]} place.`, 'Count again from the last digit.', { step: 1, draw: { lines: [num(n)] }, ...notes(served, PLACE_NOTES) }),
  ];
}

function place(n, p, served) {
  const d = digitAt(n, p);
  const opts = [10 ** p, 10 ** (p + 1), p > 1 ? 10 ** (p - 1) : 10 ** (p + 2)].map(num);
  return [
    ...findPlace(n, p, served),
    check(`Write ${ONE_OF[p]} as a number.`, opts, num(10 ** p), `${num(10 ** p)}. That is the place value.`, 'Think of the name. Count its zeros.', { step: 2, is: String(10 ** p), ...notes(served, VALUE_NOTES) }),
    work('Place value names the place, not the digit.', { lines: [spread(n, p), `${num(worth(n, p))} = ${d} × ${num(10 ** p)}`, `[${num(10 ** p)}]`] },
      `The ${d} counts lots of this place value.`, { step: 2, ...notes(served, VALUE_NOTES) }),
  ];
}

function total(n, p, served, { step = 2 } = {}) {
  const d = digitAt(n, p), v = worth(n, p);
  const opts = [v, d, p > 1 ? d * 10 ** (p - 1) : d * 10 ** (p + 1)].map(num);
  return [
    ...findPlace(n, p, served),
    check(`What is the ${d} worth here?`, [...new Set(opts)], num(v), `${num(v)}. The digit tells how many.`, `The ${d} is in the ${PLACES[p]} place.`, { step, is: `${d} × ${10 ** p}`, ...notes(served, VALUE_NOTES) }),
    work('Total value is digit times place value.', { lines: [spread(n, p), timesLine(n, p)] }, 'Write the digit, then the zeros of its place.', { step, ans: String(v), ...notes(served, VALUE_NOTES) }),
  ];
}

const dmark = (d) => mark('d', `digit ${d}`, 'y', 'Tap the digit asked about.', `We only want the ${d}.`);
const nmark = (n) => mark('n', num(n), 'g', 'Tap the whole number.', `The number is ${num(n)}.`);

function one(n, p, part, text, kind) {
  const d = digitAt(n, p);
  const phrase = /place value/.exec(text)?.[0] ?? /total value/.exec(text)?.[0] ?? 'value';
  const isPlace = kind === 'place';
  return build({
    part, shown: text,
    marks: [dmark(d), nmark(n), asks(phrase, isPlace ? 'The place the digit sits in, as a number.' : 'How much that digit is worth.')],
    short: ['What is the ', key('asked', phrase, 'u'), ' of the ', key('d', `digit ${d}`, 'y'), ' in ', key('n', num(n), 'g'), '?'],
    s: isPlace ? place(n, p, part) : total(n, p, part),
    lines: isPlace ? [`[${num(10 ** p)}]`] : [timesLine(n, p)],
    sub: isPlace ? `The place value of the ${d} is ${num(10 ** p)}.` : `The ${d} is worth ${num(worth(n, p))}.`,
  });
}

// "Hence" parts: the two total values come from (a) and (b), then one sum.
function both(n, p1, p2, part, text, sum) {
  const a = worth(n, p1), b = worth(n, p2), ans = sum ? a + b : a - b;
  const word = sum ? 'sum' : 'difference';
  const rest = n - a - b;
  const line = `${num(a)} ${sum ? '+' : '−'} ${num(b)} = [${num(ans)}]`;
  const s = [
    work('Find the two digits in the number.', { lines: [`${num(n)} = ${[a, b, rest].map(num).join(' + ')}`] }, 'Two of these parts are your answers.', { step: 1 }),
    work('These are the two total values.', { lines: [`(a) gave ${num(a)}`, `(b) gave ${num(b)}`] }, 'Each is a digit times its place value.', { step: 2 }),
    check(`What does the ${word} mean here?`, ['Add them', 'Take one from the other', 'Multiply them'], sum ? 'Add them' : 'Take one from the other',
      sum ? 'Yes. A sum puts them together.' : 'Yes. It is the gap between them.', sum ? 'A sum puts numbers together.' : 'A difference is how far apart they are.', { step: 2 }),
    work(sum ? 'Add the two values.' : 'Take the smaller from the bigger.', { lines: [line] }, 'Line the digits up by place.', { step: 2, ans: String(ans) }),
  ];
  return build({
    part, shown: text,
    marks: [nmark(n), asks(`the ${word}`, sum ? 'Both values put together.' : 'The gap between the two values.')],
    short: ['Find ', key('asked', `the ${word}`, 'u'), ' of your answers to (a) and (b). Number: ', key('n', num(n), 'g'), '.'],
    s, lines: [line], sub: `The ${word} is ${num(ans)}.`,
  });
}

// "Hence find the number left when the digit is changed to 0."
function zeroed(n, p, part, text) {
  const d = digitAt(n, p), v = worth(n, p), ans = n - v;
  const line = `${num(n)} − ${num(v)} = [${num(ans)}]`;
  const s = [
    ...findPlace(n, p, part),
    check(`What is the ${d} worth here?`, [num(v), num(d), num(v / 10)], num(v), `${num(v)} is what it adds to the number.`, `The ${d} is in the ${PLACES[p]} place.`, { step: 2, is: `${d} × ${10 ** p}` }),
    work('See that value inside the number.', { lines: [spread(n, p)] }, `Changing the ${d} to 0 removes this part.`, { step: 2 }),
    work('Take that value away.', { lines: [line] }, 'Only that place becomes 0. The rest stays.', { step: 2, ans: String(ans), ...notes(part, { 1: 'Take away what the digit is worth, not the digit.', 2: 'Check the place before you take away.', 3: 'Check the place inside the group.' }) }),
  ];
  return build({
    part, shown: text,
    marks: [nmark(n), dmark(d), asks('changed to 0', 'The number after that digit becomes 0.')],
    short: [key('n', num(n), 'g'), ': the ', key('d', `digit ${d}`, 'y'), ' is ', key('asked', 'changed to 0', 'u'), '. What number is left?'],
    s, lines: [line], sub: `The number left is ${num(ans)}.`,
  });
}

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/t-')[1].split('#')[0];
  const { n, p, p1, p2 } = params;
  if (id === 'exam-difference') return index === 2 ? both(n, p1, p2, part, text, false) : one(n, index ? p2 : p1, part, text, 'total');
  if (id === 'exam-word-probe') return index === 2 ? both(n, p1, p2, part, text, true) : one(n, index ? p2 : p1, part, text, 'total');
  if (id === 'exam-replace-zero') return index ? zeroed(n, p, part, text) : one(n, p, part, text, 'total');
  if (id === 'exam-word-city') return one(n, p, part, text, index ? 'total' : 'place');
  return one(n, p, part, text, id.includes('place-value') ? 'place' : 'total');
}

export default {
  nodeId: 'WHL-7.01',
  steps: ['Group in threes', 'Find the place', 'Digit times its place'],
  example: one(8452630, 4, { answer: '50000', distractors: [] }, 'Write the total value of the digit 5 in 8,452,630.', 'total'),
  build: recipe,
};
