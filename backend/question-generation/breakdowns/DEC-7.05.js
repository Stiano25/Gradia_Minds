// "Show me" for DEC-7.05: dividing by a decimal. Move both points until you divide by a whole number.
import { dec, trim, places, mark, asks, key, check, work, mineFor, finish } from './lib.js';
import { scaleScreens, wholeProduct } from './DEC-7.02.js';

function strip(n, p) {
  while (p > 0 && n % 10 === 0) { n /= 10; p--; }
  return { n, p };
}
const NOTES = {
  move: { 1: 'Move the point in both numbers.', 2: 'Move both points the same number of places.', 3: 'Move the points to the right, not the left.' },
  way: { 4: 'This question divides. Do not multiply.' },
};

// The new division, worked in two easy pieces: K = big + small.
function divided(A, B, K, pq) {
  const unit = pq ? 10 ** pq : 10;
  const small = K % unit;
  const big = K - small;
  const t = (x) => trim(dec(x, pq));
  if (!big || !small) return [`${t(B * K)} = ${B} × ${t(K)}`, `${A} ÷ ${B} = [${t(K)}]`];
  return [`${A} = ${t(B * big)} + ${t(B * small)}`, `${t(B * big)} = ${B} × ${t(big)}`, `${t(B * small)} = ${B} × ${t(small)}`, `${t(big)} + ${t(small)} = [${t(K)}]`];
}

function solve({ B, pb, K, pq }, served) {
  const dv = strip(B * K, pb + pq);
  const D = dec(dv.n, dv.p), d = dec(B, pb), ans = trim(dec(K, pq));
  const shifted = trim(dec(B * K, pq));
  const tenth = 10 ** pb;
  const s = [
    work('Look at the number you divide by.', { lines: [`${D} ÷ ${d}`] }, `We divide by ${d}. Make it a whole number first.`, { step: 0, ...mineFor(served, NOTES.way) }),
    check(`How many places does ${d} have?`, ['1', '2', '3'], String(pb), `${places(pb)} after the point.`, 'Count only the digits after the point.',
      { step: 0, is: Array(pb).fill('1').join(' + ') }),
    check('Which points do we move?', ['Both numbers', 'Only the one you divide by'], 'Both numbers', 'Yes. Both move the same way.', 'If one changes and not the other, the answer changes.', { step: 1 }),
    work('Move both points the same.', { lines: [`${d} × ${tenth} = ${B}`, `${D} × ${tenth} = ${shifted}`] },
      `Both are ${tenth} times bigger, so the answer stays.`, { step: 1, ...mineFor(served, NOTES.move) }),
    work('Now divide by a whole number.', { lines: [`${D} ÷ ${d} → ${shifted} ÷ ${B}`] }, 'The new sum has the same answer.', { step: 1 }),
    check(`What is ${shifted} ÷ ${B}?`, [K - 1, K, K + 1, K + 2].filter((x) => x > 0).slice(0, 3).map((x) => trim(dec(x, pq))), ans,
      `${ans}. Because ${B} × ${ans} is ${shifted}.`, `Which number times ${B} gives ${shifted}?`, { step: 2, only: 1, is: `${shifted} ÷ ${B}` }),
    work('Divide in easy pieces.', { lines: divided(shifted, B, K, pq) }, `This is also the answer to ${D} ÷ ${d}.`, { step: 2 }),
    work('Check the size.', { lines: [`${d} is less than 1`, `[${ans}] is more than ${D}`] }, 'Dividing by less than 1 gives more. It makes sense.', { step: 3 }),
  ];
  return { s, D, d, ans, line: `${D} ÷ ${d} = [${ans}]` };
}

