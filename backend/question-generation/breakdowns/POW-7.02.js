// "Show me" for POW-7.02: square a fraction. One fraction, square the top, square the bottom, simplify.
import { num, mark, asks, key, check, work, mineFor, tid, given, used, build, find, named } from './pow-lib.js';
import { mix, fracTxt, reduce, mixedTxt, tidy, lcm } from './lib.js';

const over = (o) => (o.w ?? 0) * o.d + o.n;
const br = (o) => `(${mix(o)})^2`;

const SLIPS = {
  top: (o) => ({ 1: `The bottom is squared too: ${o.d} × ${o.d}.`, 2: `The top is squared too: ${over(o)} × ${over(o)}.`, 3: `The bottom is ${o.d} × ${o.d}, not ${o.d} × 2.` }),
  start: (o) => ({ 5: 'That goes round the edge. Area is side × side.', 6: `Change all of ${mix(o)} into one fraction first.`, 7: `Multiply ${mix(o)} by itself. Do not double it.`, 4: `Multiply ${mix(o)} by itself, not by ${o.d}.` }),
};

// The four steps for (o)^2, ending on the stored answer.
function square(o, part, final, asPower = true) {
  const t = over(o);
  const s = [];
  if (o.w) {
    s.push(
      work('One fraction is easier to square.', { lines: ['A mixed number has wholes and pieces', 'Write it all as pieces first'] }, 'Count every piece in one fraction.', { step: 0 }),
      check(`What is ${mix(o)} as an improper fraction?`, [`${t}/${o.d}`, `${o.w + o.n}/${o.d}`, `${t + 1}/${o.d}`], `${t}/${o.d}`, `${t}/${o.d}. It is the same amount.`,
        `Each whole holds ${o.d} pieces. Then add ${o.n}.`, { step: 0, only: 1, is: `${mix(o)}`, draw: { lines: [`${mix(o)} = ?`] } }),
      work('Change it into one fraction.', { lines: [`${o.w} × ${o.d} + ${o.n} = ${t}`, `${mix(o)} = ${t}/${o.d}`] }, 'The bottom stays the same.', { step: 0, ...mineFor(part, SLIPS.start(o)) }),
    );
  } else {
    s.push(work('Is it one fraction already?', { lines: [`Yes: ${t} on top, ${o.d} underneath`] }, 'So nothing needs changing yet.', { step: 0, ...mineFor(part, SLIPS.start(o)) }));
  }
  s.push(
    work('Now square the top.', { lines: [`${t} × ${t} = ${t * t}`] }, `The top of the answer is ${t * t}.`, { step: 1, ...mineFor(part, SLIPS.top(o)) }),
    work('Square the bottom too.', { lines: [`${o.d} × ${o.d} = ${o.d * o.d}`, `${asPower ? br(o) : `${mix(o)} × ${mix(o)}`} = ${t * t}/${o.d * o.d}`] }, `The bottom of the answer is ${o.d * o.d}.`, { step: 2, ...mineFor(part, SLIPS.top(o)) }),
  );
  const raw = { n: t * t, d: o.d * o.d };
  const end = tidy(raw, final, 3);
  if (end.length) s.push(...end);
  else s.push(work('Can it be made simpler?', { lines: [`No number divides both ${raw.n} and ${raw.d}`, `[${final}]`] }, 'So it is finished.', { step: 3, ans: final }));
  return s;
}

const MEANING = (after = 'The small 2 asks for two copies.') => work('What squaring a fraction means.', { lines: ['Write the fraction twice, with × between', 'Then top × top and bottom × bottom'] }, after, { step: 0 });
const which = (o) => check(`Which sum means ${br(o)}?`, [`${mix(o)} × ${mix(o)}`, `${mix(o)} × 2`, `${mix(o)} + ${mix(o)}`], `${mix(o)} × ${mix(o)}`,
  'Yes. Two copies, multiplied together.', 'Two copies of it, with × between them.', { step: 0 });

const end = (o, final) => ({ lines: [`${br(o)} = [${final}]`] });

