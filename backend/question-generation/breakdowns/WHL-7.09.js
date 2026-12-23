// "Show me" for WHL-7.09: the digit sum tests for 3 and 9, and missing digits.
import { num, mark, asks, key, check, work, notes, digitLine, digits, yn, build } from './whl-lib.js';

const NOTES = { 1: 'The test for nine needs the nine times table.', 2: 'The missing digit is not the test number.', 3: 'That is the total. Find only the missing digit.', 4: 'Go to the next number in the table.', 5: 'Add all the digits, not only the last.', 6: 'Count every digit once.' };
const sumOf = (xs) => xs.reduce((a, b) => a + b, 0);
const ds = (n) => sumOf(digits(n));
const table = (k, upTo) => `${k} times table: ${Array.from({ length: Math.max(3, Math.ceil(upTo / k)) }, (_, i) => k * (i + 1)).join(', ')}`;
const addLine = (xs, green) => `${xs.join(' + ')} = ${green ? `[${sumOf(xs)}]` : sumOf(xs)}`;
const ones = (k) => Array(k).fill(1).join(' + ');

const rule = (k, served) => work(`The test for ${k}.`, { lines: ['Add all the digits', `Is the total in the ${k} times table?`] }, 'You do not need to divide.', { step: k === 3 ? 1 : 2, ...notes(served, NOTES) });

// Add the digits of n, asking for the total first.
function digitSum(n, served, { ans, ask = true } = {}) {
  const t = ds(n), xs = digits(n);
  return [
    ...(ask ? [check(`What do the digits of ${num(n)} add to?`, [String(t), String(t - xs.at(-1) || t + 2), String(t + 1)], String(t), `${t}. Every digit counted once.`, 'Add them one at a time.', { step: 0, is: xs.join(' + '), draw: { lines: [digitLine(n)] }, ...notes(served, NOTES) })] : []),
    work('Add all the digits.', { lines: [digitLine(n), addLine(xs, !!ans)] }, `The digit sum of ${num(n)} is ${t}.`, { step: 0, ...(ans ? { ans: String(t) } : {}), ...notes(served, NOTES) }),
  ];
}
const inTable = (t, k, served) => [
  yn(`Is ${t} in the ${k} times table?`, t % k === 0, t % k === 0 ? `Yes. ${t} is there, so it passes.` : `No. ${t} is not there, so it fails.`, 'Count up in that table.', { step: k === 3 ? 1 : 2, draw: { lines: [table(k, t + k)] }, ...notes(served, NOTES) }),
];
// Once the method is shown, each other number takes one screen.
const testOne = (n, served) => {
  const t = ds(n);
  return work(`Test ${num(n)}.`, { lines: [digitLine(n), addLine(digits(n)), table(9, t + 9)] }, t % 9 === 0 ? `${t} is in the table, so it passes.` : `${t} is not in the table, so it fails.`, { step: 2, ...notes(served, NOTES) });
};

const nmark = (text, t, say = 'This is the number to test.') => mark('n', t, 'g', 'Tap the number.', say);

function sumOnly(n, part, text, { marks, short } = {}) {
  const t = ds(n);
  const phrase = /sum of the digits|digit sum/.exec(text)[0];
  return build({
    part, shown: text,
    marks: marks ?? [asks(phrase, 'Add every digit together.'), nmark(text, num(n))],
    short: short ?? [key('asked', phrase, 'u'), ' of ', key('n', num(n), 'g'), '?'],
    s: digitSum(n, part, { ans: true }), lines: [addLine(digits(n), true)], sub: `The digit sum is ${t}.`,
  });
}

// The smallest digit for the box so that the total is in the k table.
function missing(mask, k, part, text, extra = []) {
  const known = mask.filter((x) => x !== 'x').map(Number);
  const have = sumOf(known);
  const next = Math.ceil(have / k) * k;
  const d = next - have;
  const shownMask = mask.map((x) => (x === 'x' ? '■' : x)).join('');
  const line = `${next} − ${have} = [${d}]`;
  const s = [
    ...extra,
    rule(k, part),
    work('Add the digits you can see.', { lines: [addLine(known)] }, 'The box is not counted yet.', { step: 0, ...notes(part, NOTES) }),
    check(`Which is the next total in the ${k} table?`, [...new Set([String(next), String(next + k), String(next + 1)])], String(next), `${next}. It is the first one from ${have}.`, `Count in the table until you reach ${have} or more.`,
      { step: 3, is: String(next), draw: { lines: [table(k, next + k)] }, ...notes(part, NOTES) }),
    work('Take what you have from that total.', { lines: [line] }, `The box holds ${d}.`, { step: 3, ans: String(d), ...notes(part, NOTES) }),
    work('Check: add all the digits.', { lines: [addLine(mask.map((x) => (x === 'x' ? d : Number(x))))] }, `${next} is in the ${k} times table.`, { step: 3 }),
  ];
  const nm = mark('n', shownMask, 'g', 'Tap the number with the box.', 'One digit is hidden.');
  return build({
    part, shown: text,
    marks: [nm, mark('k', `divisible by ${k}`, 'y', 'Tap the test to pass.', `It must pass the test for ${k}.`), asks('smallest digit', 'The lowest digit that works.')],
    short: [key('n', shownMask, 'g'), ' is ', key('k', `divisible by ${k}`, 'y'), '. The ', key('asked', 'smallest digit', 'u'), ' for ■?'],
    s, lines: [line], sub: `The smallest digit is ${d}.`,
  });
}

