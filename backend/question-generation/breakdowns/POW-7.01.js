// "Show me" for POW-7.01: square a whole number. The small 2 means two copies, multiplied.
import { num, mark, asks, key, check, work, mineFor, tid, given, used, build, find, times, named, tileGrid, drawSquare } from './pow-lib.js';

const sq = (n) => `${n}^2`;
const two = (n) => `${n} × ${n}`;

const meaning = (lines, after) => work('What squaring means.', { lines }, after, { step: 0 });
const SMALL = () => meaning(['The big number is what you multiply', 'The small 2 says: write two copies'], 'The two copies are multiplied together.');
const which = (ins, n, ok, extra = {}) => check(ins, [two(n), `${n} × 2`, `${n} + ${n}`], two(n), ok,
  `Two copies of ${n}, with × between them.`, { step: 1, ...extra });
const multiply = (n, served, notes, final = true) => work(`Multiply ${two(n)}.`, { lines: times(n, n, true) },
  n > 12 && n % 10 === 0 ? `Multiply the ${n / 10}s, then put both zeros back.` : n > 12 ? 'Split one number into tens and ones.' : 'Use your times table.',
  { step: 2, ...(final ? { ans: String(n * n) } : {}), ...mineFor(served, notes) });
const notesFor = (n) => ({
  1: `Squaring is ${two(n)}, not ${n} × 2.`,
  2: `Multiply ${n} by itself. Do not add the 2.`,
  3: `The small 2 is not a digit. Work out ${two(n)}.`,
  4: `That is one row short. Count ${n} lots of ${n}.`,
});

// Work out, find the square of, write as a multiplication.
function plain(n, part, text, id) {
  const marks = [];
  if (id === 'square-of') {
    marks.push(mark('h', 'square', 'u', 'Tap the word that says what to do.', `To square is to multiply ${n} by itself.`),
      given('n', String(n), 'Tap the number to square.', `${n} is the number we use.`, { after: 'square of' }));
  } else {
    marks.push(given('n', sq(n), 'Tap the number with a small 2.', `This is ${n} squared.`));
    if (id === 'std-power-form' || id === 'power-form') marks.push(asks('repeated multiplication', `That means ${n} written out with × signs.`));
  }
  const word = id === 'square-of';
  return build({
    part, shown: text, marks,
    s: word
      ? [meaning(['To square a number, write two copies', 'Then multiply the two copies'], `${n} squared is written ${sq(n)}.`),
        which(`Which sum squares ${n}?`, n, `Yes. Two copies of ${n}, multiplied.`),
        multiply(n, part, { ...notesFor(n), 2: `Squaring is ${two(n)}, not ${n} + 2.`, 3: `Work out ${two(n)}.` })]
      : [SMALL(), which(`Which sum means ${sq(n)}?`, n, `Yes. Two copies of ${n}, multiplied.`), multiply(n, part, notesFor(n))],
    lines: [`${two(n)} = [${num(n * n)}]`], sub: word ? `The square of ${n} is ${num(n * n)}.` : `${sq(n)} is ${num(n * n)}.`,
  });
}

// n rows of n: dots on a card, panels on a farm.
function rows(n, part, text) {
  const what = find(text, /dots|panels/);
  return build({
    part, shown: text,
    marks: [
      given('r', `${n} rows`, 'Tap how many rows there are.', `There are ${n} rows.`),
      used('e', `${n} ${what}`, 'Tap how many are in one row.', `Each row has ${n}.`),
      asks(find(text, /How many [a-z]+/), 'Count all of them together.'),
    ],
    short: [key('r', `${n} rows`, 'g'), ' with ', key('e', `${n} ${what}`, 'y'), ' in each. How many?'],
    s: [
      meaning(['Equal rows are counted by multiplying', 'Rows × number in one row'], `When both numbers match, it is called squaring.`),
      which(`Which sum counts all the ${what}?`, n, `Yes. ${n} rows of ${n}.`),
      multiply(n, part, { 1: `${n} rows of ${n}, not ${n} × 2.`, 2: `Multiply ${n} by ${n}. Do not add 2.`, 3: `Do not put a 2 after ${n}. Multiply.`, 4: `That is one row short. There are ${n} rows.` }),
    ],
    lines: [`${two(n)} = [${num(n * n)}]`], sub: `There are ${num(n * n)} ${what}.`,
  });
}

