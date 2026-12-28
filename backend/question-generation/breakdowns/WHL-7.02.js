// "Show me" for WHL-7.02: numbers in words and in figures, through the millions, thousands and ones groups.
import { num, mark, asks, key, check, work, notes, build } from './whl-lib.js';
import { chart } from './lib.js';

const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const words = (n) => (n >= 100 ? `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` and ${words(n % 100)}` : ''}`
  : n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ''}`);
const three = (n) => String(n).padStart(3, '0');
const value = (Mg, Th, R) => Mg * 1e6 + Th * 1e3 + R;
const GROUP = ['millions', 'thousands', 'ones'];
const groupLine = (N) => `Groups of ${num(N)}: ${num(N).split(',').join(', ')}`;
const named = (g) => [`millions: ${g[0]}`, `thousands: ${three(g[1])}`, `ones: ${three(g[2])}`];

const WORD_NOTES = { 1: 'Every group needs three digits. Fill with zeros.', 2: 'Three digits only in each group.', 3: 'Keep each group with its own name.', 4: 'Check the order of the digits in the last group.' };
const GROUP_NOTES = { 1: 'That is a different group. Count from the right.', 2: 'A zero in front does not change the number.', 3: 'Check the group name. Count from the right.', 4: 'Check the digits of that group only.' };
const PLUS_NOTES = { 1: 'The number must change. Add to it.', 2: 'Check which group you add to.', 3: 'Thousands go in the thousands group.' };

// Words to figures: each group, three digits each, then join.
function toFigures(g, served, { last = true } = {}) {
  const N = value(...g);
  const i = g[2] < 100 ? 2 : 1, n = g[i];
  const pad = three(n);
  const s = [
    work('Split the words at million and thousand.', { lines: [`millions: ${words(g[0])}`, `thousands: ${words(g[1])}`, `ones: ${words(g[2])}`] },
      'Each part is one group of the number.', { step: 0 }),
  ];
  if (n < 100) {
    s.push(check(`Which is ${words(n)} in three digits?`, [...new Set([pad, `${n}0`, String(n)])].filter((x) => x.length > 1 || x === pad), pad,
      `${pad}. The zero fills the empty place.`, 'Three digits. Put zeros in front.', { step: 1, is: String(n), ...notes(served, WORD_NOTES) }));
  }
  s.push(
    work('Write each group as figures.', { lines: named(g) }, 'After the first group, always write three digits.', { step: 1, ...notes(served, WORD_NOTES) }),
    work('Join the groups from left to right.', { chart: chart([num(N)]), cap: `[${num(N)}]` }, 'Millions first, then thousands, then ones.', { step: 2, ...(last ? { ans: String(N) } : {}), ...notes(served, WORD_NOTES) }),
  );
  return s;
}

const groupMarks = (g, text) => [
  mark('m', `${words(g[0])} million`, 'y', 'Tap the millions part.', `This is the millions group.`),
  mark('t', `${words(g[1])} thousand`, 'y', 'Tap the thousands part.', 'This is the thousands group.', { after: `${words(g[0])} million` }),
  mark('r', words(g[2]), 'g', 'Tap the part that is left.', 'This is the ones group.', { after: `${words(g[1])} thousand` }),
];

function write(g, part, text) {
  const N = value(...g);
  const phrase = /Write (that number )?in (numerals|figures)|Write the budget in numerals|Write the number in numerals/.exec(text)[0];
  return build({
    part, shown: text,
    marks: [...groupMarks(g, text), asks(phrase, 'The same number, written with digits.')],
    short: [key('asked', phrase, 'u'), ': ', key('m', `${words(g[0])} million`, 'y'), '...'],
    s: toFigures(g, part), lines: [`[${num(N)}]`], sub: `In figures it is ${num(N)}.`,
  });
}

// Which number is in one group of a number written in figures.
function group(g, which, part, text, before) {
  const N = value(...g), n = g[which], name = GROUP[which];
  const phrase = before ? 'just before the word "thousand"' : `the ${name === 'ones' ? 'rest group (ones)' : `${name} group`}`;
  const s = [
    work('The commas split the number into groups.', { lines: [groupLine(N)] }, 'There are three groups here.', { step: 0 }),
    ...(before ? [work('Read it with the group names.', { lines: ['first group, then "million"', 'middle group, then "thousand"', 'last group'] },
      'The word "thousand" follows the middle group.', { step: 3 })] : []),
    check(`Which number is in the ${name} group?`, [...new Set(g.map(String))], String(n), `Yes. That is the ${name} group.`, 'Count the groups from the right: ones, thousands, millions.',
      { step: 3, is: String(n), draw: { lines: [groupLine(N)] }, ...notes(part, GROUP_NOTES) }),
    work('Name the groups from the right.', { chart: chart([num(N)], { lit: [0, -1, -2].map((k) => k - 3 * (2 - which)).filter((k) => -k < String(N).length) }), cap: `${name}: ${which ? three(n) : n}` }, n < 100 && which ? `${three(n)} is just ${n}. The zeros are not said.` : 'Last is ones, then thousands, then millions.',
      { step: 3, ans: String(n), ...notes(part, GROUP_NOTES) }),
  ];
  return build({
    part, shown: text,
    marks: [mark('n', num(N), 'g', 'Tap the number.', `The number is ${num(N)}.`), asks(phrase, before ? 'The number said before "thousand".' : `Only the ${name} group.`)],
    short: ['In ', key('n', num(N), 'g'), ', find ', key('asked', phrase, 'u'), '.'],
    s, lines: [`${name}: ${n}`], sub: before ? `${n} comes just before "thousand".` : `The ${name} group is ${n}.`,
  });
}

// N plus an amount that lives in the thousands or millions group.
function addScreens(g, add, served) {
  const N = value(...g), ans = N + add;
  const parts = [g[0] * 1e6, g[1] * 1e3, g[2]];
  const big = add >= 1e6;
  const at = big ? 0 : 1;
  const sum = parts[at] + add;
  const line = `${num(N)} + ${num(add)} = [${num(ans)}]`;
  return [
    work('Split the number into its groups.', { lines: [`${num(N)} = ${parts.map(num).join(' + ')}`] }, 'Millions, thousands and ones.', { step: 0 }),
    check(`Which group does adding ${num(add)} change?`, ['millions', 'thousands', 'ones'], GROUP[at], `Yes. ${num(add)} belongs to the ${GROUP[at]} group.`, 'Say the number you add. Which group name do you hear?', { step: 0, ...notes(served, PLUS_NOTES) }),
    work(`Add in the ${GROUP[at]} group.`, { lines: [`${num(parts[at])} + ${num(add)} = ${num(sum)}`] }, 'The other two groups stay the same.', { step: 1, ...notes(served, PLUS_NOTES) }),
    work('Join the groups again.', { chart: chart([num(ans)], { lit: [-(String(add).length - 1)] }), cap: line }, 'Keep three digits in each group.', { step: 2, ans: String(ans), ...notes(served, PLUS_NOTES) }),
  ];
}

function shifted(g, add, part, text, { worded } = {}) {
  const N = value(...g), ans = N + add;
  const phrase = text.includes('shillings more') ? `${num(add)} shillings more` : `${num(add)} more`;
  const marks = worded ? groupMarks(g, text) : [mark('n', num(N), 'g', 'Tap the number you start with.', `We start from ${num(N)}.`)];
  const first = worded ? toFigures(g, part, { last: false }) : [];
  const s = addScreens(g, add, part);
  return build({
    part, shown: text,
    marks: [...marks, asks(phrase, `Add ${num(add)} to the number.`)],
    short: worded ? ['Find ', key('asked', phrase, 'u'), ' than ', key('m', `${words(g[0])} million`, 'y'), '...'] : [key('asked', phrase, 'u'), ' than ', key('n', num(N), 'g'), '. What number is it?'],
    s: [...first, ...s], lines: [`${num(N)} + ${num(add)} = [${num(ans)}]`], sub: `The new number is ${num(ans)}.`,
  });
}

function sumOfTwo(g, part, text) {
  const N = value(...g), ans = g[0] + g[1];
  const line = `${g[1]} + ${g[0]} = [${ans}]`;
  const s = [
    work('The commas split the number into groups.', { lines: [groupLine(N)] }, 'There are three groups here.', { step: 0 }),
    work('These are your two answers.', { lines: [`(a) thousands group: ${g[1]}`, `(b) millions group: ${g[0]}`] }, 'Zeros in front are not said.', { step: 3, ...notes(part, GROUP_NOTES) }),
    check('What does sum mean?', ['Add the two numbers', 'Take one from the other', 'Write them side by side'], 'Add the two numbers', 'Yes. A sum puts them together.', 'A sum puts numbers together.', {}),
    work('Add the two answers.', { lines: [line] }, 'Now you have the sum.', { ans: String(ans) }),
  ];
  return build({
    part, shown: text,
    marks: [mark('n', num(N), 'g', 'Tap the number.', `The number is ${num(N)}.`), asks('the sum', 'Add the answers to (a) and (b).')],
    short: ['Find ', key('asked', 'the sum', 'u'), ' of your two answers. Number: ', key('n', num(N), 'g'), '.'],
    s, lines: [line], sub: `The sum is ${ans}.`,
  });
}

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/t-')[1].split('#')[0];
  const g = [params.Mg, params.Th, params.R];
  if (id === 'easy-group-mg') return group(g, 0, part, text);
  if (id === 'easy-group-th') return group(g, 1, part, text);
  if (id === 'std-group-rest') return group(g, 2, part, text);
  if (id === 'std-before-thousand') return group(g, 1, part, text, true);
  if (['easy-figures', 'easy-numerals', 'std-town', 'std-numerals'].includes(id)) return write(g, part, text);
  if (id === 'std-shift') return shifted(g, 20000, part, text);
  if (id === 'exam-county') return index ? shifted(g, 100000, part, text, { worded: true }) : write(g, part, text);
  if (id === 'exam-numerals') return index ? shifted(g, 20000, part, text, { worded: true }) : write(g, part, text);
  if (id === 'exam-shift') return index ? shifted(g, 1000, part, text) : group(g, 1, part, text);
  if (id === 'exam-groups') return index === 2 ? sumOfTwo(g, part, text) : group(g, index ? 0 : 1, part, text);
  return null;
}

export default {
  nodeId: 'WHL-7.02',
  steps: ['Split into groups', 'Three digits each', 'Join the groups', 'Say each group'],
  example: write([6, 40, 8], { answer: '6040008', distractors: [] }, 'Write in numerals: six million, forty thousand and eight.'),
  build: recipe,
};
