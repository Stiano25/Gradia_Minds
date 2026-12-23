// "Show me" for WHL-7.06: even and odd. The last digit decides; rules for sums and products; the next one.
import { num, mark, asks, key, check, work, notes, build } from './whl-lib.js';

const NOTES = { 1: 'Check how far you moved, and use every number.', 2: 'Check which way you must move.', 3: 'Two, four, six and eight are even too.', 4: 'Do not halve. Look at the last digit.', 5: 'You need a new number, not the same one.', 6: 'Check the rule for adding odd and even.', 7: 'Sums and products follow different rules.' };
const EVEN = 'Even ends: 0, 2, 4, 6, 8';
const ODD = 'Odd ends: 1, 3, 5, 7, 9';
const kind = (n) => (n % 2 ? 'odd' : 'even');
const lastLine = (n) => `Last digit of ${n}: ${n % 10}`;

// Look at the ones digit, then say even or odd.
function parity(n, served) {
  const d = n % 10;
  return [
    check(`What is the last digit of ${n}?`, [...new Set([String(d), String(Math.floor(n / 10) % 10), String((d + 3) % 10)])], String(d), `${d}. Only this digit matters.`, 'It is the digit on the far right.', { step: 0, is: String(d), ...notes(served, NOTES) }),
    work('The last digit decides.', { lines: [EVEN, ODD] }, 'Learn these two lists.', { step: 0, ...notes(served, NOTES) }),
    check(`Is ${n} even or odd?`, ['Even', 'Odd'], n % 2 ? 'Odd' : 'Even', `${n % 2 ? 'Odd' : 'Even'}. It ends in ${d}.`, 'Find its last digit in the two lists.', { step: 1, draw: { lines: [lastLine(n)] }, ...notes(served, NOTES) }),
  ];
}
// The next even or odd number above (up) or below n.
function move(n, want, up, served, ans) {
  const by = kind(n) === want ? 2 : 1;
  const v = up ? n + by : n - by;
  const line = `${n} ${up ? '+' : '−'} ${by} = [${v}]`;
  return {
    v, line,
    s: [
      ...parity(n, served),
      check(`How far ${up ? 'up' : 'down'} to an ${want} number?`, ['Move by 1', 'Move by 2'], `Move by ${by}`, `Yes. Move ${by === 1 ? 'one step' : 'two steps'} ${up ? 'up' : 'down'}.`,
        'Even and odd take turns. Where are you now?', { step: 3, draw: { lines: [`${n} is ${kind(n)}`] }, ...notes(served, NOTES) }),
      work(up ? 'Move up.' : 'Move down.', { lines: [line] }, up ? 'After means bigger.' : 'Smaller means go down.', { step: 3, ...(ans ? { ans: String(v) } : {}), ...notes(served, NOTES) }),
      work('Check its last digit.', { lines: [lastLine(v)] }, `${v % 10} is in the ${want} list.`, { step: 3 }),
    ],
  };
}

function next(n, want, up, part, text, first = []) {
  // The last such phrase: an earlier part shown in front may ask for another number.
  const phrase = [...text.matchAll(new RegExp(`(next|largest) ${want} (ticket )?number`, 'g'))].at(-1)[0];
  const m = move(n, want, up, part, true);
  const side = up ? `after ${n}` : `smaller than ${n}`;
  const yours = text.includes('after your answer');
  const nm = yours ? mark('n', 'after your answer', 'g', 'Tap where you start from.', 'Start at your answer to (a).')
    : text.includes(side)
    ? mark('n', side, 'g', 'Tap where you start from.', up ? `Start at ${n} and go up.` : `Start at ${n} and go down.`)
    : mark('n', `${n}`, 'g', 'Tap the number you start from.', `Start at ${n} and go up.`);
  return build({
    part, shown: text,
    marks: [asks(phrase, `An ${want} number, ${up ? 'bigger' : 'smaller'} than the start.`, { last: true }), nm],
    short: [key('asked', phrase, 'u'), ' ', key('n', nm.t, 'g'), '?'],
    s: [...first, ...m.s], lines: [m.line], sub: `The number is ${m.v}.`,
  });
}

