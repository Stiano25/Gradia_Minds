// "Show me" for DEC-7.02: a decimal times a whole number. Also the shared product screens used by DEC-7.03.
// Multiply as whole numbers, count the places, put the point back, then check the size.
import { dec, trim, places, mark, asks, key, check, work, mineFor, finish } from './lib.js';

const txt = (a) => dec(a.n, a.p);
export const out = (a) => trim(txt(a));
// Long multiplication in pieces, so no number is met without being made.
export function wholeProduct(a, b) {
  const [x, y] = a >= b ? [a, b] : [b, a];
  if (x < 10) return [`${x} × ${y} = [${a * b}]`];
  const by = y >= 10 ? [y - (y % 10), y % 10].filter(Boolean) : null;
  const [whole, part] = by ? [x, by] : [y, [x - (x % 10), x % 10].filter(Boolean)];
  if (part.length < 2) return [`${x} × ${y} = [${a * b}]`];
  return [
    `${by ? y : x} = ${part.join(' + ')}`,
    ...part.map((q) => `${whole} × ${q} = ${whole * q}`),
    `${part.map((q) => whole * q).join(' + ')} = [${a * b}]`,
  ];
}

// The product of a and b, each { n, p }. `whole` marks a whole-number factor with p 0.
export function productScreens(a, b, served, notes, { known } = {}) {
  const prod = a.n * b.n, P = a.p + b.p;
  const ans = trim(dec(prod, P));
  const s = [];
  const both = a.p && b.p;
  const points = [a, b].filter((v) => v.p);
  s.push(work(both ? 'Leave the points out for now.' : 'Leave the point out for now.', { lines: points.map((v) => `${txt(v)} × ${10 ** v.p} = ${v.n}`) },
    'Multiply whole numbers first. The point comes back later.', { step: 0 }));
  if (known) {
    s.push(work('The digits are the same as in (a).', { lines: wholeProduct(a.n, b.n) }, 'Only the places are different this time.', { step: 0 }));
  } else {
  const slips = [...new Set([prod, prod + 10, prod - Math.min(a.n, b.n), prod + 100])].filter((x) => x > 0).slice(0, 3);
  s.push(check(`What is ${a.n} × ${b.n}?`, slips.map(String), String(prod), `${prod}. That is the answer without any point.`, 'Multiply again, one column at a time.',
    { step: 0, only: 1, is: `${a.n} × ${b.n}`, draw: { lines: [`${a.n} × ${b.n} = ?`] } }));
  s.push(work('Multiply the whole numbers.', { lines: wholeProduct(a.n, b.n) }, 'Still no point. Put it in next.', { step: 0, ...mineFor(served, notes.times) }));
  }

  const first = points.at(-1);
  s.push(work('A place is a digit after the point.', { lines: ['Count the digits', 'on the right of the point'] }, 'These are the decimal places.', { step: 1 }));
  // Not asked where the other number is the same as the count: it is already boxed on the card.
  if (b.p || String(b.n) !== String(first.p)) {
    s.push(check(`How many places does ${txt(first)} have?`, ['1', '2', '3'], String(first.p),
      `${places(first.p)} after the point.`, 'Count only the digits after the point.', { step: 1, is: Array(first.p).fill('1').join(' + ') }));
  }
  if (both) {
    s.push(work('Add the places from both numbers.', { lines: [...[a, b].map((v) => `${txt(v)} has ${places(v.p)}`), `${a.p} + ${b.p} = *${P}*`] },
      `So the answer needs ${places(P)}.`, { step: 1, ...mineFor(served, notes.count) }));
  } else {
    s.push(work('The answer needs the same places.', { lines: [`${txt(first)} has ${places(first.p)}`] },
      `So the answer also needs ${places(P)}.`, { step: 1, ...mineFor(served, notes.count) }));
  }
  const raw = dec(prod, P);
  s.push(work('Put the point back.', { lines: [`${prod} ÷ ${10 ** P} = ${raw === ans ? `[${ans}]` : `${raw} = [${ans}]`}`] },
    raw === ans ? `Start at the right end and move ${places(P)} left.` : 'A zero at the end after the point can be left off.', { step: 2, ...mineFor(served, notes.point ?? {}) }));
  s.push(...senseScreens(a, b, ans));
  return { s, ans, line: `${out(a)} × ${out(b)} = [${ans}]` };
}

