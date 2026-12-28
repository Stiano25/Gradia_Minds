// "Show me" for FRAC-7.08 (fraction ÷ whole number): sharing into k parts is taking 1/k of it.
// Also holds the dividing screens shared by FRAC-7.09, 7.10, 7.11 and 8.01.
import { check, work, mineFor, arrange, key, shorten, means, fracTxt, gcd, tidy } from './lib.js';
import { operand, whole, spot, tapping, doneLines } from './FRAC-7.04.js';

// A number over one bottom, as written: 3/4, or 6 when the bottom is 1.
export const frac = fracTxt;
export const flip = (v) => ({ n: v.d, d: v.n });
export const value = (v) => v.n / v.d;

// The tap line for a number.
export const about = (o) => (o.whole ? `${o.t} is a whole number.` : means(o.o));

// Where `t` stands as a whole number or fraction, as a tap item.
export const item = (text, k, t, ins, say, { last, phrase } = {}) => {
  const at = phrase ? text.indexOf(phrase) : spot(text, t, last);
  if (at < 0) throw new Error(`"${phrase}" is not in: ${text}`);
  return { k, t: phrase ?? t, at, ins, say };
};

// Mixed numbers (not whole ones) to improper fractions.
export function convert(ops, step) {
  const mixed = ops.filter((o) => o.mixed);
  if (!mixed.length) return [];
  const f = mixed[0];
  const { w, n, d } = f.o;
  const right = `${f.n}/${f.d}`;
  const slips = [...new Set([`${w + n}/${d}`, `${w * d}/${d}`, `${w * n + d}/${d}`])].filter((t) => t !== right).slice(0, 2);
  const lines = [...new Set(mixed.map((o) => `${o.t} = ${o.n}/${o.d}`))];
  return [
    check(`What is ${f.t} as an improper fraction?`, [right, ...slips], right,
      `${right}. ${w} × ${d}, then add ${n}.`, 'Whole number times the bottom, then add the top.',
      { ...(step !== undefined && { step, only: 1 }), is: f.t, draw: { lines: [`${f.t} = ?`] } }),
    work(mixed.length > 1 ? 'Write each mixed number as one fraction.' : 'Write the mixed number as one fraction.', { lines },
      'Whole number times the bottom, then add the top.', { ...(step !== undefined && { step }) }),
  ];
}

// Cancel a top with a bottom before multiplying a × b. Returns the smaller numbers too.
export function cancelling(a, b, step) {
  const s = [];
  let [x, y] = [a, b];
  for (const first of [true, false]) {
    const top = first ? x : y, low = first ? y : x;
    const g = gcd(top.n, low.d);
    if (g === 1) continue;
    const before = `${x.n}/${x.d} × ${y.n}/${y.d}`;
    const cutTop = { n: top.n / g, d: top.d }, cutLow = { n: low.n, d: low.d / g };
    [x, y] = first ? [cutTop, cutLow] : [cutLow, cutTop];
    if (!s.length) {
      s.push(check('Which number divides a top and a bottom?', [`${g}`, `${g + 1}`], `${g}`,
        `${g}. It goes into ${top.n} and ${low.d}.`, `Find a number that goes into ${top.n} and ${low.d}.`,
        { step, only: 1, is: `${g}`, draw: { lines: [before] } }));
    }
    s.push(work('Cancel before you multiply.', { lines: [`${top.n} ÷ ${g} = ${top.n / g}`, `${low.d} ÷ ${g} = ${low.d / g}`, `${before} = ${x.n}/${x.d} × ${y.n}/${y.d}`] },
      'Divide one top and one bottom by the same number.', { step }));
  }
  return { s, x, y };
}

// Multiply a × b: tops, then bottoms. `extra` goes on the screen that puts them together.
export function times(a, b, step, extra = {}) {
  const raw = { n: a.n * b.n, d: a.d * b.d };
  const sum = `${a.n}/${a.d} × ${b.n}/${b.d}`;
  const right = frac(raw);
  const seen = [value(raw)];
  const slips = [`${raw.n}/${a.d + b.d}`, `${a.n + b.n}/${a.d + b.d}`, `${raw.n + 1}/${raw.d}`, `${raw.n + 2}/${raw.d}`]
    .filter((t) => { const [n, d] = t.split('/').map(Number); if (seen.some((v) => Math.abs(v - n / d) < 1e-9)) return false; seen.push(n / d); return true; });
  const s = [
    check(`What is ${sum}?`, [right, ...slips.slice(0, 2)], right,
      `${right}. Tops together, then bottoms together.`, 'Multiply the tops. Then multiply the bottoms too.',
      { step, only: 1, is: sum, draw: { lines: [`${sum} = ?`] } }),
    work('Multiply tops, then bottoms.', { lines: [`${a.n} × ${b.n} = ${raw.n}`, `${a.d} × ${b.d} = ${raw.d}`, `${sum} = ${right}`] },
      raw.d === 1 ? 'A bottom of 1 means a whole number.' : 'Tops together, bottoms together. Never add the bottoms.', { step, ...extra }),
  ];
  return { s, raw, line: `${sum} = ${right}` };
}

