// "Show me" for POW-8.01: squares and square roots from tables. Table number and ten part, read, scale back.
import { num, mark, asks, key, check, work, mineFor, tid, given, used, build, find, named, drawSquare } from './pow-lib.js';
import { dec, trim } from './lib.js';
import { buildTable } from '../lib/tables.js';

// ---------- what the tables give ----------
const read = (a) => {
  const [h, t, o] = String(a).split('').map(Number);
  return { A: dec(a, 2), row: `${h}.${t}`, col: String(o), swapped: `Row ${h}.${o}, column ${t}`, next: `Row ${h}.${t}, column ${o === 9 ? 8 : o + 1}` };
};
function squareOf(a) {
  const sq = a * a;
  const cut = 10 ** (String(sq).length - 4);
  const value = dec(Math.floor(sq / cut) + (2 * (sq % cut) >= cut ? 1 : 0), 8 - String(sq).length);
  return { value, sign: sq % cut ? '≈' : '=' };
}
function rootOf(a) {
  const m = Math.round(Math.sqrt(a / 100) * 1000);
  return { value: dec(m, 3), sign: m * m === a * 10000 ? '=' : '≈' };
}
// The answer with commas in its whole part, decimals untouched.
const big = (v) => (v.includes('.') ? v : Number(v).toLocaleString('en-US'));
const ten = (t) => (t === 1 ? '10' : `10^${t < 0 ? '−' : ''}${Math.abs(t)}`);

const lookUp = (a, step, part, notes, kind) => {
  const r = read(a);
  return [
    work('Find it in the table.', { lines: [`Look for ${r.A}`] }, 'First two digits: the row. Third: the column.', { step, table: buildTable(kind, a / 100) }),
    check('Where do you read in the table?', [`Row ${r.row}, column ${r.col}`, r.swapped, r.next].filter((x, i, all) => all.indexOf(x) === i), `Row ${r.row}, column ${r.col}`,
      'Yes. Go along the row to that column.', 'Keep the digits in order: row first, then column.', { step, table: buildTable(kind, a / 100), ...mineFor(part, notes) }),
  ];
};
const slips = (col) => ({
  1: 'Square the ten part too, not only the table number.', 2: 'That is the table value. Now scale it back.', 3: 'Read the digits in order: row, then column.',
  4: 'Squaring is times itself, not times two.', 5: 'The point went the wrong way. Check the size.', 6: `That is the next column. Use ${col}.`,
  7: 'That is the next row. Use the first two digits.', 8: 'A root halves the power of ten.',
});

// x^2 where x = (a / 100) × 10^t.
function squareSteps(x, a, t, part, answer) {
  const tab = squareOf(a), r = read(a), notes = slips(r.col);
  const s = [
    t === 0
      ? work('The table has numbers from one to ten.', { lines: [`${x} is already in that range`] }, 'So look it up as it is.', { step: 0 })
      : work('The table has numbers from one to ten.', { lines: [`${x} = ${r.A} × ${ten(t)}`] }, `So ${r.A} is the number to look up.`, { step: 0, ...mineFor(part, notes) }),
    ...lookUp(a, 1, part, notes, 'square'),
    work('Read the square there.', { lines: [`${r.A}^2 ${tab.sign} ${t ? tab.value : `[${answer}]`}`] }, 'The table gives four figures.', { step: 1, table: buildTable('square', a / 100), lit: true, ...mineFor(part, notes) }),
  ];
  if (t) {
    s.push(
      check('What happens to the ten part?', ['Square it too', 'Leave it as it is'], 'Square it too', 'Yes. The whole number is squared.', `All of ${x} is squared.`, { step: 2, ...mineFor(part, notes) }),
      work('Square the ten part, then join.', { lines: [`${ten(t)} × ${ten(t)} = ${ten(2 * t)}`, `${tab.value} × ${ten(2 * t)} = [${answer}]`] }, t > 0 ? 'The number gets bigger.' : 'The number gets smaller.', { step: 2, ans: answer, ...mineFor(part, notes) }),
    );
  }
  return s;
}

