// "Show me" for POW-9.07: the zero index. Find what the 0 belongs to, write 1 for it, then finish.
import { num, check, work, mineFor, tid, given, asks, key, build, find, named } from './pow-lib.js';

// A part that works from an earlier answer the wording does not mention: the card shows it.
const leans = (bd) => Object.assign(bd, { leans: 1 });
const ZERO = /\([^()]+\)\^0|\d*[a-z]\^0|\d+\^0/g;

// What the zero sits on, in one power: a bracket, a letter or a number. A number in front is left out.
const under = (piece) => (piece.startsWith('(') ? piece.slice(1, -3) : /([a-z]|\d+)\^0$/.exec(piece)[1]);
const power = (piece) => (piece.startsWith('(') ? piece : `${under(piece)}^0`);

// The expression with 1 written for every zero power, then worked left to right, times first.
function working(expr) {
  const swapped = expr.replace(ZERO, (piece) => (/^\d+[a-z]\^0$/.test(piece) ? `${piece.replace(/[a-z]\^0$/, '')} × 1` : '1'));
  const lines = [];
  let ones = swapped.replace(/(\d+)\^1\b/g, '$1');
  const terms = ones.split(' + ').map((t) => {
    if (!t.includes(' × ')) return Number(t);
    const v = t.split(' × ').reduce((a, x) => a * Number(x), 1);
    lines.push(`${t} = ${v}`);
    return v;
  });
  const total = terms.reduce((a, x) => a + x, 0);
  if (terms.length > 1) lines.push(`${terms.join(' + ')} = [${total}]`);
  else if (lines.length) lines.push(lines.pop().replace(/= (\d+)$/, '= [$1]'));
  return { swapped, ones, lines, total };
}

// Why a zero index is 1: step the index down and divide each time.
const why = (b, from) => work('One step down the index divides once.', { lines: [...(from ? [`${from} = ${b}`] : []), `${b}^1 = ${b}`, `${b}^0 = ${b} ÷ ${b}`, `${b} ÷ ${b} = 1`] }, `So ${b}^0 is one whole, not nothing.`, { step: 1 });
const whyLetter = (v) => work('Any base with index 0 is 1.', { lines: [`${v}^0 = 1`] }, 'It does not matter which letter it is.', { step: 1 });

const slips = { 1: 'The 0 sits only on what is just before it.', 2: 'A zero index gives 1, not 0.', 3: 'Count every part after swapping in 1.' };

// Which part the zero reaches, asked where there is something it could be confused with.
function reaches(expr) {
  const pieces = expr.match(ZERO);
  const bracket = pieces.find((p) => p.startsWith('('));
  if (bracket) {
    const inside = under(bracket);
    const last = inside.split(' × ').at(-1).replace(/^\d+(?=[a-z])/, '');
    return [check(`What does the 0 outside (${inside}) reach?`, ['The whole bracket', `Only the ${last}`], 'The whole bracket', 'Yes. The bracket counts as one thing.', 'The 0 sits right after the bracket.', { step: 0 })];
  }
  const fronted = pieces.map((p) => ({ p, m: /^(\d+)([a-z])\^0$/.exec(p) })).find((x) => x.m);
  const timesed = /(\d+) × (\d+)\^0/.exec(expr);
  if (fronted) return [check(`What does the 0 in ${fronted.p} reach?`, [`Only the ${fronted.m[2]}`, `All of ${fronted.m[1]}${fronted.m[2]}`], `Only the ${fronted.m[2]}`, `Yes. The ${fronted.m[1]} is left as it is.`, 'Only what is directly before the 0.', { step: 0 })];
  if (timesed && timesed[1] !== timesed[2]) return [check('Which number has index 0?', [timesed[2], timesed[1]], timesed[2], `Yes. The ${timesed[1]} is left alone.`, 'Look just before the small 0.', { step: 0, is: timesed[2] })];
  return [];
}

