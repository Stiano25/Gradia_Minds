// "Show me" for POW-7.05: square root of a fraction or a decimal. Root the parts, place them, check by squaring.
import { num, mark, asks, key, check, work, mineFor, tid, given, used, build, find, named, drawSquare, squareUnit, tileGrid } from './pow-lib.js';
import { dec, trim } from './lib.js';

const WORDS = ['no', 'one', 'two', 'three', 'four'];
const places = (k) => `${WORDS[k]} decimal ${k === 1 ? 'place' : 'places'}`;
const areaSlip = (x) => ({ 9: 'That goes round the square. You want one side.', 10: `${x} is the area. A side is its root.` });

const MEANING = (under) => [
  work('What the root sign asks.', { lines: ['√ undoes squaring', 'Find one number that makes it, times itself'] }, 'The same number is used twice.', { step: 0 }),
  check(`What does √${under} ask?`, [`Which number × itself makes ${under}?`, `What is half of ${under}?`, `What is ${under} × ${under}?`], `Which number × itself makes ${under}?`,
    'Yes. It goes backwards from a square.', 'A root asks what was squared.', { step: 0 }),
];
const under = (x) => (x.includes('/') ? `(${x})` : x);
const AREA = (x, text) => [
  work('Area of a square: side × side.', drawSquare('?', squareUnit(text, x)), 'So the side is the square root.', { step: 0 }),
  check('Which one finds the side from the area?', [`√${under(x)}`, `${x} × 2`, `${x} ÷ 4`], `√${under(x)}`, 'Yes. Root it: the number times itself.', 'Which undoes side × side?', { step: 0 }),
];
// "Which number times itself makes N?"
const rootCheck = (N, r, part, notes) => (r < 3 ? work(`What times itself makes ${N}?`, { lines: [`${r} × ${r} = ${N}`] }, `So the root of ${N} is ${r}.`, { step: 1, ...mineFor(part, notes) }) : check(`Which number × itself makes ${N}?`, [r - 1, r, r + 1].map(String), String(r), `${r}. It works.`,
  `Try each one times itself. Which gives ${N}?`, { step: 1, is: `√${N}`, draw: { lines: [`□ × □ makes ${N}`] }, ...mineFor(part, notes) }));

// √(a²/b²) = a/b
function fracRoot(a, b, part, notes, { final = part.answer } = {}) {
  const [A, B] = [a * a, b * b];
  return [
    work('Root the top and the bottom apart.', { lines: [`Top: ${A}`, `Bottom: ${B}`] }, 'Do one number at a time.', { step: 1, ...mineFor(part, notes) }),
    rootCheck(A, a, part, notes),
    work(`Now the bottom, ${B}.`, { lines: [`${b} × ${b} = ${B}`] }, `So the root of ${B} is ${b}.`, { step: 1 }),
    work('Put the top root over the bottom root.', { lines: [`√(${A}/${B}) = [${a}/${b}]`] }, 'Top stays on top.', { step: 2, ...(final ? { ans: final } : {}), ...mineFor(part, notes) }),
    // With a top root under 3, the two squaring lines above are already the check.
    ...(a < 3 ? [] : [work('Check: square your answer.', { lines: [`${a}/${b} × ${a}/${b} = ${A}/${B}`] }, 'It gives the fraction back.', { step: 3, ...mineFor(part, notes) })]),
  ];
}
// √(d² / 10^2k) = d / 10^k
function decRoot(d, k, part, notes, { final = part.answer } = {}) {
  const x = dec(d * d, 2 * k), r = dec(d, k), N = d * d;
  return [
    work('Set the point aside first.', { lines: [`${x} = ${N}/${100 ** k}`] }, `Now the digits are just ${N}.`, { step: 1 }),
    rootCheck(num(N), d, part, notes),
    work('Count the places under the root.', { lines: [`${x} has ${places(2 * k)}`] }, 'The root has half as many.', { step: 2, ...mineFor(part, notes) }),
    check('How many decimal places will the root have?', [...new Set([WORDS[k], WORDS[2 * k], WORDS[3]])], WORDS[k], `${WORDS[k][0].toUpperCase()}${WORDS[k].slice(1)}. Half of ${WORDS[2 * k]}.`,
      `Two copies of the root share ${WORDS[2 * k]}.`, { step: 2, ...mineFor(part, notes) }),
    work(`Give ${d} that many places.`, { lines: [`√${x} = [${r}]`] }, String(r).startsWith('0.0') ? 'A zero goes in front to make the places.' : 'Count the places from the right.', { step: 2, ...(final ? { ans: final } : {}), ...mineFor(part, notes) }),
    work('Check: square your answer.', { lines: [`${r} × ${r} = ${trim(x)}`] }, 'It gives the number back.', { step: 3, ...mineFor(part, notes) }),
  ];
}
const fracSlips = (a, b) => ({ 1: '√ goes backwards. Do not square the parts.', 2: `Root the bottom too: ${b * b}.`, 3: `Root the top too: ${a * a}.`, 4: `${a} is the top root. Keep it on top.`, 8: 'Halving is not a root.', ...areaSlip(`${a * a}/${b * b}`) });
const decSlips = (d, k) => { const x = dec(d * d, 2 * k); return { 5: `The root of ${x} needs ${places(k)}.`, 6: 'Put the decimal point back.', 7: `That is one place too far. You need ${places(k)}.`, 8: 'Halving is not a root. Find what times itself.', ...areaSlip(x) }; };