const AREA = (side) => work('What squaring means.', drawSquare(side, '?'), 'So the side is written twice.', { step: 0 });
// The area of a square plot or board.
function area(n, part, text, unit, { marks, short, subject }) {
  return build({
    part, shown: text, marks, short,
    s: [
      AREA(`${n} ${unit.includes('centi') ? 'cm' : 'm'}`),
      which('Which sum gives the area?', n, `Yes. Side × side: ${two(n)}.`),
      multiply(n, part, { 1: `Area is ${two(n)}, not ${n} × 2.`, 2: `Multiply the side by itself. Do not add 2.`, 3: `Do not put a 2 after ${n}. Multiply.`, 4: `That is one row short of ${two(n)}.` }),
    ],
    lines: [`${two(n)} = [${num(n * n)}]`], sub: `The area ${subject} is ${num(n * n)} ${unit}.`,
  });
}

function sumOfSquares(a, b, part, text) {
  const [x, y] = [a * a, b * b];
  return build({
    part, shown: text,
    marks: [
      given('a', sq(a), 'Tap the first square.', `This is ${a} squared.`),
      used('b', sq(b), 'Tap the second square.', `This is ${b} squared.`),
      mark('p', '+', 'u', 'Tap the sign between them.', 'The two squares are added at the end.', { after: sq(a) }),
    ],
    s: [
      SMALL(),
      check('What do you do first?', ['Square each number', `Add ${a} and ${b}`], 'Square each number', 'Yes. Squares first, then add.', 'Each small 2 belongs to one number only.', { step: 1 }),
      work(`Square ${a} first.`, { lines: [`${two(a)} = ${x}`] }, `That is ${sq(a)}.`, { step: 2 }),
      work(`Now square ${b}.`, { lines: [`${two(b)} = ${y}`] }, `That is ${sq(b)}.`, { step: 2 }),
      work('Add the two squares.', { lines: [`${x} + ${y} = [${x + y}]`] }, 'Now the two answers come together.', { step: 2, ans: String(x + y), ...mineFor(part, {
        5: `Square ${a} and ${b} first. Then add.`, 8: `${b} must be squared too: ${two(b)}.`, 13: `The sign is +, so add ${x} and ${y}.`,
      }) }),
    ],
    lines: [`${x} + ${y} = [${x + y}]`], sub: `The answer is ${x + y}.`,
  });
}

// (c) how many more is b^2 than a^2
function compare(a, b, part, text) {
  const [x, y] = [a * a, b * b];
  return build({
    part, shown: text,
    marks: [
      used('b', sq(b), 'Tap the bigger square.', `This is ${b} squared.`, { after: '(c)' }),
      given('a', sq(a), 'Tap the smaller square.', `This is ${a} squared.`, { after: 'than' }),
      asks('How many more', 'The gap between the two.'),
    ],
    s: [
      work('(a) and (b) asked for these squares.', { lines: [`${two(a)} = ${x}`, `${two(b)} = ${y}`] }, 'Use both answers now.', { step: 2 }),
      check('How do you find how many more?', ['Take the smaller from the bigger', 'Add the two together'], 'Take the smaller from the bigger',
        'Yes. That finds the gap.', `How far is it from ${x} up to ${y}?`, { step: 2 }),
      work('Take the smaller square away.', { lines: [`${y} − ${x} = [${y - x}]`] }, `${sq(b)} is that much more.`, { step: 2, ans: String(y - x), ...mineFor(part, {
        6: `More means the gap. Take ${x} from ${y}.`, 9: `Square ${a} and ${b} first. Then take away.`, 10: `Take ${x} from ${y}, not ${a} from ${b}.`,
      }) }),
    ],
    lines: [`${y} − ${x} = [${y - x}]`], sub: `${sq(b)} is ${y - x} more than ${sq(a)}.`,
  });
}

