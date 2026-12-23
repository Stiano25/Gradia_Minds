// "Show me" for FRAC-8.02 (order of operations, no brackets): × and ÷ first, wherever they sit,
// then + and − from the left, with a shared bottom.
import { check, work, mineFor, arrange, key, shorten, means, phrases, tidy, mixedTxt, fracTxt, reduce, lcm } from './lib.js';
import { operand, whole, spot, tapping } from './FRAC-7.04.js';
import { flip, convert, closing } from './FRAC-7.08.js';

const MINE = {
  1: 'Do × and ÷ before any + or −.',
  2: 'Give both fractions the same bottom before you add.',
  3: 'Check the sign. Only ÷ flips the second fraction.',
  4: 'There is more to do: the + or − part.',
  5: 'The − only takes away the number right after it.',
  6: 'For ÷, flip the second fraction first.',
  7: 'When the bottom changes, change the top too.',
};

const minus = (s) => s.replace(/-/g, '−');
const value = (v) => v.n / v.d;
const over = (v) => `${v.n}/${v.d}`;
const isStrong = (s) => s === '×' || s === '÷';

// Right option first, then slips that differ from it and each other in value.
const options = (right, slips) => {
  const val = (t) => { const [n, d = 1] = t.split('/').map(Number); return n / d; };
  const seen = [val(right)];
  return [right, ...slips.filter((o) => { const v = val(o); if (!Number.isFinite(v) || seen.some((x) => Math.abs(x - v) < 1e-9)) return false; seen.push(v); return true; }).slice(0, 2)];
};

// The one × or ÷ part, a op b. Returns its screens and its value, left unreduced.
function strong(a, op, b) {
  const s = [];
  const wholes = [...new Set([a, b].filter((o) => o.whole).map((o) => `${o.t} = ${o.n}/1`))];
  if (wholes.length) s.push(work('Write a whole number over 1.', { lines: wholes }, 'Now both numbers have a top and a bottom.', { step: 1 }));
  let second = { n: b.n, d: b.d };
  const sum = `${over(a)} ${op} ${over(second)}`;
  if (op === '÷') {
    second = flip(second);
    s.push(check(`What is ${over(b)} flipped?`, options(over(second), [over(b), `${second.n + 1}/${second.d}`, `1/${b.n}`]), over(second),
      `${over(second)}. Top and bottom have swapped places.`, 'Swap the top and the bottom.', { step: 1, only: 1, is: `1 ÷ ${over(b)}`, draw: { lines: [`${over(b)} → ?`] } }));
    s.push(work('To divide, flip the second and multiply.', { lines: [`${sum} = ${over(a)} × ${over(second)}`] }, 'Only the number after ÷ flips.', { step: 1 }));
  }
  const res = { n: a.n * second.n, d: a.d * second.d };
  const times = `${over(a)} × ${over(second)}`;
  s.push(check(`What is ${times}?`, options(over(res), [`${res.n}/${a.d + second.d}`, `${a.n + second.n}/${a.d + second.d}`, `${res.n + 1}/${res.d}`]), over(res),
    `${over(res)}. Tops together, then bottoms together.`, 'Multiply the tops. Then multiply the bottoms too.',
    { step: 1, only: 1, is: times, draw: { lines: [`${times} = ?`] } }));
  s.push(work('Multiply tops, then bottoms.', { lines: [`${a.n} × ${second.n} = ${res.n}`, `${a.d} × ${second.d} = ${res.d}`, `${times} = ${over(res)}`] },
    'That part is done.', { step: 1 }));
  return { s, res };
}

// a + b or a − b, both { n, d }.
function weak(a, op, b) {
  const L = lcm(a.d, b.d);
  const x = { n: a.n * (L / a.d), d: L }, y = { n: b.n * (L / b.d), d: L };
  const res = { n: op === '+' ? x.n + y.n : x.n - y.n, d: L };
  if (res.n < 0) throw new Error('the sum goes below 0');
  const start = `${over(a)} ${op} ${over(b)}`, ready = `${over(x)} ${op} ${over(y)}`;
  const s = [];
  if (a.d !== L || b.d !== L) {
    s.push(work('Give both fractions the same bottom.', { lines: [[over(a), over(x)], [over(b), over(y)]].filter(([p, q]) => p !== q).map((p) => p.join(' = ')) },
      `${L} works for both. Change the tops too.`, { step: 2 }));
  }
  s.push(check(`What is ${ready}?`, options(over(res), [`${res.n}/${2 * L}`, `${res.n + 1}/${L}`, `${op === '+' ? Math.abs(x.n - y.n) : x.n + y.n}/${L}`]), over(res),
    `${over(res)}. ${op === '+' ? 'Add the tops' : 'Take the tops away'}, keep the bottom.`, `Keep the bottom, ${L}. Work with the tops only.`,
    { step: 2, only: 1, is: ready, draw: { lines: [`${ready} = ?`] } }));
  s.push(work(op === '+' ? 'Now add.' : 'Now take away.', { lines: [`${ready === start ? start : `${start} = ${ready}`} = ${over(res)}`] },
    'The tops change. The bottom stays.', { step: 2 }));
  return { s, res };
}

