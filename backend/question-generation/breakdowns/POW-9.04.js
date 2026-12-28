// "Show me" for POW-9.04: same base, add the indices. Follows the understand-first storyboard: the big
// numbers are the bases, the small raised numbers the indices, unfold, join the groups, then the rule.
import { num, check, work, mineFor, tid, given, used, asks, key, build, find, named, pow, group, copies, colour, grow } from './pow-lib.js';

// This part works from the answer to (a), so the card shows (a) and its answer.
const leans = (bd) => Object.assign(bd, { leans: 1 });
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const plus = (xs) => xs.join(' + ');

const TAP = () => 'Tap the powers being multiplied.';
const slips = (b, es) => ({
  1: `Do not times the indices. Join the ${b}s, then count.`,
  2: `Do not write the indices side by side. Add them: ${plus(es)}.`,
  3: 'The total is a small raised number, not a front number.',
  4: `The base stays ${b}. Do not times the bases.`,
  5: `${b}^${es[0]} is not ${b} × ${es[0]}.`,
  8: `On its own, ${b} counts once.`,
  10: `Use every index: ${plus(es)}.`,
  13: `There are three powers. Add all three indices.`,
});

// Bases, groups, count, rule. `final`: the power itself is the answer.
function join(b, es, part, { final = true, sameCheck = true } = {}) {
  const n = sum(es);
  const groups = es.map((e, k) => group(b, e, colour(k)));
  const tiles = copies(groups);
  const one = es.includes(1);
  return [
    work('The big ones are the bases.', { lines: [es.map((e) => pow(b, e)).join(' × ')] }, `The small raised numbers are the indices.${one ? ` A lone ${b} has index 1.` : ''}`, { step: 0 }),
    ...(sameCheck ? [check('Are the bases the same?', ['Yes', 'No'], 'Yes', `Yes. Every base is ${b}.`, 'Look at the big ones only.', { step: 0 })] : []),
    work('Unfold each power into its copies.', tiles, `${es.map((e) => `${e}`).join(' and ')}: one colour for each group.`, { step: 1 }),
    check(`How many ${b}s are there now?`, [`${n}`, `${es.reduce((a, c) => a * c, 1) === n ? n + 2 : es.reduce((a, c) => a * c, 1)}`, `${Math.max(...es)}`], `${n}`, `Yes. ${plus(es)} = ${n}. We added.`, 'Count every tile, in every colour.', { step: 1, is: plus(es), draw: copies(groups, { join: true }) }),
    work('Same base: keep it, add the indices.', { lines: [`${plus(es)} = ${n}`, final ? `[${pow(b, n)}]` : pow(b, n)] }, `The base stays ${b}.`, { step: 2, ...(final ? { ans: part.answer } : {}), ...mineFor(part, slips(b, es)) }),
  ];
}
// The powers, then the front numbers.
function front(v, terms, part, { final = true } = {}) {
  const es = terms.map(([, e]) => e);
  const cs = terms.map(([c]) => c);
  const n = sum(es);
  const c = cs.reduce((a, x) => a * x, 1);
  // A letter on its own has no front number to multiply.
  const real = cs.filter((x) => x !== 1);
  const lines = real.length === 2 ? [`${real[0]} × ${real[1]} = ${c}`] : [`${real[0]} × ${real[1]} = ${real[0] * real[1]}`, `${real[0] * real[1]} × ${real[2]} = ${c}`];
  const listed = (xs) => (xs.length > 2 ? `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}` : xs.join(' and '));
  return [
    work('Sort the front numbers from the letters.', { lines: [`Front numbers: ${listed(real)}`, `Powers: ${listed(es.map((e) => pow(v, e)))}`] }, es.includes(1) ? `A lone ${v} has index 1.` : `The base is ${v} every time.`, { step: 0 }),
    check('What do you do with the front numbers?', ['Multiply them', 'Add them'], 'Multiply them', 'Yes. There is a times sign between them.', 'Look at the sign between the terms.', { step: 2 }),
    work('Multiply the front numbers.', { lines }, `${c} goes in front.`, { step: 2, ...mineFor(part, { 7: 'Multiply the front numbers. Do not add them.' }) }),
    work(`Unfold the ${v} tiles.`, copies(es.map((e, k) => group(v, e, colour(k)))), 'Each tile is one copy.', { step: 1 }),
    check(`How many ${v} tiles are there now?`, [`${n}`, `${es.reduce((a, x) => a * x, 1) === n ? n + 2 : es.reduce((a, x) => a * x, 1)}`, `${Math.max(...es)}`], `${n}`, `Yes. ${plus(es)} = ${n}.`, 'Count every tile.', { step: 1, is: plus(es), draw: copies(es.map((e, k) => group(v, e, colour(k))), { join: true }) }),
    work('Write the front number, then the power.', { lines: [`${plus(es)} = ${n}`, `[${c}${pow(v, n)}]`] }, 'Add the indices. Keep the base.', { step: 2, ...(final ? { ans: part.answer } : {}), ...mineFor(part, {
      1: 'Do not times the indices. Add them.', 2: `Do not write the indices side by side. Add them.`, 7: `The front number is ${c}: multiply, do not add.`, 8: `On its own, ${v} counts once.`, 10: `Use every index: ${plus(es)}.`, 14: 'The index belongs to the letter only.',
    }) }),
  ];
}

