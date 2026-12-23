// "Show me" for POW-7.04: square root of a whole number. What times itself, find it, check by squaring.
import { num, mark, asks, key, check, work, mineFor, tid, given, used, build, find, times, named, drawSquare, squareUnit, tileGrid } from './pow-lib.js';
import { MEANING, findRoot, indexForm, rootSlips } from './pow-root.js';

const metres = (v, u) => `${num(v)} ${u}`;
const unit = (u) => (u === 'cm' ? 'centimetres' : 'metres');

function plain(r, part, text, id) {
  const n = r * r;
  const marks = id === 'what'
    ? [used('t', 'multiplied by itself', 'Tap how the number is used.', 'The same number goes in twice.'), given('n', String(n), 'Tap the number it must make.', `The product has to be ${n}.`, { after: 'gives' }), asks('What number', 'One number, used twice.')]
    : [given('n', `√${n}`, 'Tap the root you must find.', `The √ sign sits over ${n}.`)];
  const meaning = id === 'what'
    ? [work('A number times itself is squared.', { lines: [`You are told the answer: ${num(n)}`, 'You want the number that was used'] }, 'This going backwards is a square root.', { step: 0 })]
    : MEANING(n);
  return build({
    part, shown: text, marks,
    short: [key('n', String(n), 'g'), ' is a number times itself. Which?'],
    s: [...meaning, ...findRoot(n, r, part)],
    lines: [`√${num(n)} = [${r}]`], sub: id === 'what' ? `The number is ${r}.` : `√${num(n)} is ${r}.`,
  });
}

// The side of a square of area r^2.
function side(r, part, text, u, thing, { notes, sub, extra = {} } = {}) {
  const n = r * r;
  const area = `${n} ${u}^2`;
  const phrase = find(text, /length of one side( of [a-z ]+?(?= in ))?/);
  return build({
    part, shown: text,
    marks: [given('n', area, `Tap the area of the ${thing}.`, `The space inside is ${n}.`, extra), asks(phrase, 'How long one edge is.')],
    short: ['Area ', key('n', area, 'g'), '. Find the ', key('asked', phrase, 'u'), '.'],
    s: [
      work('Area of a square: side × side.', drawSquare('?', squareUnit(text, num(n))), 'So the side is the square root.', { step: 0 }),
      check('Which one finds the side from the area?', [`√${n}`, `${n} × 2`, `${n} ÷ 4`], `√${n}`, `Yes. Root ${n}: the number times itself.`, 'Which undoes side × side?', { step: 0 }),
      ...findRoot(n, r, part, notes ? { notes } : {}),
    ],
    lines: [`√${num(n)} = [${r}]`], sub: sub ?? `One side is ${r} ${unit(u)}.`,
  });
}

// (b) the distance once round.
function round(r, part, text, thing) {
  const n = r * r;
  const phrase = find(text, /distance once round( the [a-z]+)?|length of fence needed to go once round the field/);
  const earlier = find(text, /has an area of \d+ m\^2/);
  return build({
    part, shown: text,
    marks: [given('n', `${n} m^2`, `Tap the area of the ${thing}.`, `${n} square metres, inside.`, { after: earlier.slice(0, 5) }), asks(phrase, 'All four sides, one after another.')],
    short: ['Area ', key('n', `${n} m^2`, 'g'), '. Find the ', key('asked', phrase, 'u'), '.'],
    s: [
      work('First you need one side.', { lines: [`√${num(n)} = ${r}`] }, `Each side is ${r} metres.`, { step: 0 }),
      check('How do you go once round a square?', ['Add all four sides', 'Multiply two sides'], 'Add all four sides', 'Yes. Walk along every side.', 'Once round means every edge.', {}),
      work('Add the four sides.', { lines: [`${r} + ${r} + ${r} + ${r} = [${4 * r}]`] }, 'The answer is in metres.', { ans: String(4 * r), ...mineFor(part, {
        5: `${r} is one side. Go round all four.`, 6: `${n} is the area, not the way round.`, 2: `Find the side first: it is ${r}.`,
      }) }),
    ],
    lines: [`4 × ${r} = [${4 * r}]`], sub: `Once round is ${4 * r} metres.`,
  });
}

