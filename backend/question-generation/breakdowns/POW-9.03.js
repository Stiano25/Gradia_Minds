// "Show me" for POW-9.03: repeated multiplication as a power. The number that repeats is the base,
// how many times it is written is the index.
import { num, check, work, mineFor, tid, given, used, asks, key, build, find, named, chain, group, copies, grow } from './pow-lib.js';

const slips = (b, k) => ({
  1: `Do not do ${b} × ${k}. The ${k} counts the ${b}s.`,
  2: `The base is ${b}, the number that repeats.`,
  3: `Count the ${b}s, not the times signs.`,
  4: `The index ${k} is small and raised, not beside the base.`,
});

// base, index, then the short way.
function short(b, k, part, { thing = 'number', final = true } = {}) {
  return [
    work(`Look for the ${thing} that repeats.`, copies([group(b, k)]), `Only ${b} is here. That is the base.`, { step: 0 }),
    check(`How many ${b}s are there?`, [`${k}`, `${k - 1}`, `${k + 1}`], `${k}`, `Yes. That count is the index.`, `Count each ${b}, not the times signs.`, { step: 1, is: `${k}`, draw: copies([group(b, k)], { join: true }) }),
    check('Which one is the short way?', [`${b}^${k}`, `${k}^${b}`, `${b} × ${k}`], `${b}^${k}`, 'Yes. Base big, index small and raised.', `The base is ${b}. The count goes up high.`, { step: 2 }),
    work('Write the base once, the index raised.', { lines: [`${chain(b, k)} = [${b}^${k}]`] }, `It says: use ${k} of the ${b}s and multiply.`, { step: 2, ...(final ? { ans: part.answer } : {}), ...mineFor(part, slips(b, k)) }),
  ];
}
// What a power asks for, then one multiplication at a time.
function value(b, k, part, { step = 2, meaning = true } = {}) {
  return [
    work('The index counts the copies.', copies([group(b, k)]), `The small ${k} says: ${k} of the ${b}s.`, { step: 1 }),
    // Where the question writes the copies out itself there is nothing to ask.
    ...(meaning ? [check(`What does ${b}^${k} mean?`, b === 2 && k === 2 ? ['2 × 2', '2 + 2 + 2', '2^2 × 2'] : [chain(b, k), `${b} × ${k}`, chain(k, b)], chain(b, k), `Yes. ${k} copies of ${b}, multiplied.`, `The small number counts the ${b}s.`, { step: 1 })] : []),
    work('Multiply one step at a time.', { lines: grow(b, k, true) }, `All ${k} of the ${b}s are used.`, { step, ans: part.answer, ...mineFor(part, {
      1: `Do not do ${b} × ${k}. Multiply ${k} copies of ${b}.`, 2: `The base ${b} repeats, not ${k}.`, 3: `Use all ${k} of the ${b}s.`, 4: `The index ${k} is not a digit beside ${b}.`,
    }) }),
  ];
}
// Two different numbers or letters, each with its own power.
function pair(b1, i, b2, j, part, { thing = 'number', final = true } = {}) {
  const answer = thing === 'letter' ? `${b1}^${i}${b2}^${j}` : `${b1}^${i} × ${b2}^${j}`;
  const tiles = copies([group(b1, i), group(b2, j, 'y')]);
  return [
    work(`Each ${thing} that repeats is a base.`, tiles, `${b1} and ${b2} are different, so keep them apart.`, { step: 0 }),
    check(`Can ${b1} and ${b2} share one power?`, ['Yes', 'No'], 'No', `No. Each ${thing} gets its own power.`, 'One power needs one base that repeats.', { step: 0 }),
    check(`How many ${b1}s are there?`, [`${i}`, `${i - 1}`, `${i + j}`], `${i}`, `Yes. So ${b1} has index ${i}.`, `Count only the ${b1} tiles.`, { step: 1, is: `${i}`, draw: tiles }),
    work(`Now count the ${b2} tiles.`, { lines: [`${b2} is written ${j} times`, `So ${b2}^${j}`] }, `The index of ${b2} is ${j}.`, { step: 1 }),
    work('Write the two powers side by side.', { lines: [`[${answer}]`] }, `${b1} is written ${i} times and ${b2} ${j} times.`, { step: 2, ...(final ? { ans: part.answer } : {}), ...mineFor(part, {
      1: `Do not times ${b1} by ${i}. The index counts copies.`, 2: `Check the counts: ${i} for ${b1}, ${j} for ${b2}.`, 5: `${b1} and ${b2} are different bases.`,
    }) }),
  ];
}
function pairValue(b1, i, b2, j, part, { step = 2 } = {}) {
  const [x, y] = [b1 ** i, b2 ** j];
  return [
    work(`Work out ${b1}^${i} first.`, { lines: grow(b1, i) }, `That is the value of ${b1}^${i}.`, { step }),
    work(`Now work out ${b2}^${j}.`, { lines: grow(b2, j) }, `That is the value of ${b2}^${j}.`, { step }),
    check('What joins the two values?', ['Times', 'Add'], 'Times', 'Yes. There are times signs all the way.', 'Look at the signs in the question.', { step }),
    work('Multiply the two values.', { lines: [`${num(x)} × ${num(y)} = [${num(x * y)}]`] }, 'That is the whole value.', { step, ans: part.answer, ...mineFor(part, {
      1: `${b1}^${i} is not ${b1} × ${i}.`, 2: `Keep each index with its base: ${b1}^${i} and ${b2}^${j}.`, 5: `Work out ${b1}^${i} and ${b2}^${j} apart, then times.`,
    }) }),
  ];
}
// (c): one more copy of the base.
function next(b, k, part, text) {
  const v = b ** k;
  return build({
    part, shown: text,
    marks: [used('m', `multiplied by ${b} one more time`, 'Tap what happens to the number.', `There is one more ${b}.`, { after: '(c)' }), given('h', 'your answer to (b)', 'Tap what you must use.', `The value was ${num(v)}.`)],
    short: ['The number is ', key('m', `multiplied by ${b} one more time`, 'y'), '. Use ', key('h', 'your answer to (b)', 'g'), '.'],
    s: [
      work('One more copy joins the row.', copies([group(b, k), group(b, 1, 'y')]), `The yellow ${b} is the new one.`, { step: 2 }),
      check('Which sum gives the new number?', [`${v} × ${b}`, `${v} + ${b}`, `${v} × ${k}`], `${v} × ${b}`, `Yes. One more ${b} to multiply by.`, `The new copy is multiplied, like the others.`, { step: 2 }),
      work('Multiply by the base once more.', { lines: [`${num(v)} × ${b} = [${num(v * b)}]`] }, `No need to start again: use ${num(v)}.`, { step: 2, ans: part.answer, ...mineFor(part, {
        1: `Use ${num(v)} and multiply by ${b}.`, 6: `Multiply ${num(v)} by ${b}. Do not add.`, 7: `Only one more ${b}. Times ${b} once.`,
      }) }),
    ],
    lines: [`${num(v)} × ${b} = [${num(v * b)}]`], sub: `The new number is ${num(v * b)}.`,
  });
}

