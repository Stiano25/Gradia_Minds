// "Show me" for POW-9.09: fractional indices. The bottom number is the root, the top one the power.
// Root first, then the power.
import { num, check, work, mineFor, tid, given, used, asks, key, build, find, named, chain, grow } from './pow-lib.js';

const leans = (bd) => Object.assign(bd, { leans: 1 });
const SIGN = { 2: '√', 3: '∛' };
const NAME = { 2: 'square root', 3: 'cube root' };
const rootOf = (N, d) => Math.round(N ** (1 / d));
const TERM = /\(\d+\^\(1\/\d\)\)\^\d|\d+\^\(\d\/\d\)/g;
// "216^(2/3)" or "(144^(1/2))^2" -> the number, the root and the power.
function read(t) {
  let m = /^\((\d+)\^\(1\/(\d)\)\)\^(\d)$/.exec(t);
  if (m) return { N: Number(m[1]), d: Number(m[2]), m: Number(m[3]), t };
  m = /^(\d+)\^\((\d)\/(\d)\)$/.exec(t);
  return { N: Number(m[1]), m: Number(m[2]), d: Number(m[3]), t };
}
const slips = ({ N, d, m }) => ({
  1: `A bottom ${d} means a ${NAME[d]}, not ÷ ${d}.`,
  2: `Take the root of ${N} first. Do not raise ${N}.`,
  3: `After the root, use the power ${m} too.`,
});

// One term: what the index says, the root, then the power.
function term(x, part, { final = false, ask = true, known = false } = {}) {
  const { N, d, m, t } = x;
  const r = rootOf(N, d), v = r ** m;
  const said = mineFor(part, slips(x));
  const last = final ? { ans: part.answer } : {};
  if (known) {
    return [work(`(a) gave the root of ${N}.`, { lines: [`${SIGN[d]}${N} = ${r}`] }, 'No need to find it again.', { step: 1 }),
      ...(m > 1 ? [work(`Now use the top number, ${m}.`, { lines: grow(r, m, true) }, 'Raise the root to that power.', { step: 2, ...last, ...said })] : [])];
  }
  return [
    ...(ask ? [
      work('Read the small fraction.', { lines: [`Bottom ${d}: the ${NAME[d]}`, `Top ${m > 1 && !t.startsWith('(') ? m : 1}: the power`] }, 'The bottom is the root. The top is the power.', { step: 0 }),
      check(`What does the bottom ${d} ask for?`, [`The ${NAME[d]}`, `${N} ÷ ${d}`], `The ${NAME[d]}`, `Yes. It undoes a ${d === 2 ? 'square' : 'cube'}.`, 'It is not a share of the number.', { step: 0 }),
    ] : []),
    work(`Take the ${NAME[d]} of ${N} first.`, { lines: [`${chain(r, d)} = ${N}`, `${SIGN[d]}${N} = ${m === 1 && final ? `[${r}]` : r}`] }, `${r} used ${d === 2 ? 'twice' : 'three times'} makes ${N}.`, { step: 1, ...(m === 1 ? last : {}), ...said }),
    ...(m > 1 ? [
      work(t.startsWith('(') ? `Now use the outside ${m}.` : `Now use the top number, ${m}.`, { lines: t.startsWith('(') ? [`${r}^${m} = [${v}]`] : grow(r, m, true) }, 'The root is raised to that power.', { step: 2, ...last, ...said }),
    ] : []),
  ];
}
const value = (x) => rootOf(x.N, x.d) ** x.m;
const done = (x) => (x.m === 1 ? `${SIGN[x.d]}${x.N} = [${value(x)}]` : x.t.startsWith('(') ? `${rootOf(x.N, x.d)}^${x.m} = [${value(x)}]` : grow(rootOf(x.N, x.d), x.m, true).at(-1));