// Floor polish: cost = area × price.
function cost(n, c, part, text) {
  const a = n * n;
  return build({
    part, shown: text,
    marks: [
      given('n', `${n} m`, 'Tap the side of the floor.', `Each side is ${n} metres.`),
      used('c', `KSh ${c}`, 'Tap the price for one square metre.', `Each square metre costs KSh ${c}.`),
      asks('cost of polishing the whole floor', 'The money for every square metre.'),
    ],
    short: ['Side ', key('n', `${n} m`, 'g'), ', ', key('c', `KSh ${c}`, 'y'), ' a square metre. Find the ', key('asked', 'cost of polishing the whole floor', 'u'), '.'],
    s: [
      work('(b) asked for the area of the floor.', { lines: [`${two(n)} = ${a}`] }, `The floor has ${a} square metres.`, { step: 1 }),
      check('Which sum gives the total cost?', [`${a} × ${c}`, `${a} + ${c}`, `${n} × ${c}`], `${a} × ${c}`, `Yes. KSh ${c}, once for every square metre.`,
        `Every one of the ${a} square metres costs KSh ${c}.`, { step: 2 }),
      work('Multiply the area by the price.', { lines: times(a, c, true) }, 'The answer is in shillings.', { step: 2, ans: String(a * c), ...mineFor(part, {
        1: `The area is ${two(n)}, not ${n} × 2.`, 4: `Check ${two(n)}. It makes ${a}.`, 7: `Multiply ${a} by ${c}. Do not add.`,
      }) }),
    ],
    lines: [`${a} × ${c} = [${num(a * c)}]`], sub: `Polishing costs KSh ${num(a * c)}.`,
  });
}

// How many small squares fit on the big one.
function fit(n, k, part, text) {
  const along = k / n;
  return build({
    part, shown: text,
    marks: [
      used('s', `${n} cm by ${n} cm`, 'Tap the size of the small board.', `The small board is ${n} cm each way.`),
      given('b', `${k} cm by ${k} cm`, 'Tap the size of the big board.', `The big board is ${k} cm each way.`),
      asks('How many small boards', 'Count the small boards that cover it.'),
    ],
    short: [key('asked', 'How many small boards', 'u'), ' of ', key('s', `${n} cm by ${n} cm`, 'y'), ' fit on ', key('b', `${k} cm by ${k} cm`, 'g'), '?'],
    s: [
      work('Fit boards in rows.', { lines: ['First count along one side', 'Then count the rows'] }, 'The boards go side by side, with no gaps.', { step: 0 }),
      check(`How many ${n} cm sides fit along ${k} cm?`, ['1', '2', '3'], String(along), `${along} boards fit in one row.`, `${n} + ${n} makes ${k}.`, { step: 1, is: `${k} ÷ ${n}`, draw: { lines: [`${k} ÷ ${n} = ?`] } }),
      work('Count the rows too.', tileGrid(along, { lines: [`${along} rows of ${along}`, `${along} × ${along} = [${along * along}]`] }, `${along} × ${along} = [${along * along}]`), 'The big board is just as tall as it is wide.', { step: 2, ans: String(along * along), ...mineFor(part, {
        11: 'Fitting means dividing, not taking the areas away.', 12: `${along} is one row only. There are ${along} rows.`,
      }) }),
    ],
    lines: [`${along} × ${along} = [${along * along}]`], sub: `${along * along} small boards fit.`,
  });
}

// (a) estimate by rounding.
function estimate(n, r, part, text) {
  return build({
    part, shown: text,
    marks: [
      given('n', `${n} m`, 'Tap the real side of the plot.', `The side is ${n} metres.`),
      used('r', sq(r), 'Tap the square you work out.', `${r} is close to ${n} and easier.`),
      asks('Estimate the area', 'A near answer, not the exact one.'),
    ],
    short: ['Side ', key('n', `${n} m`, 'g'), '. ', key('asked', 'Estimate the area', 'u'), ' with ', key('r', sq(r), 'y'), '.'],
    s: [SMALL(), which(`Which sum means ${sq(r)}?`, r, `Yes. Two copies of ${r}.`), multiply(r, part, notesFor(r))],
    lines: [`${two(r)} = [${num(r * r)}]`], sub: `The area is about ${num(r * r)} square metres.`,
  });
}

function difference(n, r, part, text) {
  const [x, y] = [n * n, r * r];
  const [big, small] = x > y ? [x, y] : [y, x];
  return build({
    part, shown: text,
    marks: [
      given('n', `${n} m`, 'Tap the real side of the plot.', `The exact area uses ${n}.`),
      used('r', two(r), 'Tap the estimate.', `The estimate used ${r}.`),
      asks('difference', 'The gap between the two areas.'),
    ],
    short: ['Find the ', key('asked', 'difference', 'u'), ': exact area (side ', key('n', `${n} m`, 'g'), ') and ', key('r', two(r), 'y'), '.'],
    s: [
      work('(a) asked for the estimate.', { lines: [`${two(r)} = ${y}`] }, 'That is the estimate.', { step: 1 }),
      work('(b) asked for the exact area.', { lines: [`${two(n)} = ${x}`] }, 'That is the true area.', { step: 1 }),
      check('How do you find the difference?', ['Take the smaller from the bigger', 'Add the two areas'], 'Take the smaller from the bigger',
        'Yes. A difference is a gap.', 'A difference says how far apart two numbers are.', { step: 2 }),
      work('Take the smaller area from the bigger.', { lines: [`${num(big)} − ${num(small)} = [${num(big - small)}]`] }, 'This is how far off the estimate was.', { step: 2, ans: String(big - small), ...mineFor(part, {
        6: `Difference means take away, not add.`, 9: `Square ${n} and ${r} first. Then take away.`, 10: `Take the areas apart, not ${n} and ${r}.`,
      }) }),
    ],
    lines: [`${num(big)} − ${num(small)} = [${num(big - small)}]`], sub: `The difference is ${num(big - small)} square metres.`,
  });
}

