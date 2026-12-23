// "Show me" for WHL-7.08: the tests for 2, 5 and 10, and stepping to the next number that passes.
import { num, mark, asks, key, check, work, notes, yn, build } from './whl-lib.js';

const NOTES = { 1: 'Read the test again: five and ten differ.', 2: 'Even is the test for two, not this one.', 3: 'Go to the nearest one that passes.', 4: 'Check which way you must move.' };
const last = (n) => `Last digit of ${num(n)}: ${n % 10}`;
const NAME = { 5: 'five', 10: 'ten' };
const ENDS = { 5: 'Zero or five', 10: 'Zero only' };
const RULE = { 5: ['Divisible by five:', 'last digit is zero or five'], 10: ['Divisible by ten:', 'last digit is zero'] };

const rule = (k, served) => [
  check(`Which last digits work for ${NAME[k]}?`, ['Zero or five', 'Zero only', 'Any even digit'], ENDS[k], `Yes. ${ENDS[k]}.`, `Think of counting in ${NAME[k]}s. How do they end?`, { step: 2, ...notes(served, NOTES) }),
  work('Only the last digit matters.', { lines: RULE[k] }, `Every number counted in ${NAME[k]}s ends like this.`, { step: 2, ...notes(served, NOTES) }),
];

// Drop to the number ending in zero, then move in jumps of k to the first one past n.
function moves(n, k, dir) {
  const d = n % 10, base = n - d;
  const lines = [];
  let at = base;
  if (d) lines.push(`${num(n)} − ${d} = ${num(base)}`);
  const jump = (by) => { lines.push(`${num(at)} ${by > 0 ? '+' : '−'} ${k} = ${num(at + by)}`); at += by; };
  if (dir > 0) while (at <= n) jump(k);
  else if (at >= n) jump(-k);
  else while (at + k < n) jump(k);
  return { lines, at, d };
}

function walk(n, k, dir, part, text, { marks = [], short } = {}) {
  const m = moves(n, k, dir);
  const phrase = (dir > 0 ? /smallest number( of \w+)? bigger/ : /largest number smaller/).exec(text)?.[0];
  const from = [`than ${num(n)}`, 'than this', `${num(n)} `].find((x) => text.includes(x));
  const nm = from === `${num(n)} ` ? mark('n', num(n), 'g', 'Tap the number you start from.', `Start at ${num(n)}.`)
    : mark('n', from, 'g', 'Tap where you start from.', `Start at ${num(n)}.`, { last: true });
  const km = text.includes(`divisible by ${k}`) ? mark('k', `divisible by ${k}`, 'y', 'Tap the test to pass.', `It must pass the test for ${NAME[k]}.`, { last: true })
    : mark('k', new RegExp(`(bags|boxes) of ${k}`).exec(text)[0], 'y', 'Tap the size of each group.', `Count in ${NAME[k]}s.`, { last: true });
  const s = [
    ...rule(k, part),
    work('Look at the last digit.', { lines: [last(n)] }, m.d % k ? `${m.d} does not pass, so move.` : 'It passes, but we need a different number.', { step: 0, ...notes(part, NOTES) }),
    check(`Which way do you move from ${num(n)}?`, ['Up', 'Down'], dir > 0 ? 'Up' : 'Down', `${dir > 0 ? 'Up. We want a bigger' : 'Down. We want a smaller'} number.`, 'Read it: bigger or smaller?', { step: 3, ...notes(part, NOTES) }),
    work(m.d ? 'Start from the zero ending, then jump.' : `Jump by ${NAME[k]}.`, { lines: m.lines }, dir > 0 ? `${num(m.at)} is the first one past it.` : `${num(m.at)} is the nearest one below it.`, { step: 3, ...notes(part, NOTES) }),
    work('Check the new last digit.', { lines: [last(m.at), `[${num(m.at)}]`] }, 'It passes the test.', { step: 2, ...notes(part, NOTES) }),
  ];
  return build({
    part, shown: text,
    marks: [nm, km, asks(phrase ?? 'smallest number', dir > 0 ? 'The first one going up.' : 'The first one going down.'), ...marks],
    short: [key('asked', phrase ?? 'smallest number', 'u'), ' ', key('n', nm.t, 'g'), ', ', key('k', km.t, 'y'), '?'],
    s, lines: [`[${num(m.at)}]`], sub: `The number is ${num(m.at)}.`,
  });
}

function which(q, part, text) {
  const { order } = q;
  const right = order.find((x) => x % 10 === 0);
  const nums = new RegExp(`${order.slice(0, -1).join(', ')} or ${order.at(-1)}`).exec(text)[0];
  const s = [
    ...rule(10, part),
    work('Read each last digit.', { lines: order.map(last) }, 'Ignore all the other digits.', { step: 0, ...notes(part, NOTES) }),
    check('Which number passes the test for ten?', order.map(String), String(right), `${right}. It ends in zero.`, 'Find the one that ends in zero.', { step: 2, is: String(right), ...notes(part, NOTES) }),
    work('That one passes.', { lines: [`[${right}]`] }, 'The others do not end in zero.', { step: 2 }),
  ];
  return build({
    part, shown: text,
    marks: [mark('k', 'divisible by 10', 'y', 'Tap the test to pass.', 'It must pass the test for ten.'), mark('n', nums, 'g', 'Tap the numbers to test.', 'Test each one.')],
    short: ['Which is ', key('k', 'divisible by 10', 'y'), ': ', key('n', nums, 'g'), '?'],
    s, lines: [`[${right}]`], sub: `${right} is divisible by 10.`,
  });
}

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/t-')[1].split('#')[0];
  const { n, n1, n2 } = params;
  const k = index ? 10 : 5;
  if (id === 'easy-which10' || id === 'std-which10') return which(params, part, text);
  if (id === 'easy-next10' || id === 'std-next10-word') return walk(n, 10, 1, part, text);
  if (id === 'easy-next5' || id === 'std-next5-word') return walk(n, 5, 1, part, text);
  if (id === 'easy-last5') return walk(n, 5, -1, part, text);
  if (id === 'std-last10') return walk(n, 10, -1, part, text);
  if (id === 'exam-next-both' || id === 'exam-story') return walk(n, k, 1, part, text);
  if (id === 'exam-two-last') return walk(index ? n2 : n1, k, -1, part, text);
  return null;
}

export default {
  nodeId: 'WHL-7.08',
  steps: ['Look at the last digit', 'The test for two', 'The other tests', 'Step to the next'],
  example: walk(347, 5, 1, { answer: '350', distractors: [] }, 'Write down the smallest number bigger than 347 that is divisible by 5.'),
  build: recipe,
};