function plain(o, part, text, id) {
  const marks = [];
  if (id === 'find-square') marks.push(mark('h', 'square', 'u', 'Tap the word that says what to do.', `To square is to multiply ${mix(o)} by itself.`), given('n', mix(o), 'Tap the fraction to square.', `${mix(o)} is the number we use.`, { after: 'square of' }));
  else if (id === 'repeat') marks.push(given('n', `${mix(o)} × ${mix(o)}`, 'Tap the two copies.', `${mix(o)} is written twice.`), asks('as a square', 'Use a small 2 for the two copies.'));
  else if (id === 'express') marks.push(given('n', br(o), 'Tap the number with a small 2.', `This is ${mix(o)} squared.`), asks('as a mixed number', 'Wholes first, then the pieces left.'));
  else {
    marks.push(given('n', br(o), 'Tap the number with a small 2.', `This is ${mix(o)} squared.`));
    if (id === 'simplify') marks.push(mark('h', 'simplest form', 'u', 'Tap how to write the answer.', 'Top and bottom as small as they go.'));
  }
  const open = id === 'repeat'
    ? [MEANING(), check('How is this written as a square?', [br(o), `${mix(o)} × 2`, `${mix(o)} + 2`], br(o), 'Yes. The small 2 counts the copies.', 'A square is two copies multiplied.', { step: 0 })]
    : id === 'find-square'
      ? [MEANING('Squaring asks for two copies.'), check(`Which sum squares ${mix(o)}?`, [`${mix(o)} × ${mix(o)}`, `${mix(o)} × 2`, `${mix(o)} + ${mix(o)}`], `${mix(o)} × ${mix(o)}`, 'Yes. Two copies, multiplied together.', 'Two copies of it, with × between them.', { step: 0 })]
      : [MEANING(), which(o)];
  const word = id === 'find-square';
  return build({
    part, shown: text, marks,
    short: [key('n', id === 'repeat' ? `${mix(o)} × ${mix(o)}` : br(o), 'g'), id === 'repeat' ? ' as a square: what is it?' : ': work it out.'].filter(Boolean),
    s: [...open, ...square(o, part, part.answer, !word)],
    lines: word ? [`${mix(o)} × ${mix(o)} = [${part.answer}]`] : end(o, part.answer).lines,
    sub: word ? `The square of ${mix(o)} is ${part.answer}.` : `${br(o)} is ${part.answer}.`,
  });
}

// The area of a square sheet, bed, tile or cloth.
function area(o, part, text, thing, side = `${mix(o)} m`, asked = null) {
  const phrase = asked ?? find(text, /[Ff]ind (its area|the area of [a-z ]+?)(?= in )/).replace(/^[Ff]ind /, '');
  return build({
    part, shown: text,
    marks: [
      used('n', side, `Tap the side of the ${thing}.`, `Each side is ${mix(o)} metres.`),
      asks(phrase, 'The space inside the square.'),
    ],
    short: ['Side ', key('n', side, 'y'), phrase.startsWith('the ') || phrase.startsWith('its ') ? '. Find ' : '. Find the ', key('asked', phrase, 'u'), '.'],
    s: [
      work('Area of a square: side × side.', { lines: ['All four sides are the same length'] }, 'So the side is used twice.', { step: 0 }),
      check('Which sum gives the area?', [`${mix(o)} × ${mix(o)}`, `${mix(o)} × 4`, `${mix(o)} + ${mix(o)}`], `${mix(o)} × ${mix(o)}`, 'Yes. Side × side.', 'Area uses two sides, with × between.', { step: 0 }),
      ...square(o, part, part.answer, false),
    ],
    lines: [`${mix(o)} × ${mix(o)} = [${part.answer}]`], sub: `The area is ${part.answer} square metres.`,
  });
}

// (b) total area of k equal squares.
function total(o, k, part, text, thing) {
  const one = reduce({ n: over(o) ** 2, d: o.d ** 2 });
  const each = mixedTxt(one);
  const top = k * one.n;
  const phrase = find(text, /(total area of the \d+ cloths|area of the floor)/);
  const count = find(text, /\d+ identical square cloths|\d+ of these tiles/);
  return build({
    part, shown: text,
    marks: [
      used('k', count, `Tap how many ${thing}s there are.`, `There are ${k} of them.`),
      asks(phrase, `The space all ${k} cover together.`),
    ],
    short: [key('k', count, 'y'), ' of side ', `${mix(o)} m. Find the `, key('asked', phrase, 'u'), '.'],
    s: [
      work(`(a) asked for one ${thing}.`, { lines: [`${mix(o)} × ${mix(o)} = ${each}`] }, `One ${thing} covers ${each} of a square metre.`, { step: 2 }),
      check(`Which sum covers all ${k}?`, [`${k} × ${each}`, `${k} + ${each}`, `${k} ÷ ${each}`], `${k} × ${each}`, `Yes. ${each}, once for each ${thing}.`, `Every ${thing} adds the same area.`, { step: 2 }),
      work('Multiply the top by the number.', { lines: [`${k} × ${each} = ${top}/${one.d}`, `${top}/${one.d} = [${part.answer}]`] }, 'The bottom stays the same.', { step: 2, ans: part.answer, ...mineFor(part, {
        1: `The bottom is squared too: ${o.d} × ${o.d}.`, 3: `The bottom is ${o.d} × ${o.d}, not ${o.d} × 2.`, 8: `Multiply ${each} by ${k}. Do not add.`,
      }) }),
    ],
    lines: [`${k} × ${each} = [${part.answer}]`], sub: `The area is ${part.answer} square ${part.answer === '1' ? 'metre' : 'metres'}.`,
  });
}