// √x where x = (a / 100) × 10^2c.
function rootSteps(x, a, c, part, answer) {
  const tab = rootOf(a), r = read(a), notes = slips(r.col);
  const s = [
    c === 0
      ? work('The table has numbers from one to ten.', { lines: [`${x} is already in that range`] }, 'So look it up as it is.', { step: 0 })
      : work('Take out an even power of ten.', { lines: [`${x} = ${r.A} × ${ten(2 * c)}`] }, `${r.A} is the number to look up.`, { step: 0, ...mineFor(part, notes) }),
    ...lookUp(a, 1, part, notes, 'root'),
    work('Read the root there.', { lines: [`√${r.A} ${tab.sign} ${c ? tab.value : `[${answer}]`}`] }, 'The table gives four figures.', { step: 1, table: buildTable('root', a / 100), lit: true, ...mineFor(part, notes) }),
  ];
  if (c) {
    s.push(
      check('What does a root do to the power?', ['Halves it', 'Doubles it'], 'Halves it', 'Yes. Two equal halves multiply back.', 'A root goes backwards from squaring.', { step: 2, ...mineFor(part, notes) }),
      work('Root the ten part, then join.', { lines: [`√(${ten(2 * c)}) = ${ten(c)}`, `${tab.value} × ${ten(c)} = [${answer}]`] }, c > 0 ? 'The number gets bigger.' : 'The number gets smaller.', { step: 2, ans: answer, ...mineFor(part, notes) }),
    );
  }
  return s;
}

const howMark = (text) => {
  const t = find(text, /Use mathematical tables|Use tables|From the tables/);
  return mark('h', t, 'u', 'Tap how you must work.', 'Look it up. Do not work it out long.');
};

function square(x, a, t, part, text) {
  const power = `${x}^2`;
  const phrase = text.includes(power) ? power : x;
  return build({
    part, shown: text,
    marks: [howMark(text), given('n', phrase, 'Tap the number to square.', `${x} times itself.`)],
    short: [key('n', phrase, 'g'), ': square it with tables.'],
    s: squareSteps(x, a, t, part, part.answer),
    lines: [`${x}^2 ${t ? '=' : squareOf(a).sign} [${part.answer}]`].map((l) => (t && squareOf(a).sign === '≈' ? l.replace(' = ', ' ≈ ') : l)),
    sub: `The square is about ${big(part.answer)}.`,
  });
}

function root(x, a, c, part, text) {
  return build({
    part, shown: text,
    marks: [howMark(text), given('n', `√${x}`, 'Tap the root you must find.', `The √ sign sits over ${x}.`)],
    short: [key('n', `√${x}`, 'g'), ': find it with tables.'],
    s: rootSteps(x, a, c, part, part.answer),
    lines: [`√${x} ${rootOf(a).sign} [${part.answer}]`], sub: `The root is about ${part.answer}.`,
  });
}

function area(x, a, t, part, text, side, thing, unit) {
  const phrase = find(text, /its area|area of the [a-z]+ tile|area of the plot/);
  return build({
    part, shown: text,
    marks: [used('n', side, `Tap the side of the ${thing}.`, `Each side is ${side}.`), howMark(text), asks(phrase, 'Side times side.')],
    short: ['Side ', key('n', side, 'y'), '. Find ', ...(phrase === 'its area' ? [] : ['the ']), key('asked', phrase, 'u'), ' with tables.'],
    s: [
      work('Area of a square: side × side.', drawSquare(`${x} ${unit === 'metres' ? 'm' : 'cm'}`, '?'), 'The table of squares does this.', { step: 0 }),
      ...squareSteps(x, a, t, part, part.answer),
    ],
    lines: [`${x}^2 ${squareOf(a).sign} [${part.answer}]`], sub: `The area is about ${big(part.answer)} square ${unit}.`,
  });
}

