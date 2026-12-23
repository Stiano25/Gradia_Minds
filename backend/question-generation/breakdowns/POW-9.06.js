// "Show me" for POW-9.06: a power of a power. The bracket is written as many times as the outside index
// says, so the learner sees why the indices are multiplied.
import { num, check, work, mineFor, tid, given, used, asks, key, build, find, named, pow, group, copies, colour, grow } from './pow-lib.js';

const times = (n) => (n === 2 ? 'twice' : `${n} times`);
const rows = (t, a, o) => Array.from({ length: o }, (_, k) => group(t, a, colour(k)));
const slips = (a, o) => ({
  1: `Do not add ${a} and ${o}. Multiply them.`,
  2: `It is ${a} × ${o}, not ${a} to the power ${o}.`,
});
// Unfold, count, multiply. `t` is the base, `a` the inside index, `o` the outside one.
function unfold(t, a, o, part, { final = true, teach = true } = {}) {
  const p = a * o, inside = `${t}^${a}`;
  return [
    ...(teach ? [
      work('The outside index copies the bracket.', { lines: [Array(o).fill(inside).join(' × ')] }, `Write ${inside} down ${times(o)}.`, { step: 0 }),
      check(`What does the outside ${o} mean?`, [`${o} copies of the bracket, multiplied`, `Add ${o} to ${a}`], `${o} copies of the bracket, multiplied`, 'Yes. That is what the index counts.', 'An index counts copies of what is under it.', { step: 0 }),
    ] : []),
    work('Unfold each bracket into its copies.', copies(rows(t, a, o)), `${o} groups with ${a} in each.`, { step: 1 }),
    check(`How many ${/[a-z]/.test(t) ? `${t} tiles` : `${t}s`} are there now?`, [`${p}`, `${a + o}`, `${a ** o === p ? p + 2 : a ** o}`], `${p}`, `Yes. ${a} × ${o} = ${p}.`, `Count ${o} groups of ${a}.`, { step: 1, is: `${a} × ${o}`, draw: copies(rows(t, a, o), { join: true }) }),
    work('Power of a power: multiply the indices.', { lines: [`${a} × ${o} = ${p}`, final ? `[${t}^${p}]` : `${t}^${p}`] }, `The base stays ${t}.`, { step: 1, ...(final ? { ans: part.answer } : {}), ...mineFor(part, slips(a, o)) }),
  ];
}
// A number in front of the letter inside the bracket is raised too.
function mixed(v, c, a, o, part, { final = true } = {}) {
  const p = a * o, big = c ** o;
  return [
    work('The outside index copies the bracket.', { lines: [Array(o).fill(`(${c}${v}^${a})`).join(' × ')] }, `Both the ${c} and the ${v} are inside.`, { step: 0 }),
    check(`Does the outside ${o} reach the ${c}?`, ['Yes', 'No'], 'Yes', `Yes. The ${c} is inside the bracket.`, 'Everything inside the bracket gets copied.', { step: 0 }),
    work(`Work out the number: ${c}^${o}.`, { lines: grow(c, o) }, `${num(big)} goes in front.`, { step: 2, ...mineFor(part, { 2: `${c}^${o} is not ${c} × ${o}.` }) }),
    work(`Now the ${v} tiles.`, copies(rows(v, a, o)), `${o} groups with ${a} in each.`, { step: 1 }),
    check(`How many ${v} tiles are there now?`, [`${p}`, `${a + o}`, `${a ** o === p ? p + 2 : a ** o}`], `${p}`, `Yes. ${a} × ${o} = ${p}.`, `Count ${o} groups of ${a}.`, { step: 1, is: `${a} × ${o}`, draw: copies(rows(v, a, o), { join: true }) }),
    work('Write the number, then the power.', { lines: [...(grow(c, o).some((l) => l.replace(/[[\]]/g, '') === `${a} × ${o} = ${p}`) ? [] : [`${a} × ${o} = ${p}`]), `[${num(big).replace(/,/g, '')}${v}^${p}]`] }, 'Multiply the indices. Work out the number.', { step: 2, ...(final ? { ans: part.answer } : {}), ...mineFor(part, {
      1: `Multiply ${a} by ${o}.`, 2: `The ${c} is raised to the power ${o} too.`, 3: `The ${c} gets the outside index too.`,
    }) }),
  ];
}
// A part that works from an earlier answer the wording does not mention: the card shows it.
const leans = (bd) => Object.assign(bd, { leans: 1 });
const TAP = 'Tap the bracket with its two indices.';