function cost(o, k, c, part, text) {
  const one = mixedTxt({ n: over(o) ** 2, d: o.d ** 2 });
  const floor = mixedTxt(reduce({ n: k * over(o) ** 2, d: o.d ** 2 }));
  return build({
    part, shown: text,
    marks: [
      used('k', `${k} of these tiles`, 'Tap how many tiles cover the floor.', `The floor is ${k} tiles.`),
      used('c', `KSh ${c}`, 'Tap the price for one square metre.', `Each square metre costs KSh ${c}.`),
      asks('cost of polishing the whole floor', 'The money for every square metre.'),
    ],
    short: [key('k', `${k} of these tiles`, 'y'), '. ', key('c', `KSh ${c}`, 'y'), ' a square metre. Find the ', key('asked', 'cost of polishing the whole floor', 'u'), '.'],
    s: [
      work('(b) asked for the area of the floor.', { lines: [`${k} × ${one} = ${floor}`] }, `The floor has ${floor} square metres.`, { step: 2 }),
      check('Which sum gives the cost?', [`${floor} × ${c}`, `${floor} + ${c}`, `${one} × ${c}`], `${floor} × ${c}`, `Yes. KSh ${c} for every square metre.`, 'The whole floor is polished, not one tile.', { step: 2 }),
      work('Multiply the area by the price.', { lines: [`${floor} × ${c} = [${part.answer}]`] }, 'The answer is in shillings.', { step: 2, ans: part.answer, ...mineFor(part, {
        8: `Multiply ${floor} by ${c}. Do not add.`, 14: `That is one tile. Use the whole floor, ${floor}.`, 1: `The bottom is squared too: ${o.d} × ${o.d}.`,
      }) }),
    ],
    lines: [`${floor} × ${c} = [${part.answer}]`], sub: `Polishing costs KSh ${part.answer}.`,
  });
}

// Two tiles: add their areas.
function both(a, b, part, text) {
  const [A, B] = [a * a, b * b];
  const L = lcm(A, B);
  const [x, y] = [L / A, L / B];
  const res = { n: x + y, d: L };
  const phrase = 'total area of the two tiles';
  const tail = tidy(res, part.answer, 3);
  return build({
    part, shown: text,
    marks: [
      used('a', `1/${a} m`, 'Tap the side of the first tile.', `The first side is 1/${a} of a metre.`),
      used('b', `1/${b} m`, 'Tap the side of the second tile.', `The second side is 1/${b} of a metre.`),
      asks(phrase, 'Both areas put together.'),
    ],
    short: ['Sides ', key('a', `1/${a} m`, 'y'), ' and ', key('b', `1/${b} m`, 'y'), '. Find the ', key('asked', phrase, 'u'), '.'],
    s: [
      work('(a) and (b) asked for each area.', { lines: [`1/${a} × 1/${a} = 1/${A}`, `1/${b} × 1/${b} = 1/${B}`] }, 'Now the two areas go together.', { step: 2 }),
      check('What must match before you add?', ['The bottoms', 'The tops'], 'The bottoms', 'Yes. Add pieces of the same size.', 'The bottom tells the size of the pieces.', { step: 2 }),
      work('Give both the same bottom.', { lines: [`1/${A} = ${x}/${L}`, `1/${B} = ${y}/${L}`] }, 'Same amounts, cut into equal pieces.', { step: 2 }),
      work('Add the tops. Keep the bottom.', { lines: [`${x}/${L} + ${y}/${L} = ${tail.length ? '' : '['}${x + y}/${L}${tail.length ? '' : ']'}`] }, 'The pieces are the same size now.', { step: 2, ...(tail.length ? {} : { ans: part.answer }), ...mineFor(part, {
        9: 'Do not add the bottoms. Make them match first.', 11: 'Total means add, not take away.', 10: 'Square each side first, then add the areas.',
      }) }),
      ...tail,
    ],
    lines: [`1/${A} + 1/${B} = [${part.answer}]`], sub: `The total area is ${part.answer} square metres.`,
  });
}

