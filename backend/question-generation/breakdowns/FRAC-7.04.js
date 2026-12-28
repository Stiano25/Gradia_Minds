// "Show me" for FRAC-7.04 (whole number × fraction), and the shared multiplying recipe for FRAC-7.05 and 7.06.
import { check, work, mineFor, arrange, key, shorten, mix, means, phrases, tidy, mixedTxt, gcd } from './lib.js';

// An operand: { n, d } as one fraction, `t` as written ("2 1/3", "4").
export const operand = (o) => {
  const w = o.w || 0;
  const n = w * o.d + o.n;
  return { n, d: o.d, t: o.n === 0 ? `${w}` : mix({ ...o, w }), whole: o.n === 0, mixed: w > 0 && o.n > 0, o: { ...o, w } };
};
export const whole = (k) => operand({ w: k, n: 0, d: 1 });
// A stored answer such as "3 1/3", "8" or "3/8".
export const answered = (t) => {
  const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(t);
  return m ? operand({ w: Number(m[1] || 0), n: Number(m[2]), d: Number(m[3]) }) : whole(Number(t));
};
const frac = (v) => (v.d === 1 ? `${v.n}` : `${v.n}/${v.d}`);
const about = (o) => (o.whole ? `${o.t} is a whole number.` : means(o.o));

// Where a number stands as a whole thing, not inside another number or fraction.
export function spot(text, t, last) {
  const re = new RegExp(`(?<![\\d/])(?<!\\d )${t.replace('/', '\\/')}(?![\\d/]| \\d+/)`, 'g');
  const all = [...text.matchAll(re)].map((m) => m.index);
  if (!all.length) throw new Error(`${t} is not in: ${text}`);
  return last ? all.at(-1) : all[0];
}

// Tap screens. items: [{ k, t, at, say, ins }] in any order.
export function tapping(text, items, asked) {
  const marks = items.map((x, i) => ({ k: x.k, t: x.t, m: i ? 'y' : 'g', after: text.slice(0, x.at), ins: x.ins, say: x.say }));
  marks.push({ k: 'asked', t: asked[0], m: 'u', ins: 'Tap what the question asks for.', say: asked[1], after: undefined });
  return phrases(text, marks.map((m) => (m.after === undefined ? (({ after, ...rest }) => rest)(m) : m)));
}

// Turn mixed numbers (and, when asked, whole numbers) into one fraction.
function convert(ops, wholes, step) {
  const s = [];
  const mixed = ops.filter((o) => o.mixed);
  if (mixed.length) {
    const f = mixed[0];
    const { w, n, d } = f.o;
    const right = frac(f);
    const slips = [...new Set([`${w + n}/${d}`, `${w * d}/${d}`, `${w * n + d}/${d}`])].filter((t) => t !== right).slice(0, 2);
    s.push(check(`What is ${f.t} as an improper fraction?`, [right, ...slips], right,
      `${right}. ${w} × ${d}, then add ${n}.`, 'Whole number times the bottom, then add the top.',
      { ...(step !== undefined && { step, only: 1 }), is: f.t, draw: { lines: [`${f.t} = ?`] } }));
  }
  const lines = [...new Set(ops.filter((o) => o.mixed || (wholes && o.whole)).map((o) => `${o.t} = ${o.n}/${o.d}`))];
  if (lines.length) {
    s.push(work('Write each number as one fraction.', { lines },
      mixed.length ? 'Mixed number: whole times bottom, then add the top.' : 'A whole number goes over 1.', { ...(step !== undefined && { step }) }));
  }
  return s;
}

/**
 * The screens that multiply x by y.
 * kind: 'whole' (7.04), 'fraction' (7.05), 'mixed' (7.06). Returns the screens and the last worked line.
 */