const term = (c, v, e) => `${c === 1 ? '' : c}${pow(v, e)}`;
function single(b, es, part, text, { phrase, say, short, marks, extra = [] }) {
  return build({
    part, shown: text, marks: marks ?? [given('n', phrase, TAP(), say), ...extra], short,
    s: join(b, es, part), lines: [`${es.map((e) => pow(b, e)).join(' × ')} = [${pow(b, sum(es))}]`], sub: `The answer is ${part.answer}.`,
  });
}
function coefficients(v, terms, part, text, { marks, short }) {
  const c = terms.reduce((a, [x]) => a * x, 1), n = sum(terms.map(([, e]) => e));
  return build({
    part, shown: text, marks, short, s: front(v, terms, part),
    lines: [`${terms.map(([x, e]) => term(x, v, e)).join(' × ')} = [${c}${pow(v, n)}]`], sub: `The answer is ${part.answer}.`,
  });
}

// A power of a number, then on to the plain number.
function evaluate(b, es, part, text, id) {
  const n = sum(es);
  const written = es.map((e) => `${b}^${e}`).join(' × ');
  return build({
    part, shown: text,
    marks: [given('n', written, TAP(), `Both bases are ${b}.`), asks('Evaluate', 'Go on to a plain number.')],
    s: [...join(b, es, part, { final: false }),
      work('Evaluate means go on to a number.', { lines: grow(b, n, true) }, `Multiply ${n} copies of ${b}.`, { step: 2, ans: part.answer, ...mineFor(part, { 5: `${b}^${n} is not ${b} × ${n}.`, 1: 'Add the indices, then multiply the copies.', 4: `The base stays ${b}.` }) })],
    lines: grow(b, n, true).slice(-1), sub: `The value is ${num(b ** n)}.`,
  });
}

function different(b1, m, b2, n, part, text) {
  const [x, y] = [b1 ** m, b2 ** n];
  return build({
    part, shown: text,
    marks: [given('n', `${b1}^${m} × ${b2}^${n}`, 'Tap the two powers.', `The bases are ${b1} and ${b2}.`), used('d', 'the bases are different', 'Tap the warning.', 'The rule for indices needs one base.')],
    s: [
      work('Unfold each power into its copies.', copies([group(b1, m), group(b2, n, 'y')]), `The tiles are not alike: ${b1}s and ${b2}s.`, { step: 0 }),
      check('Can you add the indices here?', ['Yes', 'No'], 'No', `No. ${b1} and ${b2} are different bases.`, 'The rule needs the same base.', { step: 0 }),
      work(`Work out ${b1}^${m} on its own.`, { lines: grow(b1, m) }, 'Then the other one.', { step: 2 }),
      work(`Now work out ${b2}^${n}.`, { lines: grow(b2, n) }, 'Both are plain numbers now.', { step: 2, ...mineFor(part, { 5: `${b2}^${n} is not ${b2} × ${n}.`, 12: 'Check this multiplication again.' }) }),
      work('Multiply the two values.', { lines: [`${num(x)} × ${num(y)} = [${num(x * y)}]`] }, 'That is the value.', { step: 2, ans: part.answer, ...mineFor(part, {
        6: `Do not join ${b1} and ${b2}. Work out each first.`, 5: `${b1}^${m} is not ${b1} × ${m}.`, 12: `Recheck ${num(x)} × ${num(y)}.`,
      }) }),
    ],
    lines: [`${num(x)} × ${num(y)} = [${num(x * y)}]`], sub: `The value is ${part.answer}.`,
  });
}