function fence(r, c, part, text) {
  const n = r * r;
  return build({
    part, shown: text,
    marks: [
      used('c', `KSh ${c}`, 'Tap the price of one metre.', `Each metre of fence costs KSh ${c}.`),
      given('n', `${n} m^2`, 'Tap the area of the plot.', `The side is √${n}.`),
      asks('cost of fencing right round the plot', 'Money for every metre round it.'),
    ],
    short: ['Area ', key('n', `${n} m^2`, 'g'), ', ', key('c', `KSh ${c}`, 'y'), ' a metre. Find the ', key('asked', 'cost of fencing right round the plot', 'u'), '.'],
    s: [
      work('(b) asked the distance round.', { lines: [`4 × ${r} = ${4 * r}`] }, `The fence is ${4 * r} metres long.`, { step: 2 }),
      check('Which sum gives the cost?', [`${4 * r} × ${c}`, `${r} × ${c}`, `${4 * r} + ${c}`], `${4 * r} × ${c}`, `Yes. KSh ${c} for every metre.`, 'Pay for each metre all the way round.', { step: 2 }),
      work('Multiply the metres by the price.', { lines: times(4 * r, c, true) }, 'The answer is in shillings.', { step: 2, ans: String(4 * r * c), ...mineFor(part, {
        11: `That pays for one side. There are ${4 * r} metres.`, 6: `${n} is the area. The fence is ${4 * r} metres.`, 14: `That is the metres. Now times KSh ${c}.`,
      }) }),
    ],
    lines: [`${4 * r} × ${c} = [${num(4 * r * c)}]`], sub: `The fence costs KSh ${num(4 * r * c)}.`,
  });
}

function longer(r1, r2, part, text) {
  const [n1, n2] = [r1 * r1, r2 * r2];
  return build({
    part, shown: text,
    marks: [
      used('a', `${n1} m^2`, 'Tap the first area.', 'This gives the first side.'),
      used('b', `${n2} m^2`, 'Tap the second area.', 'This gives the second side.'),
      asks('How much longer', 'The gap between the two sides.'),
    ],
    short: ['Areas ', key('a', `${n1} m^2`, 'y'), ' and ', key('b', `${n2} m^2`, 'y'), '. ', key('asked', 'How much longer', 'u'), ' is one side?'],
    s: [
      work('(a) and (b) asked for each side.', { lines: [`√${num(n1)} = ${r1}`, `√${num(n2)} = ${r2}`] }, 'Compare the sides, not the areas.', { step: 3 }),
      check('Which sum gives how much longer?', [`${r2} − ${r1}`, `${r2} + ${r1}`, `${n2} − ${n1}`], `${r2} − ${r1}`, 'Yes. The longer side take away the shorter.', 'Longer means the gap between the sides.', { step: 3 }),
      work('Take the shorter side away.', { lines: [`${r2} − ${r1} = [${r2 - r1}]`] }, 'That is the extra length in metres.', { step: 3, ans: String(r2 - r1), ...mineFor(part, {
        7: `Longer means take away, not add.`, 9: `Use the sides ${r2} and ${r1}, not the areas.`, 6: `${n2} is an area. Compare the two sides.`,
      }) }),
    ],
    lines: [`${r2} − ${r1} = [${r2 - r1}]`], sub: `It is ${r2 - r1} metres longer.`,
  });
}

// Tiles of side a on a floor of side b.
function tiles(a, b, part, text) {
  const k = b / a;
  return build({
    part, shown: text,
    marks: [
      used('a', `${a * a} cm^2`, 'Tap the area of one tile.', 'This gives the side of a tile.'),
      given('b', `${b * b} cm^2`, 'Tap the area of the floor.', 'This gives the side of the floor.'),
      asks('How many tiles', 'Count the tiles that cover it.'),
    ],
    short: ['Tile ', key('a', `${a * a} cm^2`, 'y'), ', floor ', key('b', `${b * b} cm^2`, 'g'), '. ', key('asked', 'How many tiles', 'u'), ' cover it?'],
    s: [
      work('(a) and (b) asked for both sides.', { lines: [`√${a * a} = ${a}`, `√${b * b} = ${b}`] }, 'Tiles go in rows along the floor.', { step: 3 }),
      check(`How many ${a} cm tiles fit along ${b} cm?`, [...new Set([k - 1, k, k + 1])].map(String), String(k), `${k} tiles fit in one row.`, `How many lots of ${a} make ${b}?`, { step: 3, is: `${b} ÷ ${a}` }),
      work('Count the rows too.', tileGrid(k, { lines: [`${k} rows of ${k}`, `${k} × ${k} = [${k * k}]`] }, `${k} × ${k} = [${k * k}]`), 'The floor is square, so rows match.', { step: 3, ans: String(k * k), ...mineFor(part, {
        10: `${k} is one row. There are ${k} rows.`, 8: `Divide the floor side by the tile side first.`, 13: `${k} rows of ${k}, so multiply, not add.`,
      }) }),
    ],
    lines: [`${k} × ${k} = [${k * k}]`], sub: `${k * k} tiles cover the floor.`,
  });
}

