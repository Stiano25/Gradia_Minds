// "Show me" for WHL-7.11: divisible by 6 means even and a digit sum in the 3 times table.
import { num, mark, asks, key, check, work, notes, digitLine, digits, yn, build } from './whl-lib.js';

const NOTES = { 1: 'Passing for three is not enough. It must be even.', 2: 'Even is not enough. Add the digits too.', 3: 'The number need not end in six.', 4: 'Six needs two tests, not only one.', 5: 'Check both tests before saying zero.', 6: 'Count the left over again.' };
const sumOf = (xs) => xs.reduce((a, b) => a + b, 0);
const ds = (n) => sumOf(digits(n));
const passes = (n) => n % 6 === 0;
const oddThree = (n) => n % 2 === 1 && ds(n) % 3 === 0;
const EVEN = 'Even ends: 0, 2, 4, 6, 8';
const three = (t) => (t % 3 ? `3 × ${Math.floor(t / 3)} + ${t % 3} = ${t}` : `3 × ${t / 3} = ${t}`);
const ones = (k) => Array(k).fill(1).join(' + ');

const rules = (served) => work('Six needs two tests.', { lines: ['Test one: it is even', 'Test two: digit sum in 3 table'] }, 'A number must pass both.', { step: 3, ...notes(served, NOTES) });

// Both tests on one number. `ask` puts the two small questions in front.
function test(n, served, ask) {
  const d = n % 10, even = d % 2 === 0, t = ds(n);
  // The note about passing for three only fits a number that does pass for three and is odd.
  const { 1: onlyThree, ...others } = NOTES;
  const trap = oddThree(n);
  const said = trap ? NOTES : others;
  const sumLines = [digitLine(n), `${digits(n).join(' + ')} = ${t}`, three(t)];
  const trapLine = 'Three fits, but it is not even: fails.';
  // Once the method is shown, each other number takes one screen.
  if (!ask) {
    const lines = [`Last digit of ${num(n)}: ${d}`, ...(even || trap ? sumLines : [])];
    return [work(`Test ${num(n)}.`, { lines }, trap ? trapLine : !even ? 'It is odd, so it fails.' : t % 3 ? 'The sum is not in threes: fails.' : 'Even, and in threes: passes.', { step: even ? 2 : 0, ...notes(served, said) })];
  }
  const s = [
    ...(ask ? [yn(`Is ${num(n)} even?`, even, even ? `Yes. It ends in ${d}.` : `No. It ends in ${d}.`, `Look at the last digit: ${d}.`, { step: 0, draw: { lines: [num(n)] }, ...notes(served, said) })] : []),
    work('Look at the last digit.', { lines: [`Last digit of ${num(n)}: ${d}`, ...(trap ? sumLines : [])] }, even ? 'It is even, so it passes test one.' : trap ? trapLine : 'It is odd, so it fails.', { step: 0, ...notes(served, said) }),
  ];
  if (!even) return s;
  s.push(
    work('Add all the digits.', { lines: [digitLine(n), `${digits(n).join(' + ')} = ${t}`] }, `The digit sum is ${t}.`, { step: 1, ...notes(served, said) }),
    ...(ask ? [yn(`Is ${t} in the 3 times table?`, t % 3 === 0, t % 3 === 0 ? `Yes. ${t} is in that table.` : `No. ${t} is not in that table.`, 'Count up in threes.', { step: 2, draw: { lines: [`${t}`] }, ...notes(served, said) })] : []),
    work('Count the sum in threes.', { lines: [three(t)] }, t % 3 === 0 ? `Yes, so ${num(n)} passes both tests.` : `No, so ${num(n)} fails.`, { step: 2, ...notes(served, said) }),
  );
  return s;
}