function plain(t, a, o, part, text, extra = []) {
  const written = `(${t}^${a})^${o}`;
  return build({
    part, shown: text, marks: [given('n', written, TAP, `Inside ${a}, outside ${o}.`), ...extra],
    s: unfold(t, a, o, part), lines: [`${written} = [${t}^${a * o}]`], sub: `The answer is ${part.answer}.`,
  });
}
function expand(v, c, a, o, part, text, extra = []) {
  const written = `(${c}${v}^${a})^${o}`;
  return build({
    part, shown: text, marks: [given('n', written, TAP, `${c} and ${v}^${a}, all to the power ${o}.`), ...extra],
    s: mixed(v, c, a, o, part), lines: [`${written} = [${c ** o}${v}^${a * o}]`], sub: `The answer is ${part.answer}.`,
  });
}
function thenTimes(t, a, o, extraIndex, written, part, text, extra = []) {
  const p = a * o, total = p + extraIndex;
  const last = extraIndex === 1 ? `${t}` : `${t}^${extraIndex}`;
  return build({
    part, shown: text, marks: [given('n', written, 'Tap the whole sum.', `A bracket, then times ${last}.`), ...extra],
    s: [
      ...unfold(t, a, o, part, { final: false }),
      work(`Now times ${last}: same base.`, { lines: [`${t}^${p} × ${last}`, `${p} + ${extraIndex} = ${total}`] }, extraIndex === 1 ? `A lone ${t} adds one more copy.` : 'Side by side powers: add the indices.', { step: 1 }),
      work('Write the single power.', { lines: [`[${t}^${total}]`] }, `The base stays ${t}.`, { step: 1, ans: part.answer, ...mineFor(part, { 1: `Multiply inside the bracket, then add.`, 3: `Do not times by the last index.` }) }),
    ],
    lines: [`${written} = [${t}^${total}]`], sub: `The answer is ${part.answer}.`,
  });
}
// "(t^a)^n = t^total", with n inside or outside: the two indices multiply either way.
function findN(part, text) {
  const written = find(text, /\([a-z0-9]+\^(\d+|n)\)\^(\d+|n) = [a-z0-9]+\^\d+/);
  const [, t, x, y, total] = /\(([a-z0-9]+)\^(\d+|n)\)\^(\d+|n) = [a-z0-9]+\^(\d+)/.exec(written).map((v, i) => (i === 4 ? Number(v) : v));
  const a = Number(x === 'n' ? y : x), n = total / a;
  return build({
    part, shown: text,
    marks: [given('f', written, 'Tap the fact you are given.', `The base is ${t} on both sides.`), asks('value of n', 'The missing index.')],
    s: [
      work('A power of a power multiplies.', { lines: [`${a} times n`, `makes ${total}`] }, `The left side becomes ${t} to that power.`, { step: 1 }),
      check('Which sum finds n?', [`${total} ÷ ${a}`, `${total} − ${a}`, `${total} + ${a}`], `${total} ÷ ${a}`, `Yes. How many ${a}s make ${total}?`, 'The indices were multiplied, so divide back.', { step: 1 }),
      work('Divide to find n.', { lines: [`${total} ÷ ${a} = [${n}]`] }, `Check: ${a} × ${n} = ${total}.`, { step: 1, ans: part.answer, ...mineFor(part, { 1: `Do not take ${a} away. Divide.`, 2: `n times ${a} makes ${total}.` }) }),
    ],
    lines: [`${total} ÷ ${a} = [${n}]`], sub: `n is ${n}.`,
  });
}
function valueOf(t, e, part, text, { phrase, say, short, marks }) {
  return build({
    part, shown: text, short,
    marks: marks ?? [given('h', phrase, 'Tap what you must use.', say)],
    s: [
      work('The index counts the copies.', copies([group(t, e)]), `${e} copies of ${t}, multiplied.`, { step: 2 }),
      work('Multiply one step at a time.', { lines: grow(t, e, true) }, 'That is the value.', { step: 2, ans: part.answer, ...mineFor(part, { 1: `${t}^${e} is not ${t} × ${e}.`, 2: `${t}^${e} is not ${t} × ${e}.` }) }),
    ],
    lines: grow(t, e, true).slice(-1), sub: `The value is ${part.answer}.`,
  });
}

