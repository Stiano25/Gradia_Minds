// "Show me" for POW-8.02: squares and roots by calculator. Choose the key, key what is inside, round at the end.
import { num, mark, asks, key, check, work, mineFor, tid, given, used, build, find, named, drawSquare, squareUnit } from './pow-lib.js';
import { dec, trim, read } from './lib.js';

const isqrt = (n) => { if (n < 2n) return n; let x = n, y = (x + 1n) / 2n; while (y < x) { x = y; y = (x + n / x) / 2n; } return x; };
// √(t / 10^p): the whole-number part of it at q places, and the same rounded.
function rootAt(t, p, q) {
  const n = BigInt(t) * 10n ** BigInt(2 * q - p);
  const cut = isqrt(n);
  return { cut, rounded: (2n * cut + 1n) ** 2n <= 4n * n ? cut + 1n : cut, exact: cut * cut === n };
}
const at = (v, q) => dec(Number(v), q);
const places = (dp) => (dp === 1 ? 'one decimal place' : 'two decimal places');

const slips = {
  1: 'Both squares go inside the root sign.', 2: 'That is before the root. Press √.', 3: 'That squares it. This needs the √ key.', 4: 'Add first, then take one root.',
  5: 'Round only at the very end.', 6: 'Round to the places asked for.', 7: 'That is one decimal place short.', 8: 'Press x², not √. This squares.',
  9: 'That pays one side. Go round all four.', 10: 'Use the distance round, not the area.', 11: 'How much longer means take away.', 12: 'Use the rounded answer you wrote down.',
  13: 'Squaring is times itself, not times two.', 14: 'Key the decimal point as well.', 15: 'Find both heights, then take away.',
};

const KEYS = () => work('Two keys do the work.', { lines: ['x² squares a number', '√ takes a square root'] }, 'Pick the one the question shows.', { step: 0 });
const pickRoot = (what) => check(`Which key finds ${what}?`, ['The √ key', 'The x² key'], 'The √ key', 'Yes. √ undoes squaring.', 'Look for the sign: you need a root.', { step: 0 });
const pickSquare = () => check('Which key does this need?', ['The x² key', 'The √ key'], 'The x² key', 'Yes. It multiplies the number by itself.', 'The small 2 asks you to square.', { step: 0 });

// The last step: read the display of √x and round it. `under` is x as written; t / 10^p is its value.
function finish(under, t, p, dp, part, { answer = part.answer, last = true } = {}) {
  const want = rootAt(t, p, dp);
  const done = last ? { ans: answer } : {};
  if (want.exact) {
    const v = trim(at(want.cut, dp));
    const s = [work('Press equals and read the screen.', { lines: [`√${under} = ${v === answer ? `[${v}]` : v}`] }, 'It comes out exactly.', { step: 2, ...(v === answer ? done : {}), ...mineFor(part, slips) })];
    if (v !== answer) s.push(work(`Write it to ${places(dp)}.`, { lines: [`${v} = [${answer}]`] }, 'A zero on the end keeps the value.', { step: 2, ...done, ...mineFor(part, slips) }));
    return s;
  }
  let q = dp + 2;
  while (rootAt(t, p, q).rounded / 10n ** BigInt(q - dp - 1) !== rootAt(t, p, dp + 1).cut) q++;
  const up = (rootAt(t, p, dp + 1).cut % 10n) >= 5n;
  return [
    work('Press equals and read the screen.', { lines: [`√${under} ≈ ${at(rootAt(t, p, q).rounded, q)}`] }, 'The screen shows many digits. Do not copy them all.', { step: 2, ...mineFor(part, slips) }),
    check('Is the next digit five or more?', ['Yes', 'No'], up ? 'Yes' : 'No', up ? 'Yes. So the digit before it goes up.' : 'No. So the digit before it stays.', `Look just after ${places(dp)}.`, { step: 2, draw: { lines: [`√${under} ≈ ${at(rootAt(t, p, q).rounded, q)}`] } }),
    work(`Round to ${places(dp)}.`, { lines: [`√${under} ≈ [${answer}]`] }, up ? 'One more on the last place you keep.' : 'Cut off the rest.', { step: 2, ...mineFor(part, slips) }),
  ];
}

