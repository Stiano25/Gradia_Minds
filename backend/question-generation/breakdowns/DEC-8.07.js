// "Show me" for DEC-8.07: several operations on decimals. Brackets, then × and ÷, then + and −, round last.
import { dec, trim, mark, asks, key, check, work, mineFor, finish } from './lib.js';
import { wholeProduct } from './DEC-7.02.js';
import { roundScreens, NOTES as ROUND } from './DEC-8.04.js';

// Every value is kept in thousandths, as the template does.
const show = (v) => trim(dec(v, 3));
const q = (v) => { const [w, d = ''] = show(v).split('.'); return { n: Number(w + d), p: d.length }; };
const NOTES = {
  1: 'Do times and divide before plus and take away.',
  2: 'Check where the point goes.',
  3: 'Check the point and the rounding.',
  4: 'Take the second from the first, not the other way.',
};

// a × b: without the points, then put the point back.
function times(a, b, step, served, ins = 'Multiply these first.') {
  const x = q(a), y = q(b);
  const prod = x.n * y.n, P = x.p + y.p;
  const res = (a * b) / 1000;
  const mine = step === undefined ? {} : mineFor(served, { 2: NOTES[2], 3: NOTES[3] });
  if (!P) return [work(ins, { lines: wholeProduct(x.n, y.n) }, 'Whole numbers, so no point to worry about.', { step, ...mine })];
  const unit = (k) => dec(1, k);
  const points = [x, y].map((v, i) => (v.p ? `${show([a, b][i])} = ${v.n} × ${unit(v.p)}` : null)).filter(Boolean);
  const units = x.p && y.p ? [`${unit(x.p)} × ${unit(y.p)} = ${unit(P)}`] : [];
  const raw = dec(prod, P);
  return [
    work(ins, { lines: points }, 'Read each decimal as a whole number of small parts.', { step }),
    work('Multiply the whole numbers.', { lines: wholeProduct(x.n, y.n) }, 'Still to do: put the point back.', { step }),
    work('Put the point back.', { lines: [...units, `${prod} × ${unit(P)} = ${raw === show(res) ? show(res) : `${raw} = ${show(res)}`}`] }, 'Count the places in both numbers together.', { step, ...mine }),
  ];
}

// a ÷ b, b having one place and the answer a whole number.
function divide(a, b, step, served) {
  const A = (a * 10) / 1000, B = (b * 10) / 1000, ans = A / B;
  return [
    work('Count both numbers in tenths.', { lines: [`${show(a)} = ${A} × 0.1`, `${show(b)} = ${B} × 0.1`] }, `So this is ${A} shared by ${B}.`, { step }),
    work('Now divide.', { lines: [`${B} × ${ans} = ${A}`, `${show(a)} ÷ ${show(b)} = ${ans}`] }, `${ans} lots of ${B} make ${A}.`, { step, ...mineFor(served, { 2: NOTES[2] }) }),
  ];
}

const join = (x, op, y, step, served, ins, after, extra = {}) => work(ins, { lines: [`${show(x)} ${op} ${show(y)} = ${extra.final ? `[${extra.final}]` : show(op === '+' ? x + y : x - y)}`] }, after, { step, ...mineFor(served, { 1: NOTES[1], 4: NOTES[4], ...(op === '−' && { 5: `Take ${show(y)} away. Don't add it.` }) }) });
const first = (right, wrong, rule, step, served) => [
  work('There is an order to follow.', { lines: right.includes('brackets')
    ? ['first: brackets', 'next: times and divide', 'last: plus and take away']
    : ['first: times and divide', 'last: plus and take away'] }, rule, { step }),
  check('What do we work out first?', [right, wrong], right, `${right}. It comes first in the order.`, 'Look at the list of the order.', { step, ...mineFor(served, { 1: NOTES[1] }) }),
];