function asPower(b, k, part, text, { phrase, say, short: sh }) {
  return build({
    part, shown: text, short: sh,
    marks: [given('n', phrase, 'Tap the multiplication.', say)],
    s: short(b, k, part), lines: [`${chain(b, k)} = [${b}^${k}]`], sub: `The answer is ${part.answer}.`,
  });
}
function asValue(b, k, part, text, { marks, short: sh, meaning }) {
  return build({ part, shown: text, marks, short: sh, s: value(b, k, part, { meaning }), lines: grow(b, k, true).slice(-1), sub: `The value is ${num(b ** k)}.` });
}

function recipe({ template, params, part, index, text }) {
  const id = tid(template);
  const { b, k, b1, b2, i, j, u, w, vu, vw } = params;
  if (id === 'easy-write-power' || id === 'easy-index-form') return asPower(b, k, part, text, { phrase: chain(b, k), say: `The number ${b} repeats.` });
  if (id === 'easy-evaluate') return asValue(b, k, part, text, { marks: [given('n', `${b}^${k}`, 'Tap the power.', `Base ${b}, index ${k}.`)] });
  if (id === 'std-big-value') return asValue(b, k, part, text, { marks: [given('n', `${b}^${k}`, 'Tap the power.', `Base ${b}, index ${k}.`), asks('value', 'A plain number, not a power.')] });
  if (id === 'easy-message-word') {
    return build({
      part, shown: text,
      marks: [given('n', chain(b, k), 'Tap the multiplication.', `The number ${b} repeats.`), asks('using indices', 'The short way, with a small raised number.')],
      short: [key('n', chain(b, k), 'g'), '. Write it ', key('asked', 'using indices', 'u'), '.'],
      s: short(b, k, part), lines: [`${chain(b, k)} = [${b}^${k}]`], sub: `The answer is ${part.answer}.`,
    });
  }
  if (id === 'std-robot-word') {
    return asValue(b, k, part, text, {
      meaning: false,
      marks: [given('n', chain(b, k), 'Tap the multiplication.', `The number ${b} repeats ${k} times.`), asks('How many robots', 'The value, as a plain number.')],
      short: [key('n', chain(b, k), 'g'), ' robots. ', key('asked', 'How many robots', 'u'), '?'],
    });
  }
  if (id === 'std-two-bases' || id === 'std-letters' || id === 'std-write-and-value') {
    const thing = id === 'std-letters' ? 'letter' : 'number';
    const [x, y] = id === 'std-letters' ? [u, w] : [b1, b2];
    const written = `${chain(x, i)} × ${chain(y, j)}`;
    const valued = id === 'std-write-and-value';
    return build({
      part, shown: text,
      marks: [given('n', written, 'Tap the multiplication.', `Two different ${thing}s repeat.`), ...(valued ? [asks('work out the value', 'A plain number at the end.')] : [])],
      short: [key('n', written, 'g'), valued ? ': powers, then ' : ': as powers.', ...(valued ? [key('asked', 'work out the value', 'u'), '.'] : [])],
      s: valued ? [...pair(x, i, y, j, part, { final: false }), ...pairValue(x, i, y, j, part)] : pair(x, i, y, j, part, { thing }),
      lines: [valued ? `${num(x ** i)} × ${num(y ** j)} = [${num(x ** i * y ** j)}]` : `[${part.answer}]`], sub: `The answer is ${part.answer}.`,
    });
  }
  if (id === 'exam-bacteria-word' || id === 'exam-viral-word') {
    if (index === 0) {
      const phrase = find(text, /(\d+ × )+\d+(?= as a power)/);
      return asPower(b, k, part, text, { phrase, say: `The number ${b} repeats.`, short: ['Write ', key('n', phrase, 'g'), ` as a power of ${b}.`] });
    }
    if (index === 1) {
      return asValue(b, k, part, text, {
        meaning: false,
        marks: [asks('value', 'A plain number.', { after: '(b)' })],
        short: [`${chain(b, k)}: work out its `, key('asked', 'value', 'u'), '.'],
      });
    }
    return next(b, k, part, text);
  }
  if (id === 'exam-two-bases' || id === 'exam-letters') {
    const thing = id === 'exam-letters' ? 'letter' : 'number';
    const [x, y] = id === 'exam-letters' ? [u, w] : [b1, b2];
    const written = `${chain(x, i)} × ${chain(y, j)}`;
    if (index === 0) {
      return build({
        part, shown: text,
        marks: [given('n', written, 'Tap the multiplication.', `Two different ${thing}s repeat.`)],
        short: [key('n', written, 'g'), thing === 'letter' ? ': use indices.' : ': as powers.'],
        s: pair(x, i, y, j, part, { thing }), lines: [`[${part.answer}]`], sub: `The answer is ${part.answer}.`,
      });
    }
    if (thing === 'number') {
      return build({
        part, shown: text,
        marks: [given('h', 'your answer to (a)', 'Tap what you must use.', `It was ${b1}^${i} × ${b2}^${j}.`), asks('work out the value', 'A plain number.')],
        short: ['Use ', key('h', 'your answer to (a)', 'g'), ': ', key('asked', 'work out the value', 'u'), '.'],
        s: pairValue(b1, i, b2, j, part), lines: [`${num(b1 ** i)} × ${num(b2 ** j)} = [${num(b1 ** i * b2 ** j)}]`], sub: `The value is ${part.answer}.`,
      });
    }
    const [x1, y1] = [vu ** i, vw ** j];
    const at = `${u} = ${vu} and ${w} = ${vw}`;
    return build({
      part, shown: text,
      marks: [used('v', at, 'Tap what the letters stand for.', `${u} is ${vu} and ${w} is ${vw}.`), given('h', 'your answer to (a)', 'Tap what you must use.', `It was ${u}^${i}${w}^${j}.`)],
      short: ['Use ', key('h', 'your answer to (a)', 'g'), ' with ', key('v', at, 'y'), '.'],
      s: [
        work('Put each number in place of its letter.', copies([group(vu, i), group(vw, j, 'y')], { cap: `${vu}^${i} × ${vw}^${j}` }), `Each ${u} becomes ${vu}. Each ${w} becomes ${vw}.`, { step: 0 }),
        ...pairValue(vu, i, vw, j, part),
      ],
      lines: [`${num(x1)} × ${num(y1)} = [${num(x1 * y1)}]`], sub: `The value is ${num(x1 * y1)}.`,
    });
  }
  return null;
}

export default {
  nodeId: 'POW-9.03',
  steps: ['Find the base', 'Count the copies', 'Write the power'],
  example: asPower(2, 4, { answer: '2^4', distractors: [] }, 'Write 2 × 2 × 2 × 2 as a power.', { phrase: '2 × 2 × 2 × 2', say: 'The number 2 repeats.' }),
  build: named(recipe, { 'exam-bacteria-word.1': 'value', 'exam-viral-word.1': 'value', 'exam-bacteria-word.2': 'next', 'exam-viral-word.2': 'next', 'exam-two-bases.1': 'value', 'exam-letters.1': 'value' }),
};