function twoLetters(p, part, text) {
  const { u, w, c1, c2, a, b, c, d } = p;
  const written = `${c1}${u}^${a}${w}^${b} × ${c2}${u}^${c}${w}^${d}`;
  const k = c1 * c2, i = a + c, j = b + d;
  return build({
    part, shown: text,
    marks: [given('n', written, 'Tap the two terms.', `Each term has a number, ${u} and ${w}.`)],
    s: [
      work('Multiply the front numbers first.', { lines: [`${c1} × ${c2} = ${k}`] }, `${k} goes in front.`, { step: 2, ...mineFor(part, { 7: 'Multiply the front numbers. Do not add them.' }) }),
      work(`Unfold the ${u} tiles.`, copies([group(u, a), group(u, c, 'y')]), `Only ${u} joins ${u}.`, { step: 1 }),
      check(`How many ${u} tiles are there now?`, [`${i}`, `${a * c === i ? i + 2 : a * c}`, `${Math.max(a, c)}`], `${i}`, `Yes. ${a} + ${c} = ${i}.`, `Count the ${u} tiles.`, { step: 1, is: `${a} + ${c}`, draw: copies([group(u, a), group(u, c, 'y')], { join: true }) }),
      work(`Now unfold the ${w} tiles.`, copies([group(w, b), group(w, d, 'y')]), `${b} + ${d} = ${j} of the ${w}s.`, { step: 1 }),
      check(`Can ${u} and ${w} join into one power?`, ['Yes', 'No'], 'No', 'No. They are different bases.', 'Only the same letter can join.', { step: 0 }),
      work('Put the three parts together.', { lines: [`[${k}${u}^${i}${w}^${j}]`] }, 'Number, then each letter with its index.', { step: 2, ans: part.answer, ...mineFor(part, {
        1: 'Do not times the indices. Add them.', 7: `The front number is ${k}.`, 15: `Add the ${w} indices too: ${b} + ${d}.`,
      }) }),
    ],
    lines: [`[${k}${u}^${i}${w}^${j}]`], sub: `The answer is ${part.answer}.`,
  });
}

function area(v, c1, c2, m, n, part, text) {
  const l = `${c1}${v}^${m} cm`, wd = `${c2}${v}^${n} cm`;
  const c = c1 * c2;
  return build({
    part, shown: text,
    marks: [used('l', l, 'Tap the length.', 'This is one side.'), used('w', wd, 'Tap the width.', 'This is the other side.'), asks(`area in terms of ${v}`, `An answer with ${v} still in it.`)],
    short: ['Length ', key('l', l, 'y'), ', width ', key('w', wd, 'y'), '. Find the ', key('asked', `area in terms of ${v}`, 'u'), '.'],
    s: [
      check('Which sum gives the area?', [`${c1}${v}^${m} × ${c2}${v}^${n}`, `${c1}${v}^${m} + ${c2}${v}^${n}`], `${c1}${v}^${m} × ${c2}${v}^${n}`, 'Yes. Length × width.', 'The area of a rectangle multiplies its sides.', { step: 2 }),
      ...front(v, [[c1, m], [c2, n]], part),
    ],
    lines: [`${c1}${v}^${m} × ${c2}${v}^${n} = [${c}${v}^${m + n}]`], sub: `The area is ${part.answer}.`,
  });
}