function improper(o, part, text) {
  const t = over(o);
  return build({
    part, shown: text,
    marks: [used('n', mix(o), 'Tap the mixed number.', `It has ${o.w} whole ${o.w === 1 ? 'one' : 'ones'} and ${o.n} of ${o.d} pieces.`, { after: '(a)' }), asks('improper fraction', 'One fraction: a top over a bottom.')],
    s: [
      work('Improper means all in one fraction.', { lines: [`Each whole is ${o.d} pieces out of ${o.d}`] }, 'Count every piece together.', { step: 0 }),
      check('How many pieces are in one whole?', [`${o.d}`, `${o.n + o.d}`, `${o.d * 2}`], `${o.d}`, `${o.d}. The bottom number tells you.`, 'Look at the bottom number of the fraction.', { step: 0, is: `${o.d}`, draw: { lines: [mix(o)] } }),
      work('Count the pieces in the wholes, add the rest.', { lines: [`${o.w} × ${o.d} + ${o.n} = ${t}`, `${mix(o)} = [${t}/${o.d}]`] }, 'The bottom stays the same.', { step: 0, ans: part.answer, ...mineFor(part, {
        6: `Multiply ${o.w} by ${o.d} first, then add ${o.n}.`,
      }) }),
    ],
    lines: [`${mix(o)} = [${t}/${o.d}]`], sub: `As an improper fraction it is ${part.answer}.`,
  });
}

function doubled(o, part, text) {
  const t = over(o);
  const side = reduce({ n: 2 * t, d: o.d });
  const big = { w: Math.floor(side.n / side.d), n: side.n % side.d, d: side.d };
  return build({
    part, shown: text,
    marks: [
      used('n', `${mix(o)} m`, 'Tap the side of the first rug.', `The first side is ${mix(o)} metres.`),
      used('t', 'twice as long', 'Tap how the new side changes.', 'Each new side is two of the old.'),
      asks(find(text, /Find its area/).replace('Find ', ''), 'The space inside the second rug.'),
    ],
    short: ['Side ', key('n', `${mix(o)} m`, 'y'), ' made ', key('t', 'twice as long', 'y'), '. Find ', key('asked', 'its area', 'u'), '.'],
    s: [
      work('Twice as long means times 2.', { lines: [`${mix(o)} × 2 = ${mix(big)}`] }, `Each new side is ${mix(big)} metres.`),
      ...square(big, part, part.answer, false).map((sc) => (sc.t === 'work' && sc.step === 2 ? { ...sc, ...mineFor(part, {
        13: 'Both sides double, so square the new side.', 12: 'That is the first rug. The new sides are longer.',
      }) } : sc)),
    ],
    lines: [`${mix(big)} × ${mix(big)} = [${part.answer}]`], sub: `The new area is ${part.answer} square metres.`,
  });
}

function recipe({ template, params, part, index, text }) {
  const id = tid(template);
  const { o, k, c, a, b, n, d } = params;
  if (id === 'easy-unit-square' || id === 'std-proper' || id === 'std-mixed') return plain(o, part, text, 'work-out');
  if (id === 'easy-find-square') return plain(o, part, text, 'find-square');
  if (id === 'easy-repeat-to-power') return plain(o, part, text, 'repeat');
  if (id === 'std-simplify') return plain({ w: 0, n, d }, part, text, 'simplify');
  if (id === 'std-mixed-answer') return plain(o, part, text, 'express');
  if (id === 'easy-sheet-area') return area(o, part, text, 'sheet');
  if (id === 'std-veg-area') return area(o, part, text, 'bed');
  if (id === 'exam-cloths') return index ? total(o, k, part, text, 'cloth') : plain(o, part, text, 'work-out');
  if (id === 'exam-tile-floor') return index === 0 ? area(o, part, text, 'tile') : index === 1 ? total(o, k, part, text, 'tile') : cost(o, k, c, part, text);
  if (id === 'exam-two-tiles') {
    if (index === 2) return both(a, b, part, text);
    const side = { w: 0, n: 1, d: index ? b : a };
    const which_ = index ? 'second' : 'first';
    return area(side, part, text, `${which_} tile`, `1/${side.d} m`, `area of the ${which_} tile`);
  }
  if (id === 'exam-rug-mixed') return index === 0 ? improper(o, part, text) : index === 1 ? plain(o, part, text, 'work-out') : doubled(o, part, text);
  return null;
}

export default {
  nodeId: 'POW-7.02',
  steps: ['One fraction', 'Square the top', 'Square the bottom', 'Simplest form'],
  example: plain({ w: 1, n: 1, d: 2 }, { answer: '2 1/4', distractors: [] }, 'Work out (1 1/2)^2.', 'work-out'),
  build: named(recipe, { 'exam-cloths.1': 'total', 'exam-tile-floor.1': 'total', 'exam-tile-floor.2': 'cost', 'exam-two-tiles.2': 'add' }),
};