// The end: simplify if need be, and mark the screen that shows the answer.
function end(s, res, final, mine) {
  if (mixedTxt(res) !== final) throw new Error(`worked out ${mixedTxt(res)}, the answer is ${final}`);
  const after = tidy(res, final, 3);
  const last = s.at(-1);
  if (after.length) Object.assign(after.at(-1), mine);
  else {
    const line = last.draw.lines.at(-1).replace(/= [^=]*$/, `= [${final}]`);
    Object.assign(last, { draw: { lines: [...last.draw.lines.slice(0, -1), line] }, ans: final, after: `The answer is ${final}.`, ...mine });
  }
  return [...s, ...after];
}

// The whole expression: the screens after the taps, and the last worked line.
function solve(terms, ops, part) {
  const at = ops.findIndex(isStrong);
  const [a, b] = [terms[at], terms[at + 1]];
  const pair = (i) => `${terms[i].t} ${ops[i]} ${terms[i + 1].t}`;
  const wrong = pair(at === 0 ? 1 : 0);
  const sum = terms.map((t, i) => (i ? `${ops[i - 1]} ${t.t}` : t.t)).join(' ');
  const s = [
    check('What do you work out first?', [pair(at), wrong], pair(at), `${pair(at)}. × and ÷ go before + and −.`,
      'Look for × or ÷. That part goes first.', { step: 0, draw: { lines: [sum] } }),
    work('× and ÷ come before + and −.', { lines: [pair(at)] }, 'Do this part first, wherever it sits in the sum.', { step: 0 }),
  ];
  const mixed = terms.filter((t) => t.mixed);
  if (mixed.length) s.push(...convert(mixed));
  const inner = strong(a, ops[at], b);
  s.push(...inner.s);
  // What is left is only + and −, worked from the left.
  const values = [...terms.slice(0, at), { ...reduce(inner.res), done: true }, ...terms.slice(at + 2)];
  const signs = ops.filter((_, i) => i !== at);
  const parts = values.map((v) => ({ n: v.n, d: v.d }));
  const left = parts.map((v, i) => (i ? `${signs[i - 1]} ${over(v)}` : over(v))).join(' ');
  s.push(work('Put that answer back in the sum.', { lines: [left] },
    signs.length > 1 ? 'Only + and − are left.' : 'Now only one + or − is left.', { step: 2 }));
  let order = signs.map((sign, i) => [sign, parts[i + 1]]);
  // Taking away first would go below 0: add first. Each sign stays with its own number.
  if (order.length === 2 && signs[0] === '−' && signs[1] === '+' && value(parts[0]) < value(parts[1])) {
    order = [order[1], order[0]];
    s.push(work('Too big to take away yet? Add first.', { lines: [`${over(parts[0])} ${order.map(([sign, v]) => `${sign} ${over(v)}`).join(' ')}`] },
      'Each sign moves with its own number. The answer stays the same.', { step: 2 }));
  }
  let total = parts[0];
  for (const [sign, v] of order) {
    const m = weak(total, sign, v);
    s.push(...m.s);
    total = m.res;
  }
  const line = s.at(-1).draw.lines.at(-1);
  return { s: end(s, total, part.answer, mineFor(part, MINE)), line };
}

// a ÷ b on its own, for part (a).
function divide(a, b, part, tapped, { story, sub }) {
  const sum = `${a.t} ÷ ${b.t}`;
  const s = [
    story
      ? check('Which sum finds it?', [sum, `${a.t} × ${b.t}`], sum, `${sum}. How many lots of ${b.t} are in ${a.t}.`,
        `Ask how many lots of ${b.t} fit in ${a.t}.`, { step: 0 })
      : check(`What does ${sum} ask?`, [`How many ${b.t} fit in ${a.t}`, `How much is ${b.t} of ${a.t}`], `How many ${b.t} fit in ${a.t}`,
        `Yes. How many lots of ${b.t} fit in ${a.t}.`, '"Of" would be times. Divide asks how many fit.', { draw: { lines: [sum] } }),
  ];
  const inner = strong(a, '÷', b);
  s.push(...inner.s);
  const line = `${over(a)} × ${over(flip(b))} = ${over(inner.res)}`;
  const screens = end(s, inner.res, part.answer, mineFor(part, MINE));
  const short = [key('x', a.t, 'g'), ' ÷ ', key('y', b.t, 'y'), ' = ?'];
  return { text: tapped.seg, ...shorten(tapped.seg, short), s: [...tapped.taps, ...screens], done: closing(line, part.answer, sub), ans: part.answer };
}