function which(nums, part, text) {
  const right = nums.find(passes);
  const found = /\d[\d,]*, \d[\d,]*(, \d[\d,]*)? and \d[\d,]*/.exec(text)?.[0] ?? /\d+, \d+ and \d+/.exec(text)[0];
  const s = [rules(part), ...nums.flatMap((n, i) => test(n, part, !i)),
    check('Which number passes both tests?', nums.map(num), num(right), `${num(right)}. Even, and its sum is in the table.`, 'It must pass the two tests.', { step: 3, is: String(right), ...notes(part, NOTES) }),
    work('That one passes.', { lines: [`[${num(right)}]`] }, 'The others fail a test.', { step: 3 })];
  const phrase = /divisible by 6|multiple of 6|fills trays of 6 exactly/.exec(text)[0];
  return build({
    part, shown: text,
    marks: [mark('k', phrase, 'y', 'Tap the test to pass.', 'It must pass both tests for six.'), mark('n', found, 'g', 'Tap the numbers to test.', 'Test each one.', { last: true })],
    short: [phrase.startsWith('fills') ? 'Which one ' : 'Which is ', key('k', phrase, 'y'), ': ', key('n', found, 'g'), '?'],
    s, lines: [`[${num(right)}]`], sub: `The one that works is ${num(right)}.`,
  });
}

function count(nums, part, text) {
  const hits = nums.filter(passes).length;
  const line = hits > 1 ? `${ones(hits)} = [${hits}]` : `[${hits}]`;
  const found = /\d[\d,]*, \d[\d,]*(, \d[\d,]*)? and \d[\d,]*/.exec(text)[0];
  const phrase = /How many of (these numbers|the four numbers)|How many of/.exec(text)[0];
  const test6 = /divisible by 6/.exec(text)[0];
  const s = [rules(part), ...nums.flatMap((n, i) => test(n, part, !i)),
    work('Count the ones that pass both.', { lines: [line] }, hits ? 'Count one for each pass.' : 'None of them passes both.', { step: 3, ans: String(hits), ...notes(part, NOTES) })];
  return build({
    part, shown: text,
    marks: [asks(phrase, 'A count, not the numbers.'), mark('k', test6, 'y', 'Tap the test to pass.', 'It must pass both tests for six.'), mark('n', found, 'g', 'Tap the numbers to test.', 'Test each one.')],
    short: [key('asked', phrase, 'u'), ' ', key('n', found, 'g'), ' are ', key('k', test6, 'y'), '?'],
    s, lines: [line], sub: `${hits} of them ${hits === 1 ? 'is' : 'are'} divisible by 6.`,
  });
}

// The box is the last digit: it must be even, and the digit sum must be in the 3 table.
function missing(mask, part, text, largest) {
  const shownMask = mask.map((x) => (x === 'x' ? '■' : x)).join('');
  const known = mask.filter((x) => x !== 'x').map(Number);
  const have = sumOf(known);
  const order = largest ? [8, 6, 4, 2, 0] : [0, 2, 4, 6, 8];
  const d = order.find((x) => (have + x) % 3 === 0);
  const tried = order.slice(0, order.indexOf(d) + 1);
  const word = largest ? 'largest' : 'smallest';
  const s = [
    rules(part),
    check('Which digits can end an even number?', ['0, 2, 4, 6, 8', '1, 3, 5, 7, 9', 'Any digit'], '0, 2, 4, 6, 8', 'Yes. The box must hold one of these.', 'Even numbers end in these.', { step: 0, ...notes(part, NOTES) }),
    work('The box is last, so it is even.', { lines: [shownMask, EVEN] }, `Try the ${word} one first.`, { step: 0, ...notes(part, NOTES) }),
    work('Add the digits you can see.', { lines: [`${known.join(' + ')} = ${have}`] }, 'The box is not counted yet.', { step: 1, ...notes(part, NOTES) }),
    ...tried.map((x, i) => work(`Try ${x} in the box.`, { lines: [`${have} + ${x} = ${have + x}`, three(have + x)] },
      i === tried.length - 1 ? 'In the 3 table. This digit works.' : 'Not in the 3 table. Try the next.', { step: 2, ...notes(part, NOTES) })),
    work(`That is the ${word} digit.`, { lines: [shownMask, `[${d}]`] }, `It is the first that worked, going ${largest ? 'down' : 'up'}.`, { step: 3, ans: String(d), ...notes(part, NOTES) }),
  ];
  const phrase = new RegExp(`${word} digit`).exec(text)?.[0] ?? new RegExp(word).exec(text)[0];
  const k = /divisible by 6|divides by 6 exactly/.exec(text)?.[0];
  const mm = text.includes(shownMask) ? [mark('n', shownMask, 'g', 'Tap the number with the box.', 'The last digit is hidden.')] : [];
  return build({
    part, shown: text,
    marks: [...mm, ...(k ? [mark('k', k, 'y', 'Tap the test to pass.', 'It must pass both tests for six.')] : []), asks(phrase, `The ${word} digit that works.`)],
    short: [key('asked', phrase, 'u'), ' for ■ in ', ...(mm.length ? [key('n', shownMask, 'g')] : [shownMask]), ...(k ? [', ', key('k', k, 'y')] : []), '?'],
    s, lines: [`[${d}]`], sub: `The ${word} digit is ${d}.`,
  });
}

