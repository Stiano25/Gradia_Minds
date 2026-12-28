// "Show me" for DEC-7.01: what a digit after the point is worth. Name the place, then digit × place.
import { dec, trim, mark, asks, key, check, work, mineFor, finish, chart } from './lib.js';
import { scaleScreens } from './DEC-7.02.js';

const PLACES = ['tenths', 'hundredths', 'thousandths', 'ten-thousandths'];
const ORD = ['first', 'second', 'third', 'fourth'];
const PARTS = ['tenth: one of ten parts', 'hundredth: one of a hundred parts', 'thousandth: one of a thousand parts', 'ten-thousandth: one of ten thousand parts'];
const NOTES = {
  column: { 1: 'Check the place of the digit. Count from the point.', 2: 'Count from the point, not from the last digit.' },
  value: { 3: 'That is the digit. What is it worth in this place?' },
  parts: { 4: 'These are small parts of one, not big hundreds.' },
};

const digit = (n, p, k) => Math.floor(n / 10 ** (p - k)) % 10;
const value = (n, p, k) => dec(digit(n, p, k), k);
// The number as its whole part and the value of each digit after the point.
const spread = (n, p) => [String(Math.floor(n / 10 ** p)), ...Array.from({ length: p }, (_, i) => (digit(n, p, i + 1) ? value(n, p, i + 1) : null)).filter(Boolean)].join(' + ');

function solve(n, p, k, served) {
  const N = dec(n, p), d = digit(n, p, k), v = value(n, p, k), place = PLACES[k - 1];
  const near = [k - 1, k, k + 1].filter((x) => x >= 1 && x <= 4);
  if (near.length < 3) near.push(k === 1 ? 3 : 2);
  const opts = [...near].sort().map((x) => PLACES[x - 1]);
  const last = Math.max(p, k);
  const s = [
    // The names with no digits, then the digits with no names: neither screen answers the check after it.
    work('Each place after the point has a name.', { chart: chart([N], { places: last, hide: 'digits' }) },
      'Count the places from the point, going right.', { step: 0, ...mineFor(served, NOTES.parts) }),
    check(`Which place is the ${d} in?`, opts, place, `Yes. It is the ${ORD[k - 1]} place after the point.`, 'Count from the point. Include any zeros.',
      { step: 1, draw: { chart: chart([N], { lit: [k], hide: 'names' }) }, ...mineFor(served, NOTES.column) }),
    work('Each place is a smaller part of one.', { lines: PARTS.slice(0, k) }, 'A digit counts how many of those parts you have.', { step: 2 }),
    check(`What is the ${d} worth here?`, [...new Set([v, k > 1 ? dec(d, k - 1) : dec(d, k + 1), String(d)])], v, `${v}. It is ${d} ${place}.`, `The ${d} is in the ${place} place.`,
      { step: 2, is: `${d} × ${dec(1, k)}`, draw: { chart: chart([N], { lit: [k] }) }, ...mineFor(served, NOTES.value) }),
    work('Multiply the digit by its place.', { chart: chart([N], { lit: [k] }), cap: `${d} × ${dec(1, k)} = [${v}]` }, `${d} ${d === 1 ? 'lot' : 'lots'} of one ${place.replace(/s$/, '')}.`, { step: 2 }),
    work('Check: split the whole number.', { lines: [`${N} = ${spread(n, p)}`] }, `${v} is the part that comes from the ${d}.`, { step: 3 }),
  ];
  return { s, v, line: `${d} × ${dec(1, k)} = [${v}]` };
}