function count(nums, part, text) {
  const hits = nums.filter((n) => ds(n) % 9 === 0).length;
  const line = hits > 1 ? `${ones(hits)} = [${hits}]` : `[${hits}]`;
  const list = nums.join(', ');
  const s = [rule(9, part)];
  nums.forEach((n, i) => s.push(...(i ? [testOne(n, part)] : [...digitSum(n, part), ...inTable(ds(n), 9, part)])));
  s.push(work('Count the ones that pass.', { lines: [line] }, 'Count one for each pass.', { step: 2, ans: String(hits), ...notes(part, NOTES) }));
  return build({
    part, shown: text,
    marks: [asks('How many of these numbers', 'A count, not the numbers.'), mark('k', 'divisible by 9', 'y', 'Tap the test to pass.', 'Use the test for 9.'), mark('n', list, 'g', 'Tap the numbers.', 'Test each one.')],
    short: [key('asked', 'How many of these numbers', 'u'), ' are ', key('k', 'divisible by 9', 'y'), ': ', key('n', list, 'g'), '?'],
    s, lines: [line], sub: `${hits} of them ${hits === 1 ? 'is' : 'are'} divisible by 9.`,
  });
}

function which(order, part, text) {
  const right = order.find((n) => ds(n) % 9 === 0);
  const nums = new RegExp(`${order.slice(0, -1).join(', ')} or ${order.at(-1)}`).exec(text)[0];
  const s = [rule(9, part), ...order.flatMap((n, i) => (i ? [testOne(n, part)] : [...digitSum(n, part), ...inTable(ds(n), 9, part)])),
    check('Which number passes the test for nine?', order.map(String), String(right), `${right}. Its digit sum is in the table.`, 'Find the total that was in the table.', { step: 2, is: String(right), ...notes(part, NOTES) }),
    work('That one passes.', { lines: [`[${right}]`] }, 'The others do not pass.', { step: 2 })];
  return build({
    part, shown: text,
    marks: [mark('k', 'divisible by 9', 'y', 'Tap the test to pass.', 'Use the test for 9.'), mark('n', nums, 'g', 'Tap the numbers to test.', 'Test each one.')],
    short: ['Which is ', key('k', 'divisible by 9', 'y'), ': ', key('n', nums, 'g'), '?'],
    s, lines: [`[${right}]`], sub: `${right} is divisible by 9.`,
  });
}

// What is left over after dividing by 9: the digit sum less the last number in the table.
function remainder(n, part, text, { marks, short } = {}) {
  const t = ds(n), q = Math.floor(t / 9), r = t - 9 * q;
  const line = q ? `${t} − ${9 * q} = [${r}]` : `[${r}]`;
  const s = [
    work('The digit sum gives the same left over.', { lines: ['Add all the digits', 'Take away the nines'] }, 'No long division is needed.', { step: 2, ...notes(part, NOTES) }),
    ...digitSum(n, part),
    ...(q ? [check('Which number in the 9 table goes here?', [...new Set([String(9 * q), String(9 * q + 9), String(9 * q - 9 || 1)])], String(9 * q), `${9 * q}. It is the last one not past ${t}.`, 'It must not be bigger than the total.', { step: 2, is: `9 × ${q}`, draw: { lines: [table(9, t + 9)] }, ...notes(part, NOTES) }),
      work('Find the nines inside the total.', { lines: [`9 × ${q} = ${9 * q}`] }, `That is as many nines as fit in ${t}.`, { step: 2 })] : []),
    work(q ? 'Take those away.' : 'The total is smaller than nine.', { lines: [line] }, 'What is left is the remainder.', { step: 2, ans: String(r), ...notes(part, NOTES) }),
  ];
  const phrase = /remainder|How many books will be left over/.exec(text)[0];
  return build({
    part, shown: text,
    marks: marks ?? [asks(phrase, 'What is left over.'), nmark(text, num(n))],
    short: short ?? [key('asked', phrase, 'u'), ' when ', key('n', num(n), 'g'), ' is divided by 9?'],
    s, lines: [line], sub: `The remainder is ${r}.`,
  });
}

const lead = (part, text) => `${part.earlier.map((e) => e.prompt.replace(/^([a-h]) /, '($1) ')).join(' ')} ${text}`;

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/t-')[1].split('#')[0];
  const { n, nums, mask, order, m3, m9 } = params;
  if (id === 'easy-count9' || id === 'std-count9') return count(nums, part, text);
  if (id === 'easy-ds' || id === 'std-ds-word') return sumOnly(n, part, text);
  if (id === 'easy-missing3') return missing(mask, 3, part, text);
  if (id === 'easy-missing9' || id === 'std-missing9') return missing(mask, 9, part, text);
  if (id === 'std-which9') return which(order, part, text);
  if (id === 'std-rem9-word') return remainder(n, part, text);
  if (id === 'exam-story') return index ? remainder(n, part, lead(part, text), { marks: [asks('remainder', 'What is left over.'), nmark(text, num(n))] }) : sumOnly(n, part, text);
  if (id === 'exam-which-count') return index ? count(nums, part, text) : which(order, part, text);
  if (id === 'exam-missing-both') return missing(index ? m9 : m3, index ? 9 : 3, part, text);
  if (id === 'exam-ds-rem') {
    if (index === 0) return sumOnly(n, part, text);
    if (index === 1) return remainder(n, part, lead(part, text), { marks: [asks('the remainder', 'What is left over.'), nmark(text, num(n))], short: [key('asked', 'the remainder', 'u'), ' when ', key('n', num(n), 'g'), ' is divided by 9?'] });
    return missing(mask, 9, part, text);
  }
  return null;
}

export default {
  nodeId: 'WHL-7.09',
  steps: ['Add all the digits', 'Use the three test', 'Use the nine test', 'Find the hidden digit'],
  example: missing(['4', 'x', '7'], 9, { answer: '7', distractors: [] }, 'The number 4■7 is divisible by 9. Write the smallest digit ■ can be.'),
  build: recipe,
};
