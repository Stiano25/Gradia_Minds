// "Show me" for POW-9.08: negative indices. Flip to one over the positive power, then work out the bottom.
import { num, check, work, mineFor, tid, given, used, asks, key, build, find, named, chain, grow } from './pow-lib.js';
import { gcd } from './lib.js';

const leans = (bd) => Object.assign(bd, { leans: 1 });
const low = (n, d) => { const g = gcd(n, d); return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`; };
const slips = (b, n) => ({
  1: 'A minus index does not make the answer minus.',
  2: `Flip first: ${b}^-${n} is one over ${b}^${n}.`,
  3: `${b}^${n} means ${n} copies of ${b}, not ${b} × ${n}.`,
});

// b^-n = 1 over b^n, then the bottom is worked out.
function flip(b, n, part, { final = true } = {}) {
  const v = b ** n;
  return [
    work(`The minus sits on the ${b}'s index.`, { lines: [`${b}^-${n}`, `means 1 over ${b}^${n}`] }, 'A minus index says: turn it upside down.', { step: 1 }),
    check('Will the answer be below 0?', ['No', 'Yes'], 'No', 'Yes, it stays above 0. It is a fraction.', 'The minus is on the index, not the number.', { step: 1 }),
    work(`Work out the bottom, ${b}^${n}.`, { lines: n === 1 ? [`${b}^1 = ${b}`] : grow(b, n) }, 'This is the number under the 1.', { step: 2, ...mineFor(part, slips(b, n)) }),
    work('Put it under 1.', { lines: [`${b}^-${n} = [1/${v}]`] }, 'One shared into that many parts.', { step: 2, ...(final ? { ans: part.answer } : {}), ...mineFor(part, slips(b, n)) }),
  ];
}
function times(c, v, part) {
  const out = low(c, v);
  const lines = [`${c} × 1/${v} = ${c}/${v}`, ...(out === `${c}/${v}` ? [] : [`${c}/${v} = ${out}`])];
  lines[lines.length - 1] = lines.at(-1).replace(/= ([^=]+)$/, '= [$1]');
  return [
    check('What does the front number multiply?', ['The whole fraction', 'Only the bottom'], 'The whole fraction', 'Yes. It counts that many of them.', 'The front number is not flipped.', { step: 3 }),
    work(out === `${c}/${v}` ? 'Multiply the front number in.' : 'Multiply, then make it smaller.', { lines }, `${c} of those parts.`, { step: 3, ans: part.answer, ...mineFor(part, { 2: `Flip the power, not the ${c}.`, 3: 'Work out the power before you times.' }) }),
  ];
}
function power(b, n, part, text, { marks, short, phrase = `${b}^-${n}`, say } = {}) {
  return build({
    part, shown: text, short,
    marks: marks ?? [given('n', phrase, 'Tap the negative power.', say ?? `The index is −${n}.`)],
    s: flip(b, n, part), lines: [`${b}^-${n} = [1/${b ** n}]`], sub: `The answer is ${part.answer}.`,
  });
}
function fronted(c, b, n, part, text, extra = []) {
  const written = `${c} × ${b}^-${n}`;
  return build({
    part, shown: text, marks: [given('n', written, 'Tap the whole sum.', `Only the ${b} has the minus index.`), ...extra],
    s: [
      ...(b === c ? [] : [check('Which number does −' + n + ' belong to?', [`${b}`, `${c}`], `${b}`, `Yes. Only the ${b}.`, 'Look just before the small index.', { step: 0, is: `${b}` })]),
      ...flip(b, n, part, { final: false }), ...times(c, b ** n, part),
    ],
    lines: [`${written} = [${low(c, b ** n)}]`], sub: `The answer is ${part.answer}.`,
  });
}
// b^-n × b^n = 1, shown with numbers.
function undo(b, n, part, text) {
  const v = b ** n, written = `${b}^-${n} × ${b}^${n}`;
  return build({
    part, shown: text, marks: [given('n', written, 'Tap the whole sum.', 'Same base, opposite indices.')],
    s: [
      ...flip(b, n, part, { final: false }),
      work('The other power is the same size.', { lines: [`${b}^${n} = ${v}`] }, 'So one divides and one multiplies.', { step: 2 }),
      work('Multiply the two.', { lines: [`1/${v} × ${v} = [1]`] }, 'They undo each other.', { step: 3, ans: part.answer, ...mineFor(part, { 2: `${b}^-${n} is a fraction, not ${num(v)}.`, 1: 'The answer is not below 0.' }) }),
    ],
    lines: [`${written} = [1]`], sub: `The answer is ${part.answer}.`,
  });
}
// Letters: the indices add.
function letters(v, i, j, part, text, { answerIs, ins = 'Tap the whole sum.' }) {
  const total = i + j;
  const written = `${v}^${i} × ${v}^${j}`;
  return build({
    part, shown: text, marks: [given('n', written, ins, `The base is ${v} both times.`)],
    s: [
      check('Same base: what do the indices do?', ['Add', 'Multiply'], 'Add', 'Yes. Even when one is below 0.', 'Multiplying powers joins their copies.', { step: 0 }),
      work('Add the two indices.', { lines: [`${num(i)} + ${j < 0 ? `(${num(j)})` : num(j)} = ${num(total)}`] }, 'A minus index takes copies away.', { step: 3, ...mineFor(part, { 2: 'Add the indices with their signs.' }) }),
      work(total ? 'Write the single power.' : 'An index of 0 gives 1.', { lines: total ? [`[${v}^${total}]`] : [`${v}^0 = [1]`] }, total ? `The base stays ${v}.` : 'Nothing is left over to count.', { step: 3, ans: part.answer, ...mineFor(part, { 1: `The answer keeps the ${v}.`, 2: 'Add the indices with their signs.' }) }),
    ],
    lines: [`${written} = [${answerIs}]`], sub: `The answer is ${part.answer}.`,
  });
}
function upside(b, n, part, text) {
  const v = b ** n, written = `(1/${b})^-${n}`;
  return build({
    part, shown: text, marks: [given('n', written, 'Tap the whole power.', `A fraction with index −${n}.`)],
    s: [
      work('A minus index turns the fraction over.', { lines: [`1/${b} turns into ${b}`, `then the index is ${n}`] }, `So you need ${b}^${n}.`, { step: 1 }),
      check('What is 1/' + b + ' turned over?', [`${b}`, `1/${b}`], `${b}`, `Yes. ${b} over 1 is ${b}.`, 'Top and bottom swap places.', { step: 1, is: `1 ÷ 1/${b}` }),
      work(`Work out ${b}^${n}.`, { lines: grow(b, n, true) }, 'No fraction is left.', { step: 2, ans: part.answer, ...mineFor(part, { 2: 'Turn the fraction over first.', 3: `${b}^${n} is not ${b} × ${n}.`, 1: 'The answer is above 0.' }) }),
    ],
    lines: [`(1/${b})^-${n} = [${v}]`], sub: `The answer is ${part.answer}.`,
  });
}
function divide(b, part, text, i, j) {
  const k = i - j, written = `${b}^${i} ÷ ${b}^${j}`, v = b ** -k;
  return build({
    part, shown: text, marks: [given('n', written, 'Tap the division.', `The base is ${b} both times.`)],
    s: [
      check('Same base: what do the indices do?', ['Subtract', 'Divide'], 'Subtract', 'Yes. Top index take bottom index.', 'Dividing powers cancels copies.', { step: 0 }),
      work('Take the bottom index from the top.', { lines: [`${i} − ${j} = ${num(k)}`, `${b}^${k}`] }, 'There are more copies underneath.', { step: 1 }),
      work('Flip it, then work out the bottom.', { lines: [`${b}^${k} = 1/${v}`.replace(/^/, ''), `${written} = [1/${v}]`] }, 'One over the positive power.', { step: 2, ans: part.answer, ...mineFor(part, { 1: 'A minus index does not give a minus answer.', 2: 'Flip the power with the minus index.' }) }),
    ],
    lines: [`${written} = [1/${v}]`], sub: `The answer is ${part.answer}.`,
  });
}

