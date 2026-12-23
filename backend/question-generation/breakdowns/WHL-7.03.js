// "Show me" for WHL-7.03: rounding to a place. Find the place, look right, round up or stay, zeros after.
import { num, mark, asks, key, check, work, notes, digits, yn, build } from './whl-lib.js';
import { chart } from './lib.js';

const H = 100000, M = 1000000;
const NAME = { [H]: 'hundred thousand', [M]: 'million' };
const roundTo = (n, u) => Math.round(n / u) * u;
const digitAt = (n, u) => Math.floor(n / u) % 10;
const up = (n, u) => digitAt(n, u / 10) >= 5;
const cut = (n, u) => n - (n % u);
// The number cut below the place, then one more of the place when it rounds up.
const lines = (n, u) => [`${num(n)} = ${[cut(n, u), n % u].map(num).join(' + ')}`, ...(up(n, u) ? [`${num(cut(n, u))} + ${num(u)} = [${num(roundTo(n, u))}]`] : [`[${num(roundTo(n, u))}]`])];
const NOTES = { 1: 'Look right first. Five or more adds one.', 2: 'Check the place named in the question.', 3: 'Find the hundred thousands place first.', 4: 'Stop at the place named. Then add correctly.' };

function rounding(n, u, served, { last = true, find = true } = {}) {
  const d = digitAt(n, u), r = digitAt(n, u / 10);
  const near = (x, others) => [...new Set([x, ...others])].slice(0, 3).map(String);
  const all = digits(n), i = all.length - 1 - Math.log10(u);
  const s = [
    ...(find ? [work(`Find the ${NAME[u]}s place.`, { chart: chart([num(n)], { hide: 'digits' }) }, 'Count from the last digit: ones first.', { step: 0, ...notes(served, NOTES) }),
      check(`Which digit is in the ${NAME[u]}s place?`, near(d, [r, all[i - 1] ?? (d + 1) % 10, (d + 2) % 10]), String(d), `${d}. Keep your eye on it.`, 'Count the places from the right.', { step: 0, is: String(d), draw: u === M ? { chart: chart([num(n)], { hide: 'names' }) } : { lines: [num(n)] }, ...notes(served, NOTES) })] : []),
    check('Which digit is just to its right?', near(r, [d, all[i + 2] ?? (r + 1) % 10, (r + 3) % 10]), String(r), `${r}. This digit decides.`, 'Go one place to the right.', { step: 1, is: String(r), draw: { lines: [num(n)] }, ...notes(served, NOTES) }),
    yn('Is that digit five or more?', up(n, u), up(n, u) ? `Yes. ${r} is five or more.` : `No. ${r} is four or less.`, 'Five, six, seven, eight and nine are five or more.', { step: 2, draw: { lines: [String(r)] } }),
    work(up(n, u) ? 'Round up: add one to the place.' : 'Round down: the place digit stays.', { lines: [up(n, u) ? `${d} + 1 = ${d + 1}` : `${d} stays ${d}`] },
      up(n, u) ? (d === 9 ? 'Ten of them carries one to the left.' : 'Only that digit goes up by one.') : 'The digit to the right is too small to push.', { step: 2, ...notes(served, NOTES) }),
    work('Every digit after that place becomes zero.', { lines: lines(n, u) }, 'Now the number is rounded.', { step: 3, ...(last ? { ans: String(roundTo(n, u)) } : {}), ...notes(served, NOTES) }),
  ];
  return s;
}

const nmark = (n) => mark('n', num(n), 'g', 'Tap the number to round.', `We start from ${num(n)}.`);
const pmark = (u, extra = {}) => mark('p', NAME[u], 'y', 'Tap the place to round to.', `Round to the nearest ${NAME[u]}.`, extra);
const toDo = (t, say) => mark('asked', t, 'u', 'Tap what you must do.', say);
const VERB = /Round off|Round|correct to|Approximate/;

function one(n, part, text) {
  const verb = VERB.exec(text)[0];
  return build({
    part, shown: text,
    marks: [nmark(n), pmark(H), toDo(verb, 'A simpler number close to it.')],
    short: [key('asked', verb, 'u'), ' ', key('n', num(n), 'g'), ' to the nearest ', key('p', NAME[H], 'y'), '.'],
    s: rounding(n, H, part), lines: lines(n, H).slice(-1), sub: `To the nearest hundred thousand it is ${num(roundTo(n, H))}.`,
  });
}

