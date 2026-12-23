// "Show me" for RATIO-8.01: same unit, biggest number that divides all, divide each, check nothing else divides.
import { num, gcd, segment, tap, check, work, mineFor, arrange, key, shorten } from './lib.js';

const andList = (xs) => (xs.length < 3 ? xs.join(' and ') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);
const gcdAll = (xs) => xs.reduce((g, x) => gcd(g, x), 0);
const prime = (n) => { for (let p = 2; p < n; p++) if (n % p === 0) return p; return n; };

// amounts: [{ t: words in the question, v: the number there, unit, name, by: multiplier to the small unit }]
// `order`: the amounts in the order the answer wants them.
function walk({ text, amounts, order, asked, small, served, brief }) {
  const to = order.map((i) => amounts[i]);
  const ns = to.map((a) => a.v * (a.by ?? 1));
  const g = gcdAll(ns);
  const out = ns.map((n) => n / g);
  const names = to.map((a) => a.name);
  const word = names.every(Boolean);
  const convert = amounts.filter((a) => a.by);
  const ratio = out.map(num).join(' : ');
  const before = ns.map(num).join(' : ');
  const nsAll = andList(ns.map(num));

  const marks = word
    ? [
        ...amounts.map((a, i) => ({ k: `q${i}`, t: a.t, m: i === 1 ? 'y' : 'g', after: amounts.slice(0, i).map((x) => x.t) })),
        { k: 'asked', t: asked, m: 'u', last: true },
      ]
    : [{ k: 'q0', t: amounts.map((a) => a.t).join(' : '), m: 'y' }, { k: 'asked', t: asked, m: 'u' }];
  const seg = segment(text, marks);

  const s = [];
  if (word) {
    amounts.forEach((a, i) => s.push(tap(`q${i}`, ['Tap the first amount.', 'Tap the next amount.', 'Tap the last amount.'][i],
      `${a.t} is the amount of ${a.name}.`)));
    s.push(tap('asked', 'Tap what the question asks for.', `The order is ${names.join(', then ')}.`, { dim: 1 }));
  } else {
    s.push(tap('q0', 'Tap the ratio.', `It compares ${andList(ns.map(num))}, in that order.`));
    s.push(tap('asked', 'Tap what the question asks for.', 'Smaller numbers that still compare the same way.', { dim: 1 }));
  }
  s.push(check('What stays the same in simplest form?', ['The same comparison, with smaller numbers', 'The same numbers, in a new order', 'The same gap between the numbers'],
    'The same comparison, with smaller numbers', 'Yes. Every part shrinks by the same number of times.', 'The numbers shrink, but they must still compare the same way.'));

  // Step 1: one unit for everything.
  if (convert.length) {
    const c = convert[0];
    const f = c.by;
    const [opts, is] = f === 1000 ? [['10', '100', '1,000'], '10 × 100'] : f === 100 ? [['10', '100', '1000'], '10 × 10'] : f === 60 ? [['6', '10', '60', '100'], '6 × 10'] : [['10', '100', '1000'], '1000 ÷ 100'];
    s.push(check(`How many ${small} make 1 ${c.unitOne}?`, opts, num(f), `${num(f)} ${small} make 1 ${c.unitOne}.`,
      `Think of one ${c.unitOne} cut into ${small}.`, { step: 0, is }));
    s.push(work(`Write every amount in ${small}.`,
      { lines: [...convert.map((a) => `${a.v} × ${num(a.by)} = *${num(a.v * a.by)}* ${small}`)] },
      `Now every amount is in ${small}, so they can be compared.`,
      { step: 0, ...mineFor(served, { 1: `The units were mixed. Change ${c.t} into ${small} first.`, 2: `Check the change: 1 ${c.unitOne} is ${num(f)} ${small}.` }) }));
  }

  // Step 2: the biggest number that divides all of them.
  const p = prime(g);
  const options = g === p ? ['1', num(g)] : [...new Set([p === g / p ? '1' : num(p), num(g / p), num(g)])];
  const is = g === p ? `${num(g)} × 1` : `${num(p)} × ${num(g / p)}`;
  s.push(check('Which is the biggest that divides them all?', options, num(g),
    `${num(g)} is the biggest. This is called the GCD.`, `More than one of these divides ${ns.length === 2 ? 'both' : 'all three'}. Take the biggest.`,
    { step: 1, is }));
  s.push(work('Use the biggest one: the GCD.', { lines: [`The GCD is *${num(g)}*`] },
    `GCD means the biggest number that divides ${nsAll} exactly.`,
    { step: 1, ...mineFor(served, { 3: 'That number divides them, but a bigger one does too.' }) }));

  // Step 3: divide every number, keeping the order.
  const big = ns.indexOf(Math.max(...ns));
  const q = out[big];
  s.push(check(`What is ${num(ns[big])} ÷ ${num(g)}?`, [num(q), num(q * 10), num(q + 1)], num(q),
    `${num(q)}, because ${num(q)} lots of ${num(g)} make ${num(ns[big])}.`, `Ask how many lots of ${num(g)} fit into ${num(ns[big])}.`,
    { step: 2, only: 1, is: `${num(ns[big])} ÷ ${num(g)}` }));
  s.push(work('Divide each number by the GCD.',
    { lines: ns.map((n, i) => `${word ? `${names[i]}: ` : ''}${num(n)} ÷ ${num(g)} = *${num(out[i])}*`) },
    'Dividing every number by the same amount keeps the comparison.',
    { step: 2, ...mineFor(served, { 5: word ? `Keep the order asked: ${names.join(', then ')}.` : 'Keep the numbers in the order they were written.' }) }));

  // Step 4: nothing bigger than 1 is left, then write it.
  const list = andList(out.map(num));
  s.push(check(`Can ${list} be divided again?`, ['No, only 1 divides them all', 'Yes, 2 divides them all'], 'No, only 1 divides them all',
    'Right. This is the simplest form.', 'Try 2: it does not divide every one of them.', { step: 3 }));
  s.push(work('Write the numbers in order.', { lines: [word ? `${names.join(', then ')}` : `${before}, then divide by ${num(g)}`] },
    'Only 1 divides them all, so this is finished.',
    { step: 3, ans: served.answer, ...mineFor(served, { 4: 'Your numbers could still be divided. Use the biggest divisor.' }) }));

  const short = word
    ? [...amounts.flatMap((a, i) => [key(`q${i}`, a.t, i === 1 ? 'y' : 'g'), ` ${a.name}, `]), 'as ', key('asked', brief, 'u'), ', simplest form.']
    : null;
  return {
    text: seg,
    ...(short ? shorten(seg, short) : {}),
    s,
    done: {
      draw: { lines: ns.map((n, i) => `${num(n)} ÷ ${num(g)} = ${num(out[i])}`) },
      sub: word ? `${names.join(' to ').replace(/^./, (c) => c.toUpperCase())} is ${ratio}.` : `${before} in simplest form is ${ratio}.`,
    },
    ans: served.answer,
  };
}

