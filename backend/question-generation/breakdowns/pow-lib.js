// Small helpers shared by the powers-and-roots "Show me" recipes. The checker must not import this.
import { mark, asks, key, check, work, finish, num, mineFor } from './lib.js';

export { mark, asks, key, check, work, num, mineFor };
// A part that does something the lesson's step names do not say gets its own name on its screens.
const NAMED = {
  round: 'Find the distance round', cost: 'Find the cost', longer: 'Find how much longer', further: 'Find how much further',
  tiles: 'Find how many tiles', fit: 'Find how many fit', more: 'Find how many more', diff: 'Find the difference',
  total: 'Find the total area', add: 'Add the two areas', volume: 'Find the total volume', times: 'Compare the two areas',
  front: 'Multiply by the front number', root: 'Find the new cube root', edge: 'Find the edge in cm', bigger: 'Find the new volume',
  value: 'Work out the value', next: 'Multiply once more', missing: 'Find the missing index', zero: 'Use the zero index', flip: 'Turn it into a fraction',
};
/** `parts`: { 'exam-compare.2': 'more' }, keyed by template and 0-based part. */
export const named = (recipe, parts) => (args) => {
  const bd = recipe(args);
  const what = parts[`${args.template.id.split('/t-')[1].split('#')[0]}.${args.index}`];
  // The screens of the first step still teach the lesson's own idea where the part asks a new one.
  if (bd && what) for (const sc of bd.s) if (sc.t !== 'tap' && sc.step !== undefined && !(what === 'front' && sc.step === 0)) sc.name = NAMED[what];
  return bd;
};
// The powers drawings. A drawing takes the place of a text screen that says the same thing.
// Tiles and blocks are drawn only while they can be counted on a small phone; otherwise the sides are labelled.
export const drawSquare = (side = '?', inside, cap) => ({ square: { side: String(side), ...(inside === undefined ? {} : { inside }) }, ...(cap ? { cap } : {}) });
export const squareUnit = (text, n) => { const u = /(c?m)\^2/.exec(text); return u ? `${n} ${u[1]}²` : String(n); };
export const drawBox = (side = '?', inside, cap) => ({ box: { side: String(side), ...(inside === undefined ? {} : { inside }) }, ...(cap ? { cap } : {}) });
// A unit is passed where the sides are lengths; a grid that only counts tiles has none.
export const tileGrid = (side, fallback, cap, unit) => (Number.isInteger(side) && side >= 2 && side <= 12 ? { grid: { side, ...(unit ? { unit } : {}) }, ...(cap ? { cap } : {}) } : fallback);
export const blocks = (side, fallback, unit) => (Number.isInteger(side) && side >= 2 && side <= 5 ? { cube: { side, ...(unit ? { unit } : {}) } } : fallback);
// The unit of length the question is written in: "6 cm" -> "cm".
export const lengthUnit = (text) => /\d ?(km|cm|mm|m)(?![\w^²³])/.exec(text)?.[1] ?? /\b(km|cm|mm|m)\^[23]/.exec(text)?.[1];
export const tid = (template) => template.id.split('/t-')[1].split('#')[0];
// A phrase of the question that is boxed green (a given), yellow (a number used) or a name.
export const given = (k, t, ins, say, extra = {}) => mark(k, t, 'g', ins, say, extra);
export const used = (k, t, ins, say, extra = {}) => mark(k, t, 'y', ins, say, extra);
// Where the copies are too many to draw, there is nothing to count: the count check goes, and the
// working screen says what is done with the indices instead.
const unflat = (s) => s.filter((sc) => !(sc.t === 'check' && sc.draw?.flat)).map((sc) => {
  if (!sc.draw?.flat) return sc;
  const { flat, ...draw } = sc.draw;
  return { ...sc, ins: flat, after: 'The indices count the copies.', draw };
});
export const build = ({ part, shown, marks, short, s, lines, sub }) => finish({ part, shown, marks, short, s: unflat(s), lines, sub });
// The phrase of the question matching a pattern, so no number is typed in.
export const find = (text, re) => {
  const m = re.exec(text);
  if (!m) throw new Error(`${re} is not in: ${text}`);
  return m[0];
};

