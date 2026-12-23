// "Show me" for POW-9.01: cubes. Write three copies, multiply two, then multiply once more.
import { num, check, work, mineFor, tid, given, used, asks, key, build, times, named, drawSquare, drawBox, tileGrid, blocks, lengthUnit } from './pow-lib.js';
import { dec } from './lib.js';

const mul = (a, b, end = false) => (a === 10 || b === 10 ? [`${num(a)} × ${num(b)} = ${end ? `[${num(a * b)}]` : num(a * b)}`] : times(a, b, end));
const slips = (n, sq) => ({
  1: 'Do not times by three. Write three copies.',
  2: `${num(sq)} is only the square. Use one more ${n}.`,
  3: `${num(sq)} × ${num(sq)} uses too many. Times ${n} once.`,
  4: 'Do not add. Multiply the copies.',
});

const MEANING = (n) => [
  work('What a cube means.', { lines: ['Three copies of one number', 'Multiply them together'] }, 'The small raised number counts the copies.', { step: 0 }),
  check(`Which sum gives the cube of ${n}?`, [`${n} × ${n} × ${n}`, `${n} × 3`, `${n} × ${n}`], `${n} × ${n} × ${n}`, `Yes. Three ${n}s multiplied.`, 'Count the copies being multiplied.', { step: 0 }),
];
const VOLUME = (n, thing, u) => [
  work('How to fill a cube.', blocks(n, drawBox(`${n} ${u}`), u), 'All three edges are the same length.', { step: 0 }),
  check(`Which sum gives the ${thing}?`, [`${n} × ${n} × ${n}`, `${n} × 3`, `${n} × ${n}`], `${n} × ${n} × ${n}`, 'Yes. Length, width and height.', 'A cube has three directions.', { step: 0 }),
];
// The two multiplications, ending on the answer.
function cube(n, part, { first = 'Multiply the first two.', second = 'Multiply once more.', after = 'That is only the square so far.', notes } = {}) {
  const sq = n * n, v = sq * n;
  const said = mineFor(part, notes ?? slips(n, sq));
  return [
    work(first, { lines: mul(n, n) }, after, { step: 1, ...said }),
    work(second, { lines: mul(sq, n, true) }, `Now all three ${n}s are used.`, { step: 2, ans: part.answer, ...said }),
  ];
}
const done = (n) => [`${n} × ${n} × ${n} = [${num(n ** 3)}]`];

function plain(n, part, text, id) {
  let marks;
  if (id === 'easy-cube-of') marks = [given('n', `cube of ${n}`, 'Tap what you must work out.', `It means three ${n}s multiplied.`)];
  else if (id === 'easy-write-out') marks = [given('n', `${n} × ${n} × ${n}`, 'Tap the sum you must work out.', `Three ${n}s, all multiplied.`)];
  else marks = [given('n', `${n}^3`, 'Tap the power you must work out.', `The base is ${n}. It is cubed.`)];
  const start = id === 'easy-write-out'
    ? [check('What do you do first?', [`${n} × ${n}`, `${n} × 3`, `${n} + ${n}`], `${n} × ${n}`, 'Yes. Two at a time.', 'These are times signs. Take two numbers.', { step: 0 })]
    : MEANING(n);
  return build({ part, shown: text, marks, s: [...start, ...cube(n, part)], lines: done(n), sub: `The answer is ${num(n ** 3)}.` });
}

function substitute(n, part, text) {
  return build({
    part, shown: text,
    marks: [given('v', `x = ${n}`, 'Tap what x stands for.', `Put ${n} where you see x.`), asks('x^3', 'The cube of that number.')],
    s: [work('Swap the letter for the number.', { lines: [`x stands for ${n}`] }, `So you need the cube of ${n}.`, { step: 0 }), ...MEANING(n), ...cube(n, part)],
    lines: done(n), sub: `x^3 is ${num(n ** 3)}.`,
  });
}