const how = (text) => {
  const t = find(text, /Use a calculator|Use the x² key/);
  return mark('h', t, 'u', 'Tap how you must work.', 'The calculator does the digits.');
};
const dpOf = (text) => (/(1|one) decimal place/.test(text) ? 1 : 2);
const roundMark = (text) => mark('dp', find(text, /\d decimal places?/), 'u', 'Tap how many places to keep.', 'Round only at the very end.');

// √(a² + b²), where a and b may be decimals.
function sumRoot(a, b, part, text) {
  const [x, y] = [read(a), read(b)];
  const p = 2 * Math.max(x.p, y.p);
  const [A, B] = [x.n * x.n * 10 ** (p - 2 * x.p), y.n * y.n * 10 ** (p - 2 * y.p)];
  const [sa, sb, total] = [trim(dec(A, p)), trim(dec(B, p)), trim(dec(A + B, p))];
  const expr = `√(${a}^2 + ${b}^2)`;
  const dp = /correct to/.test(text) ? dpOf(text) : 2;
  const marks = [given('n', expr, 'Tap the root you must work out.', 'The sign covers both squares.')];
  if (/calculator/.test(text)) marks.unshift(how(text));
  if (/correct to/.test(text)) marks.push(roundMark(text));
  return build({
    part, shown: text, marks,
    short: [key('n', expr, 'g'), ': work it out.'],
    s: [
      KEYS(), pickRoot('the whole value'),
      check('What goes under the root sign?', ['Both squares, added', 'Only the first square'], 'Both squares, added', 'Yes. Put them in one bracket.', 'The sign stretches over the whole bracket.', { step: 1 }),
      work('Key each square, then add.', { lines: [`${a}^2 = ${sa}`, `${b}^2 = ${sb}`, `${sa} + ${sb} = ${total}`] }, 'Close the bracket after the second one.', { step: 1, ...mineFor(part, slips) }),
      ...finish(total, A + B, p, dp, part),
    ],
    lines: [`√${total} = [${part.answer}]`], sub: `The answer is ${part.answer}.`,
  });
}

function rootOne(n, part, text, { side = false } = {}) {
  const dp = dpOf(text);
  const phrase = side ? find(text, /length of (one|a) side( of the [a-z ]+?(?= in ))?/) : `√${n}`;
  const marks = side
    ? [given('n', `${n} m^2`, 'Tap the area of the square.', `The space inside is ${n}.`), asks(phrase, 'How long one edge is.'), roundMark(text)]
    : [how(text), given('n', phrase, 'Tap the root you must find.', `The √ sign sits over ${n}.`), roundMark(text)];
  if (side && /Use a calculator/.test(text)) marks.push(how(text));
  return build({
    part, shown: text, marks,
    short: side ? ['Area ', key('n', `${n} m^2`, 'g'), '. Find the ', key('asked', phrase, 'u'), ', ', key('dp', find(text, /\d decimal places?/), 'u'), '.'] : [key('n', phrase, 'g'), ' to ', key('dp', find(text, /\d decimal places?/), 'u'), '.'],
    s: [...(side ? [work('A side is the root of the area.', drawSquare('?', squareUnit(text, num(n))), 'Side × side gives the area back.', { step: 0 })] : [KEYS()]), pickRoot(side ? 'the side' : `√${n}`), ...finish(`${n}`, n, 0, dp, part)],
    lines: [`√${n} ≈ [${part.answer}]`], sub: side ? `One side is about ${part.answer} metres.` : `√${n} is about ${part.answer}.`,
  });
}