function make(id, p, part, index, text) {
  const { B, pb, K, pq, who, price } = p;
  const dv = strip(B * K, pb + pq);
  const D = dec(dv.n, dv.p), d = dec(B, pb);
  const num = (t, say, extra = {}) => mark('a', t, 'g', 'Tap the number you divide.', say, extra);
  const by = (t, say, extra = {}) => mark('b', t, 'y', 'Tap what you divide by.', say, extra);
  const done = (marks, sub) => {
    const body = solve(p, part);
    const at = (k) => marks.find((m) => m.k === k).t;
    return finish({ part, shown: text, marks, s: body.s, lines: [body.line], sub: sub(body.ans), short: ['How many ', key('b', at('b'), 'y'), ' fit into ', key('a', at('a'), 'g'), '?'] });
  };
  const plain = (divisorFirst) => done(
    divisorFirst
      ? [by(d, `We count how many ${d} fit.`), num(D, `They go into ${D}.`, { after: d })]
      : [num(D, 'This is the number to be divided.'), by(d, `It is divided by ${d}.`, { after: D })],
    (v) => `The answer is ${v}.`,
  );
  const story = (aT, aSay, bT, bSay, asked, asksFor, sub) => done(
    [num(aT, aSay), by(bT, bSay, { after: aT }), asks(asked, asksFor, { after: bT })], sub,
  );
  const first = trim(dec(K, pq));
  // A later part: something done to the answer to (a).
  const later = (phrase, ins, say, asked, asksFor, body) => finish({
    part,
    shown: `${text} The answer to (a) is ${first}.`,
    marks: [
      mark('a', first, 'g', 'Tap the answer to (a).', `Start from ${first}.`, { after: 'The answer to (a) is ' }),
      mark('b', phrase, 'y', ins, say),
      ...(asked ? [asks(asked, asksFor)] : []),
    ],
    short: [key('b', phrase, 'y'), ': use your answer to (a), which is ', key('a', first, 'g'), '.'],
    s: body.s, lines: [body.line], sub: body.sub,
  });
  const times = (mult, sub) => {
    const body = scaleScreens({ n: K, p: pq }, mult, part, {}, { s0: undefined, s2: undefined });
    return { ...body, sub: sub(body.ans) };
  };
  const money = () => ({
    s: [
      work('Each one costs the same money.', { lines: [`${first} × ${price}`] }, 'So multiply the number by the price.'),
      work('Multiply in easy pieces.', { lines: wholeProduct(K, price) }, 'This is the money for all of them.'),
    ],
    line: `${first} × ${price} = [${K * price}]`,
  });
  switch (id) {
    case 'easy-divide': case 'std-decimal-answer': case 'easy-work-out': case 'std-two-places': case 'std-evaluate': return plain(false);
    case 'easy-how-many': return plain(true);
    case 'easy-jug': return story(`${D} litres`, `The jug holds ${D} litres.`, `${d} litres`, `One cup takes ${d} litres.`, 'How many cups', 'The number of cups.', (v) => `${v} cups can be filled.`);
    case 'std-tea': return story(`${D} kg`, `The sack holds ${D} kg.`, `${d} kg`, `One packet takes ${d} kg.`, 'How many packets', 'The number of packets.', (v) => `${v} packets are filled.`);
    case 'std-drum': return story(`${D} litres`, `The drum holds ${D} litres.`, `${d} litres`, `One bottle takes ${d} litres.`, 'How many bottles', 'The number of bottles.', (v) => `${v} bottles are filled.`);
    case 'exam-drum-cups': {
      if (index === 0) return story(`${D} litres`, `The tank holds ${D} litres.`, `${d} litres`, `One cup takes ${d} litres.`, 'How many cups', 'The number of cups.', (v) => `${v} cups are filled.`);
      if (index === 1) {
        const body = money();
        return later(`KSh ${price}`, 'Tap the price of one cup.', `One cup sells for KSh ${price}.`, 'the money from selling all the cups', 'All the money together.', { ...body, sub: `The money is KSh ${K * price}.` });
      }
      const half = K / 2;
      return later('twice as much', 'Tap how the new cups differ.', 'Each new cup takes two old cups of water.', 'how many are filled', 'The number of big cups.', {
        s: [
          check('Bigger cups: do we fill more or fewer?', ['More', 'Fewer'], 'Fewer', 'Fewer. Each cup takes more water.', 'Each cup now takes more water.', {}),
          work('Halve the number of cups.', { lines: [`${first} = ${half} + ${half}`, `${first} ÷ 2 = [${half}]`] }, 'Two small cups make one big cup.'),
        ],
        line: `${first} ÷ 2 = [${half}]`,
        sub: `${half} big cups are filled.`,
      });
    }
    case 'exam-ten-times':
      if (index === 0) return plain(false);
      return later('10 ×', 'Tap what you do to (a).', 'Multiply the answer to (a) by 10.', null, null, times(10, (v) => `The answer is ${v}.`));
    case 'exam-time-steps':
      if (index === 0) return story(`${D} seconds`, `${D} seconds to run.`, `${d} s`, `One step takes ${d} seconds.`, 'How many steps', 'The number of steps.', (v) => `It takes ${v} steps.`);
      return later('100 times', 'Tap how many times longer.', '100 times as long needs 100 times the steps.', 'the number of steps', 'The steps in the longer run.', times(100, (v) => `It takes ${v} steps.`));
    case 'exam-tiles': {
      if (index === 0) return story(`${D} m`, `The wall is ${D} m long.`, `${d} m`, `One tile is ${d} m wide.`, 'How many tiles', 'The number of tiles.', (v) => `${v} tiles fit.`);
      const body = money();
      return later(`KSh ${price}`, 'Tap the price of one tile.', `One tile costs KSh ${price}.`, 'the total cost', 'The money for all the tiles.', { ...body, sub: `The tiles cost KSh ${K * price}.` });
    }
    default: return null;
  }
}

function build({ template, params, part, index, text }) {
  return make(template.id.split('/t-')[1], params, part, index, text);
}

const example = make('easy-work-out', { B: 4, pb: 1, K: 6, pq: 0 }, { answer: '6', distractors: [] }, 0, 'Work out 2.4 ÷ 0.4.');

export default {
  nodeId: 'DEC-7.05',
  steps: ['Count the places', 'Move the points', 'Divide', 'Check the size'],
  example,
  build,
};