function zero(expr, part, { teach = true, final = true } = {}) {
  const pieces = expr.match(ZERO);
  const first = under(pieces[0]);
  // A bracket of numbers is one base: (5 × 3)^0 is explained with 15.
  const whole = /^\d+( × \d+)+$/.test(first) ? String(first.split(' × ').reduce((a, x) => a * Number(x), 1)) : null;
  const base = whole ?? (/^\d+$/.test(first) ? first : /[a-z]/.exec(first)?.[0] ?? first.split(' × ')[0]);
  const { swapped, ones, lines } = working(expr);
  const ans = final ? { ans: part.answer } : {};
  const one = lines.length === 0;
  const said = mineFor(part, slips);
  // A learner who wrote 0 is told what a zero index gives.
  if (said.mine?.['0']) said.mine['0'] = slips[2];
  return [
    work(pieces.length > 1 ? 'Find each small 0.' : 'Find the small 0.', { lines: [...new Set(pieces.map((p) => `${power(p)}`))] }, pieces.length > 1 ? 'Each one is worked on its own.' : 'The 0 belongs to what is just before it.', { step: 0, ...said }),
    ...reaches(expr),
    ...(teach ? [/^\d+$/.test(base) ? why(base, whole && first) : whyLetter(base)] : []),
    check(`What is ${power(pieces[0])} worth?`, ['1', '0', /^\d+$/.test(base) && base !== '1' ? base : '2'], '1', 'Yes. A zero index always gives 1.', 'Think of a number divided by itself.', { step: 1, is: '1' }),
    work('Write 1 where each zero power was.', { lines: one ? [`[${ones}]`] : [ones] }, 'Now the zeros are gone.', { step: 1, ...(one && final ? ans : {}), ...said }),
    ...(one ? [] : [work(swapped.includes(' × ') ? 'Times first, then add.' : 'Add what is left.', { lines }, 'That finishes the sum.', { step: 2, ...ans, ...said })]),
  ];
}
function plain(expr, part, text, { tapAs = 'Tap the part with a zero index.', say = 'There is a small 0 here.', marks, short, phrase = expr } = {}) {
  const { ones, lines, total } = working(expr);
  return build({
    part, shown: text, short,
    marks: marks ?? [given('n', phrase, tapAs, say)],
    s: zero(expr, part),
    lines: [lines.length ? `${ones} = [${total}]` : `[${total}]`], sub: `The answer is ${part.answer}.`,
  });
}

function dividing(b, n, part, text) {
  const v = b ** n;
  const written = `${b}^${n} ÷ ${b}^${n}`;
  return build({
    part, shown: text, marks: [given('n', written, 'Tap the division.', 'Top and bottom are the same power.')],
    s: [
      work('Work each power out.', { lines: [`${b}^${n} = ${v}`] }, 'Both sides of the ÷ are the same.', { step: 0 }),
      check(`What is ${v} ÷ ${v}?`, ['1', '0', `${v}`], '1', 'Yes. Anything divided by itself is 1.', 'How many times does it fit into itself?', { step: 1, is: `${v} ÷ ${v}` }),
      work('The index rule says the same.', { lines: [`${n} − ${n} = 0`, `So ${written} is ${b}^0`] }, `That is why ${b}^0 is worth 1.`, { step: 1 }),
      work('Write the answer.', { lines: [`${v} ÷ ${v} = [1]`] }, 'Not 0: it fits exactly once.', { step: 2, ans: part.answer, ...mineFor(part, { 2: 'It fits into itself once, not 0 times.' }) }),
    ],
    lines: [`${written} = [1]`], sub: `The answer is ${part.answer}.`,
  });
}

function pattern(b, part, text, { marks, short }) {
  return build({
    part, shown: text, marks, short,
    s: [
      work('Look at how the row moves.', { lines: [`Index goes down by 1`, `Value is divided by ${b}`] }, 'Keep the same move for one more step.', { step: 1 }),
      check('What gets you the next value?', [`Divide by ${b}`, `Take away ${b}`], `Divide by ${b}`, `Yes. Every step divides by ${b}.`, 'The question says each step divides.', { step: 1 }),
      work(`Divide the last value by ${b}.`, { lines: [`${b}^1 = ${b}`, `${b} ÷ ${b} = [1]`] }, `So ${b}^0 is 1, not 0.`, { step: 2, ans: part.answer, ...mineFor(part, { 2: 'One more divide lands on 1, not 0.' }) }),
    ],
    lines: [`${b} ÷ ${b} = [1]`], sub: `The value is ${part.answer}.`,
  });
}