function recipe({ template, params, part, index, text }) {
  const id = tid(template);
  const { n, a, b, c, r, k } = params;
  if (['easy-work-out', 'easy-square-of', 'std-two-digit', 'std-power-form', 'std-tens'].includes(id)) return plain(n, part, text, id.replace('easy-', ''));
  if (id === 'easy-dots-word' || id === 'std-panel-word') return rows(n, part, text);
  if (id === 'easy-area-word') {
    return area(n, part, text, 'square metres', { subject: 'of the plot', marks: [
      given('q', 'square plot', 'Tap the shape of the plot.', 'A square has four equal sides.'),
      used('n', `${n} m`, 'Tap the length of a side.', `Each side is ${n} metres.`),
      asks('its area', 'The space inside the square.'),
    ] });
  }
  if (id === 'std-sum-of-squares') return sumOfSquares(a, b, part, text);
  if (id === 'exam-floor-cost') {
    if (index === 2) return cost(n, c, part, text);
    if (index === 0) {
      return build({
        part, shown: text,
        marks: [given('n', `${n} m`, 'Tap the side of the floor.', `Each side is ${n} metres.`), used('p', sq(n), 'Tap the power to work out.', `This is ${n} squared.`)],
        s: [SMALL(), which(`Which sum means ${sq(n)}?`, n, `Yes. Two copies of ${n}.`), multiply(n, part, notesFor(n))],
        lines: [`${two(n)} = [${num(n * n)}]`], sub: `${sq(n)} is ${num(n * n)}.`,
      });
    }
    return area(n, part, text, 'square metres', { subject: 'of the floor', marks: [
      given('n', `${n} m`, 'Tap the side of the floor.', `Each side is ${n} metres.`),
      asks('area of the floor', 'The space inside the square.'),
    ], short: ['Side ', key('n', `${n} m`, 'g'), '. Find the ', key('asked', 'area of the floor', 'u'), '.'] });
  }
  if (id === 'exam-compare') {
    if (index === 2) return compare(a, b, part, text);
    return plain(index ? b : a, part, text, 'work-out');
  }
  if (id === 'exam-estimate-area') {
    if (index === 0) return estimate(n, r, part, text);
    if (index === 2) return difference(n, r, part, text);
    return area(n, part, text, 'square metres', { subject: 'of the plot', marks: [
      given('n', `${n} m`, 'Tap the side of the plot.', `Each side is ${n} metres.`),
      asks('exact area', 'Use the real side, not a rounded one.'),
    ], short: ['Side ', key('n', `${n} m`, 'g'), '. Find the ', key('asked', 'exact area', 'u'), '.'] });
  }
  if (id === 'exam-two-boards') {
    if (index === 2) return fit(n, k, part, text);
    const side = index ? k : n;
    const board = index ? 'big board' : 'small board';
    return area(side, part, text, 'square centimetres', { subject: `of the ${board}`, marks: [
      given('n', `${side} cm by ${side} cm`, `Tap the size of the ${board}.`, `It is ${side} cm each way.`),
      asks(`area of the ${board}`, 'The space inside the square.'),
    ], short: [key('n', `${side} cm by ${side} cm`, 'g'), '. Find the ', key('asked', `area of the ${board}`, 'u'), '.'] });
  }
  return null;
}

export default {
  nodeId: 'POW-7.01',
  steps: ['Read the square', 'Write two copies', 'Multiply'],
  example: plain(7, { answer: '49', distractors: [] }, 'Work out 7^2.', 'work-out'),
  build: named(recipe, { 'exam-compare.2': 'more', 'exam-floor-cost.2': 'cost', 'exam-two-boards.2': 'fit', 'exam-estimate-area.2': 'diff' }),
};
