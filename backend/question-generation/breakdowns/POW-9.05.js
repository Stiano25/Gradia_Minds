// "Show me" for POW-9.05: same base, subtract the indices. The copies are set out top and bottom, and
// each copy underneath cancels one on top before the rule is named.
import { num, check, work, mineFor, tid, given, used, asks, key, build, find, named, pow, group, copies, grow } from './pow-lib.js';

const slips = (t, m, n) => ({
  1: `Do not add. Take ${n} away from ${m}.`,
  2: `The answer keeps the base ${t}, with an index.`,
});
// Cancel, count what is left, then the rule. `final`: the power itself is the answer.
function cancel(t, m, n, part, { final = true, teach = true } = {}) {
  const d = m - n;
  return [
    ...(teach ? [
      work('Division: one power over the other.', { lines: [`Top: ${pow(t, m)}`, `Bottom: ${pow(t, n)}`] }, n === 1 ? `A lone ${t} has index 1.` : `The big ones are the bases: both ${t}.`, { step: 0 }),
      check('Are the bases the same?', ['Yes', 'No'], 'Yes', `Yes. Both bases are ${t}.`, 'Look at the big ones only.', { step: 0 }),
    ] : []),
    work('Each one below cancels one above.', copies([group(t, m)], { bottom: [group(t, n, 'y')], cut: n }), `One ${t} divided by one ${t} is 1.`, { step: 1 }),
    check(`How many ${/[a-z]/.test(t) ? `${t} tiles` : `${t}s`} stay on top?`, [`${d}`, `${m + n}`, `${n}`], `${d}`, `Yes. ${m} − ${n} = ${d}. We subtracted.`, 'Count only the tiles not struck off.', { step: 1, is: `${m} − ${n}`, draw: copies([group(t, m)], { bottom: [group(t, n, 'y')], cut: n }) }),
    work('Same base: keep it, subtract the indices.', { lines: [`${m} − ${n} = ${d}`, final ? `[${pow(t, d)}]` : pow(t, d)] }, `Top index minus bottom index. The base stays ${t}.`, { step: 2, ...(final ? { ans: part.answer } : {}), ...mineFor(part, slips(t, m, n)) }),
  ];
}
// Front numbers are divided, the letter keeps the difference.
function front(v, c1, c2, m, n, part, { final = true } = {}) {
  const k = c1 / c2, d = m - n;
  return [
    work('Sort the front numbers from the letters.', { lines: [`Front numbers: ${c1} and ${c2}`, `Powers: ${pow(v, m)} and ${pow(v, n)}`] }, n === 1 ? `A lone ${v} has index 1.` : `The base is ${v} both times.`, { step: 0 }),
    check('What do you do with the front numbers?', ['Divide them', 'Take one away'], 'Divide them', 'Yes. The whole thing is a division.', 'Look at the sign between the terms.', { step: 2 }),
    work('Divide the front numbers.', { lines: [`${c1} ÷ ${c2} = ${k}`] }, `${k} goes in front.`, { step: 2, ...mineFor(part, { 1: 'Divide the front numbers. Do not add.' }) }),
    work(`Now cancel the ${v} tiles.`, copies([group(v, m)], { bottom: [group(v, n, 'y')], cut: n }), 'One below cancels one above.', { step: 1 }),
    check(`How many ${/[a-z]/.test(v) ? `${v} tiles` : `${v}s`} stay on top?`, [`${d}`, `${m + n}`, `${n}`], `${d}`, `Yes. ${m} − ${n} = ${d}.`, 'Count only the tiles not struck off.', { step: 1, is: `${m} − ${n}`, draw: copies([group(v, m)], { bottom: [group(v, n, 'y')], cut: n }) }),
    work('Write the front number, then the power.', { lines: [`${m} − ${n} = ${d}`, `[${k}${pow(v, d)}]`] }, 'Subtract the indices. Keep the base.', { step: 2, ...(final ? { ans: part.answer } : {}), ...mineFor(part, {
      1: `Subtract the indices: ${m} − ${n}.`, 2: `Keep the ${v} with its index.`,
    }) }),
  ];
}
function valueOfPower(t, d, part, { unit = 'That is the value.' } = {}) {
  return work('Now work the power out.', { lines: grow(t, d, true) }, unit, { step: 2, ans: part.answer, ...mineFor(part, { 3: `${pow(t, d)} is not ${d}. Multiply the copies.` }) });
}
const TAP = 'Tap the division.';
// Works from the answer to (a), so the card shows it.
const leans = (bd) => Object.assign(bd, { leans: 1 });