const FIRST = 'It is done first: × and ÷ go before + and −.';
const WAITS = (sign) => `The ${sign} waits until that part is done.`;

// A sum written in the question: tap the × or ÷ part, then what waits.
function written(terms, ops, part, text, asked) {
  const shown = minus(text);
  const at = ops.findIndex(isStrong);
  let from = 0;
  const places = terms.map((t) => { const i = from + spot(shown.slice(from), t.t); from = i + t.t.length; return i; });
  const cut = (i, j) => ({ at: places[i], t: text.slice(places[i], places[j] + terms[j].t.length) });
  const items = [{ k: 'x', ...cut(at, at + 1), ins: 'Tap the part to do first.', say: FIRST }];
  if (at > 0) {
    items.push({ k: 'y', at: places[0], t: text.slice(places[0], places[at]).trim(), ins: 'Tap what comes before that part.', say: WAITS(ops[at - 1]) });
  }
  if (at + 1 < ops.length) {
    const i = places[at + 1] + terms[at + 1].t.length + 1;
    items.push({ k: 'z', at: i, t: text.slice(i, places.at(-1) + terms.at(-1).t.length), ins: 'Tap what comes after that part.', say: WAITS(ops[at + 1]) });
  }
  if (asked) items.push({ k: 'w', t: asked[0], at: text.indexOf(asked[0]), ins: 'Tap how to give the answer.', say: asked[1] });
  const marks = items.sort((p, q) => p.at - q.at).map(({ k, t, at: i, ins, say }) => ({ k, t, m: k === 'x' ? 'g' : k === 'w' ? 'u' : 'y', after: text.slice(0, i), ins, say }));
  const tapped = phrases(text, marks);
  const body = solve(terms, ops, part);
  const short = [];
  ['y', 'x', 'z'].forEach((k) => { const m = tapped.seg.find((x) => x.k === k); if (m) short.push(...(short.length ? [' '] : []), key(k, m.t, m.m)); });
  return { text: tapped.seg, ...shorten(tapped.seg, short), s: [...tapped.taps, ...body.s], done: closing(body.line, part.answer, `× and ÷ first, then + and −. The answer is ${part.answer}.`), ans: part.answer };
}

// Part (b) of a story: an amount already needed, plus or minus so many lots of another.
function story(a, sign, n, f, part, text, c) {
  const shown = `${text} The answer to (a) is ${part.earlier[0].answer}.`;
  const tapped = tapping(shown, [
    { k: 'f', t: `${f.t} ${c.unit}`, at: shown.indexOf(`${f.t} ${c.unit}`), ins: c.ins[0], say: c.say[0] },
    { k: 'a', t: `${a.t} ${c.unit}`, at: shown.indexOf(`${a.t} ${c.unit}`), ins: c.ins[1], say: c.say[1] },
    { k: 'n', t: `${n.t}`, at: shown.indexOf('The answer to (a) is ') + 'The answer to (a) is '.length, ins: c.ins[2], say: c.say[2] },
  ], [c.asked, c.means]);
  const sum = `${a.t} ${sign} ${n.t} × ${f.t}`;
  const which = check('Which sum finds it?', [sum, `${n.t} ${sign} ${a.t} × ${f.t}`], sum, `${sum}. ${c.why}`, c.not, { step: 0 });
  const body = solve([a, n, f], [sign, '×'], part);
  const short = [key('a', `${a.t} ${c.unit}`, 'y'), ` ${sign} `, key('n', n.t, 'y'), ' × ', key('f', `${f.t} ${c.unit}`, 'g'), ' = ?'];
  // tapping() colours by order; keep the short line's marks the same as the text's.
  for (const x of short) if (typeof x !== 'string') x.m = tapped.seg.find((y) => y.k === x.k).m;
  return { text: tapped.seg, ...shorten(tapped.seg, short), s: [...tapped.taps, which, ...body.s], done: closing(body.line, part.answer, c.sub(part.answer)), ans: part.answer };
}

