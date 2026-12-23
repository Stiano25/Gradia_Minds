// "Show me" for POW-7.03: square a decimal. Square the digits, count the places, put the point in.
import { mark, asks, key, check, work, mineFor, tid, given, used, build, find, times, named } from './pow-lib.js';
import { dec, trim, num } from './lib.js';

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
const places = (k) => `${WORDS[k]} decimal ${k === 1 ? 'place' : 'places'}`;
const br = (x) => `(${x})^2`;

const slips = (x, n, p) => ({
  1: `Square the digits: ${n} × ${n}. Do not double.`,
  2: `${x} × ${x} needs ${places(2 * p)}, not ${WORDS[p]}.`,
  3: `${n * n} has no point yet. Put it back.`,
  4: `That is one place too far. You need ${places(2 * p)}.`,
  5: 'That goes round the edge. Area is side × side.',
  6: `Square all the digits together: ${n} × ${n}.`,
});

const MEANING = (after = 'The small 2 asks for two copies.') => work('What squaring a decimal means.', { lines: ['Write the number twice, with × between', 'Multiply the digits, then place the point'] }, after, { step: 0 });
const which = (ins, x, ok) => check(ins, [`${x} × ${x}`, `${x} × 2`, `${x} + ${x}`], `${x} × ${x}`, ok, `Two copies of ${x}, with × between.`, { step: 0 });

// The three steps for x^2, x = n / 10^p. `end` puts the answer in green.
function square(n, p, part, notes, extra = {}) {
  const x = dec(n, p);
  const value = dec(n * n, 2 * p);
  const short = String(n * n).length < 2 * p;
  return [
    work('First make it a whole number.', { lines: [`${x} = ${n}/${10 ** p}`] }, `So the digits are ${n}. Set the point aside.`, { step: 0 }),
    work('Square those digits.', { lines: times(n, n) }, 'The point goes back afterwards.', { step: 0, ...mineFor(part, notes) }),
    work('Now look at where the point was.', { lines: [`${x} has ${places(p)}`, `So ${x} × ${x} counts them twice`] }, 'Places are the digits after the point.', { step: 1 }),
    check('How many decimal places will the answer have?', [WORDS[p], WORDS[2 * p], WORDS[2 * p + 1]], WORDS[2 * p], `${WORDS[2 * p]}. Each copy brings ${WORDS[p]}.`.replace(/^./, (c) => c.toUpperCase()),
      `There are two copies of ${x}. Count both.`, { step: 1, ...mineFor(part, notes) }),
    work(`Put the point into ${num(n * n)}.`, { lines: [`${x} × ${x} = [${value}]`] },
      short ? 'Too few digits, so write zeros in front.' : 'Count the places from the right.', { step: 2, ...(extra.final === false ? {} : { ans: part.answer }), ...mineFor(part, notes) }),
  ];
}

const done = (x, value) => ({ lines: [`${x} × ${x} = [${value}]`] });

function plain(n, p, part, text, id) {
  const x = dec(n, p);
  const marks = [];
  if (id === 'find-square') marks.push(mark('h', 'square', 'u', 'Tap the word that says what to do.', `To square is to multiply ${x} by itself.`), given('n', x, 'Tap the decimal to square.', `${x} is the number we use.`));
  else if (id === 'repeat') marks.push(given('n', `${x} × ${x}`, 'Tap the two copies.', `${x} is written twice.`), asks('as a square', 'Use a small 2 for the two copies.'));
  else marks.push(given('n', br(x), 'Tap the number with a small 2.', `This is ${x} squared.`));
  const word = id === 'find-square';
  return build({
    part, shown: text, marks,
    s: [word ? MEANING('Squaring asks for two copies.') : MEANING(), id === 'repeat'
      ? check('How is this written as a square?', [br(x), `${x} × 2`, `${x} + 2`], br(x), 'Yes. The small 2 counts the copies.', 'A square is two copies multiplied.', { step: 0 })
      : which(word ? `Which sum squares ${x}?` : `Which sum means ${br(x)}?`, x, 'Yes. Two copies, multiplied together.'), ...square(n, p, part, slips(x, n, p))],
    ...done(x, dec(n * n, 2 * p)), sub: word ? `The square of ${x} is ${part.answer}.` : `${br(x)} is ${part.answer}.`,
  });
}