function write(n, part, text) {
  const phrase = find(text, /product of prime factors/);
  const notes = { 3: 'Those powers are for the root. Write every prime.', 12: 'A prime is missing. Keep every one you divided by.' };
  const { s } = indexForm(n, part, { answer: part.answer, notes, step: 1 });
  return build({
    part, shown: text,
    marks: [given('n', String(n), 'Tap the number to split.', `${n} is the number.`, { after: 'Write' }), asks(phrase, 'Primes multiplied together.'), mark('f', 'index form', 'g', 'Tap how to write it.', 'Repeats become powers.')],
    short: ['Write ', key('n', String(n), 'g'), ' as a ', key('asked', phrase, 'u'), ' in ', key('f', 'index form', 'g'), '.'],
    s: [work('Primes divide only by 1 and themselves.', { lines: ['Divide by the smallest prime first'] }, 'Keep going until 1 is left.', { step: 1 }), ...s],
    lines: [`${num(n)} = [${part.answer}]`], sub: `${num(n)} is ${part.answer}.`,
  });
}

// (b) Hence: halve every power.
function hence(n, r, part, text) {
  const form = part.earlier[0].answer;
  const bits = [...form.matchAll(/(\d+)(?:\^(\d+))?/g)].map((m) => ({ p: Number(m[1]), k: Number(m[2] ?? 1) }));
  const taken = bits.flatMap(({ p, k }) => Array(k / 2).fill(p));
  const what = find(text, /find √\d+|find the length of one side of the field/);
  return build({
    part, shown: text,
    marks: [mark('h', 'Hence', 'g', 'Tap the word that links the parts.', 'Use the primes from (a).'), asks(what.replace(/^find /, ''), 'The number that squares to it.')],
    short: [key('h', 'Hence', 'g'), ' find ', key('asked', what.replace(/^find /, ''), 'u'), '.'],
    s: [
      work('(a) asked for the prime factors.', { lines: [`${num(n)} = ${form}`] }, 'A root takes one from each pair.', { step: 2 }),
      check('What happens to each power for a root?', ['Halve it', 'Double it'], 'Halve it', 'Yes. Two copies give one.', 'A pair of primes gives just one.', { step: 2 }),
      work('Halve every power.', { lines: bits.map(({ p, k }) => `${p}^${k} gives ${Array(k / 2).fill(p).join(' × ')}`) }, 'Half as many copies of each prime.', { step: 2 }),
      work('Multiply the ones you took.', { lines: [`${taken.join(' × ')} = ${r}`] }, 'One from every pair.', { step: 2, ...mineFor(part, { ...rootSlips(n, r), 3: 'Keep every prime you took, then multiply them all.' }) }),
      work('Check: square your answer.', { lines: times(r, r, true) }, `It gives ${num(n)} back.`, { step: 3, ans: String(r), ...mineFor(part, rootSlips(n, r)) }),
    ],
    lines: [`√${num(n)} = [${r}]`], sub: part.prompt.includes('side') ? `One side is ${r} metres.` : `√${num(n)} is ${r}.`,
  });
}

function recipe({ template, params, part, index, text }) {
  const id = tid(template);
  const { r, c, r1, r2, a, k } = params;
  const b = a * k;
  if (['easy-root-plain', 'easy-evaluate', 'std-bigger', 'std-evaluate'].includes(id)) return plain(r, part, text, 'find');
  if (id === 'easy-what-number') return plain(r, part, text, 'what');
  if (id === 'easy-plot-side') return side(r, part, text, 'm', 'plot');
  if (id === 'std-tile-area') return side(r, part, text, 'cm', 'tile');
  if (id === 'std-side-perimeter') return index ? round(r, part, text, 'garden') : side(r, part, text, 'm', 'garden');
  if (id === 'std-index-form') return index ? hence(r * r, r, part, text) : write(r * r, part, text);
  if (id === 'exam-factors-root-fence') return index === 0 ? write(r * r, part, text) : index === 1 ? hence(r * r, r, part, text) : round(r, part, text, 'field');
  if (id === 'exam-fence-cost') return index === 0 ? side(r, part, text, 'm', 'plot') : index === 1 ? round(r, part, text, 'plot') : fence(r, c, part, text);
  if (id === 'exam-two-plots') return index === 2 ? longer(r1, r2, part, text) : side(index ? r2 : r1, part, text, 'm', `${index ? 'second' : 'first'} plot`, { extra: index ? { after: 'second has' } : {} });
  if (id === 'exam-square-tiles') return index === 2 ? tiles(a, b, part, text) : side(index ? b : a, part, text, 'cm', index ? 'floor' : 'tile', { extra: index ? { after: 'floor of' } : {} });
  return null;
}

export default {
  nodeId: 'POW-7.04',
  steps: ['Read the root sign', 'Find that number', 'One from each pair', 'Check by squaring'],
  example: plain(8, { answer: '8', distractors: [] }, 'Find √64.', 'find'),
  build: named(recipe, { 'std-side-perimeter.1': 'round', 'exam-factors-root-fence.2': 'round', 'exam-fence-cost.1': 'round', 'exam-fence-cost.2': 'cost', 'exam-two-plots.2': 'longer', 'exam-square-tiles.2': 'tiles' }),
};