const RULES = {
  sum: ['even + even gives even', 'odd + odd gives even', 'odd + even gives odd'],
  product: ['odd × odd gives odd', 'any number × even gives even'],
};
function counting(pairs, op, want, part, text) {
  const sign = op === 'sum' ? '+' : '×';
  const result = (a, b) => kind(op === 'sum' ? a + b : a * b);
  const hits = pairs.filter(([a, b]) => result(a, b) === want).length;
  const line = hits > 1 ? `${Array(hits).fill(1).join(' + ')} = [${hits}]` : `[${hits}]`;
  const s = [
    work('The last digit says even or odd.', { lines: [EVEN, ODD] }, 'Do not work the big sum.', { step: 1 }),
    work(`Learn the rules for ${op}s.`, { lines: RULES[op] }, op === 'sum' ? 'Two of the same kind give even.' : 'One even number makes the product even.', { step: 2, ...notes(part, NOTES) }),
  ];
  for (const [a, b] of pairs) {
    const r = result(a, b);
    s.push(
      check(`Is ${a} ${sign} ${b} even or odd?`, ['Even', 'Odd'], r === 'even' ? 'Even' : 'Odd', `${kind(a)} ${sign} ${kind(b)} gives ${r}.`, 'Say each number even or odd, then use the rule.', { step: 2, draw: { lines: [lastLine(a), lastLine(b)] }, ...notes(part, NOTES) }),
      work(`Look at ${a} ${sign} ${b}.`, { lines: [`${a} is ${kind(a)}, ${b} is ${kind(b)}`, `${kind(a)} ${sign} ${kind(b)} gives ${r}`] }, r === want ? `This one is ${want}. Count it.` : `This one is ${r}. Do not count it.`, { step: 2 }),
    );
  }
  s.push(work(`Count the ${want} ones.`, { lines: [line] }, hits ? `Count one for each ${want} result.` : `None of them is ${want}.`, { step: 2, ans: String(hits), ...notes(part, NOTES) }));
  const phrase = new RegExp(`how many of these ${op}s are ${want}`, 'i').exec(text)[0];
  const list = pairs.map(([a, b]) => `${a} ${sign} ${b}`).join(', ');
  return build({
    part, shown: text,
    marks: [
      mark('w', /Without (adding|multiplying)/.exec(text)[0], 'y', 'Tap how it wants you to work.', 'Use the rules, not the full sum.'),
      asks(phrase, 'A count, not the totals.'),
      mark('n', list, 'g', 'Tap the sums to look at.', 'Check them one by one.'),
    ],
    short: [key('asked', phrase, 'u'), ': ', key('n', list, 'g'), '?'],
    s, lines: [line], sub: `${hits} of them ${hits === 1 ? 'is' : 'are'} ${want}.`,
  });
}

function total(a, b, part, text) {
  const x = a % 2 ? a + 1 : a + 2, y = b % 2 ? b + 1 : b + 2;
  const line = `${x} + ${y} = [${x + y}]`;
  const shown = `${part.earlier.map((e) => e.prompt.replace(/^([a-h]) /, '($1) ')).join(' ')} ${text}`;
  const s = [
    work('Your answer to (a).', { lines: [`${a} + ${x - a} = ${x}`] }, `The next even number after ${a}.`, { step: 3 }),
    work('Your answer to (b).', { lines: [`${b} + ${y - b} = ${y}`] }, `The next even number after ${b}.`, { step: 3 }),
    check('Will the sum be even or odd?', ['Even', 'Odd'], 'Even', 'Even. Even plus even is even.', 'Both answers are even. Use the sum rule.', { step: 2, ...notes(part, NOTES) }),
    work('Add the two answers.', { lines: [line] }, 'The sum is even, as the rule says.', { step: 2, ans: String(x + y), ...notes(part, NOTES) }),
  ];
  return build({
    part, shown,
    marks: [mark('a', `after ${a}`, 'g', 'Tap where (a) starts.', `From ${a}, go up.`), mark('b', `after ${b}`, 'g', 'Tap where (b) starts.', `From ${b}, go up.`), asks('the sum', 'Add the two answers.')],
    short: ['Find ', key('asked', 'the sum', 'u'), ' of the next even numbers ', key('a', `after ${a}`, 'g'), ' and ', key('b', `after ${b}`, 'g'), '.'],
    s, lines: [line], sub: `The sum is ${x + y}.`,
  });
}

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/t-')[1].split('#')[0];
  const { n, pairs, sums, prods, a, b } = params;
  if (id === 'easy-next-even' || id === 'easy-tickets' || id === 'std-next-even') return next(n, 'even', true, part, text);
  if (id === 'easy-next-odd' || id === 'std-next-odd') return next(n, 'odd', true, part, text);
  if (id === 'std-largest-below') return next(n, 'even', false, part, text);
  if (id === 'easy-sums' || id === 'std-crates') return counting(pairs, 'sum', 'even', part, text);
  if (id === 'std-products') return counting(pairs, 'product', 'odd', part, text);
  if (id === 'exam-count') return index ? counting(prods, 'product', 'odd', part, text) : counting(sums, 'sum', 'even', part, text);
  if (id === 'exam-tickets') return index ? next(n - (n % 2 ? 1 : 2), 'even', true, part, `${part.earlier[0].prompt.replace(/^([a-h]) /, '($1) ')} ${text}`,
    [work('Your answer to (a).', { lines: [`${n} − ${n % 2 ? 1 : 2} = ${n - (n % 2 ? 1 : 2)}`] }, `The largest even number smaller than ${n}.`, { step: 3 })]) : next(n, 'even', false, part, text);
  if (id === 'exam-chain') return index === 2 ? total(a, b, part, text) : next(index ? b : a, 'even', true, part, text);
  if (id === 'exam-pairs') return next(index ? b : a, 'even', !index, part, text);
  return null;
}

export default {
  nodeId: 'WHL-7.06',
  steps: ['Find the last digit', 'Say which kind', 'Sum and product rules', 'Move to the next'],
  example: next(46, 'even', true, { answer: '48', distractors: [] }, 'Write the next even number after 46.'),
  build: recipe,
};