function make(id, p, part, index, text) {
  const out = ({ marks, s, line, sub, shown = text, short }) => finish({ part, shown, marks, s, lines: [line], sub: sub ?? `The answer is ${part.answer}.`, short });
  // What to tap: a sum is "part of the sum"; in a story it is money, a count, an amount or a time.
  const what = (t) => (/note$/.test(t) ? 'Tap the note paid with.' : /^KSh/.test(t) ? 'Tap a price.' : /(pencils|mangoes|oranges|tomatoes|onions)$/.test(t) ? 'Tap how many are bought.'
    : /kg$/.test(t) ? 'Tap how much rice.' : /litres$/.test(t) ? 'Tap the water in one minute.' : /^one /.test(t) ? 'Tap the time asked about.' : 'Tap the part of the sum.');
  const nth = { a: 'Tap the first part of the sum.', b: 'Tap the second part of the sum.' };
  const n = (k, t, say, extra = {}) => mark(k, t, k === 'a' ? 'g' : 'y', what(t) === 'Tap the part of the sum.' ? nth[k] : what(t), say, extra);
  // The whole sum is in the question: tap it in two pieces.
  const sum = (a, b, s, line, short) => out({ marks: [n('a', a, 'This is the first part.'), n('b', b, 'And this part.', { after: a })], s, line, short: short ?? ['Work out ', key('a', a, 'g'), ' ', key('b', b, 'y'), '.'] });
  const addProduct = (a, sign, b, c, extra = {}) => {
    const prod = (b * c) / 1000;
    const res = a + sign * prod;
    const product = `${show(b)} × ${show(c)}`;
    const op = sign > 0 ? '+' : '−';
    return { res, prod, s: [
      ...first(product, `${show(a)} ${op} ${show(b)}`, 'Times comes before plus and take away.', 1, part),
      ...times(b, c, 1, part),
      join(a, op, prod, 2, part, sign > 0 ? 'Now add.' : 'Now take away.', sign > 0 ? 'Plus is done last.' : 'Take the product from the first number.', { final: show(res), ...extra }),
    ], line: `${show(a)} ${op} ${show(prod)} = [${show(res)}]`, product };
  };
  const twoProducts = (p1, n1, p2, n2, names) => {
    const x = (p1 * n1) / 1000, y = (p2 * n2) / 1000;
    return { x, y, res: x + y, s: [
      work('Find the cost of each kind first.', { lines: [`${show(n1)} × ${show(p1)}`, `${show(n2)} × ${show(p2)}`] }, `${names[0]} and ${names[1]} are worked out apart.`, { step: 1 }),
      work(`Cost of the ${names[0].toLowerCase()}.`, { lines: wholeProduct(n1 / 1000, p1 / 1000) }, `Each one costs ${show(p1)} shillings.`, { step: 1 }),
      work(`Cost of the ${names[1].toLowerCase()}.`, { lines: wholeProduct(n2 / 1000, p2 / 1000) }, `Each one costs ${show(p2)} shillings.`, { step: 1 }),
      join(x, '+', y, 2, part, 'Add the two costs.', 'That is the money for everything.', { final: show(x + y) }),
    ], line: `${show(x)} + ${show(y)} = [${show(x + y)}]` };
  };
  const story = (stem, parts, body, asked, asksFor, sub, short) => out({ marks: [...parts, asks(asked, asksFor)], s: body.s, line: body.line, sub, short });
  const later = (value, marks, s, line, sub, short) => out({
    shown: `${text} The answer to (a) is ${value}.`,
    marks: [...marks, mark('v', value, 'g', 'Tap the answer to (a).', `Start from ${value}.`, { after: 'The answer to (a) is ' })],
    s, line, sub, short,
  });
  const rounding = (v, sf, lead) => {
    const value = show(v);
    const [w, d = ''] = value.split('.');
    const x = { n: Number(w + d), p: d.length };
    const k = sf - 1 - Math.floor(Math.log10(v / 1000));
    return roundScreens(x, k, part, { shown: part.answer, notes: ROUND, lead, on: { keep: 3, look: 3, up: 3, write: 3 } });
  };
  switch (id) {
    case 'e-plus-times': case 'e-minus-times': {
      const sign = id === 'e-plus-times' ? 1 : -1;
      const b = addProduct(p.a, sign, p.b, p.c);
      return sum(show(p.a), b.product.replace('×', 'x'), b.s, b.line, ['Work out ', key('a', show(p.a), 'g'), sign > 0 ? ' + ' : ' − ', key('b', b.product.replace('×', 'x'), 'y'), '.']);
    }
    case 'e-bracket': {
      const inner = p.b - p.c;
      const bracket = `(${show(p.b)} − ${show(p.c)})`;
      const res = (p.a * inner) / 1000;
      return sum(show(p.a), bracket, [
        ...first('The part inside the brackets', 'The part outside the brackets', 'Brackets are always done first.', 0, part),
        join(p.b, '−', p.c, 0, part, 'Work out the brackets.', 'The brackets are now one number.'),
        ...times(p.a, inner, 1, part, 'Now multiply.'),
      ], `${show(p.a)} × ${show(inner)} = [${show(res)}]`, ['Work out ', key('a', show(p.a), 'g'), ' x ', key('b', bracket, 'y'), '.']);
    }
    case 's-bracket-div': {
      const total = p.a + p.b;
      const res = (total * 1000) / p.c;
      const bracket = `(${show(p.a)} + ${show(p.b)})`;
      return sum(bracket, show(p.c), [
        ...first('The part inside the brackets', 'The part outside the brackets', 'Brackets are always done first.', 0, part),
        join(p.a, '+', p.b, 0, part, 'Work out the brackets.', 'The brackets are now one number.'),
        ...divide(total, p.c, 1, part),
      ], `${show(total)} ÷ ${show(p.c)} = [${show(res)}]`, ['Work out ', key('a', bracket, 'g'), ' ÷ ', key('b', show(p.c), 'y'), '.']);
    }
    case 's-div-product': {
      const quot = (p.a * 1000) / p.b;
      const prod = (p.c * p.e) / 1000;
      const res = quot - prod;
      const a = `${show(p.a)} ÷ ${show(p.b)}`, b = `${show(p.c)} x ${show(p.e)}`;
      return sum(a, b, [
        ...first(a, `${show(p.b)} − ${show(p.c)}`, 'Divide and times come before take away.', 1, part),
        ...divide(p.a, p.b, 1, part),
        ...times(p.c, p.e, 1, part, 'Then the times part.'),
        join(quot, '−', prod, 2, part, 'Now take away.', 'Take away is done last.', { final: show(res) }),
      ], `${show(quot)} − ${show(prod)} = [${show(res)}]`, ['Work out ', key('a', a, 'g'), ' − ', key('b', b, 'y'), '.']);
    }
    case 's-times-string': {
      const ab = (p.a * p.b) / 1000;
      const res = (ab * p.c) / 1000;
      const a = `${show(p.a)} x ${show(p.b)}`;
      return sum(a, show(p.c), [
        work('Only times signs, so go left to right.', { lines: [`${show(p.a)} × ${show(p.b)}`] }, 'Start with the first two.', { step: 1 }),
        ...times(p.a, p.b, 1, part, 'Multiply the first two.'),
        ...times(ab, p.c, 1, part, 'Multiply by the last one.'),
      ], `${show(ab)} × ${show(p.c)} = [${show(res)}]`, ['Work out ', key('a', a, 'g'), ' x ', key('b', show(p.c), 'y'), '.']);
    }
    case 's-round-sf': {
      const prod = (p.a * p.b) / 1000;
      const exact = prod - p.c;
      const a = `${show(p.a)} x ${show(p.b)}`;
      const body = rounding(exact, 3, [
        ...first(`${show(p.a)} × ${show(p.b)}`, `${show(p.b)} − ${show(p.c)}`, 'Times comes before take away.', 1, part),
        ...times(p.a, p.b, 1, part),
        join(prod, '−', p.c, 2, part, 'Now take away. Do not round yet.', 'Keep every digit until the end.'),
      ]);
      return out({
        marks: [n('a', a, 'This is the first part.'), n('b', show(p.c), 'This is taken away.', { after: a }), mark('how', '3 significant figures', 'u', 'Tap how to write the answer.', 'Round at the very end.')],
        s: body.s, line: body.line, short: ['Work out ', key('a', a, 'g'), ' − ', key('b', show(p.c), 'y'), ' to ', key('how', '3 significant figures', 'u'), '.'],
      });
    }
    case 'e-change-note': {
      const b = addProduct(p.a, -1, p.b, p.c);
      return story(null, [n('a', `KSh ${show(p.b)}`, `One pencil costs KSh ${show(p.b)}.`), n('c', `${show(p.c)} pencils`, `She buys ${show(p.c)} pencils.`), n('b', `KSh ${show(p.a)} note`, 'This is what she pays with.')], b,
        'How much change', 'The money she gets back.', `She gets KSh ${part.answer} change.`, [key('c', `${show(p.c)} pencils`, 'y'), ' at ', key('a', `KSh ${show(p.b)}`, 'g'), ', paid with ', key('b', `KSh ${show(p.a)} note`, 'y'), '. Change?']);
    }
    case 's-market': {
      const b = twoProducts(p.p1, p.n1, p.p2, p.n2, ['Mangoes', 'Oranges']);
      const m = `${show(p.n1)} mangoes`, o = `${show(p.n2)} oranges`;
      return story(null, [n('a', `KSh ${show(p.p1)}`, 'The price of one mango.'), n('b', `KSh ${show(p.p2)}`, 'The price of one orange.'), n('c', m, 'How many mangoes.'), n('d', o, 'How many oranges.')], b,
        'how much she spends altogether', 'All the money together.', `She spends KSh ${part.answer}.`, [key('c', m, 'y'), ' and ', key('d', o, 'y'), '. How much altogether?']);
    }
    case 'x-market': {
      const b = twoProducts(p.p1, p.n1, p.p2, p.n2, ['Tomatoes', 'Onions']);
      if (index === 0) {
        const t = `${show(p.n1)} tomatoes`, o = `${show(p.n2)} onions`;
        return story(null, [n('a', `KSh ${show(p.p1)}`, 'The price of one tomato.'), n('b', `KSh ${show(p.p2)}`, 'The price of one onion.'), n('c', t, 'How many tomatoes.'), n('d', o, 'How many onions.')], b,
          'the total cost', 'All the money together.', `The total is KSh ${part.answer}.`, [key('c', t, 'y'), ' and ', key('d', o, 'y'), '. Total cost?']);
      }
      const note = 500000;
      return later(show(b.res), [n('b', 'KSh 500 note', 'This is what he pays with.'), asks('How much change', 'The money he gets back.')], [
        join(note, '−', b.res, 2, part, 'Take the cost from the note.', 'The rest is his change.', { final: part.answer }),
      ], `500 − ${show(b.res)} = [${part.answer}]`, `He gets KSh ${part.answer} change.`, ['Change from ', key('b', 'KSh 500 note', 'y'), ' for a cost of ', key('v', show(b.res), 'g'), '.']);
    }
    case 'x-rice': {
      const cost = (p.m * p.p) / 1000;
      const change = 100000 - cost;
      if (index === 0) {
        return story(null, [n('a', `KSh ${show(p.p)}`, 'The price of one kilogram.'), n('b', `${show(p.m)} kg`, 'How much rice.')],
          { s: times(p.p, p.m, 1, part, 'Price times kilograms.'), line: `${show(p.p)} × ${show(p.m)} = [${show(cost)}]` }, 'the cost of the rice', 'The money for the rice.', `The rice costs KSh ${part.answer}.`, [key('b', `${show(p.m)} kg`, 'y'), ' at ', key('a', `KSh ${show(p.p)}`, 'y'), ' per kg. Cost?']);
      }
      if (index === 1) {
        return later(show(cost), [n('b', 'KSh 100 note', 'This is what she pays with.'), asks('her change', 'The money she gets back.')], [
          join(100000, '−', cost, 2, part, 'Take the cost from the note.', 'The rest is her change.', { final: part.answer }),
        ], `100 − ${show(cost)} = [${part.answer}]`, `Her change is KSh ${part.answer}.`, ['Change from ', key('b', 'KSh 100 note', 'y'), ' for a cost of ', key('v', show(cost), 'g'), '.']);
      }
      const body = rounding(change, 1, [
        work('(b): her change from a KSh 100 note.', { lines: [`100 − ${show(cost)} = ${show(change)}`, `check: 100 − ${show(change)} = ${show(cost)}`] }, 'The note take away the cost. Taking the change away gives the cost.', { step: 2 }),
      ]);
      return later(show(cost), [mark('how', '1 significant figure', 'u', 'Tap how to write the answer.', 'Keep one figure.')], body.s, body.line, `Her change is about KSh ${part.answer}.`, ['(b) was her change from KSh 100. Round it to ', key('how', '1 significant figure', 'u'), '.']);
    }
    case 'x-tap': {
      const hour = p.v * 60;
      const ones = (k, extra) => [...Array(k).fill('10'), ...Array(extra).fill('1')].join(' + ');
      if (index === 0) {
        const b = { s: [check('How many minutes are in one hour?', ['10', '60', '100'], '60', 'Yes. One hour is 60 minutes.', 'Think of the long hand going right round a clock.', { is: ones(6, 0) }), ...times(p.v, 60000, 1, part, 'Water each minute times the minutes.')], line: `${show(p.v)} × 60 = [${show(hour)}]` };
        return story(null, [n('a', `${show(p.v)} litres`, 'The water in one minute.'), n('b', 'one hour', 'Change the hour into minutes.')], b, 'How much water drips away', 'All the water in that time.', `${part.answer} litres drip away.`, [key('a', `${show(p.v)} litres`, 'g'), ' each minute. How much in ', key('b', 'one hour', 'y'), '?']);
      }
      return later(show(hour), [n('b', 'one day', 'Change the day into hours.'), asks('how much water drips away', 'All the water in a day.')], [
        check('How many hours are in one day?', ['1', '10', '24'], '24', 'Yes. One day is 24 hours.', 'A day is a full day and night.', { is: ones(2, 4) }),
        ...times(hour, 24000, 1, part, 'Water each hour times the hours.'),
      ], `${show(hour)} × 24 = [${part.answer}]`, `${part.answer} litres drip away in one day.`, [key('v', show(hour), 'g'), ' litres each hour. How much in ', key('b', 'one day', 'y'), '?']);
    }
    case 'x-round': {
      const prod = (p.a * p.b) / 1000;
      const exact = prod - p.c;
      if (index === 0) {
        const a = `${show(p.a)} x ${show(p.b)}`;
        return sum(a, show(p.c), [
          ...first(`${show(p.a)} × ${show(p.b)}`, `${show(p.b)} − ${show(p.c)}`, 'Times comes before take away.', 1, part),
          ...times(p.a, p.b, 1, part),
          join(prod, '−', p.c, 2, part, 'Now take away.', 'Take away is done last.', { final: part.answer }),
        ], `${show(prod)} − ${show(p.c)} = [${part.answer}]`, ['Work out ', key('a', a, 'g'), ' − ', key('b', show(p.c), 'y'), '.']);
      }
      const body = rounding(exact, 3);
      return later(show(exact), [mark('how', '3 significant figures', 'u', 'Tap how to write the answer.', 'Keep three figures.')], body.s, body.line, `The answer is ${part.answer}.`, ['Round ', key('v', show(exact), 'g'), ' to ', key('how', '3 significant figures', 'u'), '.']);
    }
    default: return null;
  }
}

function build({ template, params, part, index, text }) {
  return make(template.id.split('/').at(-1), params, part, index, text);
}

const example = make('e-plus-times', { a: 1500, b: 2400, c: 2000 }, { answer: '6.3', distractors: [] }, 0, 'Work out 1.5 + 2.4 x 2.');

export default {
  nodeId: 'DEC-8.07',
  steps: ['Brackets first', 'Times and divide', 'Plus and take away', 'Round at the end'],
  example,
  build,
};