function sideOf(x, a, c, part, text) {
  const areaTxt = `${x} m^2`;
  const phrase = find(text, /length of one side( of the plot)?/);
  return build({
    part, shown: text,
    marks: [given('n', areaTxt, 'Tap the area of the plot.', `The space inside is ${x}.`), howMark(text), asks(phrase, 'How long one edge is.')],
    short: ['Area ', key('n', areaTxt, 'g'), '. Find the ', key('asked', phrase, 'u'), ' with tables.'],
    s: [
      work('Side × side gives the area.', drawSquare('?', `${x} m²`), 'The table of roots finds it.', { step: 0 }),
      ...rootSteps(x, a, c, part, part.answer),
    ],
    lines: [`√${x} ${rootOf(a).sign} [${part.answer}]`], sub: `One side is about ${part.answer} metres.`,
  });
}

// "Hence": the table value from part (a), moved to another size.
function chain(x, a, t, part, text) {
  const tab = squareOf(a), A = read(a).A;
  return build({
    part, shown: text,
    marks: [mark('h', 'Hence', 'g', 'Tap the word that links the parts.', 'Use the value you already read.'), given('n', `${x}^2`, 'Tap the new square.', `The same digits as ${A}.`)],
    short: [key('h', 'Hence', 'g'), ' find ', key('n', `${x}^2`, 'g'), '.'],
    s: [
      work('(a) asked for this square.', { lines: [`${A}^2 ${tab.sign} ${tab.value}`] }, 'No need to look it up again.', { step: 1 }),
      work('Compare the new number with it.', { lines: [`${x} = ${A} × ${ten(t)}`] }, 'Same digits, different size.', { step: 0 }),
      check('What happens to the ten part?', ['Square it too', 'Leave it as it is'], 'Square it too', 'Yes. The whole number is squared.', `All of ${x} is squared.`, { step: 2, ...mineFor(part, { 1: 'Square the ten part too, not only the table number.' }) }),
      work('Square the ten part, then join.', { lines: [`${ten(t)} × ${ten(t)} = ${ten(2 * t)}`, `${tab.value} × ${ten(2 * t)} = [${part.answer}]`] }, t > 0 ? 'The number gets bigger.' : 'The number gets smaller.', { step: 2, ans: part.answer, ...mineFor(part, { 1: 'Square the ten part too.', 2: 'That is the table value. Now scale it back.', 5: 'The point went the wrong way. Check the size.' }) }),
    ],
    lines: [`${tab.value} × ${ten(2 * t)} = [${part.answer}]`], sub: `The square is about ${big(part.answer)}.`,
  });
}

// Fencing right round a square of side `side`.
function fencing(side, c, part, text, before) {
  const all = trim(dec(4 * Number(side.replace('.', '')), side.split('.')[1]?.length ?? 0));
  const price = `KSh ${c}`;
  return build({
    part, shown: text,
    marks: [used('c', price, 'Tap the price of one metre.', `Each metre of fencing costs ${price}.`), asks('cost of fencing right round the plot', 'Money for every metre round it.')],
    short: [key('c', price, 'y'), ' a metre. Find the ', key('asked', 'cost of fencing right round the plot', 'u'), '.'],
    s: [
      ...before,
      check('Which sum gives the way round?', [`4 × ${side}`, `${side} × ${side}`, `4 + ${side}`], `4 × ${side}`, 'Yes. Four equal sides.', 'Walk along all four sides.', { step: 2, ...mineFor(part, { 9: `${side} is one side. Go round all four.`, 10: 'Fencing goes round the edge, not over the area.' }) }),
      work('Find the distance round.', { lines: [`4 × ${side} = ${all}`] }, `The fence is ${all} metres long.`, { step: 2 }),
      work('Multiply the metres by the price.', { lines: [`${all} × ${c} = [${part.answer}]`] }, 'The answer is in shillings.', { step: 2, ans: part.answer, ...mineFor(part, {
        9: 'That pays for one side. Go round all four.', 10: 'Use the distance round, not the area.', 11: `That is the metres. Now times KSh ${c}.`,
      }) }),
    ],
    lines: [`${all} × ${c} = [${part.answer}]`], sub: `The fencing costs KSh ${big(part.answer)}.`,
  });
}