function decimal(k, part, text) {
  const x = dec(k, 1), sq = dec(k * k, 2);
  const notes = {
    1: 'Do not times by three. Write three copies.',
    2: `${sq} is only the square. Use one more ${x}.`,
    3: `${sq} × ${sq} uses too many. Times ${x} once.`,
    4: 'Do not add. Multiply the copies.',
    10: 'Check the point. Count all the decimal places.',
  };
  const said = mineFor(part, notes);
  return build({
    part, shown: text,
    marks: [given('n', `${x}^3`, 'Tap the power you must work out.', `The base is ${x}. It is cubed.`)],
    s: [
      ...MEANING(x),
      work('Multiply the first two.', { lines: [...(k > 12 || k === 12 ? [`${x} = ${k}/10`] : []), `${k} × ${k} = ${k * k}`, `${x} × ${x} = ${sq}`] }, 'One decimal place each makes two places.', { step: 1, ...said }),
      check(`How many decimal places in ${sq} × ${x}?`, ['one', 'two', 'three'], 'three', 'Three. Two places and one more.', 'Add the places of both numbers.', { step: 2 }),
      work('Multiply the digits without points.', { lines: mul(k * k, k) }, 'The point goes back in next.', { step: 2, ...said }),
      work('Put three decimal places back.', { lines: [`${sq} × ${x} = [${part.answer}]`] }, String(part.answer).startsWith('0.0') ? 'Zeros go in front to make the places.' : 'Count the places from the right.', { step: 2, ans: part.answer, ...said }),
    ],
    lines: [`${x} × ${x} × ${x} = [${part.answer}]`], sub: `The answer is ${part.answer}.`,
  });
}

function solid(n, part, text, { edge, asked, askedSay, thing, start, short }) {
  return build({
    part, shown: text,
    marks: [given('n', edge, 'Tap the length of each edge.', `Every edge is ${n}.`), asks(asked, askedSay)],
    short: short && [short, '. Find the ', key('asked', asked, 'u'), '.'],
    s: [...(start ?? VOLUME(n, thing, lengthUnit(text))), ...cube(n, part, { first: 'Multiply two edges first.', second: 'Multiply by the third edge.', after: 'That covers one flat face.' })],
    lines: done(n), sub: `The answer is ${num(n ** 3)}.`,
  });
}
const puzzle = (n, part, text) => solid(n, part, text, {
  edge: `${n} along each edge`, asked: 'How many small cubes', askedSay: 'Count every one, inside too.',
  start: [
    work('Build it layer on layer.', { lines: [`One layer: ${n} rows of ${n}`, `${n} layers are stacked`] }, 'Rows, then layers.', { step: 0 }),
    check('Which sum counts all the small cubes?', [`${n} × ${n} × ${n}`, `${n} × 3`, `${n} × ${n}`], `${n} × ${n} × ${n}`, 'Yes. Every layer is counted.', 'One layer is not the whole puzzle.', { step: 0 }),
  ],
});

// ---- exam parts ----
function total(n, k, part, text) {
  const v = n ** 3, t = v * k;
  const said = mineFor(part, { 5: 'Each box adds its whole volume. Multiply.', 6: 'Cube one edge first, then count boxes.', 1: 'Cube the edge. Do not times by three.' });
  return build({
    part, shown: text,
    marks: [given('n', `${n} cm`, 'Tap the edge of one box.', `Every edge is ${n}.`), used('k', `${k} of these boxes`, 'Tap how many boxes.', `There are ${k}, all the same size.`), asks('total volume', 'The space in all of them together.')],
    short: ['Edge ', key('n', `${n} cm`, 'g'), '. ', key('k', `${k} boxes`, 'y'), '. Find the ', key('asked', 'total volume', 'u'), '.'],
    s: [
      work('(a) found one box.', { lines: done(n).map((l) => l.replace(/[[\]]/g, '')) }, 'Every box holds this much.', { step: 2 }),
      check('Which sum gives the total?', [`${v} × ${k}`, `${v} + ${k}`, `${v} × ${n}`], `${v} × ${k}`, `Yes. ${k} lots of ${v}.`, 'Count one volume for each box.', { step: 2 }),
      work('Multiply by the number of boxes.', { lines: mul(v, k, true) }, `That is ${k} boxes of ${v}.`, { step: 2, ans: part.answer, ...said }),
    ],
    lines: [`${v} × ${k} = [${num(t)}]`], sub: `The total volume is ${num(t)} cubic centimetres.`,
  });
}

