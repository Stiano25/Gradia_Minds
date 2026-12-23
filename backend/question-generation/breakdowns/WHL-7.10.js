// "Show me" for WHL-7.10: the tests for 4 and 8. Cut off the end of the number, then look for it in the table.
import { num, mark, asks, key, check, work, notes, yn, build } from './whl-lib.js';

const NOTES = { 1: 'Passing for four is not enough for eight.', 2: 'Even is not enough. Check the table.', 3: 'The four is in the test, not the box.', 4: 'The eight is in the test, not the box.', 5: 'One digit is not enough. Take more.', 6: 'Count how many digits this test needs.', 7: 'Check which test the question asks for.' };
const LEN = { 4: 2, 8: 3 };
const WORD = { 2: 'two', 3: 'three' };
const tail = (n, k) => String(n).slice(-LEN[k]);
const tailLine = (n, k) => `Last ${WORD[LEN[k]]} digits of ${num(n)}: ${tail(n, k)}`;
const fits = (t, k) => {
  const q = Math.floor(t / k), r = t - k * q;
  return [r ? `${k} × ${q} + ${r} = ${t}` : `${k} × ${q} = ${t}`];
};
const step = (k) => (k === 4 ? 1 : 2);

const howMany = (k, served) => check(`How many digits does the ${k} test need?`, ['Two', 'Three', 'One'], k === 4 ? 'Two' : 'Three',
  `Yes. The test for ${k} uses ${WORD[LEN[k]]}.`, k === 4 ? 'Four goes into one hundred.' : 'Eight goes into one thousand.', { step: 0, ...notes(served, NOTES) });
const cutScreen = (n, k, served, extra = {}) => work(`Cut off the last ${WORD[LEN[k]]} digits.`, { lines: [tailLine(n, k)] }, 'Only this end is needed.', { step: 0, ...notes(served, NOTES), ...extra });
const testScreen = (t, k, served) => work(`Is ${t} in the ${k} table?`, { lines: fits(t, k) }, t % k ? `Something is left, so ${t} fails.` : `Nothing is left, so ${t} passes.`, { step: step(k), ...notes(served, NOTES) });

const nmark = (n) => mark('n', num(n), 'g', 'Tap the number.', `The number is ${num(n)}.`);

function cut(n, k, part, text) {
  const t = Number(tail(n, k));
  const phrase = /last (two|three) digits/.exec(text)[0];
  const s = [howMany(k, part), work('Count from the right end.', { lines: [num(n)] }, `Take ${WORD[LEN[k]]} digits from the right.`, { step: 0 }),
    cutScreen(n, k, part), work('That is the end of the number.', { lines: [`[${t}]`] }, 'Zeros in front are not written.', { step: 0 })];
  return build({ part, shown: text, marks: [asks(phrase, `The end of the number, ${WORD[LEN[k]]} digits long.`), nmark(n)], short: [key('asked', phrase, 'u'), ' of ', key('n', num(n), 'g'), '?'], s, lines: [`[${t}]`], sub: `The number is ${t}.` });
}

function remainder(n, k, part, text, { marks, short, shown = text } = {}) {
  const t = Number(tail(n, k)), r = t % k, q = Math.floor(t / k);
  const line = `[${r}]`;
  const s = [
    howMany(k, part),
    cutScreen(n, k, part),
    check(`Biggest ${k} table number not over ${t}?`, [...new Set([String(k * q), String(k * q + k), String(Math.max(k, k * q - k))])], String(k * q),
      `${k * q}. It does not go past ${t}.`, `It must not be bigger than ${t}.`, { step: step(k), is: `${k} × ${q}`, draw: { lines: [`${t}`] }, ...notes(part, NOTES) }),
    work(r ? 'See what is left over.' : 'Nothing is left over.', { lines: [...fits(t, k), `[${r}]`] }, 'That is the remainder of the whole number.', { step: 3, ...notes(part, NOTES) }),
  ];
  const phrase = /remainder/.exec(text)[0];
  return build({
    part, shown,
    marks: marks ?? [asks(phrase, 'What is left over.'), nmark(n), mark('k', `divided by ${k}`, 'y', 'Tap what you divide by.', `Use the test for ${k}.`, { last: true })],
    short: short ?? [key('asked', phrase, 'u'), ' when ', key('n', num(n), 'g'), ' is ', key('k', `divided by ${k}`, 'y'), '?'],
    s, lines: [line], sub: `The remainder is ${r}.`,
  });
}

function which(order, k, part, text) {
  const right = order.find((n) => n % k === 0);
  const list = order.join(', ');
  const s = [howMany(k, part), ...order.flatMap((n, i) => (i
    ? [work(`Test ${num(n)}.`, { lines: [tailLine(n, k), ...fits(Number(tail(n, k)), k)] }, Number(tail(n, k)) % k ? 'Something is left, so it fails.' : 'Nothing is left, so it passes.', { step: step(k), ...notes(part, NOTES) })]
    : [cutScreen(n, k, part), testScreen(Number(tail(n, k)), k, part)])),
    check(`Which number passes the ${k} test?`, order.map(String), String(right), `${right}. Its end is in the table.`, 'Find the one with nothing left over.', { step: 3, is: String(right), ...notes(part, NOTES) }),
    work('That one passes.', { lines: [`[${right}]`] }, 'The others have something left over.', { step: 3 })];
  return build({
    part, shown: text,
    marks: [mark('k', `divisible by ${k}`, 'y', 'Tap the test to pass.', `Use the test for ${k}.`), mark('n', list, 'g', 'Tap the numbers to test.', 'Test each one.')],
    short: ['Which is ', key('k', `divisible by ${k}`, 'y'), ': ', key('n', list, 'g'), '?'],
    s, lines: [`[${right}]`], sub: `${right} is divisible by ${k}.`,
  });
}