function senseScreens(a, b, ans) {
  const small = [a, b].find((v) => v.p && v.n < 10 ** v.p);
  if (small) {
    const other = small === a ? b : a;
    return [work('Check the size.', { lines: [`${txt(small)} is less than 1`, `[${ans}] is less than ${txt(other)}`] },
      'Times a number below 1 gives less. It makes sense.', { step: 3 })];
  }
  const [x, y] = a.p ? [a, b] : [b, a];
  const lo = Math.floor(x.n / 10 ** x.p);
  const parts = [`${txt(x)} = ${lo} + ${txt({ n: x.n - lo * 10 ** x.p, p: x.p })}`, `the next whole number: ${lo} + 1 = ${lo + 1}`];
  if (!y.p) {
    return [
      work('Round to check the size.', { lines: parts }, `${txt(x)} is between ${lo} and ${lo + 1}.`, { step: 3 }),
      work('Multiply the two round numbers.', { lines: [`${lo} × ${y.n} = ${lo * y.n}`, `${lo + 1} × ${y.n} = ${(lo + 1) * y.n}`] },
        `${ans} lies between them, so it makes sense.`, { step: 3 }),
    ];
  }
  const lo2 = Math.floor(y.n / 10 ** y.p);
  return [
    work('Round to check the size.', { lines: [parts[0], `${txt(y)} = ${lo2} + ${txt({ n: y.n - lo2 * 10 ** y.p, p: y.p })}`, `${lo} × ${lo2} = ${lo * lo2}`, `(${lo} + 1) × (${lo2} + 1) = ${(lo + 1) * (lo2 + 1)}`] },
      `${ans} lies between the two, so it makes sense.`, { step: 3 }),
  ];
}

// "Hence, 10 (or 100, or 2) times the answer to (a)".
export function scaleScreens(value, mult, served, notes, { s0 = 0, s2 = 2 } = {}) {
  const { n, p } = value;
  const ans = trim(dec(n * mult, p));
  const x = trim(dec(n, p));
  const s = [];
  if (mult === 2) {
    s.push(work('Twice as many means double.', { lines: [`${x} × 2 = ${x} + ${x}`] }, 'You already have one lot. Take it two times.', { step: s0 }));
    s.push(work('Add the two lots.', { lines: [`${x} + ${x} = [${ans}]`] }, 'Line up the points when you add.', { step: s2, ...mineFor(served, notes.point ?? {}) }));
  } else {
    const zeros = String(mult).length - 1;
    s.push(check('Which way does the point move?', ['Left', 'Right'], 'Right', 'Right. Times makes a number bigger.', 'Should the answer get bigger or smaller?', { step: s2 }));
    s.push(work(zeros === 1 ? '10 has one zero.' : 'Count the zeros.', { lines: [...(zeros > 1 ? [`${mult} = ${Array(zeros).fill(10).join(' × ')}`] : []), `${x} × ${mult} = [${ans}]`] },
      zeros === 1 ? 'Move the point 1 place to the right.' : 'Each ten moves the point one place to the right.', { step: s2, ...mineFor(served, notes.point ?? {}) }));
  }
  return { s, ans, line: `${x} × ${mult} = [${ans}]` };
}

const NOTES = {
  times: { 1: 'Multiply every digit, the part after the point too.', 4: 'Carry the tens into the next column.' },
  count: {},
  point: { 2: 'The point has to go back in.', 3: 'You moved one place too far. Count again.' },
};

const NUM = (k, t, say, ins = 'Tap the number to multiply.', extra = {}) => mark(k, t, k === 'a' ? 'g' : 'y', ins, say, extra);