function fracPlain(a, b, part, text, id) {
  const under = `${a * a}/${b * b}`;
  const marks = [given('n', `√(${under})`, 'Tap the root you must find.', `The √ sign covers ${under}.`)];
  if (id === 'to-dec') marks.push(mark('f', 'as a decimal', 'u', 'Tap how to write the answer.', 'With a point, not as a fraction.'));
  const dp = id === 'to-dec';
  const s = [...MEANING(`(${under})`), ...fracRoot(a, b, part, fracSlips(a, b), { final: dp ? null : part.answer })];
  if (dp) s.splice(a < 3 ? s.length : -1, 0, work('Now write it as a decimal.', { lines: [`${a}/${b} = [${part.answer}]`] }, 'Tenths go one place after the point.', { step: 2, ans: part.answer, ...mineFor(part, { 5: 'Tenths need one place after the point.', 6: 'Put the decimal point back.', 1: '√ goes backwards. Do not square the parts.' }) }));
  return build({ part, shown: text, marks, s, lines: [`√(${under}) = [${part.answer}]`], sub: `The root is ${part.answer}.` });
}

function decPlain(d, k, part, text, id) {
  const x = dec(d * d, 2 * k);
  const marks = [given('n', `√${x}`, 'Tap the root you must find.', `The √ sign sits over ${x}.`)];
  if (id === 'write') marks.push(mark('f', 'as a decimal', 'u', 'Tap how to write the answer.', 'With a point, not as a fraction.'));
  if (id === 'no-calc') marks.push(mark('f', 'Without a calculator', 'u', 'Tap how you must work.', 'Use what you know about squares.'));
  return build({ part, shown: text, marks, short: [key('n', `√${x}`, 'g'), ': find it.'], s: [...MEANING(x), ...decRoot(d, k, part, decSlips(d, k))], lines: [`√${x} = [${part.answer}]`], sub: `√${x} is ${part.answer}.` });
}