const kg = (v, name) => ({ t: `${v} kg`, v, name, by: 1000, unitOne: 'kg' });
const grams = (v, name) => ({ t: `${v} g`, v, name });
const ml = (v, name) => ({ t: `${v} ml`, v, name });
const litres = (v, name) => ({ t: `${v} litres`, v, name, by: 1000, unitOne: 'litre' });
const hours = (v, name) => ({ t: `${v} hours`, v, name, by: 60, unitOne: 'hour' });
const mins = (v, name) => ({ t: `${v} minutes`, v, name });

const PLAIN_ASKED = { 't-easy-pair': 'Simplify', 't-easy-triple': 'simplest form', 't-std-large': 'lowest terms', 't-std-triple-large': 'simplest form' };

function setup(id, p, index) {
  const b = index > 0;
  switch (id) {
    case 't-easy-pair':
    case 't-std-large':
      return { amounts: [p.x * p.g, p.y * p.g].map((v) => ({ t: String(v), v })), asked: PLAIN_ASKED[id] };
    case 't-easy-triple':
    case 't-std-triple-large':
      return { amounts: p.t.map((n) => ({ t: String(n * p.g), v: n * p.g })), asked: PLAIN_ASKED[id] };
    case 't-easy-grams':
      return { amounts: [grams(p.g, 'rice'), kg(p.kg, 'beans')], small: 'g', asked: 'mass of rice to the mass of beans', brief: 'rice to beans' };
    case 't-easy-minutes':
      return { amounts: [mins(p.m, 'homework'), hours(p.h, 'project')], small: 'minutes', asked: 'time on homework to the time on the project', brief: 'homework to project' };
    case 't-std-table':
      return { amounts: [{ t: `${p.cm} cm`, v: p.cm, name: 'length' }, { t: `${p.m} m`, v: p.m, name: 'width', by: 100, unitOne: 'm' }], small: 'cm', asked: 'length to the width', brief: 'length to width' };
    case 't-std-frame':
      return { amounts: [{ t: `${p.mm} mm`, v: p.mm, name: 'height' }, { t: `${p.cm} cm`, v: p.cm, name: 'width', by: 10, unitOne: 'cm' }], small: 'mm', asked: 'height to the width', brief: 'height to width' };
    case 't-std-litres':
      return { amounts: [ml(p.ml, 'squash'), litres(p.l, 'water')], small: 'ml', asked: 'squash to the water', brief: 'squash to water' };
    case 't-exam-jug':
      return { amounts: [litres(p.l, 'juice'), ml(p.ml, 'water')], order: b ? [1, 0] : [0, 1], small: 'ml', asked: b ? 'water : juice' : 'juice : water', brief: b ? 'water : juice' : 'juice : water' };
    case 't-exam-sacks':
      return { amounts: [grams(p.g, 'maize'), kg(p.kg, 'beans')], order: b ? [1, 0] : [0, 1], small: 'g', asked: b ? 'mass of beans to the mass of maize' : 'mass of maize to the mass of beans', brief: b ? 'beans to maize' : 'maize to beans' };
    case 't-exam-hours':
      return { amounts: [mins(p.m, 'cleaning'), hours(p.h, 'windows')], order: b ? [1, 0] : [0, 1], small: 'minutes', asked: b ? 'window time to the cleaning time' : 'cleaning time to the window time', brief: b ? 'windows to cleaning' : 'cleaning to windows' };
    case 't-exam-three':
      return { amounts: [litres(p.l, 'juice'), ml(p.ml, 'water'), ml(p.extra, 'lemon')], order: b ? [2, 1, 0] : [0, 1, 2], small: 'ml', asked: b ? 'lemon : water : juice' : 'juice : water : lemon', brief: b ? 'lemon : water : juice' : 'juice : water : lemon' };
    default:
      throw new Error(`no recipe for ${id}`);
  }
}

function make(id, params, served, index, text) {
  const c = setup(id, params, index);
  // Two amounts written alike would be boxed at the same place.
  return walk({ ...c, order: c.order ?? c.amounts.map((_, i) => i), text, served });
}

function build({ template, params, part, index, text }) {
  return arrange(make(template.id.split('/')[1], params, part, index, text), part.id);
}

const example = arrange(make('t-easy-grams', { g: 800, kg: 3 }, { answer: '4 : 15', distractors: [] }, 0,
  'Imagine Mary buys 800 g of rice and 3 kg of beans. Write the mass of rice to the mass of beans as a ratio in its simplest form.'), 'RATIO-8.01 example');

export default {
  nodeId: 'RATIO-8.01',
  steps: ['Write the amounts in the same unit', 'Find the GCD', 'Divide each number by the GCD', 'Check nothing else divides them'],
  example,
  build,
};