function floor(n, part, text) {
  const f = n * n;
  return build({
    part, shown: text,
    marks: [given('n', `edges of ${n} m`, 'Tap the length of each edge.', `Every edge is ${n} metres.`), asks('area of the floor', 'The flat square you stand on.')],
    s: [
      work('The floor is one square face.', tileGrid(n, drawSquare(`${n} m`), undefined, 'm'), 'A flat face uses two edges.', { step: 1 }),
      check('Which sum gives the floor?', [`${n} × ${n}`, `${n} + ${n}`, `${n} × ${n} × ${n}`], `${n} × ${n}`, 'Yes. Two edges.', 'The floor is flat. It has no height.', { step: 1 }),
      work('Multiply the two edges.', { lines: [`${n} × ${n} = [${f}]`] }, 'The answer is in square metres.', { step: 1, ans: part.answer, ...mineFor(part, { 1: 'Times the edge by itself, not two.', 4: 'Do not add. Multiply the two edges.' }) }),
    ],
    lines: [`${n} × ${n} = [${f}]`], sub: `The floor is ${f} square metres.`,
  });
}
function crate(n, part, text) {
  const f = n * n, v = f * n;
  const said = mineFor(part, { 3: `Times ${f} by the edge, not itself.`, 2: `${f} is only the floor. Go up too.`, 1: 'Do not times the edge by three.' });
  return build({
    part, shown: text,
    marks: [used('a', 'your answer to (a)', 'Tap what you must use.', `The floor area was ${f}.`), asks('volume of the crate', 'All the space inside it.')],
    short: ['Use ', key('a', 'your answer to (a)', 'y'), '. Find the ', key('asked', 'volume of the crate', 'u'), '.'],
    s: [
      work('(a) found the floor.', { lines: [`${n} × ${n} = ${f}`] }, 'Now build the floor upwards.', { step: 1 }),
      check('Which sum gives the volume?', [`${f} × ${n}`, `${f} × ${f}`, `${f} + ${n}`], `${f} × ${n}`, `Yes. The floor, ${n} metres high.`, 'Floor area times the height.', { step: 2 }),
      work('Multiply the floor by the height.', { lines: mul(f, n, true) }, 'The answer is in cubic metres.', { step: 2, ans: part.answer, ...said }),
    ],
    lines: [`${f} × ${n} = [${v}]`], sub: `The volume is ${v} cubic metres.`,
  });
}

const smallDice = (m, part, text) => solid(m, part, text, {
  edge: `small dice has edges of ${m} cm`, short: key('n', `small dice has edges of ${m} cm`, 'g'), asked: 'volume of the small dice', askedSay: 'Only the small one, for now.', thing: 'small volume',
});
function more(n, m, part, text) {
  const [B, S] = [n ** 3, m ** 3], d = B - S;
  const said = mineFor(part, { 8: 'Find both volumes first, then take away.', 9: 'How many more means take away.', 1: 'Cube each edge. Do not times by three.' });
  return build({
    part, shown: text,
    marks: [used('b', `edges of ${n} cm`, 'Tap the edge of the big dice.', `You still need its volume.`), used('a', 'your answer to (a)', 'Tap what you already have.', `The small dice holds ${S}.`), asks('How many more', 'The gap between the two volumes.')],
    short: [key('b', `edges of ${n} cm`, 'y'), ' and ', key('a', 'your answer to (a)', 'y'), ': ', key('asked', 'How many more', 'u'), '?'],
    s: [
      work('Find the big volume.', { lines: [...mul(n, n), ...mul(n * n, n)] }, `The big dice holds ${B}.`, { step: 2, ...said }),
      check('Which sum gives how many more?', [`${B} − ${S}`, `${B} + ${S}`, `${n} − ${m}`], `${B} − ${S}`, 'Yes. Big volume take away small.', 'More means the gap between the volumes.', { step: 2 }),
      work('Take the small volume away.', { lines: [`${B} − ${S} = [${d}]`] }, 'That is how much extra it holds.', { step: 2, ans: part.answer, ...said }),
    ],
    lines: [`${B} − ${S} = [${d}]`], sub: `It holds ${d} cubic centimetres more.`,
  });
}