// The side of a square whose area is a fraction or a decimal.
function side(part, text, thing, x, body, { unit = 'metres', after = null } = {}) {
  const area = `${x} m^2`;
  const phrase = find(text, /length of one side( of [a-z ]+?(?= in ))?/);
  return build({
    part, shown: text,
    marks: [given('n', area, `Tap the area of the ${thing}.`, `The space inside is ${x}.`, after ? { after } : {}), asks(phrase, 'How long one edge is.')],
    short: ['Area ', key('n', area, 'g'), '. Find the ', key('asked', phrase, 'u'), '.'],
    s: [...AREA(x, text), ...body], lines: [`√${x.includes('/') ? `(${x})` : x} = [${part.answer}]`], sub: `One side is ${part.answer} ${unit}.`,
  });
}
const fracSide = (a, b, part, text, thing, extra) => side(part, text, thing, `${a * a}/${b * b}`, fracRoot(a, b, part, fracSlips(a, b)), extra);
const decSide = (d, k, part, text, thing, extra) => side(part, text, thing, dec(d * d, 2 * k), decRoot(d, k, part, decSlips(d, k)), extra);

// (b) the distance once round.
function round(d, part, text, thing) {
  const x = dec(d * d, 2), r = dec(d, 1), all = trim(dec(4 * d, 1));
  const phrase = find(text, /distance once round the [a-z]+|distance round the [a-z]+/);
  return build({
    part, shown: text,
    marks: [given('n', `${x} m^2`, `Tap the area of the ${thing}.`, 'This is the space inside.'), asks(phrase, 'All four sides, one after another.')],
    short: ['Area ', key('n', `${x} m^2`, 'g'), '. Find the ', key('asked', phrase, 'u'), '.'],
    s: [
      work('(a) asked for one side.', { lines: [`√${x} = ${r}`] }, `Each side is ${r} metres.`, { step: 0 }),
      check('How do you go once round a square?', ['Add all four sides', 'Multiply two sides'], 'Add all four sides', 'Yes. Walk along every side.', 'Once round means every edge.'),
      work('Add the four sides.', { lines: [`${r} + ${r} + ${r} + ${r} = [${all}]`] }, 'Line up the points to add.', { ans: part.answer, ...mineFor(part, { 17: `${r} is one side. Go round all four.`, 10: `${x} is the area, not the way round.` }) }),
    ],
    lines: [`4 × ${r} = [${all}]`], sub: `Once round is ${part.answer} metres.`,
  });
}

function edging(d, c, part, text) {
  const x = dec(d * d, 2), r = dec(d, 1), all = trim(dec(4 * d, 1));
  const price = find(text, /KSh \d+/);
  return build({
    part, shown: text,
    marks: [used('c', price, 'Tap the price of one metre.', `Each metre of edging costs KSh ${c}.`), given('n', `${x} m^2`, 'Tap the area of the carpet.', 'The side is its root.'), asks('cost of edging right round the carpet', 'Money for every metre round it.')],
    short: ['Area ', key('n', `${x} m^2`, 'g'), ', ', key('c', price, 'y'), ' a metre. Find the ', key('asked', 'cost of edging right round the carpet', 'u'), '.'],
    s: [
      work('(b) asked the distance round.', { lines: [`4 × ${r} = ${all}`] }, `The edging is ${all} metres long.`, { step: 2 }),
      check('Which sum gives the cost?', [`${all} × ${c}`, `${r} × ${c}`, `${all} + ${c}`], `${all} × ${c}`, `Yes. KSh ${c} for every metre.`, 'Pay for each metre all the way round.', { step: 2 }),
      work('Multiply the metres by the price.', { lines: [`${all} × ${c} = [${num(Number(part.answer))}]`] }, 'The answer is in shillings.', { step: 2, ans: part.answer, ...mineFor(part, {
        11: `That pays for one side. There are ${all} metres.`, 12: `That is the metres. Now times KSh ${c}.`, 10: `${x} is the area. Edging goes round.`,
      }) }),
    ],
    lines: [`${all} × ${c} = [${num(Number(part.answer))}]`], sub: `The edging costs KSh ${num(Number(part.answer))}.`,
  });
}

