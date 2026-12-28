// "Show me" for POW-9.10: powers of 10 and logs. Write the number as a power of 10; the log is the index.
import { num, check, work, mineFor, tid, given, used, asks, key, build, find, named, chain, group, copies } from './pow-lib.js';

const leans = (bd) => Object.assign(bd, { leans: 1 });
const indexOf = (s) => { const x = s.replace(/,/g, ''); return x.includes('.') ? -(x.length - x.indexOf('.') - 1) : x.length - 1; };
const written = (n) => (n >= 0 ? '1' + '0'.repeat(n) : `0.${'0'.repeat(-n - 1)}1`);
const slips = (s) => ({
  1: `Count the 10s in ${s}, not the digits.`,
  2: 'The log is the index itself, not one over it.',
});
// A small number answered without its minus sign missed the minus, not the count.
function missed(part, s) {
  const said = mineFor(part, slips(s));
  const n = indexOf(s);
  if (n < 0 && said.mine?.[String(-n)]) said.mine[String(-n)] = 'The number is smaller than 1, so the index is minus.';
  return said;
}

// A number as a power of 10, built from its tens.
function asPower(s, part, { final = false } = {}) {
  const n = indexOf(s), k = Math.abs(n), v = 10 ** k;
  const said = missed(part, s);
  const last = final ? { ans: part.answer } : {};
  if (n >= 0) {
    return [
      work(`Build ${s} from tens.`, k <= 8 ? copies([group(10, k)], { cap: `${chain(10, k)} = ${s}` }) : { lines: [`${chain(10, k)} = ${s}`] }, `Every tile is one 10.`, { step: 0 }),
      ...(k === 10 ? [] : [check(`How many 10s make ${s}?`, [`${k}`, `${k + 1}`, `${k - 1}`], `${k}`, `Yes. So the index is ${k}.`, 'Count the zeros after the 1.', { step: 0, is: `${k}` })]),
      work('Write it as a power of 10.', { lines: [`${s} = [10^${n}]`] }, `The index is ${n}.`, { step: 0, ...said }),
    ];
  }
  return [
    work(`${s} is one over a power of 10.`, { lines: [`${s} = 1/${v}`, `${v} = 10^${k}`] }, `${k === 1 ? '1 place' : `${k} places`} after the point.`, { step: 0 }),
    check('Which sign will the index have?', ['Minus', 'Plus'], 'Minus', 'Yes. Small numbers have a minus index.', 'The number is smaller than 1.', { step: 0 }),
    work('Write it as a power of 10.', { lines: [`${s} = [10^${n}]`] }, 'One over flips the sign of the index.', { step: 0, ...said }),
  ];
}
function logOf(s, part, { final = true, ask = true } = {}) {
  const n = indexOf(s);
  return [
    ...asPower(s, part),
    ...(ask ? [check('What does a log ask for?', ['The index on 10', 'The number ÷ 10'], 'The index on 10', 'Yes. 10 to what power gives it?', 'A log looks for a power.', { step: 1 })] : []),
    work('The log is that index.', { lines: [`log ${s} = [${num(n)}]`] }, '10 to that power gives the number.', { step: 1, ...(final ? { ans: part.answer } : {}), ...missed(part, s) }),
  ];
}
// log a ± log b: each log first, then the sum.
function two(a, op, b, part, text, { marks, short, known = false } = {}) {
  const [x, y] = [indexOf(a), indexOf(b)];
  const out = op === '+' ? x + y : x - y;
  const br = (v) => (v < 0 ? `(${num(v)})` : num(v));
  const sum = `log ${a} ${op} log ${b}`;
  const first = known
    ? [work('You have both logs already.', { lines: [`log ${a} = ${num(x)}`, `log ${b} = ${num(y)}`] }, 'Join them now.', { step: 2 })]
    : [
      work('Do one log at a time.', { lines: [`log ${a} first`, `then log ${b}`] }, `${op === '+' ? 'Add' : 'Subtract'} only at the end.`, { step: 2 }),
      ...logOf(a, part, { final: false }).map((sc) => ({ ...sc })),
      ...logOf(b, part, { final: false, ask: false }),
    ];
  return build({
    part, shown: text, short,
    marks: marks ?? [given('n', sum, 'Tap the two logs.', 'Each one is found on its own.')],
    s: [
      ...first,
      check(`What joins the two answers?`, ['Add', 'Subtract'], op === '+' ? 'Add' : 'Subtract', `Yes. The sign between the logs.`, 'Look at the sign in the question.', { step: 2 }),
      work(`${op === '+' ? 'Add' : 'Subtract'} the two logs.`, { lines: [`${num(x)} ${op} ${br(y)} = [${num(out)}]`] }, 'Keep the minus signs with their numbers.', { step: 2, ans: part.answer, ...mineFor(part, { 1: 'Keep each sign as you join them.' }) }),
    ],
    lines: [`${num(x)} ${op} ${br(y)} = [${num(out)}]`], sub: `The answer is ${part.answer}.`,
  });
}
function single(s, part, text, { marks, asLog = true, short } = {}) {
  const n = indexOf(s);
  return build({
    part, shown: text, marks, short,
    s: asLog ? logOf(s, part) : [...asPower(s, part), work('The index is what was asked.', { lines: [`10^${n} = ${s}`, `log ${s} = [${num(n)}]`] }, '10 to that power gives the number.', { step: 1, ans: part.answer, ...missed(part, s) })],
    lines: [`${s} = 10^${n}`, `log ${s} = [${num(n)}]`], sub: `The answer is ${part.answer}.`,
  });
}
const NUM = String.raw`\d+(?:\.\d+)?`;

