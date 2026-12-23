// "Show me" for WHL-7.12: the test for 11. Mark the digits plus and minus, add each set, take one from the other.
import { num, mark, asks, key, check, work, notes, digitLine, digits, yn, build } from './whl-lib.js';

const NOTES = { 1: 'Do not add every digit. Take the signs in turn.', 2: 'The first digit on the left is plus.', 3: 'This is the test for eleven, not three.', 4: 'Do not stop yet. Take the minus total away.' };
const sumOf = (xs) => xs.reduce((a, b) => a + b, 0);
const sets = (n) => ({ plus: digits(n).filter((_, i) => i % 2 === 0), minus: digits(n).filter((_, i) => i % 2 === 1) });
const alt = (n) => sumOf(sets(n).plus) - sumOf(sets(n).minus);
const marked = (xs) => `${xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}` : xs[0]}`;
const addLine = (xs, green) => (xs.length > 1 ? `${xs.join(' + ')} = ${green ? `[${sumOf(xs)}]` : sumOf(xs)}` : green ? `[${xs[0]}]` : `${xs[0]}`);
const take = (p, m, green) => `${p} − ${m} = ${green ? `[${num(p - m)}]` : num(p - m)}`;

// Which digits are plus and which are minus.
function marking(n, served, ask = true) {
  const { plus, minus } = sets(n);
  return [
    ...(ask ? [check('Which sign does the first digit take?', ['Plus', 'Minus'], 'Plus', 'Plus. Start on the left.', 'We start with plus on the left.', { step: 0, draw: { lines: [num(n)] }, ...notes(served, NOTES) })] : []),
    work('Signs take turns from the left.', { lines: [digitLine(n), `plus: ${marked(plus)}`, `minus: ${marked(minus)}`] }, 'Plus, then minus, then plus again.', { step: 0, ...notes(served, NOTES) }),
  ];
}
const totals = (n, served) => [
  work('Add the plus digits.', { lines: [addLine(sets(n).plus)] }, 'This is the plus total.', { step: 1, ...notes(served, NOTES) }),
  work('Add the minus digits.', { lines: [addLine(sets(n).minus)] }, 'This is the minus total.', { step: 1 }),
];
const full = (n, served, green, extra = {}) => {
  const p = sumOf(sets(n).plus), m = sumOf(sets(n).minus);
  return work('Take the minus total from the plus total.', { lines: [take(p, m, green)] }, p < m ? 'The answer is below zero, so it has a minus.' : 'That is the alternating sum.', { step: 2, ...extra, ...notes(served, NOTES) });
};

const nmark = (n) => mark('n', num(n), 'g', 'Tap the number.', `The number is ${num(n)}.`);

function oneSet(n, which, part, text) {
  const xs = sets(n)[which], v = sumOf(xs);
  const phrase = new RegExp(`sum of the digits in the ${which} places`).exec(text)[0];
  const s = [...marking(n, part),
    check(`Which digits are in the ${which} places?`, [marked(xs), marked(sets(n)[which === 'plus' ? 'minus' : 'plus']), marked(digits(n))], marked(xs), `Yes. Those are the ${which} digits.`, 'Read the signs from the left, in turn.', { step: 0, draw: { lines: [num(n)] }, ...notes(part, NOTES) }),
    work(`Add only the ${which} digits.`, { lines: [addLine(xs, true)] }, `The other digits are not part of this.`, { step: 1, ans: String(v), ...notes(part, NOTES) })];
  return build({ part, shown: text, marks: [asks(phrase, 'Only every second digit.'), nmark(n)], short: [key('asked', phrase, 'u'), ' of ', key('n', num(n), 'g'), '?'], s, lines: [addLine(xs, true)], sub: `The sum is ${v}.` });
}

function altSum(n, part, text, { shown = text } = {}) {
  const v = alt(n);
  const p = sumOf(sets(n).plus), m = sumOf(sets(n).minus);
  const phrase = /alternating sum/.exec(text)[0];
  const s = [...marking(n, part), ...totals(n, part),
    check('Which total do you take from which?', ['Plus total take away minus total', 'Minus total take away plus total', 'Add the two totals'], 'Plus total take away minus total', 'Yes. Plus comes first.', 'The first digit was plus.', { step: 2, ...notes(part, NOTES) }),
    full(n, part, true, { ans: String(v) })];
  return build({ part, shown, marks: [asks(phrase, 'Plus digits less minus digits.'), nmark(n)], short: [key('asked', phrase, 'u'), ' of ', key('n', num(n), 'g'), '?'], s, lines: [take(p, m, true)], sub: `The alternating sum is ${num(v)}.` });
}

function missing(mask, part, text) {
  const shownMask = mask.map((x) => (x === 'x' ? '■' : x)).join('');
  const at = mask.indexOf('x');
  const isPlus = at % 2 === 0;
  const known = (odd) => mask.filter((x, i) => x !== 'x' && i % 2 === odd).map(Number);
  const plus = known(0), minus = known(1);
  const P = sumOf(plus), M = sumOf(minus);
  const [mine, other] = isPlus ? [P, M] : [M, P];
  const t = [0, 1, -1, 2, -2].find((k) => { const x = other + 11 * k - mine; return x >= 0 && x <= 9; });
  const d = other + 11 * t - mine;
  const need = other + 11 * t;
  const whose = isPlus ? 'plus' : 'minus';
  const list = (xs) => (xs.length ? marked(xs) : 'none');
  const s = [
    work('Signs take turns from the left.', { lines: [`Digits of ${shownMask}: ${mask.filter((x) => x !== 'x').join(', ')}`, `plus: ${list(plus)}${isPlus ? ' and ■' : ''}`, `minus: ${list(minus)}${isPlus ? '' : ' and ■'}`] }, 'Plus, then minus, then plus again.', { step: 0, ...notes(part, NOTES) }),
    check('Which set holds the box?', ['Plus', 'Minus'], isPlus ? 'Plus' : 'Minus', `Yes, the ${whose} set.`, 'Count the signs from the left.', { step: 0, draw: { lines: [shownMask] }, ...notes(part, NOTES) }),
    work('Add the plus digits you can see.', { lines: [plus.length ? addLine(plus) : 'none yet'] }, 'This is what the plus set has.', { step: 1 }),
    work('Add the minus digits you can see.', { lines: [minus.length ? addLine(minus) : 'none yet'] }, 'This is what the minus set has.', { step: 1 }),
    work('The two totals must fit the test.', { lines: ['The gap is 0 or 11'] }, 'Then the number divides by 11.', { step: 3, ...notes(part, NOTES) }),
    work(t === 0 ? `Make the ${whose} total match the other.` : `The ${whose} total needs a gap of 11.`, { lines: [t === 0 ? `${whose} total must be ${other}` : `${other} ${t > 0 ? '+' : '−'} ${Math.abs(11 * t)} = ${need}`] }, `That is the ${whose} total we need.`, { step: 2 }),
    work('Take away what the set already has.', { lines: [`${need} − ${mine} = [${d}]`] }, `So the box holds ${d}.`, { step: 3, ans: String(d), ...notes(part, NOTES) }),
  ];
  return build({
    part, shown: text,
    marks: [mark('n', shownMask, 'g', 'Tap the number with the box.', 'One digit is hidden.'), mark('k', 'divisible by 11', 'y', 'Tap the test to pass.', 'Use the plus and minus test.'), asks('the digit ■ can be', 'The hidden digit.')],
    short: [key('n', shownMask, 'g'), ' is ', key('k', 'divisible by 11', 'y'), '. Find ', key('asked', 'the digit ■ can be', 'u'), '.'],
    s, lines: [`${need} − ${mine} = [${d}]`], sub: `The box holds ${d}.`,
  });
}

function which(nums, part, text) {
  const right = nums.find((n) => n % 11 === 0);
  const found = new RegExp(`${nums.join(', ')}`).exec(text)[0];
  const s = [work('The test for 11.', { lines: ['plus total take away minus total', 'The gap must be 0 or 11'] }, 'Signs take turns from the left.', { step: 3, ...notes(part, NOTES) }),
    ...nums.map((n) => {
      const { plus, minus } = sets(n);
      const p = sumOf(plus), m = sumOf(minus), v = Math.abs(p - m);
      return work(`Test ${n}.`, { lines: [digitLine(n), addLine(plus), addLine(minus), `${Math.max(p, m)} − ${Math.min(p, m)} = ${v}`] }, v % 11 ? `The gap is ${v}, so ${n} fails.` : `The gap is ${v}, so ${n} passes.`, { step: 2, ...notes(part, NOTES) });
    }),
    check('Which number passes the test?', nums.map(String), String(right), `${right}. Its gap is 0 or 11.`, 'Find the gap that was 0 or 11.', { step: 3, is: String(right), ...notes(part, NOTES) }),
    work('That one passes.', { lines: [`[${right}]`] }, 'The others have another gap.', { step: 3 })];
  const k = 'divisible by 11';
  return build({
    part, shown: text,
    marks: [mark('k', k, 'y', 'Tap the test to pass.', 'Use the plus and minus test.'), mark('n', found, 'g', 'Tap the numbers to test.', 'Test each one.', { last: true })],
    short: ['Which is ', key('k', k, 'y'), ': ', key('n', found, 'g'), '?'],
    s, lines: [`[${right}]`], sub: `${right} is divisible by 11.`,
  });
}

function remainder(n, part, text, shown = text) {
  const r = n % 11, big = Math.floor(n / 1100) * 1100, small = n - big, q = Math.floor(small / 11);
  const rest = r ? `11 × ${q} + ${r} = ${num(small)}` : `11 × ${q} = ${num(small)}`;
  const s = [
    work('Take out a big block of elevens.', { lines: big ? [`11 × ${num(big / 11)} = ${num(big)}`, `${num(big)} + ${small} = ${num(n)}`] : [num(n)] },
      big ? 'This block has nothing left over.' : 'This is small enough to do at once.', { step: 3, ...notes(part, NOTES) }),
    check(`How many whole elevens fit in ${num(small)}?`, [...new Set([String(q), String(q + 1), String(q ? q - 1 : q + 2)])], String(q), `${q} elevens fit.`, 'Do not go past the number.', { step: 3, draw: { lines: [num(small)] }, is: `${q}`, ...notes(part, NOTES) }),
    work('Fit elevens into what is left.', { lines: [rest, `[${r}]`] }, 'The last number is the remainder.', { step: 3, ans: String(r), ...notes(part, NOTES) }),
  ];
  const phrase = /remainder/.exec(text)[0];
  return build({
    part, shown,
    marks: [mark('n', num(n), 'g', 'Tap the number.', `The number is ${num(n)}.`, { last: true }), asks(phrase, 'What is left over.'), mark('k', 'divided by 11', 'y', 'Tap what you share into.', 'Make groups of eleven.', { last: true })],
    short: [key('asked', phrase, 'u'), ' when ', key('n', num(n), 'g'), ' is ', key('k', 'divided by 11', 'y'), '?'],
    s, lines: [`[${r}]`], sub: `The remainder is ${r}.`,
  });
}

const lead = (part, text) => `${part.earlier.map((e) => e.prompt.replace(/^([a-h]) /, '($1) ')).join(' ')} ${text}`;

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/t-')[1].split('#')[0];
  const { n, mask, nums } = params;
  if (id === 'easy-plus') return oneSet(n, 'plus', part, text);
  if (id === 'easy-minus') return oneSet(n, 'minus', part, text);
  if (id === 'easy-alt' || id === 'std-alt5') return altSum(n, part, text);
  if (id === 'easy-digit' || id === 'std-digit5') return missing(mask, part, text);
  if (id === 'std-which' || id === 'std-which-word') return which(nums, part, text);
  if (id === 'std-rem-word') return remainder(n, part, text);
  if (id === 'exam-plus-minus') return index === 2 ? altSum(n, part, text) : oneSet(n, index ? 'minus' : 'plus', part, text);
  if (id === 'exam-digit-which') return index ? which(nums, part, text) : missing(mask, part, text);
  if (id === 'exam-alt-rem') return index ? remainder(n, part, text) : altSum(n, part, text);
  if (id === 'exam-story') return index ? remainder(n, part, text) : altSum(n, part, text);
  return null;
}

export default {
  nodeId: 'WHL-7.12',
  steps: ['Mark the signs', 'Add each set', 'Take one total away', 'Give the answer'],
  example: altSum(8263, { answer: '9', distractors: [] }, 'Write the alternating sum of 8,263 (plus, minus, plus ... from the left).'),
  build: recipe,
};