function valueAt(v, c1, c2, m, n, at, part, text) {
  const k = c1 * c2, e = m + n + 1, pv = at ** e, total = k * pv;
  return build({
    part, shown: text,
    marks: [used('v', `${v} = ${at}`, 'Tap what the letter stands for.', `Put ${at} where you see ${v}.`), given('h', 'your answer to (a)', 'Tap what you must use.', `It was ${k}${v}^${e}.`)],
    short: ['Use ', key('h', 'your answer to (a)', 'g'), ' when ', key('v', `${v} = ${at}`, 'y'), '.'],
    s: [
      work('Unfold the power, with the number in.', copies([group(at, m), group(at, n, 'y'), group(at, 1, 'b')], { cap: `${m} + ${n} + 1 = ${e}` }), `Each ${v} is now ${at}.`, { step: 1 }),
      check('What do you work out first?', [`${at}^${e}`, `${k} × ${at}`], `${at}^${e}`, `Yes. The index sits on ${v} only.`, `The small number belongs to ${v}, not to ${k}.`, { step: 2 }),
      work('Work out the power.', { lines: grow(at, e) }, `So ${v}^${e} is ${num(pv)}.`, { step: 2 }),
      work('Now multiply by the front number.', { lines: [`${k} × ${num(pv)} = [${num(total)}]`] }, 'That is the value.', { step: 2, ans: part.answer, ...mineFor(part, {
        3: `Work out ${at}^${e} before times ${k}.`, 5: `${at}^${e} is not ${at} × ${e}.`, 12: `Recheck ${k} × ${num(pv)}.`, 7: `Times ${k} by ${num(pv)}. Do not add.`,
      }) }),
    ],
    lines: [`${k} × ${num(pv)} = [${num(total)}]`], sub: `The value is ${num(total)}.`,
  });
}

function findN(base, known, totalE, part, text) {
  const written = `${base}^n × ${base}^${known} = ${base}^${totalE}`;
  const n = totalE - known;
  return build({
    part, shown: text,
    marks: [given('n', written, 'Tap the fact you are given.', `Every base is ${base}.`), asks('value of n', 'The missing index.')],
    s: [
      work('Same base, so the indices add.', { lines: ['n and the other index', `make ${totalE} altogether`] }, `The left side joins into ${base}^${totalE}.`, { step: 1 }),
      check('Which sum finds n?', [`${totalE} − ${known}`, `${totalE} + ${known}`, `${totalE} × ${known}`], `${totalE} − ${known}`, 'Yes. Work backwards from the total.', 'The total is already known.', { step: 1 }),
      work('Take the known index from the total.', { lines: [`${totalE} − ${known} = [${n}]`] }, `Check: ${n} + ${known} = ${totalE}.`, { step: 1, ans: part.answer, ...mineFor(part, {
        9: `Do not add ${totalE} and ${known}. Take away.`, 10: `${known} is one index, not n.`, 11: 'Indices add, they are not multiplied.',
      }) }),
    ],
    lines: [`${totalE} − ${known} = [${n}]`], sub: `n is ${n}.`,
  });
}

function photos(a, b, index, part, text) {
  const n = a + b;
  if (index === 0) {
    const size = `2^${a} KB`, many = `2^${b} photos`;
    return build({
      part, shown: text,
      marks: [used('s', size, 'Tap the size of one photo.', 'Every photo is this big.'), used('k', many, 'Tap how many photos there are.', 'That is the number of photos.'), asks('single power of 2', 'One base, one index.')],
      short: ['One photo ', key('s', size, 'y'), '. ', key('k', many, 'y'), '. Total as a ', key('asked', 'single power of 2', 'u'), '.'],
      s: [
        check('Which sum gives the total memory?', [`2^${a} × 2^${b}`, `2^${a} + 2^${b}`], `2^${a} × 2^${b}`, 'Yes. Size, once for each photo.', 'Every photo takes the same memory.', { step: 2 }),
        ...join(2, [a, b], part),
      ],
      lines: [`2^${a} × 2^${b} = [2^${n}]`], sub: `The folder uses ${part.answer} KB.`,
    });
  }
  return leans(build({
    part, shown: text,
    marks: [asks('total memory in KB', 'A plain number.', { after: '(b)' })],
    short: [`2^${n} KB. Find the `, key('asked', 'total memory in KB', 'u'), '.'],
    s: [
      work('(a) wrote the total as one power.', copies([group(2, a), group(2, b, 'y')], { cap: `${a} + ${b} = ${n}` }), `There are ${n} copies of 2.`, { step: 2 }),
      work('Multiply the copies.', { lines: grow(2, n, true) }, 'The answer is in KB.', { step: 2, ans: part.answer, ...mineFor(part, { 5: `2^${n} is not 2 × ${n}.` }) }),
    ],
    lines: grow(2, n, true).slice(-1), sub: `The total is ${num(2 ** n)} KB.`,
  }));
}

