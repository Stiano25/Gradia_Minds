// A "piece of the printed table" of squares or square roots, shown beside a question that needs a lookup.
// Every cell comes from sq4 / root4, the same functions that mark the answers. Nothing is random: the
// neighbouring rows and columns are picked by a seed made from the digits, so an export never changes.
import { dec, sq4, root4 } from './pow.js';
import { makeRng, seedFromString } from './rng.js';

// Keep the anchors, then add their neighbours (nearest first, in seeded order) until there are n.
function pick(rng, anchors, lo, hi, n) {
  const out = new Set(anchors);
  for (let d = 1; out.size < n; d++) {
    for (const x of rng.shuffle(anchors.flatMap((a) => [a - d, a + d]))) {
      if (out.size < n && x >= lo && x <= hi) out.add(x);
    }
  }
  return [...out].sort((a, b) => a - b);
}

const cell = ({ m, k }) => dec(m, k);
const rowName = (r) => `${Math.floor(r / 10)}.${r % 10}`;

// kind 'square' with A from 1 to 9.99, or 'root' with A from 1 to 9.99 (part "1 to 10") or 10 to 99.9
// (part "10 to 100"). Both parts follow the same rule, so the rows never hint which part to use. `hit` is the row of each part that carries the same digits as A; `target` is A itself.
export function buildTable(kind, A) {
  const big = kind === 'root' && A >= 10;
  const digits = Math.round(A * (big ? 10 : 100));
  if (!['square', 'root'].includes(kind) || digits < 100 || digits > 999) throw new Error(`no table piece for ${kind} ${A}`);
  const rng = makeRng(seedFromString(`${kind}|${digits}`));
  const row = Math.floor(digits / 10);
  const col = digits % 10;
  // The digit-swapped reading: 437 read as row 4.7, column 3.
  const swapRow = Math.floor(digits / 100) * 10 + col;
  const swapCol = row % 10;
  const cols = pick(rng, [col, swapCol], 0, 9, 4);
  const section = (rows, label, name, value) => ({
    ...(label ? { label } : {}),
    hit: rows.indexOf(row),
    rows: rows.map((r) => ({ r: name(r), cells: cols.map((c) => cell(value(r * 10 + c))) })),
  });
  const s = big ? 1 : 0;
  const sections = kind === 'square'
    ? [section(pick(rng, [row, swapRow], 10, 99, 3), null, rowName, (n) => sq4(n, 2))]
    : ['1 to 10', '10 to 100'].map((label, i) => section(
      pick(rng, [row, swapRow], 10, 99, 2),
      label,
      i === 0 ? rowName : String,
      (n) => root4(n, i === 0 ? 2 : 1),
    ));
  return {
    kind,
    title: kind === 'square' ? 'Squares' : 'Square roots',
    cols,
    sections,
    target: { s, r: sections[s].hit, c: cols.indexOf(col) },
  };
}