// The end of a sum: `raw` is what the multiplying gave, `final` the answer. Marks the screen that shows the answer.
export function finish(product, final, step, mine) {
  const after = tidy(product.raw, final, step);
  const last = product.s.at(-1);
  if (after.length) Object.assign(after.at(-1), mine);
  else {
    if (frac(product.raw) !== final) throw new Error(`worked out ${frac(product.raw)}, the answer is ${final}`);
    Object.assign(last, { ans: final, draw: { lines: [...last.draw.lines.slice(0, -1), product.line.replace(/= [^=]*$/, `= [${final}]`)] }, after: `The answer is ${final}.`, ...mine });
  }
  return [...product.s, ...after];
}

export const closing = (line, final, sub) => ({ draw: { lines: doneLines(line, null, final) }, sub });

// Puts a dividing question together: the taps, the screens, the closing screen.
export function whole1({ seg, taps }, short, s, done, ans) {
  return { text: seg, ...shorten(seg, short), s: [...taps, ...s], done, ans };
}
export const divShort = (x, y) => [key('x', x.t, 'g'), ' ÷ ', key('y', y.t, 'y'), ' = ?'];

/* ------------------------------------------------------------ FRAC-7.08 */

const MINE = {
  1: 'Keep the first number. Flip only the one you divide by.',
  2: 'Keep the first fraction as it is. Flip only the second.',
  3: 'That is times. Dividing shares it, so flip first.',
  4: 'The bottom changes too: each share is made of smaller pieces.',
};

function share(x, k, part, tapped, { sub, quick } = {}) {
  const K = whole(k);
  const one = { n: 1, d: k };
  const xt = frac(x);
  const s = [
    check(`What does ÷ ${k} mean here?`, [`Share into ${k} equal parts`, `Make ${k} lots of it`], `Share into ${k} equal parts`,
      `Yes. Cut ${x.t} into ${k} equal shares and take one.`, 'Making lots of it is multiplying. Here you divide.', { draw: { lines: [`${x.t} ÷ ${k}`] } }),
    check('Will one share be more or less?', [`Less than ${x.t}`, `More than ${x.t}`], `Less than ${x.t}`,
      `Less. One share is only a part of ${x.t}.`, 'You are sharing it out, so each gets less.', { draw: { lines: [`${x.t} ÷ ${k}`] } }),
    ...convert([x]),
    work(`Write ${k} as a fraction.`, { lines: [`${k} = ${k}/1`] }, 'A whole number goes over 1.', { step: 0 }),
    check('One share is which part of it?', [`1/${k}`, `${k}/1`], `1/${k}`,
      `1/${k}. One out of ${k} equal parts.`, `There are ${k} equal parts and you take one.`, { step: 1, only: 1, is: `1 ÷ ${k}`, draw: { lines: [`${x.t} ÷ ${k}`] } }),
    work('So flip, and change ÷ to ×.', { lines: [`${xt} ÷ ${k}/1 = ${xt} × 1/${k}`] }, `Sharing by ${k} is the same as taking 1/${k}.`, { step: 1 }),
    ...(quick ? [work('The quick method uses only the bottom.', { lines: [`${x.d} × ${k} = ${x.d * k}`, `${xt} ÷ ${k} = ${x.n}/${x.d * k}`] }, `The top stays ${x.n}. The new bottom is ${x.d * k}.`, { step: 2 })] : []),
  ];
  const product = times(x, one, 2);
  // After the quick method, the long multiplying is only for the learner who slipped on it.
  if (quick && frac(product.raw) !== part.answer) product.s.at(-1).only = 1;
  s.push(...finish(product, part.answer, 3, mineFor(part, MINE)));
  return whole1(tapped, divShort(x, K), s, closing(`${xt} × 1/${k} = ${frac(product.raw)}`, part.answer, sub), part.answer);
}