function make(id, q, part, index, text) {
  const { n, p, k } = q;
  const N = dec(n, p);
  const single = (pk, { asked, unit = '' } = {}) => {
    const d = digit(n, p, pk);
    const body = solve(n, p, pk, part);
    const dm = mark('d', `digit ${d}`, 'y', 'Tap the digit asked about.', `We only want the ${d}.`, { last: true });
    const nm = mark('n', N, 'g', 'Tap the number it is in.', `The number is ${N}.`);
    return finish({
      part, shown: text, marks: [dm, ...(id.startsWith('exam') && index ? [] : [nm]), asks(asked, 'How much that digit is worth.')],
      short: ['What is the ', key('d', `digit ${d}`, 'y'), ' worth? Look at its place.'],
      s: body.s, lines: [body.line], sub: `The ${d} is worth ${body.v}${unit}.`,
    });
  };
  const difference = () => {
    const a = value(n, p, k), b = value(n, p, q.q);
    const K = Math.max(k, q.q);
    const ta = digit(n, p, k) * 10 ** (K - k), tb = digit(n, p, q.q) * 10 ** (K - q.q);
    const [big, small] = ta > tb ? [a, b] : [b, a];
    const ans = trim(dec(Math.abs(ta - tb), K));
    const s = [
      work('Look at the number in its places.', { chart: chart([N], { lit: [k, q.q] }), cap: `${N} = ${spread(n, p)}` }, 'Each part belongs to one digit.', { step: 1 }),
      work('Value from part (a).', { chart: chart([N], { lit: [k] }), cap: `${digit(n, p, k)} × ${dec(1, k)} = ${a}` }, `The ${digit(n, p, k)} is in the ${PLACES[k - 1]} place.`, { step: 2 }),
      work('Value from part (b).', { chart: chart([N], { lit: [q.q] }), cap: `${digit(n, p, q.q)} × ${dec(1, q.q)} = ${b}` }, `The ${digit(n, p, q.q)} is in the ${PLACES[q.q - 1]} place.`, { step: 2 }),
      check('Difference means which sum?', ['Bigger take away smaller', 'Add the two values'], 'Bigger take away smaller', 'Yes. It is the gap between them.', 'A difference is how far apart two numbers are.', {}),
      check('Which value is bigger?', [a, b], big, `${big} is bigger. It is nearer the point.`, 'The earlier place after the point is bigger.', { is: big, draw: { lines: [`${a} and ${b}`] } }),
      work('Take the smaller from the bigger.', { lines: [`${big} − ${small} = [${ans}]`] }, 'Line up the points. Empty places are zeros.'),
    ];
    return finish({
      part, shown: text,
      marks: [
        mark('n', N, 'g', 'Tap the number.', `The number is ${N}.`),
        asks('the difference', 'The gap between the two values.'),
      ],
      short: [`Difference between the values of ${digit(n, p, k)} and ${digit(n, p, q.q)} in `, key('n', N, 'g'), '.'],
      s, lines: [`${big} − ${small} = [${ans}]`], sub: `The difference is ${ans}.`,
    });
  };
  const scaled = (mult) => {
    const first = value(n, p, k);
    const body = scaleScreens({ n: digit(n, p, k), p: k }, mult, part, {}, { s0: undefined, s2: undefined });
    return finish({
      part,
      shown: `${text} The answer to (a) is ${first}.`,
      marks: [
        mark('a', first, 'g', 'Tap the answer to (a).', `Start from ${first}.`, { after: 'The answer to (a) is ' }),
        mark('b', `${mult} ×`, 'y', 'Tap what you do to (a).', `Multiply the answer to (a) by ${mult}.`),
      ],
      short: [key('b', `${mult} ×`, 'y'), ' your answer to (a), which is ', key('a', first, 'g'), '.'],
      s: body.s, lines: [body.line], sub: `The answer is ${body.ans}.`,
    });
  };
  switch (id) {
    case 'easy-total-value': case 'easy-zero-holds': case 'std-zero-holds': return single(k, { asked: 'the total value' });
    case 'easy-stand-for': case 'std-thousandths': return single(k, { asked: 'stand for' });
    case 'std-four-places': return single(k, { asked: 'the value' });
    case 'easy-scale': return single(k, { asked: 'the total value', unit: ' kg' });
    case 'std-probe': return single(k, { asked: 'the total value', unit: ' g' });
    case 'std-race': return single(k, { asked: 'the total value', unit: ' seconds' });
    case 'exam-two-digits': return index === 2 ? difference() : single(index ? q.q : k, { asked: 'the total value' });
    case 'exam-mass': return index === 2 ? difference() : single(index ? q.q : k, { asked: 'the total value', unit: ' kg' });
    case 'exam-times-ten': return index ? scaled(10) : single(k, { asked: 'the total value' });
    case 'exam-hundred-times': return index ? scaled(100) : single(k, { asked: 'the total value' });
    default: return null;
  }
}

function build({ template, params, part, index, text }) {
  return make(template.id.split('/t-')[1], params, part, index, text);
}

const example = make('easy-total-value', { n: 374, p: 2, k: 2 }, { answer: '0.04', distractors: [] }, 0, 'Write the total value of the digit 4 in 3.74.');

export default {
  nodeId: 'DEC-7.01',
  steps: ['Name the places', 'Count from the point', 'Digit times its place', 'Check'],
  example,
  build,
};