// The smallest digit for the box: try zero, one, two ... at the end of the number.
function missing(mask, k, part, text) {
  const shownMask = mask.map((x) => (x === 'x' ? '■' : x)).join('');
  const end = shownMask.slice(-LEN[k]);
  const fill = (x) => Number(end.replace('■', x));
  const low = fill(0);
  let d = 0;
  while (fill(d) % k) d++;
  // With the box last, the next table number is found directly. Elsewhere, try each digit in turn.
  const atEnd = end.endsWith('■');
  const line = atEnd && d ? `${fill(d)} − ${low} = [${d}]` : `[${d}]`;
  const s = [
    howMany(k, part),
    work('Cut off the end with the box.', { lines: [shownMask, end] }, 'Only this end decides the test.', { step: 0, ...notes(part, NOTES) }),
    work('Put zero in the box first.', { lines: [`Filled ${end}: ${atEnd ? end.replace('■', '0') : Array.from({ length: 10 }, (_, x) => end.replace('■', x)).join(', ')}`] }, atEnd ? 'Zero is the smallest digit.' : 'Go from the smallest digit upwards.', { step: step(k), ...notes(part, NOTES) }),
    yn(`Is ${low} in the ${k} table?`, d === 0, d === 0 ? 'Yes. Nothing is left over.' : 'No. Something is left over.', 'Count up in the table.', { step: step(k), draw: { lines: [String(low)] } }),
    work(`See where ${low} falls in the table.`, { lines: fits(low, k) }, d ? 'Something is left, so go higher.' : 'Nothing is left. Zero works.', { step: step(k) }),
  ];
  if (d && atEnd) {
    s.push(
      work('Go on to the next table number.', { lines: [`${low} − ${low % k} = ${low - (low % k)}`, `${low - (low % k)} + ${k} = ${fill(d)}`] }, 'This is the first one that fits.', { step: step(k), ...notes(part, NOTES) }),
      work('Find the digit that was added.', { lines: [line] }, 'That digit goes in the box.', { step: 3, ans: String(d), ...notes(part, NOTES) }),
    );
  } else {
    for (let x = 1; x <= d; x++) s.push(work(`Test ${fill(x)}.`, { lines: fits(fill(x), k) }, x === d ? 'Nothing left. This digit works.' : 'Something is left. Try the next digit.', { step: step(k), ...notes(part, NOTES) }));
    s.push(work('Read the digit in the box.', { lines: [shownMask, `Digits of ${fill(d)}: ${String(fill(d)).split('').join(', ')}`, line] }, 'It is the first digit that worked.', { step: 3, ans: String(d), ...notes(part, NOTES) }));
  }
  return build({
    part, shown: text,
    marks: [mark('n', shownMask, 'g', 'Tap the number with the box.', 'One digit is hidden.'), mark('k', `divisible by ${k}`, 'y', 'Tap the test to pass.', `Use the test for ${k}.`), asks('smallest digit', 'The lowest digit that works.')],
    short: [key('n', shownMask, 'g'), ' is ', key('k', `divisible by ${k}`, 'y'), '. The ', key('asked', 'smallest digit', 'u'), ' for ■?'],
    s, lines: [line], sub: `The smallest digit is ${d}.`,
  });
}

const lead = (part, text) => `${part.earlier.map((e) => e.prompt.replace(/^([a-h]) /, '($1) ')).join(' ')} ${text}`;

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/t-')[1].split('#')[0];
  const { n, order, mask, m4, m8 } = params;
  const later = (k) => ({ marks: [asks('remainder', 'What is left over.'), nmark(n), mark('k', `divided by ${k}`, 'y', 'Tap what you divide by.', `Use the test for ${k}.`, { last: true })] });
  if (id === 'easy-which4') return which(order, 4, part, text);
  if (id === 'std-which8') return which(order, 8, part, text);
  if (id === 'easy-cut4') return cut(n, 4, part, text);
  if (id === 'std-cut8') return cut(n, 8, part, text);
  if (id === 'easy-rem4') return remainder(n, 4, part, text);
  if (id === 'std-rem8' || id === 'std-rem8-word') return remainder(n, 8, part, text);
  if (id === 'easy-digit4') return missing(mask, 4, part, text);
  if (id === 'std-digit8') return missing(mask, 8, part, text);
  if (id === 'exam-which-rem') return index ? remainder(n, 8, part, text, later(8)) : which(order, 8, part, text);
  if (id === 'exam-digit-both') return index ? missing(m8, 8, part, text) : missing(m4, 4, part, text);
  if (id === 'exam-cut-rem') {
    if (index === 0) return cut(n, 8, part, text);
    if (index === 1) return remainder(n, 8, part, lead(part, text), later(8));
    return remainder(n, 4, part, lead(part, text), later(4));
  }
  if (id === 'exam-story') return index ? remainder(n, 8, part, lead(part, text), later(8)) : cut(n, 8, part, text);
  return null;
}

export default {
  nodeId: 'WHL-7.10',
  steps: ['Cut off the end', 'Test for four', 'Test for eight', 'Give the answer'],
  example: remainder(5718, 4, { answer: '2', distractors: [] }, 'Without dividing all of 5,718, write the remainder when 5,718 is divided by 4.'),
  build: recipe,
};