export function product(x, y, kind, part, { cancel, area, why } = {}) {
  const final = part.answer;
  const s = [];
  const res = { n: x.n * y.n, d: x.d * y.d };
  const answer = mixedTxt(res);
  if (answer !== final) throw new Error(`worked out ${answer}, the answer is ${final}`);
  s.push(check('Which sum finds it?', [`${x.t} × ${y.t}`, `${x.t} + ${y.t}`], `${x.t} × ${y.t}`,
    why ? `${x.t} × ${y.t}. ${why}` : area ? `${x.t} × ${y.t}. Length times width.` : `${x.t} × ${y.t}. Part of an amount means multiply.`, area ? 'Area is length times width, not add.' : 'Part of an amount, or lots of it, means multiply.', { ...(kind === 'whole' && { step: 0 }) }));

  // Will it grow or shrink? Judged by the second number against 1.
  const other = y.n !== y.d ? [x, y] : [y, x];
  if (kind !== 'whole' && !area && other[1].n !== other[1].d) {
    const [base, by] = other;
    const less = by.n < by.d;
    s.push(check(`More or less than ${base.t}?`, ['Less', 'More'], less ? 'Less' : 'More',
      less ? `Less. You take only part of ${base.t}.` : `More. You take more than one lot of ${base.t}.`,
      less ? `${by.t} is less than one whole, so you get less.` : `${by.t} is more than one whole, so you get more.`,
      { step: 3, only: 1, draw: { lines: [`${x.t} × ${y.t}`] } }));
  }

  if (kind === 'mixed') s.push(...convert([x, y], true, 0));
  else s.push(...convert([x, y], false));

  const k = kind === 'whole' ? [x, y].find((o) => o.whole) : null;
  if (k) {
    const f = k === x ? y : x;
    // A whole-number amount (2 litres) stays whole: no bottom to keep.
    const flat = f.d === 1;
    const sum = `${k.t} × ${flat ? f.n : `${f.n}/${f.d}`}`;
    const right = flat ? `${res.n}` : `${res.n}/${f.d}`;
    // Slips: top and bottom both multiplied; only the bottom; added instead of multiplied.
    const slips = flat ? [`${k.n + f.n}`, `${res.n + 1}`, `${res.n - 1}`] : [`${res.n}/${k.n * f.d}`, `${f.n}/${k.n * f.d}`, `${k.n + f.n}/${f.d}`, `${res.n + 1}/${f.d}`];
    s.push(check(`What is ${sum}?`, [...new Set([right, ...slips])].slice(0, 3), right,
      flat ? `${right}. ${k.n} lots of ${f.n}.` : `${right}. ${k.n} lots of ${f.n}, bottom stays ${f.d}.`, flat ? `${k.n} lots of ${f.n} means ${k.n} × ${f.n}.` : `Multiply only the top. The pieces stay ${f.d} to a whole.`,
      { step: 1, only: 1, is: sum, draw: { lines: [`${sum} = ?`] } }));
    if (k.n <= 5) {
      s.push(work(`${k.n} lots means add it ${k.n} times.`, { lines: [`${Array(k.n).fill(flat ? `${f.n}` : `${f.n}/${f.d}`).join(' + ')} = ${right}`] },
        flat ? 'Adding the same number again and again.' : 'The tops add up. The bottom does not change.', { step: 0 }));
    }
    s.push(work(flat ? 'So multiply.' : 'So multiply only the top.', { lines: [`${sum} = ${right === final ? `[${right}]` : right}`] },
      flat ? `${k.n} times ${f.n} is ${right}.` : `${k.n} times ${f.n} on top. The bottom stays ${f.d}.`,
      { step: 1, ...(right === final && { ans: final }), ...mineFor(part, {
        1: 'Multiply only the top. The bottom says the piece size.',
        2: 'Multiply the top by the whole number, not the bottom.',
        3: 'Lots of it means copies. Multiply, do not add.',
        4: 'That puts them side by side. Multiply the top instead.',
      }) }));
    s.push(...tidy(res, final, gcd(res.n, res.d) > 1 && res.d > 1 ? 2 : 3));
    return { s, line: `${sum} = ${right}`, res };
  }

  let a = x, b = y;
  const tops = kind === 'mixed' ? 1 : 0;
  const bottoms = kind === 'mixed' ? 1 : 1;
  if (cancel) {
    // Cancel one number on top with one on the bottom before multiplying.
    let pair = gcd(x.n, y.d) > 1 ? { g: gcd(x.n, y.d), top: x, low: y } : gcd(y.n, x.d) > 1 ? { g: gcd(y.n, x.d), top: y, low: x } : null;
    if (pair) {
      const { g, top: t, low: l } = pair;
      s.push(check('Which number divides a top and a bottom?', [`${g}`, `${g + 1}`], `${g}`,
        `${g}. It goes into ${t.n} and ${l.d}.`, `Find a number that goes into ${t.n} and ${l.d}.`,
        { step: 2, only: 1, is: `${g}`, draw: { lines: [`${x.n}/${x.d} × ${y.n}/${y.d}`] } }));
      // Multiply the smaller numbers from here on.
      const cut = (o) => ({ ...o, n: o === t ? o.n / g : o.n, d: o === l ? o.d / g : o.d });
      a = cut(x);
      b = cut(y);
      s.push(work('Cancel before you multiply.', { lines: [`${t.n} ÷ ${g} = ${t.n / g}`, `${l.d} ÷ ${g} = ${l.d / g}`, `${x.n}/${x.d} × ${y.n}/${y.d} = ${a.n}/${a.d} × ${b.n}/${b.d}`] },
        'Divide one top and one bottom by the same number.', { step: 2 }));
    }
  }
  const raw = { n: a.n * b.n, d: a.d * b.d };
  const sum = `${a.n}/${a.d} × ${b.n}/${b.d}`;
  const right = `${raw.n}/${raw.d}`;
  const slips = [`${raw.n}/${a.d + b.d}`, `${raw.n}/${b.d}`, `${a.n + b.n}/${a.d + b.d}`, `${raw.n + 1}/${raw.d}`];
  s.push(check(`What is ${sum}?`, [...new Set([right, ...slips])].filter((t, i) => !i || t !== right).slice(0, 3), right,
    `${right}. Tops together, then bottoms together.`, 'Multiply the tops. Then multiply the bottoms too.',
    { step: tops, only: 1, is: sum, draw: { lines: [`${sum} = ?`] } }));
  const mine = kind === 'mixed'
    ? { 1: 'Change to improper fractions first. Then multiply.', 2: 'Whole number times the bottom, then add the top.', 3: 'Keep the whole part of both numbers.', 4: 'Multiply the bottoms as well as the tops.' }
    : { 1: 'This is times, not add. Multiply the tops as they are.', 2: 'Multiply the bottoms as well as the tops.', 3: 'Multiply the bottoms. Do not add them.', 4: 'Do not flip. Flipping is for dividing.' };
  const low = mixedTxt(raw);
  const shown = `${sum} = ${right === final ? `[${right}]` : right}`;
  const said = low === right ? `The answer is ${final}.` : 'Now check if it can be written more simply.';
  const last = { step: bottoms, ...(right === final && { ans: final }), ...mineFor(part, mine) };
  // Tops and bottoms share a screen when they are one step of the lesson. The result is written once.
  if (tops === bottoms) {
    s.push(work('Multiply tops, then bottoms.', { lines: [`${a.n} × ${b.n} = ${raw.n}`, `${a.d} × ${b.d} = ${raw.d}`, shown] }, said, last));
  } else {
    s.push(work('Multiply the tops.', { lines: [`${a.n} × ${b.n} = ${raw.n}`] }, 'This is the new top number.', { step: tops }));
    s.push(work('Multiply the bottoms.', { lines: [`${a.d} × ${b.d} = ${raw.d}`, shown] }, said, last));
  }
  s.push(...tidy(raw, final, gcd(raw.n, raw.d) > 1 ? 2 : kind === 'mixed' ? 3 : 2));
  return { s, line: `${sum} = ${right}`, res: raw };
}