function recipe({ template, params, part, index, text }) {
  const id = tid(template);
  const { base, a, b, c, v, n } = params;
  if (id === 'easy-plain-zero') return plain(`${base}^0`, part, text);
  if (id === 'easy-two-zeros') return plain(`${a}^0 + ${b}^0`, part, text);
  if (id === 'easy-times-zero-power') return plain(`${c} × ${base}^0`, part, text);
  if (id === 'easy-bracket-zero') return plain(`(${c} × ${base})^0`, part, text, { say: 'The 0 is outside the bracket.' });
  if (id === 'std-mixed-sum' || id === 'std-three-zeros' || id === 'std-bracket-decides') {
    const expr = find(text, /(?:Work out|Simplify) [^.]+/).replace(/^(Work out|Simplify) /, '');
    return plain(expr, part, text, { tapAs: 'Tap the whole sum.', say: 'Look at where each 0 sits.' });
  }
  if (id === 'std-dividing-equal') return dividing(b, n, part, text);
  if (id === 'std-pattern-word') {
    return pattern(b, part, text, {
      marks: [given('d', `divides by ${b}`, 'Tap what each step does.', `Every step divides by ${b}.`), asks(`${b}^0`, 'The next value in the row.', { last: true })],
      short: ['Each step ', key('d', `divides by ${b}`, 'g'), '. Find ', key('asked', `${b}^0`, 'u'), '.'],
    });
  }
  if (id === 'exam-letter-bracket') {
    const expr = find(text, index ? /\d[a-z]\^0 \+ \(\d[a-z]\)\^0/ : /\d[a-z]\^0/);
    return plain(expr, part, text, { say: index ? 'Two terms, with different zeros.' : 'The 0 sits on the letter.', phrase: expr });
  }
  if (id === 'exam-divide-then-zero') {
    if (index === 0) return dividing(b, n, part, text);
    if (index === 1) {
      return leans(build({
        part, shown: text,
        marks: [given('h', 'Hence', 'Tap the word that says reuse.', 'Use what you just found.'), asks(`${b}^0`, 'The same base with index 0.', { last: true })],
        short: [key('h', 'Hence', 'g'), ' state the value of ', key('asked', `${b}^0`, 'u'), '.'],
        s: [
          work('(a) divided a power by itself.', { lines: [`${n} − ${n} = 0`, `${b}^${n} ÷ ${b}^${n} is ${b}^0`] }, 'So both have the same value.', { step: 1 }),
          check(`So what is ${b}^0 worth?`, ['1', '0', `${b}`], '1', 'Yes. The same as your answer to (a).', 'Look at the answer to (a).', { step: 1, is: '1' }),
          work('Write it.', { lines: [`${b}^0 = [1]`] }, 'A zero index gives 1.', { step: 2, ans: part.answer, ...mineFor(part, { 2: 'The index is 0, but the value is 1.' }) }),
        ],
        lines: [`${b}^0 = [1]`], sub: `The value is ${part.answer}.`,
      }));
    }
    const expr = `${c} × ${b}^0 + (${c} × ${b})^0`;
    return plain(expr, part, text, { say: 'One 0 is on a number, one on a bracket.' });
  }
  if (id === 'exam-three-parts') {
    const expr = find(text, index ? /\d\^0 × \d\^0 \+ \d/ : /\d\^0 \+ \d\^0 \+ \d\^0/);
    return plain(expr, part, text, { tapAs: 'Tap the whole sum.', say: 'Look for each small 0.' });
  }
  if (id === 'exam-pattern-word') {
    if (!index) {
      return pattern(b, part, text, {
        marks: [given('d', `divides by ${b}`, 'Tap what each step does.', `Every step divides by ${b}.`), asks(`${b}^0`, 'The next value in the row.', { last: true })],
        short: ['Each step ', key('d', `divides by ${b}`, 'g'), '. Find ', key('asked', `${b}^0`, 'u'), '.'],
      });
    }
    const expr = `${b}^0 + ${b}^1`;
    return plain(expr, part, text, { say: 'Two powers, added.' });
  }
  return null;
}

export default {
  nodeId: 'POW-9.07',
  steps: ['Find what the zero is on', 'Swap out the zero power', 'Finish the sum'],
  example: plain('6^0 + 2^0', { answer: '2', distractors: [] }, 'Work out 6^0 + 2^0.'),
  build: named(recipe, {}),
};