function recipe({ template, params, part, index, text }) {
  const id = tid(template);
  const { b, n, c, v, m, k, count } = params;
  if (id === 'easy-plain-flip') return power(b, n, part, text);
  if (id === 'easy-power-minus-one') return power(b, 1, part, text);
  if (id === 'easy-number-in-front') return fronted(c, b, n, part, text);
  if (id === 'std-number-in-front') return fronted(c, b, n, part, text, [asks('simplify your answer', 'The smallest form of the fraction.')]);
  if (id === 'easy-check-multiply') return undo(b, n, part, text);
  if (id === 'std-fraction-power') return upside(b, n, part, text);
  if (id === 'std-divide-law') {
    const [, t, i, , j] = /(\d+)\^(\d+) ÷ (\d+)\^(\d+)/.exec(text);
    return divide(Number(t), part, text, Number(i), Number(j));
  }
  if (id === 'std-letters') {
    const [, x, i, j] = /([a-z])\^(\d+) × [a-z]\^-(\d+)/.exec(text);
    const k = Number(i) - Number(j);
    return letters(x, Number(i), -Number(j), part, text, { answerIs: k ? `${x}^${k}` : '1' });
  }
  if (id === 'std-mm-word') {
    return power(10, n, part, text, { marks: [used('n', `10^-${n} m`, 'Tap the length.', `The index is −${n}.`), asks('as a fraction of a metre', 'One over a whole number.', { last: true })], short: ['Length ', key('n', `10^-${n} m`, 'y'), '. Write it ', key('asked', 'as a fraction of a metre', 'u'), '.'] });
  }
  if (id === 'exam-grain-word') {
    if (!index) return power(10, n, part, text, { marks: [used('n', `10^-${n} g`, 'Tap the mass of one grain.', `The index is −${n}.`), asks('as a fraction of a gram', 'One over a whole number.')], short: ['One grain: ', key('n', `10^-${n} g`, 'y'), '. Write it ', key('asked', 'as a fraction of a gram', 'u'), '.'] });
    const d = 10 ** n, out = low(count, d);
    return leans(build({
      part, shown: text,
      marks: [used('k', `${count} grains`, 'Tap how many grains.', `There are ${count} of them.`), asks('mass', 'All of them together.', { after: '(b)' })],
      short: ['One grain is 1/', `${num(d)} g. Find the `, key('asked', 'mass', 'u'), ' of ', key('k', `${count} grains`, 'y'), '.'],
      s: [
        check('Which sum gives the mass?', [`${count} × 1/${d}`, `${count} + 1/${d}`], `${count} × 1/${d}`, 'Yes. One grain, that many times.', 'Every grain has the same mass.', { step: 3 }),
        work('Multiply the count by one grain.', { lines: [`${count} × 1/${d} = ${count}/${d}`] }, `${count} parts out of ${num(d)}.`, { step: 3 }),
        work('Make the fraction smaller.', { lines: [`${count}/${d} = [${out}]`] }, 'Divide top and bottom alike.', { step: 3, ans: part.answer, ...mineFor(part, { 2: 'One grain is a fraction of a gram.' }) }),
      ],
      lines: [`${count} × 1/${d} = [${out}]`], sub: `The mass is ${part.answer} g.`,
    }));
  }
  if (id === 'exam-letters') {
    const written = find(text, /[a-z]\^-?\d+ × [a-z]\^-\d+/);
    const [, x, i, j] = /([a-z])\^(-?\d+) × [a-z]\^(-\d+)/.exec(written);
    return letters(x, Number(i), Number(j), part, text, { answerIs: Number(i) + Number(j) ? `${x}^${Number(i) + Number(j)}` : '1' });
  }
  if (id === 'exam-value-chain') {
    const d = b ** n;
    if (index === 0) return power(b, n, part, text);
    if (index === 1) {
      const written = `${c} × ${b}^-${n}`;
      return leans(build({
        part, shown: text,
        marks: [given('n', written, 'Tap the whole sum.', `(a) gave ${b}^-${n} already.`), asks('simplify your answer', 'The smallest form of the fraction.')],
        s: [work('(a) worked out the power.', { lines: [`${b}^-${n} = 1/${d}`] }, 'Use it again.', { step: 2 }), ...times(c, d, part)],
        lines: [`${written} = [${low(c, d)}]`], sub: `The value is ${part.answer}.`,
      }));
    }
    return undo(b, n, part, text);
  }
  if (id === 'exam-power-of-ten') {
    const d = 10 ** n;
    if (index === 0) return power(10, n, part, text);
    if (index === 1) {
      const written = `4500 × 10^-${n}`;
      return leans(build({
        part, shown: text,
        marks: [used('h', 'your answer to (a)', 'Tap what you must use.', `It was 1/${num(d)}.`), given('n', written, 'Tap the sum.', 'A number times a small power.')],
        short: ['Use ', key('h', 'your answer to (a)', 'y'), ' for ', key('n', written, 'g'), '.'],
        s: [
          work('Times one over is the same as divide.', { lines: [`4500 × 1/${num(d)}`, `is 4500 ÷ ${num(d)}`] }, 'Sharing into that many parts.', { step: 3 }),
          check('Will the answer be bigger than 4500?', ['No', 'Yes'], 'No', 'Yes, it gets smaller. You are dividing.', 'You are taking a small part of it.', { step: 3 }),
          work('Divide.', { lines: [`4500 ÷ ${num(d)} = [${4500 / d}]`] }, 'That is the value.', { step: 3, ans: part.answer, ...mineFor(part, { 2: `10^-${n} divides, it does not multiply.`, 3: `10^-${n} is one over ${num(d)}.` }) }),
        ],
        lines: [`${written} = [${4500 / d}]`], sub: `The answer is ${part.answer}.`,
      }));
    }
    return undo(10, n, part, text);
  }
  return null;
}

export default {
  nodeId: 'POW-9.08',
  steps: ['Find the base', 'Flip it over', 'Work out the bottom', 'Multiply and simplify'],
  example: power(2, 3, { answer: '1/8', distractors: [] }, 'Work out 2^-3.'),
  build: named(recipe, {}),
};