function plain(t, m, n, part, text, extra = []) {
  const written = `${t}^${m} ÷ ${pow(t, n)}`;
  return build({
    part, shown: text, marks: [given('n', written, TAP, `Both bases are ${t}.`), ...extra],
    s: cancel(t, m, n, part), lines: [`${written} = [${pow(t, m - n)}]`], sub: `The answer is ${part.answer}.`,
  });
}
function evaluate(t, m, n, part, text) {
  const written = `${t}^${m} ÷ ${t}^${n}`, d = m - n;
  return build({
    part, shown: text, marks: [given('n', written, TAP, `Both bases are ${t}.`), asks('Evaluate', 'Go on to a plain number.')],
    s: [...cancel(t, m, n, part, { final: false }), valueOfPower(t, d, part)],
    lines: grow(t, d, true).slice(-1), sub: `The value is ${num(t ** d)}.`,
  });
}
function divided(v, c1, c2, m, n, part, text, { written, extra = [], ins = TAP }) {
  return build({
    part, shown: text, marks: [given('n', written, ins, `Numbers in front, and powers of ${v}.`), ...extra],
    s: front(v, c1, c2, m, n, part), lines: [`${written} = [${c1 / c2}${pow(v, m - n)}]`], sub: `The answer is ${part.answer}.`,
  });
}
function findIndex(v, m, q, part, text) {
  const n = m - q;
  const written = `${v}^${m} ÷ ${v}^n = ${v}^${q}`;
  return build({
    part, shown: text,
    marks: [given('n', written, 'Tap the fact you are given.', `Every base is ${v}.`), asks('value of n', 'The missing index.')],
    s: [
      work('Same base, so the indices subtract.', { lines: [`Start with ${m}, take n away`, `${q} are left`] }, `The left side becomes ${v}^${q}.`, { step: 1 }),
      check('Which sum finds n?', [`${m} − ${q}`, `${m} + ${q}`, `${m} × ${q}`], `${m} − ${q}`, 'Yes. How many were taken away?', `You start with ${m} and keep ${q}.`, { step: 1 }),
      work('Find how many were taken away.', { lines: [`${m} − ${q} = [${n}]`] }, `Check: ${m} − ${n} = ${q}.`, { step: 1, ans: part.answer, ...mineFor(part, { 1: `Do not add ${m} and ${q}.`, 2: `n counts tiles taken away from ${m}.` }) }),
    ],
    lines: [`${m} − ${q} = [${n}]`], sub: `n is ${n}.`,
  });
}
function different(b1, b2, m, n, part, text) {
  const [x, y] = [b1 ** m, b2 ** n];
  return build({
    part, shown: text,
    marks: [given('n', `${b1}^${m} ÷ ${b2}^${n}`, TAP, `The bases are ${b1} and ${b2}.`), used('d', 'the bases are different', 'Tap the warning.', 'Subtracting indices needs one base.')],
    s: [
      work('Set out the copies, top and bottom.', copies([group(b1, m)], { bottom: [group(b2, n, 'y')] }), `A ${b2} cannot cancel a ${b1}.`, { step: 0 }),
      check('Can you subtract the indices here?', ['Yes', 'No'], 'No', `No. ${b1} and ${b2} are different bases.`, 'The rule needs the same base.', { step: 0 }),
      work(`Work out the top, ${b1}^${m}.`, { lines: grow(b1, m) }, 'Then the bottom.', { step: 2 }),
      work(`Work out the bottom, ${b2}^${n}.`, { lines: grow(b2, n) }, 'Now both are plain numbers.', { step: 2 }),
      work('Write the top over the bottom.', { lines: [`${num(x)} ÷ ${num(y)} = [${part.answer}]`] }, 'A fraction is a fine answer.', { step: 2, ans: part.answer, ...mineFor(part, { 2: `${num(x)} goes on top, ${num(y)} below.`, 1: 'Work out each power first.' }) }),
    ],
    lines: [`${num(x)} ÷ ${num(y)} = [${part.answer}]`], sub: `The value is ${part.answer}.`,
  });
}
// A story: the sum, then the rule, then the number asked for.
function story(t, m, n, part, text, { marks, short, gives, sub, askPower = false }) {
  const d = m - n;
  return build({
    part, shown: text, marks, short,
    s: [
      check(gives.ins, [`${t}^${m} ÷ ${t}^${n}`, `${t}^${m} × ${t}^${n}`, `${t}^${m} − ${t}^${n}`], `${t}^${m} ÷ ${t}^${n}`, gives.ok, gives.no, { step: 0 }),
      ...cancel(t, m, n, part, { final: askPower, teach: false }),
      ...(askPower ? [] : [valueOfPower(t, d, part, { unit: gives.unit })]),
    ],
    lines: askPower ? [`${t}^${m} ÷ ${t}^${n} = [${t}^${d}]`] : grow(t, d, true).slice(-1), sub,
  });
}