function squared(x, part, text, unit) {
  const shownX = `${x}^2`;
  const word = unit !== null;
  const phrase = word ? find(text, /area of the tile|area of the second field/) : '';
  const hasHow = /Use (a calculator|the x² key) to (find the area|work out)/.test(text);
  const marks = word
    ? [used('n', `${x} ${unit}`, 'Tap the side of the square.', `Each side is ${x}.`), ...(hasHow ? [how(text)] : []), asks(phrase, 'Side times side.')]
    : [how(text), given('n', shownX, 'Tap the number to square.', `${x} times itself.`)];
  return build({
    part, shown: text, marks,
    short: word ? ['Side ', key('n', `${x} ${unit}`, 'y'), '. Find the ', key('asked', phrase, 'u'), '.'] : [key('n', shownX, 'g'), ': use the x² key.'],
    s: [
      word ? work('Area of a square: side × side.', drawSquare(`${x} ${unit}`, '?'), 'That is the side squared.', { step: 0 }) : KEYS(),
      pickSquare(),
      work('Key in the number.', { lines: [`You type ${x}`] }, 'Keep any point, then press x² once.', { step: 1, ...mineFor(part, slips) }),
      work('Press equals and copy the screen.', { lines: [`${x}^2 = [${part.answer}]`] }, 'Nothing needs rounding here.', { step: 2, ans: part.answer, ...mineFor(part, slips) }),
    ],
    lines: [`${x}^2 = [${part.answer}]`], sub: word ? `The area is ${part.answer} square ${unit === 'cm' ? 'centimetres' : 'metres'}.` : `${shownX} is ${part.answer}.`,
  });
}

function diagonal(L, W, part, text) {
  const total = L * L + W * W;
  const phrase = 'how far the player runs';
  return build({
    part, shown: text,
    marks: [used('L', `${L} m long`, 'Tap the length of the pitch.', `One side is ${L} metres.`), used('W', `${W} m wide`, 'Tap the width of the pitch.', `The other side is ${W} metres.`), asks(phrase, 'Straight across, corner to corner.'), roundMark(text)],
    short: ['Pitch ', key('L', `${L} m long`, 'y'), ', ', key('W', `${W} m wide`, 'y'), '. Find ', key('asked', phrase, 'u'), ' corner to corner.'],
    s: [
      work('The run cuts across a right angle.', { tri: { a: Number(L), b: Number(W), unit: 'm' }, cap: 'Run squared: length squared plus width squared' }, 'This is Pythagoras: the long side of a triangle.', { step: 0 }),
      check('Which one finds the straight run?', [`√(${L}^2 + ${W}^2)`, `${L} + ${W}`, `√(${L}^2) + √(${W}^2)`], `√(${L}^2 + ${W}^2)`, 'Yes. One root over both squares.', 'Square both, add, then take one root.', { step: 0, ...mineFor(part, slips) }),
      work('Key everything under the root.', { lines: [`${L}^2 = ${num(L * L)}`, `${W}^2 = ${num(W * W)}`, `${num(L * L)} + ${num(W * W)} = ${num(total)}`] }, 'Close the bracket before you press equals.', { step: 1, ...mineFor(part, slips) }),
      ...finish(num(total), total, 0, 2, part),
    ],
    lines: [`√${num(total)} ≈ [${part.answer}]`], sub: `The player runs about ${part.answer} metres.`,
  });
}

// (c) the difference of two rounded lengths: earlier answers only.
function apart(x, y, part, text, { phrase, sub, short, marks, lead }) {
  return build({
    part, shown: text, marks: [...marks, asks(phrase, 'The gap between the two lengths.')],
    short: [...short, key('asked', phrase, 'u'), '?'],
    s: [
      work(lead, { lines: [`Longer one: ${x}`, `Shorter one: ${y}`] }, 'Use answers already found or given.', { step: 2 }),
      check('Which sum gives how much further?', [`${x} − ${y}`, `${x} + ${y}`], `${x} − ${y}`, 'Yes. Take the shorter from the longer.', 'How much more means the gap.', { step: 2 }),
      work('Take the shorter length away.', { lines: [`${x} − ${y} = [${part.answer}]`] }, 'That is the gap in metres.', { step: 2, ans: part.answer, ...mineFor(part, slips) }),
    ],
    lines: [`${x} − ${y} = [${part.answer}]`], sub,
  });
}