function longer(a1, a2, part, text) {
  const [x, y] = [dec(a1 * a1, 2), dec(a2 * a2, 2)];
  const [p, q] = [dec(a1, 1), dec(a2, 1)];
  return build({
    part, shown: text,
    marks: [used('a', `${x} m^2`, 'Tap the first area.', 'This gives the first side.'), used('b', `${y} m^2`, 'Tap the second area.', 'This gives the second side.'), asks('How much longer', 'The gap between the two sides.')],
    short: ['Areas ', key('a', `${x} m^2`, 'y'), ' and ', key('b', `${y} m^2`, 'y'), '. ', key('asked', 'How much longer', 'u'), ' is one side?'],
    s: [
      work('(a) and (b) asked for each side.', { lines: [`√${x} = ${p}`, `√${y} = ${q}`] }, 'Compare the sides, not the areas.', { step: 3 }),
      check('Which sum gives how much longer?', [`${q} − ${p}`, `${q} + ${p}`, `${y} − ${x}`], `${q} − ${p}`, 'Yes. The longer side take away the shorter.', 'Longer means the gap between the sides.', { step: 3 }),
      work('Take the shorter side away.', { lines: [`${q} − ${p} = [${part.answer}]`] }, 'That is the extra length in metres.', { step: 3, ans: part.answer, ...mineFor(part, { 15: 'Longer means take away, not add.', 10: 'Those are areas. Compare the two sides.' }) }),
    ],
    lines: [`${q} − ${p} = [${part.answer}]`], sub: `It is ${part.answer} metres longer.`,
  });
}

// Tiles along one side, then on the whole bed. `s1` the bed side, `t` the tile side.
function along(s1, t, m, areas, part, text) {
  const [A, B] = areas;
  return build({
    part, shown: text,
    marks: [used('a', `${A} m^2`, 'Tap the area of the bed.', 'This gives the side of the bed.'), used('b', `${B} m^2`, 'Tap the area of one tile.', 'This gives the side of a tile.'), asks('How many tiles fit along one side', 'Count one row only.')],
    short: ['Bed ', key('a', `${A} m^2`, 'y'), ', tile ', key('b', `${B} m^2`, 'y'), '. ', key('asked', 'How many tiles fit along one side', 'u'), '?'],
    s: [
      work('(a) and (b) asked for both sides.', { lines: [`Bed side: ${s1} m`, `Tile side: ${t} m`] }, 'Tiles go end to end along one side.', { step: 3 }),
      check('Which sum counts the tiles in one row?', [`${s1} ÷ ${t}`, `${s1} − ${t}`, `${s1} × ${t}`], `${s1} ÷ ${t}`, 'Yes. How many tile sides fit.', 'How many lots of the tile side fit?', { step: 3 }),
      work('Divide the bed side by the tile side.', { lines: [`${s1} ÷ ${t} = [${m}]`] }, `${m} tiles fit end to end.`, { step: 3, ans: String(m), ...mineFor(part, { 13: 'That is the whole bed. Count one row only.', 14: 'Divide the sides. Do not multiply.' }) }),
    ],
    lines: [`${s1} ÷ ${t} = [${m}]`], sub: `${m} tiles fit along one side.`,
  });
}
function cover(s1, t, m, areas, part, text) {
  const [A, B] = areas;
  return build({
    part, shown: text,
    marks: [used('a', `${A} m^2`, 'Tap the area of the bed.', 'The whole bed must be covered.'), used('b', `${B} m^2`, 'Tap the area of one tile.', 'Each tile covers this much.'), asks('How many tiles cover the bed', 'Every row of tiles together.')],
    short: ['Bed ', key('a', `${A} m^2`, 'y'), ', tile ', key('b', `${B} m^2`, 'y'), '. ', key('asked', 'How many tiles cover the bed', 'u'), '?'],
    s: [
      work('(c) asked for one row.', { lines: [`√${A.includes('/') ? `(${A})` : A} = ${s1}`, `√${B.includes('/') ? `(${B})` : B} = ${t}`, `${s1} ÷ ${t} = ${m}`] }, `One row has ${m} tiles. The rows match.`, { step: 3 }),
      work('Count the rows too.', tileGrid(m, { lines: [`${m} rows of ${m}`, `${m} × ${m} = [${m * m}]`] }, `${m} × ${m} = [${m * m}]`), 'Rows times tiles in each row.', { step: 3, ans: String(m * m), ...mineFor(part, { 13: `${m} is one row. There are ${m} rows.`, 16: `${m} rows of ${m}, so multiply, not add.`, 14: 'Count whole tiles, not metres.' }) }),
    ],
    lines: [`${m} × ${m} = [${m * m}]`], sub: `${m * m} tiles cover the bed.`,
  });
}