// a × b written as true sums a child can follow. `end` puts the green box on the product.
export function times(a, b, end = false) {
  const g = (v) => (end ? `[${num(v)}]` : num(v));
  const p = a * b;
  if (a <= 12 && b <= 12) return [`${a} × ${b} = ${g(p)}`];
  if (a === b && a % 10 === 0 && a < 100) return [`${a / 10} × ${a / 10} = ${(a / 10) ** 2}`, `${(a / 10) ** 2} × 100 = ${g(p)}`];
  const [big, small] = a >= b ? [a, b] : [b, a];
  const ones = small % 10;
  if (small > 100) {
    const bits = [small - (small % 100), (small % 100) - ones, ones].filter(Boolean);
    return [`${small} = ${bits.join(' + ')}`, ...bits.map((v) => `${num(big)} × ${v} = ${num(big * v)}`), `${bits.map((v) => num(big * v)).join(' + ')} = ${g(p)}`];
  }
  const tens = small - ones;
  if (!tens) {
    const o = big % 10;
    return o ? [`${num(big)} = ${num(big - o)} + ${o}`, `${num(big - o)} × ${small} = ${num((big - o) * small)}`, `${o} × ${small} = ${o * small}`, `${num((big - o) * small)} + ${o * small} = ${g(p)}`] : [`${num(big)} × ${small} = ${g(p)}`];
  }
  if (!ones) return [`${num(big)} × ${small / 10} = ${num(big * small / 10)}`, `${num(big * small / 10)} × 10 = ${g(p)}`];
  return [`${small} = ${tens} + ${ones}`, `${num(big)} × ${tens} = ${num(big * tens)}`, `${num(big)} × ${ones} = ${num(big * ones)}`, `${num(big * tens)} + ${num(big * ones)} = ${g(p)}`];
}

// ---------- powers as tiles (POW-9.03 to 9.09) ----------
export const chain = (t, n) => Array(n).fill(t).join(' × ');
export const pow = (t, e) => (e === 1 ? `${t}` : `${t}^${e}`);
export const group = (t, n, c = 'g') => ({ t: String(t), n, c });
// One tile for each copy. More than 16 in a row cannot be read on a small phone, so lines are used.
// `join` runs the groups together for counting. Each power has its own colour.
export const colour = (k) => ['g', 'y', 'b'][k % 3];
export function copies(top, { bottom, cut, cap, join } = {}) {
  const total = (gs) => gs.reduce((s, g) => s + g.n, 0);
  const more = cap ? { cap } : {};
  if (total(top) > 16 || (bottom && total(bottom) > 16)) {
    const said = (gs) => gs.map((g) => pow(g.t, g.n)).join(' × ');
    const one = !bottom && top.length > 1 && top.every((g) => g.t === top[0].t);
    const sum = cap ?? (one ? `${top.map((g) => g.n).join(' + ')} = ${total(top)}` : null);
    return { lines: [said(top), ...(bottom ? [`÷ ${said(bottom)}`] : []), ...(sum ? [sum] : [])], flat: cut ? 'Take the bottom index from the top.' : bottom ? 'Set out both, top and bottom.' : 'Too many to draw, so use indices.' };
  }
  return { copies: { top, ...(bottom ? { bottom } : {}), ...(cut ? { cut } : {}), ...(join ? { join: 1 } : {}) }, ...more };
}
// The value of b^e, one multiplication at a time. `end` puts the green box on the value.
export function grow(b, e, end = false) {
  const g = (v) => (end ? `[${num(v)}]` : num(v));
  if (e === 0) return [`${b}^0 = ${g(1)}`];
  if (e === 1) return [`${b}^1 = ${g(b)}`];
  const out = [];
  for (let i = 2, v = b; i <= e; i++, v *= b) out.push(`${num(v)} × ${b} = ${i === e ? g(v * b) : num(v * b)}`);
  return out;
}