const SCONES = {
  unit: 'kg of flour', asked: 'how many kg of flour', means: 'You want all the flour: cake and scones.',
  ins: ['Tap the flour for one batch.', 'Tap the flour for the cake.', 'Tap the number of batches.'],
  say: ['Every batch needs this much flour.', 'The cake needs this much, just once.', 'That is the number of batches from (a).'],
  why: 'The cake, plus flour for every batch.', not: 'The cake is added once. Only batch flour repeats.',
  sub: (a) => `The flour needed is ${a} kg.`,
};
const BEADS = {
  unit: 'kg of beads', asked: 'how many kg of beads are left', means: 'You want the beads that are not used.',
  ins: ['Tap the beads for one bracelet.', 'Tap the beads at the start.', 'Tap the number of bracelets.'],
  say: ['Every bracelet uses this much.', 'This is what there is at first.', 'That is the number of bracelets from (a).'],
  why: 'Start with all, take away what is used.', not: 'Start with the beads, then take away per bracelet.',
  sub: (a) => `The beads left are ${a} kg.`,
};

// "2/3 + 2/5 × 2/3" -> operands and signs.
function read(expr) {
  const tokens = minus(expr).match(/\d+ \d+\/\d+|\d+\/\d+|\d+|[+−×÷]/g);
  const terms = tokens.filter((_, i) => i % 2 === 0).map((t) => {
    const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(t);
    return m ? operand({ w: Number(m[1] || 0), n: Number(m[2]), d: Number(m[3]) }) : whole(Number(t));
  });
  return { terms, ops: tokens.filter((_, i) => i % 2 === 1) };
}

function sumOnly(expr, part, text, asked) {
  const { terms, ops } = read(expr);
  return written(terms, ops, part, text, asked);
}

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/')[1];
  if (id === 't-exam-scones-word' || id === 't-exam-bracelets-word') {
    const scones = id === 't-exam-scones-word';
    const stock = whole(scones ? params.milk : params.metres);
    const per = operand({ w: 0, ...params.per });
    if (!index) {
      const unit = scones ? ['cups of milk', 'cup of milk'] : ['m of string', 'm of string'];
      const asked = scones ? 'How many batches' : 'How many bracelets';
      const tapped = tapping(text, [
        { k: 'x', t: `${stock.t} ${unit[0]}`, at: text.indexOf(`${stock.t} ${unit[0]}`), ins: `Tap the ${scones ? 'milk' : 'string'} there is.`, say: 'This is all there is to use.' },
        { k: 'y', t: `${per.t} ${unit[1]}`, at: text.indexOf(`${per.t} ${unit[1]}`), ins: `Tap what one ${scones ? 'batch' : 'bracelet'} needs.`, say: `Each ${scones ? 'batch' : 'bracelet'} takes this much.` },
      ], [asked, scones ? 'Count the batches.' : 'Count the bracelets.']);
      const bd = divide(stock, per, part, tapped, { story: true, sub: `The number of ${scones ? 'batches' : 'bracelets'} is ${part.answer}.` });
      // The short line reuses the tapped phrases, which carry their units.
      if (bd.short) bd.short = [bd.text.find((x) => x.k === 'x'), ' ÷ ', bd.text.find((x) => x.k === 'y'), ' = ?'];
      return bd;
    }
    const n = whole(Number(part.earlier[0].answer));
    return story(operand(params.a), scones ? '+' : '−', n, operand(params.f), part, text, scones ? SCONES : BEADS);
  }
  if ((id === 't-exam-hence-three-operations' || id === 't-exam-hence-divide-add') && !index) {
    const { terms: [a, b] } = read(/Work out (.*)\.$/.exec(text)[1]);
    const tapped = tapping(text, [
      { k: 'x', t: a.t, at: spot(text, a.t), ins: 'Tap the number being divided.', say: means(a.o) },
      { k: 'y', t: b.t, at: spot(text, b.t, true), ins: 'Tap the number you divide by.', say: means(b.o) },
    ], ['Work out', 'You want the answer to a dividing sum.']);
    return divide(a, b, part, tapped, { sub: `${a.t} ÷ ${b.t} is ${part.answer}.` });
  }
  const m = /(?:Work out|work out|Evaluate|Find the value of|Calculate|Simplify) (.*?)(?:\.|, giving your answer as a mixed number\.)$/.exec(text);
  if (!m) return null;
  const asked = text.includes('as a mixed number') ? ['as a mixed number', 'Whole ones and a fraction.'] : null;
  return sumOnly(m[1], part, text, asked);
}

function build(args) {
  const bd = recipe(args);
  return bd ? arrange(bd, args.part.id) : null;
}

const example = arrange(sumOnly('1/2 + 1/3 × 1/4', { answer: '7/12', distractors: [] }, 'Work out 1/2 + 1/3 × 1/4.'), 'FRAC-8.02 example');

export default {
  nodeId: 'FRAC-8.02',
  steps: ['× and ÷ first', 'Work the × or ÷ part', 'Add and take away, left to right', 'Simplify and write a mixed number'],
  example,
  build,
};