function recipe({ template, params, part, index, text }) {
  const id = tid(template);
  const logs = [...text.matchAll(new RegExp(`log (${NUM})`, 'g'))].map((m) => m[1]);
  const sum = new RegExp(`log (${NUM}) ([+−]) log (${NUM})`).exec(text);
  if (id === 'easy-log-small' || id === 'easy-log-power') return single(logs[0], part, text, { marks: [given('n', `log ${logs[0]}`, 'Tap the log.', `It asks about ${logs[0]}.`)] });
  if (id === 'easy-find-x' || id === 'std-find-x-small') {
    const [w, s] = new RegExp(`10\\^x = (${NUM})`).exec(text);
    return single(s, part, text, { asLog: false, marks: [given('f', w, 'Tap the fact you are given.', `10 to the x gives ${s}.`), asks('Find x', 'The index on 10.')] });
  }
  if (id === 'easy-small-as-power') {
    const s = new RegExp(`Write (${NUM})`).exec(text)[1];
    return single(s, part, text, { asLog: false, marks: [given('n', s, 'Tap the number to rewrite.', 'It is smaller than 1.'), asks('value of k', 'The index on 10.')] });
  }
  if (id === 'std-chip-word') {
    const s = new RegExp(`(${NUM}) m wide`).exec(text)[1];
    return single(s, part, text, { marks: [used('n', `${s} m`, 'Tap the width.', 'This is the number to use.'), asks('common logarithm', 'The index on 10.')], short: ['Width ', key('n', `${s} m`, 'y'), '. Find the ', key('asked', 'common logarithm', 'u'), '.'] });
  }
  if (['std-two-small', 'std-mixed-signs', 'std-minus-small'].includes(id)) return two(sum[1], sum[2], sum[3], part, text);
  if (id === 'exam-two-directions') {
    if (index < 2) return two(sum[1], sum[2], sum[3], part, text);
    const [w, s] = new RegExp(`10\\^x = (${NUM})`).exec(text);
    return single(s, part, text, { asLog: false, marks: [given('f', w, 'Tap the fact you are given.', `10 to the x gives ${s}.`, { after: '(c)' }), asks('Find x', 'The index on 10.', { after: '(c)' })] });
  }
  if (id === 'exam-four-steps' || id === 'exam-steady-chain') {
    if (index === 2) return leans(two(sum[1], sum[2], sum[3], part, text, { known: true }));
    const s = logs.at(-1);
    return single(s, part, text, { marks: [given('n', `log ${s}`, 'Tap the log to find.', `It asks about ${s}.`, { last: true })] });
  }
  if (id === 'exam-prize-word') {
    if (index === 0) {
      const s = new RegExp(`KSh (${NUM})`).exec(text)[1];
      return single(s, part, text, { asLog: false, marks: [used('n', `KSh ${s}`, 'Tap the first prize.', 'This is the number to use.'), asks('value of k', 'The index on 10.')], short: ['Write ', key('n', `KSh ${s}`, 'y'), ' as 10^k. Find the ', key('asked', 'value of k', 'u'), '.'] });
    }
    if (index === 1) {
      const s = logs.at(-1);
      return single(s, part, text, { marks: [given('n', `log ${s}`, 'Tap the log to find.', `It asks about ${s}.`, { last: true })], short: ['Second prize: find ', key('n', `log ${s}`, 'g'), '.'] });
    }
    return two(sum[1], sum[2], sum[3], part, text, {
      marks: [given('n', sum[0], 'Tap the two logs.', 'Each one is found on its own.')],
      short: ['Work out ', key('n', sum[0], 'g'), '.'],
    });
  }
  return null;
}

export default {
  nodeId: 'POW-9.10',
  steps: ['Write the power', 'Find the log', 'Join the logs'],
  example: single('1000', { answer: '3', distractors: [] }, 'Find log 1000.', { marks: [given('n', 'log 1000', 'Tap the log.', 'It asks about 1000.')] }),
  build: named(recipe, {}),
};