function fence(n, c, side, part, text, index) {
  const all = trim(dec(4 * read(side).n, read(side).p));
  const phrase = index === 1 ? 'distance right round the plot' : 'cost of the fence right round the plot';
  const price = `KSh ${c}`;
  const marks = [mark('s', 'correct to 2 decimal places', 'u', 'Tap which side you must use.', `That is ${side} metres.`), asks(phrase, index === 1 ? 'All four sides.' : 'Money for every metre round.')];
  if (index === 2) marks.unshift(used('c', price, 'Tap the price of one metre.', `Each metre costs ${price}.`));
  return build({
    part, shown: text, marks,
    short: index === 2 ? [key('c', price, 'y'), ' a metre. Find the ', key('asked', phrase, 'u'), '.'] : ['Find the ', key('asked', phrase, 'u'), '.'],
    s: [
      work('(a) asked for one side, rounded.', { lines: [`√${n} ≈ ${side}`] }, `Carry on with ${side}.`, { step: 2, ...mineFor(part, slips) }),
      check('Which sum gives the way round?', [`4 × ${side}`, `${side} × ${side}`, `4 + ${side}`], `4 × ${side}`, 'Yes. Four equal sides.', 'Walk along all four sides.', { step: 2, ...mineFor(part, slips) }),
      work('Multiply by four.', { lines: [`4 × ${side} = ${index === 1 ? `[${all}]` : all}`] }, 'Four equal sides, in metres.', { step: 2, ...(index === 1 ? { ans: part.answer } : {}), ...mineFor(part, slips) }),
      ...(index === 2 ? [work('Multiply the metres by the price.', { lines: [`${all} × ${c} = [${part.answer}]`] }, 'The answer is in shillings.', { step: 2, ans: part.answer, ...mineFor(part, slips) })] : []),
    ],
    lines: [index === 1 ? `4 × ${side} = [${all}]` : `${all} × ${c} = [${part.answer}]`], sub: index === 1 ? `Once round is ${part.answer} metres.` : `The fence costs KSh ${part.answer}.`,
  });
}

// (a) and (b) of the ladder: √(L² − F²).
function ladder(L, F, part, text, pulled) {
  const foot = pulled ? F - 5 : F;
  const [l, f] = [dec(L, 1), dec(foot, 1)];
  const total = L * L - foot * foot;
  const phrase = find(text, /how far up the wall the ladder( now)? reaches/);
  return build({
    part, shown: text,
    marks: [
      used('L', `${l} m long`, 'Tap the length of the ladder.', 'The ladder is the long sloping side.'),
      ...(pulled ? [used('O', `${dec(F, 1)} m out`, 'Tap how far out the foot was.', 'That is where it started.')] : []),
      pulled ? used('F', '0.5 m closer', 'Tap how the foot moves.', 'The foot is nearer the wall.') : used('F', `${dec(F, 1)} m out`, 'Tap how far out the foot is.', 'That is along the ground.'),
      asks(phrase, 'The height on the wall.'),
    ],
    short: pulled ? ['Ladder ', key('L', `${l} m long`, 'y'), ', foot ', key('O', `${dec(F, 1)} m out`, 'y'), ', pulled ', key('F', '0.5 m closer', 'y'), '. Find the ', key('asked', 'new height', 'u'), '.'] : ['Ladder ', key('L', `${l} m long`, 'y'), ', foot ', key('F', `${dec(F, 1)} m out`, 'y'), '. Find ', key('asked', phrase, 'u'), '.'],
    s: [
      work('Wall, ground and ladder make a triangle.', { ladder: { long: Number(l), out: Number(dec(F, 1)), up: '?', unit: 'm' }, cap: 'Height squared: ladder squared take away foot squared' }, 'This is Pythagoras, with a right angle below.', { step: 0 }),
      ...(pulled ? [work('Find the new distance out.', { ladder: { long: Number(l), out: Number(f), up: '?', unit: 'm' }, cap: `${dec(F, 1)} − 0.5 = ${f}` }, `The foot is now ${f} metres out.`, { step: 0 })] : []),
      check('Which one finds the height?', [`√(${l}^2 − ${f}^2)`, `√(${l}^2 + ${f}^2)`, `${l} − ${f}`], `√(${l}^2 − ${f}^2)`, 'Yes. The ladder is longest, so take away.', 'The ladder is the longest side.', { step: 0 }),
      work('Key everything under the root.', { lines: [`${l}^2 = ${dec(L * L, 2)}`, `${f}^2 = ${dec(foot * foot, 2)}`, `${dec(L * L, 2)} − ${dec(foot * foot, 2)} = ${trim(dec(total, 2))}`] }, 'Close the bracket before you press equals.', { step: 1, ...mineFor(part, slips) }),
      ...finish(trim(dec(total, 2)), total, 2, 2, part),
    ],
    lines: [`√${trim(dec(total, 2))} ≈ [${part.answer}]`], sub: `It reaches about ${part.answer} metres up.`,
  });
}