function recipe({ template, params, part, index, text }) {
  const id = tid(template);
  const { a, b, d, k, c, m, a1, a2 } = params;
  if (id === 'easy-frac-plain' || id === 'std-frac-bigger') return fracPlain(a, b, part, text, 'root');
  if (id === 'easy-frac-word') return fracSide(a, b, part, text, 'bed');
  if (id === 'std-frac-to-dec') return fracPlain(c, 10, part, text, 'to-dec');
  if (id === 'easy-dec-plain') return decPlain(d, k, part, text, 'root');
  if (id === 'easy-dec-write') return decPlain(d, k, part, text, 'write');
  if (id === 'std-dec-places') return decPlain(d, k, part, text, 'no-calc');
  if (id === 'std-tile-side') return decSide(d, k, part, text, 'tile');
  if (id === 'std-two-parts') return index ? round(d, part, text, 'mat') : decSide(d, k, part, text, 'mat');
  if (id === 'exam-carpet') return index === 0 ? decSide(d, 1, part, text, 'carpet') : index === 1 ? round(d, part, text, 'carpet') : edging(d, c, part, text);
  if (id === 'exam-two-mats') return index === 2 ? longer(a1, a2, part, text) : decSide(index ? a2 : a1, 1, part, text, `${index ? 'second' : 'first'} mat`, index ? { after: 'second has' } : {});
  if (id === 'exam-frac-bed') {
    const areas = [`${a * a}/${b * b}`, `1/${b * b}`];
    if (index === 0) return fracSide(a, b, part, text, 'bed');
    if (index === 1) return fracSide(1, b, part, text, 'tile', { after: 'tiles of' });
    return index === 2 ? along(`${a}/${b}`, `1/${b}`, a, areas, part, text) : cover(`${a}/${b}`, `1/${b}`, a, areas, part, text);
  }
  if (id === 'exam-tiles-bed') {
    const A = a * m, areas = [dec(A * A, 2), dec(a * a, 2)];
    if (index === 0) return decSide(A, 1, part, text, 'bed');
    if (index === 1) return decSide(a, 1, part, text, 'tile', { after: 'tiles of' });
    const [s1, t] = [trim(dec(A, 1)), trim(dec(a, 1))];
    return index === 2 ? along(s1, t, m, areas, part, text) : cover(s1, t, m, areas, part, text);
  }
  return null;
}

export default {
  nodeId: 'POW-7.05',
  steps: ['Read the root sign', 'Root the numbers', 'Place the root', 'Check by squaring'],
  example: fracPlain(3, 4, { answer: '3/4', distractors: [] }, 'Find √(9/16).', 'root'),
  build: named(recipe, { 'std-two-parts.1': 'round', 'exam-carpet.1': 'round', 'exam-carpet.2': 'cost', 'exam-two-mats.2': 'longer', 'exam-frac-bed.2': 'tiles', 'exam-frac-bed.3': 'tiles', 'exam-tiles-bed.2': 'tiles', 'exam-tiles-bed.3': 'tiles' }),
};