// The closing screen's lines.
export const doneLines = (line, res, final) => (line.endsWith(`= ${final}`) ? [line.replace(/= [^=]*$/, `= [${final}]`)] : [line, `= [${final}]`]);

// Puts a whole lesson question together: taps, the sum, the closing screen.
export function assemble({ seg, taps }, x, y, body, sub, part) {
  const short = [key('x', x.t, 'g'), ' × ', key('y', y.t, 'y'), ' = ?'];
  return { text: seg, ...shorten(seg, short), s: [...taps, ...body.s], done: { draw: { lines: doneLines(body.line, body.res, part.answer) }, sub }, ans: part.answer };
}

// "(b) ...": the answer to (a) goes after the question when the part does not repeat it.
export const withEarlier = (text, part) => `${text} The answer to (a) is ${part.earlier[0].answer}.`;

/* ------------------------------------------------------------ FRAC-7.04 */

const UNIT = {
  't-easy-jug-word': ['jugs', 'How many litres', 'You want the litres altogether.', (a) => `That is ${a} ${a === '1' ? 'litre' : 'litres'} of milk.`],
  't-std-uniform-word': ['uniforms', 'How much cloth', 'You want the metres for all of them.', (a) => `They need ${a} metres of cloth.`],
  't-std-rover-word': ['hours', 'How far', 'You want the distance in kilometres.', (a) => `The rover travels ${a} kilometres.`],
};