function recipe({ template, params, part, index, text }) {
  const id = tid(template);
  const { a, b, c, m, p, n, L, F, W, s: places_, tri } = params;
  if (id === 'easy-sum-root' || id === 'std-triple') return sumRoot(String(a), String(b), part, text);
  if (id === 'std-decimal-sum') return sumRoot(dec(a, 1).replace(/\.0$/, ''), dec(b, 1).replace(/\.0$/, ''), part, text);
  if (id === 'easy-square-key') return squared(dec(m, p), part, text, null);
  if (id === 'std-square-word') return squared(dec(m, p), part, text, 'cm');
  if (id === 'easy-root-round' || id === 'std-root-round') return rootOne(n, part, text);
  if (id === 'easy-plot-side') return rootOne(n, part, text, { side: true });
  if (id === 'std-diagonal-word') return diagonal(L, W, part, text);
  if (id === 'exam-field-side') {
    if (index === 0) return rootOne(n, part, text, { side: true });
    if (index === 1) return squared(dec(b, 1), part, text, 'm');
    const [one, big] = [part.earlier[0].answer, dec(b, 1)];
    return apart(big, one, part, text, {
      phrase: 'How many metres longer', lead: '(a) gave one side; the other is given.', sub: `It is ${part.answer} metres longer.`,
      short: ['Second field side ', key('b', `${big} m`, 'y'), '. '], marks: [used('b', `${big} m`, 'Tap the side of the second field.', `It is ${big} metres.`)],
    });
  }
  if (id === 'exam-plot-fence') return index === 0 ? rootOne(n, part, text, { side: true }) : fence(n, c, part.earlier[0].answer, part, text, index);
  if (id === 'exam-ladder') {
    if (index < 2) return ladder(L, F, part, text, index === 1);
    const [old, now] = [part.earlier[0].answer, part.earlier[1].answer];
    return apart(now, old, part, text, {
      phrase: 'How much further up the wall', lead: '(a) and (b) asked for both heights.', sub: `It reaches ${part.answer} metres further.`,
      short: ['Foot pulled ', key('F', '0.5 m closer', 'y'), '. '], marks: [used('F', '0.5 m closer', 'Tap how the foot moved.', 'So the ladder reaches higher.')],
    });
  }
  if (id === 'exam-scaled-roots') {
    const [u, v] = index === 0 ? [5, 12] : tri;
    return index === 2 ? sumRoot(dec(u, places_), dec(v, places_), part, text) : sumRoot(String(u), String(v), part, text);
  }
  return null;
}

export default {
  nodeId: 'POW-8.02',
  steps: ['Choose the key', 'Key what is inside', 'Press equals, then round'],
  example: rootOne(200, { answer: '14.1', distractors: [] }, 'Use a calculator to find √200 correct to 1 decimal place.'),
  build: named(recipe, { 'exam-ladder.2': 'further', 'exam-field-side.2': 'further', 'exam-plot-fence.1': 'round', 'exam-plot-fence.2': 'cost' }),
};