function area(n, p, part, text, thing, short = null) {
  const x = dec(n, p);
  const side = `${x} m`;
  const phrase = find(text, /its area|area of the floor|area of one tile|area of the first tile|area of the second tile/);
  return build({
    part, shown: text,
    marks: [used('n', side, `Tap the side of the ${thing}.`, `Each side is ${x} metres.`), asks(phrase, 'The space inside the square.')],
    short: short ?? ['Side ', key('n', side, 'y'), '. Find ', ...(phrase === 'its area' ? [] : ['the ']), key('asked', phrase, 'u'), '.'],
    s: [
      work('Area of a square: side × side.', { lines: ['All four sides are the same length'] }, 'So the side is used twice.', { step: 0 }),
      which('Which sum gives the area?', x, 'Yes. Side × side.'),
      ...square(n, p, part, slips(x, n, p)),
    ],
    ...done(x, dec(n * n, 2 * p)), sub: `The area is ${part.answer} square metres.`,
  });
}

// (b) total area of k squares of side n / 10^p.
function total(n, p, k, part, text, thing) {
  const x = dec(n, p), one = dec(n * n, 2 * p), sum = part.answer;
  const count = find(text, /\d+ of these (tiles|mats)|\d+ mats/);
  const phrase = find(text, /area of the floor( the \d+ mats cover)?/);
  const metres = sum === '1' ? 'square metre' : 'square metres';
  return build({
    part, shown: text,
    marks: [
      used('k', count, `Tap how many ${thing}s there are.`, `There are ${k} of them.`, phrase.includes(count) ? { after: phrase } : {}),
      asks(phrase.includes(count) ? 'area of the floor' : phrase, `The space all ${k} cover together.`),
    ],
    short: [key('k', count, 'y'), ' of side ', `${x} m. Find the `, key('asked', 'area of the floor', 'u'), '.'],
    s: [
      work(`(a) asked about one ${thing}.`, { lines: [`${x} × ${x} = ${one}`] }, `One ${thing} covers ${one} square metres.`, { step: 2 }),
      check(`Which sum covers all ${k}?`, [`${k} × ${one}`, `${k} + ${one}`, `${k} × ${x}`], `${k} × ${one}`, `Yes. ${one}, once for each ${thing}.`, `Every ${thing} adds its area, not its side.`, { step: 2 }),
      work('Multiply, then put the point back.', { lines: [`${k} × ${n * n} = ${num(k * n * n)}`, `${k} × ${one} = [${sum}]`] }, `Count ${places(2 * p)} from the right.`, { step: 2, ans: sum, ...mineFor(part, {
        2: `${x} × ${x} has ${places(2 * p)}.`, 7: `Use the area ${one}, not the side ${x}.`, 8: `Multiply ${one} by ${k}. Do not add.`,
      }) }),
    ],
    lines: [`${k} × ${one} = [${sum}]`], sub: `The floor is ${sum} ${metres}.`,
  });
}

function cost(n, p, k, c, part, text) {
  const one = dec(n * n, 2 * p);
  const floor = trim(dec(k * n * n, 2 * p));
  return build({
    part, shown: text,
    marks: [
      used('k', `${k} of these tiles`, 'Tap how many tiles cover the floor.', `The floor is ${k} tiles.`),
      used('c', `KSh ${c}`, 'Tap the price for one square metre.', `Each square metre costs KSh ${c}.`),
      asks('cost of polishing the whole floor', 'The money for every square metre.'),
    ],
    short: [key('k', `${k} of these tiles`, 'y'), '. ', key('c', `KSh ${c}`, 'y'), ' a square metre. Find the ', key('asked', 'cost of polishing the whole floor', 'u'), '.'],
    s: [
      work('(b) asked for the area of the floor.', { lines: [`${k} × ${one} = ${floor}`] }, `The floor has ${floor} square ${floor === '1' ? 'metre' : 'metres'}.`, { step: 2 }),
      check('Which sum gives the cost?', [`${floor} × ${c}`, `${floor} + ${c}`, `${one} × ${c}`], `${floor} × ${c}`, `Yes. KSh ${c} for every square metre.`, 'The whole floor is polished, not one tile.', { step: 2 }),
      work('Multiply the area by the price.', { lines: [`${floor} × ${c} = [${part.answer}]`] }, 'The answer is in shillings.', { step: 2, ans: part.answer, ...mineFor(part, {
        14: `That is one tile. Use the whole floor, ${floor}.`, 7: `Use the floor area ${floor}, not the side.`, 8: `Multiply ${floor} by ${c}. Do not add.`,
      }) }),
    ],
    lines: [`${floor} × ${c} = [${part.answer}]`], sub: `Polishing costs KSh ${part.answer}.`,
  });
}