// What is left over after sharing into sixes.
function remainder(n, part, text, shown = text) {
  const r = n % 6;
  const big = Math.floor(n / 600) * 600, small = n - big, q = Math.floor(small / 6);
  const rest = r ? `6 × ${q} + ${r} = ${num(small)}` : `6 × ${q} = ${num(small)}`;
  const s = [
    work('Take out a big block of sixes.', { lines: big ? [`6 × ${num(big / 6)} = ${num(big)}`, `${num(big)} + ${small} = ${num(n)}`] : [num(n)] },
      big ? 'This block has nothing left over.' : 'This is small enough to do at once.', { step: 3, ...notes(part, NOTES) }),
    check(`How many whole sixes fit in ${num(small)}?`, [...new Set([String(q), String(q + 1), String(q ? q - 1 : q + 2)])], String(q), `${q} sixes fit.`, 'Do not go past the number.', { step: 3, draw: { lines: [num(small)] }, is: `${q}`, ...notes(part, NOTES) }),
    work('Fit sixes into what is left.', { lines: [rest, `[${r}]`] }, 'The last number is the remainder.', { step: 3, ans: String(r), ...notes(part, NOTES) }),
  ];
  const phrase = /remainder/.exec(text)[0];
  const at = text.includes(`${num(n)} is divided`) || text.includes(`has ${num(n)}`) ? num(n) : num(n);
  return build({
    part, shown,
    marks: [asks(phrase, 'What is left over.'), mark('n', at, 'g', 'Tap the number.', `The number is ${num(n)}.`), mark('k', /by 6|of 6/.exec(text)[0], 'y', 'Tap what you share into.', 'Make groups of six.', { last: true })],
    short: [key('asked', phrase, 'u'), ' when ', key('n', at, 'g'), ' is divided by 6?'],
    s, lines: [`[${r}]`], sub: `The remainder is ${r}.`,
  });
}

const lead = (part, text) => `${part.earlier.map((e) => e.prompt.replace(/^([a-h]) /, '($1) ')).join(' ')} ${text}`;

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/t-')[1].split('#')[0];
  const { n, nums, mask } = params;
  if (id === 'easy-remainder' || id === 'std-boxes') return remainder(n, part, text);
  if (id === 'easy-which' || id === 'std-which') return which(nums, part, text);
  if (id === 'easy-digit' || id === 'std-crates' || id === 'std-digit') return missing(mask, part, text, false);
  if (id === 'easy-count' || id === 'std-count') return count(nums, part, text);
  if (id === 'exam-rem-count') return index ? count(nums, part, text) : remainder(n, part, text);
  if (id === 'exam-trays') return index ? remainder(n, part, text) : which(nums, part, text);
  if (id === 'exam-digit-which') return index ? which(nums, part, text) : missing(mask, part, text, false);
  if (id === 'exam-largest') return index ? missing(mask, part, lead(part, text), false) : missing(mask, part, text, true);
  return null;
}

export default {
  nodeId: 'WHL-7.11',
  steps: ['Check it is even', 'Add the digits', 'Use the three table', 'Put both together'],
  example: count([312, 314, 318], { answer: '2', distractors: [] }, 'How many of these numbers are divisible by 6: 312, 314 and 318?'),
  build: recipe,
};