function lots(k, f, part, text, { phrase, asked, sub }) {
  const x = whole(k), y = operand(f);
  const at = text.indexOf(phrase);
  if (at < 0) throw new Error(`"${phrase}" is not in: ${text}`);
  const tapped = tapping(text, [
    { k: 'x', t: phrase, at, ins: 'Tap how many lots there are.', say: `${k} lots: the amount is taken ${k} times.` },
    { k: 'y', t: y.t, at: spot(text, y.t), ins: 'Tap the size of one lot.', say: means(y.o) },
  ], asked);
  return assemble(tapped, x, y, product(x, y, 'whole', part), sub, part);
}

// Twice the amount of part (a): add it to itself.
function twice(part, text) {
  const shown = withEarlier(text, part);
  const a = answered(part.earlier[0].answer);
  const tapped = tapping(shown, [
    { k: 'x', t: 'twice', at: shown.indexOf('twice'), ins: 'Tap how the new order compares.', say: 'Twice means two lots of the first amount.' },
    { k: 'y', t: a.t, at: spot(shown, a.t, true), ins: 'Tap the milk in the first order.', say: `The first order holds ${a.t} litres.` },
  ], ['How much milk', 'You want the litres in the bigger order.']);
  const raw = `${a.n + a.n}/${a.d}`;
  const sum = `${a.n}/${a.d} + ${a.n}/${a.d}`;
  if (mixedTxt({ n: 2 * a.n, d: a.d }) !== part.answer) throw new Error('twice does not give the answer');
  const s = [
    check('Which sum finds twice an amount?', [`${a.t} + ${a.t}`, `${a.t} + 1`], `${a.t} + ${a.t}`,
      'Yes. Twice means the amount and the same again.', 'Twice is two lots, not one more.', { step: 0 }),
    ...convert([a], false),
    check(`What is ${sum}?`, [...new Set([raw, `${a.n + a.n}/${a.d + a.d}`, `${a.n + 1}/${a.d}`])], raw,
      `${raw}. Add the tops, keep the bottom.`, `Keep the bottom, ${a.d}. Add the tops.`,
      { is: sum, draw: { lines: [`${sum} = ?`] } }),
    work('Add the two lots.', { lines: [`${sum} = ${raw === part.answer ? `[${raw}]` : raw}`] }, 'The tops add up. The bottom does not change.',
      { ...(raw === part.answer && { ans: part.answer }) }),
    ...tidy({ n: 2 * a.n, d: a.d }, part.answer, 3),
  ];
  const short = [key('x', 'twice', 'g'), ' ', key('y', a.t, 'y'), ' litres = ?'];
  return { text: tapped.seg, ...shorten(tapped.seg, short), s: [...tapped.taps, ...s], done: { draw: { lines: doneLines(`${sum} = ${raw}`, null, part.answer) }, sub: `The shop gets ${part.answer} litres of milk.` }, ans: part.answer };
}