// (b): use the rounded number from (a).
function after(n, part, text, kind) {
  const r = roundTo(n, H);
  const from = work('Your answer to (a).', { lines: lines(n, H) }, `${num(n)} to the nearest hundred thousand.`, { step: 3 });
  let s, marks, sub, line, short;
  if (kind === 'plus') {
    const ans = r + M;
    line = `${num(r)} + ${num(M)} = [${num(ans)}]`;
    s = [from,
      check('What does "more" tell you to do?', ['Add', 'Take away', 'Divide'], 'Add', 'Yes. More means add.', 'More makes the number bigger.', {}),
      work('Add to your answer.', { lines: [line] }, 'Only the millions change.', { ans: String(ans) })];
    marks = [nmark(n), asks(`${num(M)} more`, 'Add that much to your rounded number.')];
    short = [key('asked', `${num(M)} more`, 'u'), ' than your answer to (a). Start: ', key('n', num(n), 'g'), '.'];
    sub = `The number is ${num(ans)}.`;
  } else if (kind === 'groups') {
    const ans = r / 50;
    line = `${num(r)} ÷ 50 = [${num(ans)}]`;
    s = [from,
      check('How do you find how many groups?', ['Divide by 50', 'Multiply by 50', 'Take away 50'], 'Divide by 50', 'Yes. Count how many fifties fit.', 'Each group holds fifty people. How many fit?', {}),
      work('Divide the rounded number by 50.', { lines: [line] }, 'This is an estimate, not an exact count.', { ans: String(ans) })];
    marks = [nmark(n), mark('g', 'groups of 50', 'y', 'Tap the size of each group.', 'Each group has 50 people.'), asks('estimate how many', 'A number of groups, using (a).')];
    short = [key('asked', 'estimate how many', 'u'), ' ', key('g', 'groups of 50', 'y'), '. People: ', key('n', num(n), 'g'), '.'];
    sub = `There are about ${num(ans)} groups.`;
  } else if (kind === 'above') {
    const ans = r - n;
    line = `${num(r)} − ${num(n)} = [${num(ans)}]`;
    s = [from,
      check('How do you find how much above?', ['Rounded take away real', 'Add the two numbers', 'Multiply them'], 'Rounded take away real', 'Yes. It is the gap between them.', 'You want the gap between the two.', {}),
      work('Take the real number away.', { lines: [line] }, 'The rounded number is that much bigger.', { ans: String(ans) })];
    marks = [nmark(n), asks('how much the rounded number is above the real number', 'The gap between the two.')];
    short = [key('asked', 'how much the rounded number is above the real number', 'u'), '?'];
    sub = `It is ${num(ans)} above the real number.`;
  } else {
    const ans = roundTo(r, M);
    // (a)'s answer is given on the card, so it is not worked out again.
    s = rounding(r, M, {}, { find: true });
    line = lines(r, M).at(-1);
    marks = [mark('n', num(n), 'g', 'Tap the number (a) began with.', `(a) rounded it to ${num(r)}. Start from that.`), mark('p', NAME[M], 'y', 'Tap the new place to round to.', 'This time it is the nearest million.', { last: true }), asks('round your answer to (a)', 'Round the answer you already have.')];
    short = [key('asked', 'round your answer to (a)', 'u'), ' to the nearest ', key('p', NAME[M], 'y'), `. Start: ${num(r)}.`];
    sub = `To the nearest million it is ${num(ans)}.`;
  }
  // The stored part (a) goes in front: it names the place to round to.
  const shown = `${part.earlier[0].prompt.replace(/^([a-h]) /, '($1) ')} ${text}`;
  return build({ part, shown, marks, short, s, lines: [line], sub });
}

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/t-')[1].split('#')[0];
  const { n } = params;
  if (!index) return one(n, part, text);
  return after(n, part, text, { 'exam-plus': 'plus', 'exam-stadium': 'groups', 'exam-county': 'above', 'exam-million': 'million' }[id]);
}

export default {
  nodeId: 'WHL-7.03',
  steps: ['Find the place', 'Look to the right', 'Round up or down', 'Zeros after it'],
  example: one(6382914, { answer: '6400000', distractors: [] }, 'Round 6,382,914 to the nearest hundred thousand.'),
  build: recipe,
};