function both(a, b, p, part, text) {
  const [x, y] = [dec(a, p), dec(b, p)];
  const [A, B] = [dec(a * a, 2 * p), dec(b * b, 2 * p)];
  const phrase = 'total area of the two tiles';
  return build({
    part, shown: text,
    marks: [
      used('a', `${x} m`, 'Tap the side of the first tile.', `The first side is ${x} metres.`),
      used('b', `${y} m`, 'Tap the side of the second tile.', `The second side is ${y} metres.`),
      asks(phrase, 'Both areas put together.'),
    ],
    short: ['Sides ', key('a', `${x} m`, 'y'), ' and ', key('b', `${y} m`, 'y'), '. Find the ', key('asked', phrase, 'u'), '.'],
    s: [
      work('(a) and (b) asked for each area.', { lines: [`${x} × ${x} = ${A}`, `${y} × ${y} = ${B}`] }, 'Now the two areas go together.', { step: 2 }),
      check('How do you line decimals up to add?', ['Tenths under tenths', 'Last digit under last digit'], 'Tenths under tenths', 'Yes. Then each place adds to its own kind.', 'Tenths must sit under tenths.', { step: 2 }),
      work('Add the two areas.', { lines: [`${A} + ${B} = [${part.answer}]`] }, 'A last zero after the point can be left off.', { step: 2, ans: part.answer, ...mineFor(part, {
        9: 'Square each side on its own, then add.', 10: 'Total means add, not take away.', 11: 'Add the two areas, not the two sides.',
      }) }),
    ],
    lines: [`${A} + ${B} = [${part.answer}]`], sub: `The total area is ${part.answer} square metres.`,
  });
}

function doubled(n, p, part, text) {
  const x = dec(n, p), y = trim(dec(2 * n, p));
  const notes = { ...slips(y, 2 * n, p), 12: 'Both sides double, so square the new side.', 13: 'That is the first cloth. The new sides are longer.' };
  return build({
    part, shown: text,
    marks: [
      used('n', `${x} m`, 'Tap the side of the first cloth.', `The first side is ${x} metres.`),
      used('t', 'twice as long', 'Tap how the new side changes.', 'Each new side is two of the old.'),
      asks('its area', 'The space inside the second cloth.'),
    ],
    short: ['Side ', key('n', `${x} m`, 'y'), ' made ', key('t', 'twice as long', 'y'), '. Find ', key('asked', 'its area', 'u'), '.'],
    s: [
      work('Twice as long means times 2.', { lines: [`2 × ${x} = ${y}`] }, `Each new side is ${y} metres.`),
      ...(y.includes('.') ? square(2 * n, p, part, notes) : [
        which(`Which sum gives the new area?`, y, 'Yes. Side × side.'),
        work('Multiply the new side by itself.', { lines: [`${y} × ${y} = [${part.answer}]`] }, 'The new side is a whole number.', { step: 2, ans: part.answer, ...mineFor(part, notes) }),
      ]),
    ],
    lines: [`${y} × ${y} = [${part.answer}]`], sub: `The new area is ${part.answer} square metres.`,
  });
}

function recipe({ template, params, part, index, text }) {
  const id = tid(template);
  const { n, p, k, c, a, b } = params;
  if (['easy-unit-square', 'std-2dp', 'std-above-one', 'std-leading-zeros', 'std-evaluate'].includes(id)) return plain(n, p, part, text, 'work-out');
  if (id === 'easy-find-square') return plain(n, p, part, text, 'find-square');
  if (id === 'easy-repeat-to-power') return plain(n, p, part, text, 'repeat');
  if (id === 'easy-tile-area') return area(n, p, part, text, 'tile');
  if (id === 'std-area-2dp') return area(n, p, part, text, 'frame');
  if (id === 'exam-mats-hall') return index ? total(n, p, k, part, text, 'mat') : plain(n, p, part, text, 'work-out');
  if (id === 'exam-floor-cost') return index === 0 ? area(n, p, part, text, 'tile') : index === 1 ? total(n, p, k, part, text, 'tile') : cost(n, p, k, c, part, text);
  if (id === 'exam-two-tiles') return index === 2 ? both(a, b, p, part, text) : area(index ? b : a, p, part, text, `${index ? 'second' : 'first'} tile`);
  if (id === 'exam-double-sides') return index ? doubled(n, p, part, text) : plain(n, p, part, text, 'work-out');
  return null;
}

export default {
  nodeId: 'POW-7.03',
  steps: ['Square the digits', 'Count the places', 'Place the point'],
  example: plain(7, 1, { answer: '0.49', distractors: [] }, 'Work out (0.7)^2.', 'work-out'),
  build: named(recipe, { 'exam-floor-cost.1': 'total', 'exam-floor-cost.2': 'cost', 'exam-two-tiles.2': 'add', 'exam-mats-hall.1': 'total' }),
};