// More uniforms added to the order: the cloth for the extra ones, on top of the answer to (a).
function moreUniforms(extra, f, part, text) {
  const shown = withEarlier(text, part);
  const a = answered(part.earlier[0].answer);
  const y = operand(f);
  const x = whole(extra);
  const tapped = tapping(shown, [
    { k: 'x', t: `${extra} more`, at: shown.indexOf(`${extra} more`), ins: 'Tap how many uniforms are added.', say: `${extra} extra uniforms join the order.` },
    { k: 'y', t: y.t, at: spot(shown, y.t), ins: 'Tap the cloth for one uniform.', say: `One uniform needs ${y.t} of a metre.` },
    { k: 'z', t: a.t, at: spot(shown, a.t, true), ins: 'Tap the cloth for the first order.', say: `The first order needs ${a.t} metres.` },
  ], ['How much cloth is needed for all of them', 'You want the cloth for the whole order.']);
  const more = { n: extra * y.n, d: y.d };
  const moreT = `${more.n}/${more.d}`;
  const L = (a.d / gcd(a.d, y.d)) * y.d;
  const first = a.n * (L / a.d), added = more.n * (L / y.d);
  const total = { n: first + added, d: L };
  if (mixedTxt(total) !== part.answer) throw new Error('the extra cloth does not give the answer');
  const sum = `${first}/${L} + ${added}/${L}`;
  const raw = `${total.n}/${L}`;
  const s = [
    check('What do you need to find first?', ['Cloth for the extra uniforms', 'Cloth for one uniform'], 'Cloth for the extra uniforms',
      'Yes. Then add it to the first order.', 'One uniform is already given. Find the extra cloth.', { step: 0 }),
    work(`Cloth for the ${extra} extra uniforms.`, { lines: [`${extra} × ${y.n}/${y.d} = ${moreT}`] }, 'Multiply the top. The bottom stays.', { step: 1 }),
    ...convert([a], false),
    ...(a.d === L && y.d === L ? [] : [work('Give both amounts the same bottom.', { lines: [[`${a.n}/${a.d}`, `${first}/${L}`], [moreT, `${added}/${L}`]].filter(([p, q]) => p !== q).map((p) => p.join(' = ')) }, 'Now the pieces are the same size.')]),
    check(`What is ${sum}?`, [...new Set([raw, `${total.n}/${2 * L}`, `${total.n + 1}/${L}`])], raw,
      `${raw}. Add the tops, keep the bottom.`, `Keep the bottom, ${L}. Add the tops.`, { is: sum, draw: { lines: [`${sum} = ?`] } }),
    work('Add the two amounts of cloth.', { lines: [`${sum} = ${raw}`] }, 'First order plus the extra cloth.', { ...mineFor(part, { 3: 'Lots of it means copies. Multiply, do not add.' }) }),
    ...tidy(total, part.answer, 3),
  ];
  return { text: tapped.seg, ...shorten(tapped.seg, [key('z', a.t, 'y'), ' + ', key('x', `${extra}`, 'g'), ' × ', key('y', y.t, 'y'), ' = ?']), s: [...tapped.taps, ...s], done: { draw: { lines: [`${sum} = ${raw}`, `= [${part.answer}]`] }, sub: `The whole order needs ${part.answer} metres of cloth.` }, ans: part.answer };
}

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/')[1];
  const { k, f } = params;
  const y = operand(f);
  const plain = (phrase, asked) => lots(k, f, part, text, { phrase, asked, sub: `${k} lots of ${y.t} is ${part.answer}.` });
  if (id === 't-easy-unit-lots' || id === 't-std-simplify') return plain(`${k}`, ['Work out', 'You want the total of all the lots.']);
  if (id === 't-easy-times-proper') return plain(`${k}`, ['Multiply', 'You want the total of all the lots.']);
  if (id === 't-easy-mixed-answer') return plain(`${k} times`, ['Work out', 'You want the total of all the lots.']);
  if (id === 't-std-mixed-number') return plain(`${k} lots`, ['as a mixed number', 'Write it as whole ones and a fraction.']);
  if (id === 't-std-of-amount') {
    const x = whole(k);
    const tapped = tapping(text, [
      { k: 'x', t: y.t, at: spot(text, y.t), ins: 'Tap the part you want.', say: means(y.o) },
      { k: 'y', t: `of ${k}`, at: text.indexOf(`of ${k}`), ins: 'Tap the amount it is part of.', say: `"Of" means multiply: ${y.t} of ${k}.` },
    ], ['Find', 'You want that part of the amount.']);
    return assemble(tapped, y, x, product(y, x, 'whole', part), `${y.t} of ${k} is ${part.answer}.`, part);
  }
  if (UNIT[id]) {
    const [noun, asked, say, sub] = UNIT[id];
    return lots(k, f, part, text, { phrase: `${k} ${noun}`, asked: [asked, say], sub: sub(part.answer) });
  }
  const litres = (a) => `That is ${a} litres.`;
  if (id === 't-exam-bottle-word') {
    if (!index) return lots(k, f, part, text, { phrase: `${k} times`, asked: ['How many litres', 'You want the litres altogether.'], sub: litres(part.answer) });
    const shown = withEarlier(text, part);
    const once = answered(part.earlier[0].answer);
    const x = whole(params.m);
    const tapped = tapping(shown, [
      { k: 'x', t: `${params.m} times`, at: shown.indexOf(`${params.m} times`), ins: 'Tap how many lots there are.', say: `${params.m} lots of the amount in (a).` },
      { k: 'y', t: once.t, at: spot(shown, once.t, true), ins: 'Tap the amount from part (a).', say: `One lot is ${once.t} litres.` },
    ], ['How many litres', 'You want the litres on the longer trip.']);
    return assemble(tapped, x, once, product(x, once, 'whole', part), litres(part.answer), part);
  }
  if (id === 't-exam-uniform-word') {
    if (index) return moreUniforms(params.extra, f, part, text);
    return lots(k, f, part, text, { phrase: `${k} uniforms`, asked: ['How much cloth', 'You want the metres for all of them.'], sub: `They need ${part.answer} metres of cloth.` });
  }
  if (id === 't-exam-rover-word') {
    const hours = index ? params.later : k;
    return lots(hours, f, part, text, { phrase: `${hours} hours`, asked: ['How far', 'You want the distance in kilometres.'], sub: `The rover travels ${part.answer} kilometres.` });
  }
  if (id === 't-exam-jerrycan-word') {
    if (index) return twice(part, text);
    return lots(k, f, part, text, { phrase: `${k} full jerrycans`, asked: ['How much milk', 'You want the litres altogether.'], sub: `That is ${part.answer} litres of milk.` });
  }
  return null;
}

// "1 litre", not "1 litres".
export const one = (bd) => { bd.done.sub = bd.done.sub.replace(/(^|[^\d/] )1 (litre|metre|kilometre|acre|cup|kg)s\b/g, '$11 $2'); return bd; };

function build(args) {
  const bd = recipe(args);
  return bd ? arrange(one(bd), args.part.id) : null;
}

const example = arrange(lots(3, { w: 0, n: 1, d: 4 }, { answer: '3/4', distractors: [] }, 'Work out 3 × 1/4.',
  { phrase: '3', asked: ['Work out', 'You want the total of all the lots.'], sub: '3 lots of 1/4 is 3/4.' }), 'FRAC-7.04 example');

export default {
  nodeId: 'FRAC-7.04',
  steps: ['Read it as lots of the fraction', 'Multiply the top only', 'Simplify', 'Write a mixed number'],
  example,
  build,
};