// id -> [words asked for, what they mean, closing line]
const PLAIN = {
  't-easy-plain': ['Work out', 'You want the answer to a dividing sum.'],
  't-easy-unit': ['Divide', 'You want the answer to a dividing sum.'],
  't-easy-simplest': ['in its simplest form', 'Use the smallest numbers you can.'],
  't-std-plain': ['Work out', 'You want the answer to a dividing sum.'],
  't-std-mixed': ['Work out', 'You want the answer to a dividing sum.'],
  't-std-simplify': ['in its simplest form', 'Use the smallest numbers you can.'],
  't-std-method-word': ['Quick method', 'You are told a shortcut to use.'],
};
// id -> [asked (a), asked (b), phrase for k in (a), phrase for k in (b), what the part is, closing line]
const WORD = {
  't-easy-share-word': [['How much cake does each friend get'], (k) => `${k} friends`, 'You want one friend\'s share.', (a) => `Each friend gets ${a} of a cake.`],
  't-std-mixed-word': [['How many litres of juice does each child get'], (k) => `${k} children`, 'You want one child\'s share.', (a) => `Each child gets ${a} litres.`],
  't-exam-milk': [['How much milk is in each cup', 'how much would be in each cup'], (k) => `${k} cups`, 'You want the milk in one cup.', (a) => `Each cup holds ${a} of a litre.`],
  't-exam-ribbon': [['How long is each piece', 'how long would each piece be'], (k) => `${k} equal pieces`, 'You want the length of one piece.', (a) => `Each piece is ${a} of a metre.`],
  't-exam-jerrycan': [['How much water is in each bottle', 'How much is in each bottle now'], (k) => `${k} bottles`, 'You want the water in one bottle.', (a) => `Each bottle holds ${a} of a litre.`],
  't-exam-battery': [['How much of a charge does each tool get', 'how much would each get'], (k) => `${k} tools`, 'You want the charge for one tool.', (a) => `Each tool gets ${a} of a charge.`],
};
const BY = {
  't-easy-plain': (k) => `÷ ${k}`, 't-easy-unit': (k) => `by ${k}`, 't-easy-simplest': (k) => `divided by ${k}`,
  't-std-plain': (k) => `÷ ${k}`, 't-std-mixed': (k) => `÷ ${k}`, 't-std-simplify': (k) => `among ${k}`, 't-std-method-word': (k) => `÷ ${k}`,
};

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/')[1];
  const x = operand(params.a);
  if (PLAIN[id]) {
    const [asked, say] = PLAIN[id];
    const k = params.k;
    const tapped = tapping(text, [
      item(text, 'x', x.t, 'Tap the amount being shared.', about(x), { last: id === 't-std-method-word' }),
      item(text, 'y', `${k}`, 'Tap how many equal parts.', `It is shared into ${k} equal parts.`, { phrase: BY[id](k) }),
    ], [asked, say]);
    return share(x, k, part, tapped, { sub: `${x.t} ÷ ${k} is ${part.answer}.`, quick: id === 't-std-method-word' });
  }
  const [asked, phrase, say, sub] = WORD[id];
  const k = index ? params.k2 : params.k;
  const tapped = tapping(text, [
    item(text, 'x', x.t, 'Tap the amount being shared.', about(x)),
    item(text, 'y', `${k}`, 'Tap how many equal parts.', `It is shared into ${k} equal parts.`, { phrase: phrase(k) }),
  ], [asked[index], say]);
  return share(x, k, part, tapped, { sub: sub(part.answer) });
}

function build(args) {
  const bd = recipe(args);
  return bd ? arrange(bd, args.part.id) : null;
}

const exampleText = 'Work out 2/3 ÷ 4.';
const example = arrange(share(operand({ n: 2, d: 3 }), 4, { answer: '1/6', distractors: [] },
  tapping(exampleText, [
    item(exampleText, 'x', '2/3', 'Tap the amount being shared.', '2/3: cut into 3 equal pieces, take 2.'),
    item(exampleText, 'y', '4', 'Tap how many equal parts.', 'It is shared into 4 equal parts.', { phrase: '÷ 4' }),
  ], ['Work out', 'You want the answer to a dividing sum.']), { sub: '2/3 ÷ 4 is 1/6.' }), 'FRAC-7.08 example');

export default {
  nodeId: 'FRAC-7.08',
  steps: ['Write the whole number over 1', 'Flip the number you divide by', 'Multiply tops and bottoms', 'Simplify the answer'],
  example,
  build,
};