function recipe({ template, params, part, index, text }) {
  const id = tid(template);
  const { base, m, n, v, c1, c2, at, b1, b2 } = params;
  if (id === 'easy-single-power') return plain(base, m, n, part, text, [asks(`a single power of ${base}`, 'One base with one index.')]);
  if (id === 'easy-letters') return plain(v, m, n, part, text);
  if (id === 'easy-index-one') return plain(v, m, 1, part, text);
  if (id === 'easy-evaluate') return evaluate(base, m, n, part, text);
  if (id === 'std-coefficients') return divided(v, c1, c2, m, n, part, text, { written: `${c1}${v}^${m} ÷ ${c2}${pow(v, n)}` });
  if (id === 'std-fraction-form') {
    return divided(v, c1, c2, m, n, part, text, {
      written: `${c1}${v}^${m} / ${c2}${pow(v, n)}`, ins: 'Tap the fraction.',
      extra: [asks('a single term', 'One number and one power.')],
    });
  }
  if (id === 'std-different-bases') return different(b1, b2, m, n, part, text);
  if (id === 'std-find-index') return findIndex(v, m, m - n, part, text);
  if (id === 'std-file-word') {
    return story(2, m, n, part, text, {
      marks: [used('f', `2^${m} KB`, 'Tap the size of the file.', 'This is what gets shared.'), used('p', `2^${n} phones`, 'Tap how many phones.', 'The file is shared between them.'), asks('how many KB each phone gets', 'One share, as a number.')],
      short: [key('f', `2^${m} KB`, 'y'), ' shared by ', key('p', `2^${n} phones`, 'y'), '. Find ', key('asked', 'how many KB each phone gets', 'u'), '.'],
      gives: { ins: 'Which sum gives one share?', ok: 'Yes. Sharing equally means dividing.', no: 'Equal shares need a division.', unit: 'The answer is in KB.' },
      sub: `Each phone gets ${part.answer} KB.`,
    });
  }
  if (id === 'exam-bacteria-word') {
    const divisor = `divided by 2^${n}`;
    if (!index) {
      return story(2, m, n, part, text, {
        marks: [used('b', `2^${m} bacteria`, 'Tap the number at the start.', 'The drop begins with this many.'), used('d', divisor, 'Tap what happens each minute.', 'That is a division.'), asks('number of bacteria left', 'A plain number.')],
        short: [key('b', `2^${m} bacteria`, 'y'), ', ', key('d', divisor, 'y'), '. Find the ', key('asked', 'number of bacteria left', 'u'), '.'],
        gives: { ins: 'Which sum gives what is left?', ok: 'Yes. The number is divided.', no: 'The question says divided by.', unit: 'That many bacteria are left.' },
        sub: `${part.answer} bacteria are left.`,
      });
    }
    return story(2, m, n, part, text, {
      marks: [asks('as a power of 2', 'One base, one index.', { after: '(b)' })],
      short: [`2^${m} divided by 2^${n}. Write it `, key('asked', 'as a power of 2', 'u'), '.'],
      gives: { ins: 'Which sum is this?', ok: 'Yes. The same division as before.', no: 'The number was divided.' },
      sub: `The answer is ${part.answer}.`, askPower: true,
    });
  }
  if (id === 'exam-three-jobs') {
    if (index === 0) return plain(v, m, 1, part, text);
    if (index === 1) return divided(v, c1, c2, m, n, part, text, { written: `${c1}${v}^${m} ÷ ${c2}${v}^${n}` });
    return findIndex(v, m, m - n, part, text);
  }
  if (id === 'exam-simplify-value') {
    const k = c1 / c2, d = m - n;
    if (index === 0) return divided(v, c1, c2, m, n, part, text, { written: `${c1}${v}^${m} ÷ ${c2}${pow(v, n)}` });
    if (index === 1) {
      const pv = at ** d;
      return build({
        part, shown: text,
        marks: [used('v', `${v} = ${at}`, 'Tap what the letter stands for.', `Put ${at} where you see ${v}.`), given('h', 'your answer to (a)', 'Tap what you must use.', `It was ${k}${pow(v, d)}.`)],
        short: ['Use ', key('h', 'your answer to (a)', 'g'), ' when ', key('v', `${v} = ${at}`, 'y'), '.'],
        s: [
          check('What do you work out first?', [`${at}^${d}`, `${k} × ${at}`], `${at}^${d}`, `Yes. The index sits on ${v} only.`, `The small number belongs to ${v}.`, { step: 2 }),
          work('Work out the power.', { lines: grow(at, d) }, `So ${pow(v, d)} is ${num(pv)}.`, { step: 2 }),
          work('Now multiply by the front number.', { lines: [`${k} × ${num(pv)} = [${num(k * pv)}]`] }, 'That is the value.', { step: 2, ans: part.answer, ...mineFor(part, { 2: `Work out ${at}^${d}, then times ${k}.` }) }),
        ],
        lines: [`${k} × ${num(pv)} = [${num(k * pv)}]`], sub: `The value is ${part.answer}.`,
      });
    }
    const [t, e] = find(text, /Work out \d+\^\d+/).replace('Work out ', '').split('^').map(Number);
    return build({
      part, shown: text,
      marks: [given('n', `${t}^${e}`, 'Tap the power.', `Base ${t}, index ${e}.`, { after: '(c)' })],
      s: [work('The index counts the copies.', copies([group(t, e)]), `${e} copies of ${t}, multiplied.`, { step: 2 }), valueOfPower(t, e, part)],
      lines: grow(t, e, true).slice(-1), sub: `The value is ${part.answer}.`,
    });
  }
  if (id === 'exam-power-then-value') {
    if (!index) return plain(base, m, n, part, text, [asks(`a single power of ${base}`, 'One base with one index.')]);
    const d = m - n;
    return leans(build({
      part, shown: text,
      marks: [given('h', 'your answer to (a)', 'Tap what you must use.', `It was ${base}^${d}.`), asks('Work out the value', 'A plain number.')],
      short: [key('asked', 'Work out the value', 'u'), ' of ', key('h', 'your answer to (a)', 'g'), '.'],
      s: [work('The index counts the copies.', copies([group(base, d)]), `${d} copies of ${base}, multiplied.`, { step: 2 }), valueOfPower(base, d, part)],
      lines: grow(base, d, true).slice(-1), sub: `The value is ${part.answer}.`,
    }));
  }
  return null;
}

export default {
  nodeId: 'POW-9.05',
  steps: ['Check the bases are the same', 'Subtract the indices', 'Keep the base'],
  example: plain(2, 5, 2, { answer: '2^3', distractors: [] }, 'Write 2^5 ÷ 2^2 as a single power.'),
  build: named(recipe, { 'exam-simplify-value.1': 'value', 'exam-simplify-value.2': 'value', 'exam-power-then-value.1': 'value', 'exam-three-jobs.2': 'missing' }),
};