function times100(a, part, text) {
  const tab = squareOf(a);
  const small = part.earlier[0].answer, big = part.earlier[1].answer;
  const [x, y] = [dec(a, 2), dec(a, 1)];
  return build({
    part, shown: text,
    marks: [asks('How many times bigger', 'How many of the small fit in the big.'), mark('f', 'the first area', 'y', 'Tap what you compare against.', 'The first tile is the small one.')],
    short: [key('asked', 'How many times bigger', 'u'), ' is the second area than ', key('f', 'the first area', 'y'), '?'],
    s: [
      work('(a) and (b) asked for both areas.', { lines: [`${x}^2 ${tab.sign} ${small}`, `${y}^2 ${tab.sign} ${big}`] }, 'Now compare the two areas.', { step: 2 }),
      check('Which sum finds how many times bigger?', [`${big} ÷ ${small}`, `${big} − ${small}`, `${big} × ${small}`], `${big} ÷ ${small}`, 'Yes. Divide the big by the small.', '"Times bigger" asks how many fit.', { step: 2 }),
      work('Divide the big area by the small one.', { lines: [`${big} ÷ ${small} = [${part.answer}]`] }, 'Ten times longer and ten times wider.', { step: 2, ans: part.answer, ...mineFor(part, { 12: 'The area grows both ways, long and wide.', 13: 'How many times means divide, not take away.' }) }),
    ],
    lines: [`${big} ÷ ${small} = [${part.answer}]`], sub: `The second area is ${part.answer} times bigger.`,
  });
}

function recipe({ template, params, part, index, text }) {
  const id = tid(template);
  const { a, c } = params;
  if (id === 'easy-square-table') return square(dec(a, 2), a, 0, part, text);
  if (id === 'easy-root-table') return root(dec(a, 2), a, 0, part, text);
  if (id === 'easy-square-word') return area(dec(a, 2), a, 0, part, text, `${dec(a, 2)} m`, 'tile', 'metres');
  if (id === 'easy-root-word') return sideOf(dec(a, 2), a, 0, part, text);
  if (id === 'std-square-tens') return square(dec(a, 1), a, 1, part, text);
  if (id === 'std-square-small') return square(dec(a, 3), a, -1, part, text);
  if (id === 'std-square-hundreds') return square(dec(a, 0), a, 2, part, text);
  if (id === 'std-root-tens') return root(dec(a, 0), a, 1, part, text);
  if (id === 'std-root-small') return root(dec(a, 4), a, -1, part, text);
  if (id === 'exam-chain') return index === 0 ? square(dec(a, 2), a, 0, part, text) : chain(index === 1 ? dec(a, 4) : dec(a, 0), a, index === 1 ? -2 : 2, part, text);
  if (id === 'exam-plot-fence') {
    const side = dec(a, 1);
    return index === 0 ? area(side, a, 1, part, text, `${side} m`, 'plot', 'metres')
      : fencing(side, c, part, text, [work('The fence follows the sides.', { lines: [`Each side is ${side} m`] }, 'The area is not needed for fencing.', { step: 2 })]);
  }
  if (id === 'exam-root-fence') {
    if (index === 0) return sideOf(String(a), a, 1, part, text);
    const side = part.earlier[0].answer;
    return fencing(side, c, part, text, [work('(a) asked for one side.', { lines: [`√${a} ≈ ${side}`] }, `Each side is about ${side} metres.`, { step: 2 })]);
  }
  if (id === 'exam-two-squares') {
    if (index === 2) return times100(a, part, text);
    const x = index ? dec(a, 1) : dec(a, 2);
    return area(x, a, index, part, text, `${x} cm`, `${index ? 'second' : 'first'} tile`, 'centimetres');
  }
  return null;
}

export default {
  nodeId: 'POW-8.01',
  steps: ['Write with a ten part', 'Read the table', 'Scale back'],
  example: square('36.5', 365, 1, { answer: '1332', distractors: [] }, 'Use tables to find 36.5^2.'),
  build: named(recipe, { 'exam-plot-fence.1': 'cost', 'exam-root-fence.1': 'cost', 'exam-two-squares.2': 'times' }),
};