function coefficient(n, c, part, text) {
  const v = n ** 3, t = c * v;
  const said = mineFor(part, { 7: `Only x is cubed, not the ${c}.`, 1: 'Cube x. Do not times it by three.', 2: `Use the cube ${v}, not the square.` });
  return build({
    part, shown: text,
    marks: [given('v', `x = ${n}`, 'Tap what x stands for.', `Here x is ${n}.`), asks(`${c}x^3`, `${c} lots of x cubed.`)],
    s: [
      work('(a) found the cube.', { lines: [`${n}^3 = ${v}`] }, 'So you know what x cubed is.', { step: 2 }),
      check(`What does ${c}x^3 mean?`, [`${c} × ${v}`, `(${c} × ${n})^3`, `${c} + ${v}`], `${c} × ${v}`, 'Yes. Cube first, then times.', 'The small number sits on x only.', { step: 2 }),
      work('Only x gets copied.', { lines: [`One ${c}, then three ${n}s`, `${c} × ${n} × ${n} × ${n}`] }, `The ${c} is there once.`, { step: 0, ...mineFor(part, { 7: `Only x is cubed, not the ${c}.` }) }),
      work('Multiply the cube by the front number.', { lines: mul(v, c, true) }, `That is ${c} lots of ${v}.`, { step: 2, ans: part.answer, ...said }),
    ],
    lines: [`${c} × ${v} = [${num(t)}]`], sub: `The value is ${num(t)}.`,
  });
}

function recipe({ template, params, part, index, text }) {
  const id = tid(template).replace(/\d$/, '');
  const { n, k, m, c } = params;
  if (['easy-work-out', 'easy-cube-of', 'easy-write-out', 'std-evaluate'].includes(id)) return plain(n, part, text, id);
  if (id === 'std-substitute') return substitute(n, part, text);
  if (id === 'std-decimal') return decimal(k, part, text);
  if (id === 'easy-box-word') return solid(n, part, text, { edge: `${n} cm`, asked: 'volume', askedSay: 'The space inside the box.', thing: 'volume' });
  if (id === 'std-tank-word') return solid(n, part, text, { edge: `${n} m`, asked: 'How many cubic metres of water', askedSay: 'The space inside the tank.', thing: 'water it holds' });
  if (id === 'std-puzzle-word') return puzzle(n, part, text);
  if (id === 'exam-boxes-packed') return index ? total(n, k, part, text) : solid(n, part, text, { edge: `${n} cm`, asked: 'volume of one box', askedSay: 'Just one box for now.', thing: 'volume' });
  if (id === 'exam-crate-word') return index ? crate(n, part, text) : floor(n, part, text);
  if (id === 'exam-dice-word') return index ? more(n, m, part, text) : smallDice(m, part, text);
  if (id === 'exam-coefficient') return index ? coefficient(n, c, part, text) : plain(n, part, text, 'work-out');
  return null;
}

export default {
  nodeId: 'POW-9.01',
  steps: ['Write three copies', 'Multiply two', 'Multiply once more'],
  example: plain(4, { answer: '64', distractors: [] }, 'Work out 4^3.', 'work-out'),
  build: named(recipe, { 'exam-dice-word.1': 'more', 'exam-coefficient.1': 'front', 'exam-boxes-packed.1': 'volume' }),
};