function recipe({ template, params, part, index, text }) {
  const id = tid(template);
  const { base, m, n, v, c1, c2, c3, a, b, c, at, b1, b2, k } = params;
  if (id === 'easy-single-power') return single(base, [m, n], part, text, { phrase: `${base}^${m} × ${base}^${n}`, say: `Both bases are ${base}.`, extra: [asks('a single power', 'One base with one index.')] });
  if (id === 'easy-letters') return single(v, [m, n], part, text, { phrase: `${v}^${m} × ${v}^${n}`, say: `Both bases are ${v}.` });
  if (id === 'easy-index-one') return single(v, [1, n], part, text, { phrase: `${v} × ${v}^${n}`, say: `Both bases are ${v}.`, extra: [asks('a single term', 'One letter with one index.')] });
  if (id === 'easy-evaluate') return evaluate(base, [m, n], part, text);
  if (id === 'std-three-powers') return single(base, [a, b, c], part, text, { phrase: `${base}^${a} × ${base}^${b} × ${base}^${c}`, say: `All three bases are ${base}.`, extra: [asks(`a single power of ${base}`, 'One base with one index.')] });
  if (id === 'std-different-bases') return different(b1, m, b2, n, part, text);
  if (id === 'std-two-letters') return twoLetters(params, part, text);
  if (id === 'std-coefficients') {
    const written = `${c1}${v}^${m} × ${c2}${v}^${n}`;
    return coefficients(v, [[c1, m], [c2, n]], part, text, { marks: [given('n', written, 'Tap the two terms.', `Each has a front number and ${v}.`)] });
  }
  if (id === 'std-area-word') return area(v, c1, c2, m, n, part, text);
  if (id === 'exam-value-at') {
    if (index) return valueAt(v, c1, c2, m, n, at, part, text);
    const written = find(text, new RegExp(`${c1}${v}\\S* × ${c2}${v}\\S* × ${v}(\\^\\d+)?`));
    return coefficients(v, [[c1, m], [c2, n], [1, 1]], part, text, { marks: [given('n', written, 'Tap the three terms.', `Every base is ${v}.`)] });
  }
  if (id === 'exam-simplify-find-n') {
    const { p, q } = params;
    if (index) return findN(2, p, q, part, text);
    const written = `${c1}${v}^${m} × ${c2}${v}^${n} × ${v}`;
    return coefficients(v, [[c1, m], [c2, n], [1, 1]], part, text, { marks: [given('n', written, 'Tap the three terms.', `Every base is ${v}.`)] });
  }
  if (id === 'exam-three-terms') {
    const written = `${c1}${v}^${m === 1 ? '1' : m} × ${c2}${v}^${n} × ${c3}${v}^${k}`;
    const shown = text.includes(written) ? written : `${c1}${v} × ${c2}${v}^${n} × ${c3}${v}^${k}`;
    return coefficients(v, [[c1, m], [c2, n], [c3, k]], part, text, { marks: [given('n', shown, 'Tap the three terms.', `Every base is ${v}.`), asks('a single term', 'One number and one letter.')] });
  }
  if (id === 'exam-photos-word') return photos(a, b, index, part, text);
  return null;
}

export default {
  nodeId: 'POW-9.04',
  steps: ['Check the bases are the same', 'Add the indices', 'Keep the base'],
  example: single(2, [3, 2], { answer: '2^5', distractors: [] }, 'Write 2^3 × 2^2 as a single power.', { phrase: '2^3 × 2^2', say: 'Both bases are 2.' }),
  build: named(recipe, { 'exam-value-at.1': 'value', 'exam-simplify-find-n.1': 'missing', 'exam-photos-word.1': 'value' }),
};