function recipe({ template, params, part, index, text }) {
  const id = tid(template);
  const { base, inside, outside, v, c, at, i1, o1, i2, o2 } = params;
  if (id === 'easy-single-power') return plain(base, inside, outside, part, text, [asks(`a single power of ${base}`, 'One base with one index.')]);
  if (id === 'easy-letters') return plain(v, inside, outside, part, text);
  if (id === 'easy-express-one-index') return plain(v, inside, outside, part, text, [asks('with one index', 'One base, one small number.')]);
  if (id === 'easy-evaluate') {
    const p = inside * outside, written = `(${base}^${inside})^${outside}`;
    return build({
      part, shown: text, marks: [given('n', written, TAP, `Inside ${inside}, outside ${outside}.`), asks('Work out', 'A plain number.')],
      s: [...unfold(base, inside, outside, part, { final: false }), work('Now work the power out.', { lines: grow(base, p, true) }, 'That is the value.', { step: 2, ans: part.answer })],
      lines: grow(base, p, true).slice(-1), sub: `The value is ${part.answer}.`,
    });
  }
  if (id === 'std-number-and-letter') return expand(v, c, inside, outside, part, text);
  if (id === 'std-bracket-times-letter') return thenTimes(v, inside, outside, 1, `(${v}^${inside})^${outside} × ${v}`, part, text);
  if (id === 'std-find-n') return findN(part, text);
  if (id === 'std-two-brackets') {
    const [p, q] = [i1 * o1, i2 * o2], total = p + q, written = `(${v}^${i1})^${o1} × (${v}^${i2})^${o2}`;
    return build({
      part, shown: text, marks: [given('n', written, 'Tap the two brackets.', `Both have base ${v}.`)],
      s: [
        work('Do one bracket at a time.', { lines: [`(${v}^${i1})^${o1} first`, `then (${v}^${i2})^${o2}`] }, 'Each outside index copies its own bracket.', { step: 0 }),
        work('First bracket: multiply its indices.', { lines: [`${i1} × ${o1} = ${p}`, `${v}^${p}`] }, `${o1} copies of ${v}^${i1}.`, { step: 1, ...mineFor(part, slips(i1, o1)) }),
        check(`Which sum gives the second index?`, [`${i2} × ${o2}`, `${i2} + ${o2}`], `${i2} × ${o2}`, `Yes. A power of a power.`, 'The bracket has its own outside index.', { step: 1 }),
        // The same bracket twice has already been worked.
        ...(i1 === i2 && o1 === o2 ? [] : [work('Second bracket: the same way.', { lines: [`${i2} × ${o2} = ${q}`, `${v}^${q}`] }, `${o2} copies of ${v}^${i2}.`, { step: 1 })]),
        check('Now what happens to the two indices?', ['Add them', 'Multiply them'], 'Add them', 'Yes. Two powers side by side add.', 'No bracket joins these two. They sit side by side.', { step: 1 }),
        work('Add the two new indices.', { lines: [`${p} + ${q} = ${total}`, `[${v}^${total}]`] }, `The base stays ${v}.`, { step: 1, ans: part.answer, ...mineFor(part, { 1: 'Multiply inside each bracket, then add.', 3: `The answer keeps the ${v}.` }) }),
      ],
      lines: [`${written} = [${v}^${total}]`], sub: `The answer is ${part.answer}.`,
    });
  }
  if (id === 'std-dish-word') {
    const [a, b] = [`starts with ${base} bacteria`, 'squared every hour'];
    return build({
      part, shown: text,
      marks: [used('s', a, 'Tap the number at the start.', `It starts at ${base}.`), used('q', b, 'Tap what happens each hour.', 'Squared means to the power 2.'), asks(`power of ${base}`, 'One base with one index.')],
      short: [key('s', a, 'y'), ', ', key('q', b, 'y'), '. After 3 hours, as a ', key('asked', `power of ${base}`, 'u'), '.'],
      s: [
        work('Hour 1: square it.', { lines: [`${base}^2`] }, `Squared means ${base} × ${base}.`, { step: 0 }),
        work('Hour 2: square that.', { lines: [`(${base}^2)^2`, '2 × 2 = 4', `${base}^4`] }, 'A power of a power: multiply.', { step: 1 }),
        check('What happens to the 4 in hour 3?', ['Times 2', 'Add 2'], 'Times 2', 'Yes. Squaring again doubles the index.', 'Squaring is a power of a power.', { step: 1 }),
        work('Hour 3: square once more.', { lines: ['4 × 2 = 8', `[${base}^8]`] }, `The base stays ${base}.`, { step: 1, ans: part.answer, ...mineFor(part, { 1: 'Each square doubles the index. Do not add.' }) }),
      ],
      lines: [`((${base}^2)^2)^2 = [${base}^8]`], sub: `There are ${part.answer} bacteria.`,
    });
  }
  if (id === 'exam-numbers') {
    if (index === 0) return plain(base, inside, outside, part, text, [asks(`a single power of ${base}`, 'One base with one index.')]);
    const p = inside * outside;
    if (index === 1) return leans(valueOf(base, p, part, text, { phrase: 'your answer to (a)', say: `It was ${base}^${p}.`, short: ['Work out the value of ', key('h', 'your answer to (a)', 'g'), '.'] }));
    return findN(part, text);
  }
  if (id === 'exam-expand-value') {
    const p = inside * outside, k = c ** outside;
    if (index === 0) return expand(v, c, inside, outside, part, text);
    if (index === 2) {
      const [t, e] = find(text, /Work out \d+\^\d+/).replace('Work out ', '').split('^').map(Number);
      return valueOf(t, e, part, text, { marks: [given('n', `${t}^${e}`, 'Tap the power.', `Base ${t}, index ${e}.`, { after: '(c)' })] });
    }
    const pv = at ** p;
    return build({
      part, shown: text,
      marks: [used('v', `${v} = ${at}`, 'Tap what the letter stands for.', `Put ${at} where you see ${v}.`), given('h', 'your answer to (a)', 'Tap what you must use.', `It was ${k}${v}^${p}.`)],
      short: ['Use ', key('h', 'your answer to (a)', 'g'), ' when ', key('v', `${v} = ${at}`, 'y'), '.'],
      s: [
        check('What do you work out first?', [`${at}^${p}`, `${k} × ${at}`], `${at}^${p}`, `Yes. The index sits on ${v} only.`, `The small number belongs to ${v}.`, { step: 2 }),
        work('Work out the power.', { lines: grow(at, p) }, `So ${v}^${p} is ${num(pv)}.`, { step: 2 }),
        work('Now multiply by the front number.', { lines: [`${k} × ${num(pv)} = [${num(k * pv)}]`] }, 'That is the value.', { step: 2, ans: part.answer }),
      ],
      lines: [`${k} × ${num(pv)} = [${num(k * pv)}]`], sub: `The value is ${part.answer}.`,
    });
  }
  if (id === 'exam-two-jobs') {
    if (index === 0) {
      const [, k, x, a, o] = /\((\d+)([a-z])\^(\d+)\)\^(\d+)/.exec(text);
      return expand(x, Number(k), Number(a), Number(o), part, text);
    }
    const written = find(text, /\([a-z]\^\d+\)\^\d+ × [a-z]\^\d+/);
    const [, x, i, o, , e] = /\(([a-z])\^(\d+)\)\^(\d+) × ([a-z])\^(\d+)/.exec(written);
    return thenTimes(x, Number(i), Number(o), Number(e), written, part, text);
  }
  if (id === 'exam-tile-word') {
    const [a, b] = [inside, 2];
    if (!index) {
      return build({
        part, shown: text,
        marks: [used('s', `sides of ${base}^${a} cm`, 'Tap the side of the first tile.', `Each side is ${base}^${a}.`), asks('area of the first tile', 'Side times side.')],
        short: ['Square with ', key('s', `sides of ${base}^${a} cm`, 'y'), '. Find the ', key('asked', 'area of the first tile', 'u'), '.'],
        s: [
          check('Which gives the area of a square?', [`(${base}^${a})^2`, `${base}^${a} × 2`, `${base}^${a} + 2`], `(${base}^${a})^2`, 'Yes. Side × side is side squared.', 'Area of a square is side × side.', { step: 0 }),
          ...unfold(base, a, b, part, { teach: false }),
        ],
        lines: [`(${base}^${a})^2 = [${base}^${a * b}]`], sub: `The area is ${part.answer} square centimetres.`,
      });
    }
    const first = a * b;
    return leans(build({
      part, shown: text,
      marks: [used('s', 'the same number as the first area', 'Tap the side of the second tile.', `The first area was ${base}^${first}.`), asks('area of the second tile', 'Its side times its side.')],
      short: ['Side: ', key('s', 'the same number as the first area', 'y'), '. Find the ', key('asked', 'area of the second tile', 'u'), '.'],
      s: [
        work('The new side is the old area.', { lines: [`side: ${base}^${first} cm`] }, 'Square the new side for its area.', { step: 0 }),
        ...unfold(base, first, 2, part, { teach: false }),
      ],
      lines: [`(${base}^${first})^2 = [${base}^${first * 2}]`], sub: `The area is ${part.answer} square centimetres.`,
    }));
  }
  return null;
}

export default {
  nodeId: 'POW-9.06',
  steps: ['Share the outside index', 'Multiply the indices', 'Work out the number'],
  example: plain(2, 3, 2, { answer: '2^6', distractors: [] }, 'Write (2^3)^2 as a single power.'),
  build: named(recipe, { 'exam-numbers.1': 'value', 'exam-numbers.2': 'missing', 'exam-expand-value.1': 'value', 'exam-expand-value.2': 'value' }),
};