function single(t, part, text, { marks, short, say, known } = {}) {
  const x = read(t);
  return build({
    part, shown: text, short,
    marks: marks ?? [given('n', t, 'Tap the power with a fraction.', say ?? `The index is a fraction on ${x.N}.`)],
    s: term(x, part, { final: true, known }), lines: [done(x)], sub: `The answer is ${part.answer}.`,
  });
}
function joined(ts, op, part, text, { marks, short } = {}) {
  const [a, b] = ts.map(read);
  const [p, q] = [value(a), value(b)];
  const out = op === '+' ? p + q : op === '−' ? p - q : p * q;
  const written = `${a.t} ${op} ${b.t}`;
  // The wrong answer typed belongs to the whole sum, so its note waits for the last screen.
  const quiet = { ...part, distractors: [] };
  const word = op === '+' ? 'Add' : op === '−' ? 'Take away' : 'Multiply';
  return build({
    part, shown: text, short,
    marks: marks ?? [given('n', written, 'Tap the whole sum.', 'Two powers, worked one at a time.')],
    s: [
      ...term(a, quiet),
      ...(b.N === a.N && b.d === a.d
        ? [work('The second has the same root.', { lines: [`${SIGN[b.d]}${b.N} = ${rootOf(b.N, b.d)}`, ...(b.m > 1 ? grow(rootOf(b.N, b.d), b.m) : [])] }, 'Only the power can differ.', { step: 1 })]
        : term(b, quiet, { ask: false })),
      check('When do you join the two?', ['After both are worked out', 'Add the numbers first'], 'After both are worked out', 'Yes. Each root stands on its own.', 'A root does not share over a sum.', { step: 2 }),
      work(`${word} the two values.`, { lines: [`${num(p)} ${op} ${num(q)} = [${num(out).replace(/,/g, '')}]`] }, 'That is the answer.', { step: 2, ans: part.answer, ...mineFor(part, { 1: 'A fraction index asks for a root.', 2: 'Find each root first.', 3: 'Raise the root to the top number too.' }) }),
    ],
    lines: [`${num(p)} ${op} ${num(q)} = [${out}]`], sub: `The answer is ${part.answer}.`,
  });
}

function recipe({ template, params, part, index, text }) {
  const id = tid(template);
  const { c, n } = params;
  const terms = text.match(TERM) ?? [];
  if (['easy-square-root', 'easy-cube-root', 'easy-root-then-square', 'std-two-thirds', 'std-three-halves'].includes(id)) return single(terms.at(-1), part, text);
  if (id === 'easy-two-roots' || id === 'std-root-plus-root') return joined(terms.slice(-2), '+', part, text);
  if (id === 'std-number-times-root') {
    const x = read(terms.at(-1)), r = value(x), written = `${c} × ${x.t}`;
    return build({
      part, shown: text, marks: [given('n', written, 'Tap the whole sum.', `${c} times a root.`)],
      s: [
        check(`Which number has the fraction index?`, [`${x.N}`, `${c}`], `${x.N}`, `Yes. Only the ${x.N}.`, 'Look just before the small fraction.', { step: 0, is: `${x.N}` }),
        ...term(x, part, {}),
        work('Now multiply by the front number.', { lines: [`${c} × ${r} = [${c * r}]`] }, 'That is the answer.', { step: 2, ans: part.answer, ...mineFor(part, { 1: `A bottom ${x.d} is a root, not a share.`, 2: 'Take the root, then times.' }) }),
      ],
      lines: [`${c} × ${r} = [${c * r}]`], sub: `The answer is ${part.answer}.`,
    });
  }
  if (id === 'std-tank-word') {
    const t = terms.at(-1);
    return single(t, part, text, { marks: [used('v', `${n} m^3`, 'Tap how much the tank holds.', `It holds ${n} cubic metres.`), given('n', `${t} m`, 'Tap the edge.', 'The edge is written as a power.')], short: ['Holds ', key('v', `${n} m^3`, 'y'), '. Work out the edge, ', key('n', `${t} m`, 'g'), '.'] });
  }
  if (id === 'exam-field-word') {
    const t = terms.at(-1), x = read(t), what = index ? 'edge of the tank' : 'side of the field';
    return single(t, part, text, {
      marks: [asks(index ? 'one edge of the tank' : 'one side of the field', 'A length in metres.'), given('n', t, 'Tap the power to use.', `It works on ${x.N}.`, { last: true })],
      short: ['Find the ', key('asked', index ? 'one edge of the tank' : 'one side of the field', 'u'), '. Use ', key('n', t, 'g'), '.'],
    });
  }
  if (id === 'exam-two-roots') return joined(terms.slice(-2), index ? '−' : '+', part, text);
  if (id === 'exam-root-then-power') {
    if (index === 0) return single(terms.at(-1), part, text);
    if (index === 1) {
      return leans(single(terms.at(-1), part, text, { known: true, marks: [used('h', 'your answer to (a)', 'Tap what you must use.', 'You already have the root.'), given('n', terms.at(-1), 'Tap the new power.', 'Same number, a new fraction.', { last: true })], short: ['Use ', key('h', 'your answer to (a)', 'y'), ' to find ', key('n', terms.at(-1), 'g'), '.'] }));
    }
    return joined(terms.slice(-2), '×', part, text);
  }
  return null;
}

export default {
  nodeId: 'POW-9.09',
  steps: ['Read the fraction', 'Take the root', 'Raise to the power'],
  example: single('27^(2/3)', { answer: '9', distractors: [] }, 'Work out 27^(2/3).'),
  build: named(recipe, {}),
};