function make(id, p, part, index, text) {
  const a = { n: p.n, p: p.p }, b = { n: p.f, p: 0 };
  const A = txt(a), F = String(p.f);
  const done = (marks, sub, extra = {}) => {
    const body = productScreens(a, b, part, NOTES);
    return finish({ part, shown: text, marks, s: body.s, lines: [body.line], sub: sub(body.ans), short: [key('a', marks.find((m) => m.k === 'a').t, 'g'), ' × ', key('b', marks.find((m) => m.k === 'b').t, 'y'), '. Find the answer.'], ...extra });
  };
  const plain = (factorFirst, sub = (v) => `The answer is ${v}.`) => done(
    factorFirst ? [NUM('b', F, `You need ${F} lots.`), NUM('a', A, `This decimal is taken ${F} times.`, undefined, { after: F })]
      : [NUM('a', A, 'This is the decimal.'), NUM('b', F, `Take it ${F} times.`, undefined, { after: A })],
    sub,
  );
  const story = (what, fPhrase, say, asked, asksFor, sub, aPhrase = A) => done(
    [NUM('a', aPhrase, what, 'Tap the amount for one.'), NUM('b', fPhrase, say, 'Tap how many there are.', { after: aPhrase }), asks(asked, asksFor, { after: aPhrase })],
    sub,
  );
  const scale = (mult, phrase, ins, say, asked, asksFor, sub) => {
    const first = trim(dec(a.n * p.f, a.p));
    const body = scaleScreens({ n: a.n * p.f, p: a.p }, mult, part, NOTES);
    return finish({
      part,
      shown: `${text} The answer to (a) is ${first}.`,
      marks: [
        mark('a', first, 'g', 'Tap the answer to (a).', `Start from ${first}.`, { after: 'The answer to (a) is ' }),
        mark('b', phrase, 'y', ins, say),
        ...(asked ? [asks(asked, asksFor)] : []),
      ],
      short: [key('b', phrase, 'y'), ' of your answer to (a), which is ', key('a', first, 'g'), '.'],
      s: body.s, lines: [body.line], sub: sub(body.ans),
    });
  };
  switch (id) {
    case 'easy-work-out': case 'std-two-places': return plain(false);
    case 'easy-calculate': case 'std-evaluate': return plain(true);
    case 'easy-product-of': return plain(false);
    case 'easy-litres': return story(`One bottle holds ${A} litres.`, `${F} bottles`, `There are ${F} bottles.`, 'in the bottles altogether', 'All the bottles together.', (v) => `They hold ${v} litres altogether.`, `${A} litres`);
    case 'std-car': return story(`One trip uses ${A} litres.`, `${F} trips`, `There are ${F} trips.`, 'How many litres does it use', 'The fuel for all the trips.', (v) => `It uses ${v} litres.`, `${A} litres`);
    case 'std-maize': return story(`One bag weighs ${A} kg.`, `${F} such bags`, `There are ${F} bags.`, 'the total mass', 'All the bags weighed together.', (v) => `The total mass is ${v} kg.`, `${A} kg`);
    case 'std-drone': return story(`One hour gives ${A} km.`, `${F} hours`, `There are ${F} hours.`, 'How much range does it gain', 'The range from all the hours.', (v) => `It gains ${v} km.`, `${A} km`);
    case 'exam-ribbon':
      if (index === 0) return story(`One ribbon is ${A} m long.`, `${F} such ribbons`, `There are ${F} ribbons.`, 'the total length of the ribbons', 'All the ribbons end to end.', (v) => `The total length is ${v} m.`, `${A} m`);
      if (index === 1) return scale(10, '10 times', 'Tap how many times more.', '10 times as many ribbons.', 'the total length', 'The new total length.', (v) => `The new length is ${v} m.`);
      return scale(2, 'twice', 'Tap how many times more.', 'Twice means 2 times.', 'the total length', 'The new total length.', (v) => `The new length is ${v} m.`);
    case 'exam-cows':
      if (index === 0) return story(`One cow gives ${A} litres.`, `${F} cows`, `There are ${F} cows.`, 'the litres of milk from the herd', 'Milk from all the cows.', (v) => `The herd gives ${v} litres.`, `${A} litres`);
      return scale(10, '10 times', 'Tap how many times more.', '10 times as many cows.', 'the litres', 'The milk from the bigger herd.', (v) => `The bigger herd gives ${v} litres.`);
    case 'exam-ten-times':
      if (index === 0) return plain(false);
      return scale(10, '10 ×', 'Tap what you do to (a).', 'Multiply the answer to (a) by 10.', null, null, (v) => `The answer is ${v}.`);
    case 'exam-hundred-times':
      if (index === 0) return plain(true);
      return scale(100, '100 ×', 'Tap what you do to (a).', 'Multiply the answer to (a) by 100.', null, null, (v) => `The answer is ${v}.`);
    default: return null;
  }
}

function build({ template, params, part, index, text }) {
  return make(template.id.split('/t-')[1], params, part, index, text);
}

const example = make('easy-work-out', { n: 23, p: 1, f: 4 }, { answer: '9.2', distractors: [] }, 0, 'Work out 2.3 × 4.');

export default {
  nodeId: 'DEC-7.02',
  steps: ['Multiply as whole numbers', 'Count the places', 'Put the point back', 'Check the size'],
  example,
  build,
};
