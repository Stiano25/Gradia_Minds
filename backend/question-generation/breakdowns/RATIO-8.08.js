// "Show me" for RATIO-8.08: write the known pair, find the value of one, then scale to what is asked.
import { num, segment, tap, check, work, mineFor, arrange, key, shorten } from './lib.js';

// kind: 'more' (the value of n2), 'many' (how many for pay), 'one' (the value of one).
// many/one: the counted thing; val(n): the other amount with its unit; n1T/c1T: the words in the question.
function walk({ text, kind, n1, unit, n2, pay, many, one, val, n1T, c1T, asked, brief, askSay, ans, served }) {
  const c1 = n1 * unit;
  const count = kind === 'many' ? pay / unit : null;
  const pair = `${num(n1)} ${n1 === 1 ? one : many} ↔ ${val(c1)}`;
  const seg = segment(text, [{ k: 'n1', t: n1T, m: 'y' }, { k: 'c1', t: c1T, m: 'g' }, { k: 'asked', t: asked, m: 'u', last: true }]);
  const taps = {
    n1: tap('n1', `Tap the number of ${many} you know.`, `${n1T}: keep it with its own amount.`),
    c1: tap('c1', text.indexOf(c1T) < text.indexOf(n1T) ? 'Tap the first amount you know.' : 'Tap the other amount you know.', `${c1T} goes with ${num(n1)} ${many}.`),
    asked: tap('asked', 'Tap what the question asks for.', askSay, { dim: 1 }),
  };
  const s = [
    ...seg.filter((x) => typeof x !== 'string').map((x) => taps[x.k]),
    check(`More ${many}: what happens to the rest?`, ['It goes up too', 'It goes down'], 'It goes up too',
      'Yes. They grow together. This is direct proportion.', `More ${many} cannot mean less here.`),
    check('Which pair do you know?', [pair, `1 ${one} ↔ ${val(c1)}`], pair, `Yes: ${pair}.`, `${val(c1)} goes with all ${num(n1)} ${many}.`, { step: 0, only: 1 }),
    work('Write the pair you know.', { lines: [pair] }, 'Keep each number with its own name.',
      { step: 0, ...mineFor(served, { 1: `Match them up: ${val(c1)} goes with ${num(n1)} ${many}.` }) }),
    check(`What is ${num(c1)} ÷ ${num(n1)}?`, [num(unit), num(unit * 10), num(c1 - n1)], num(unit), `${num(unit)}, so one ${one} goes with ${val(unit)}.`,
      `Share ${val(c1)} equally among ${num(n1)} ${many}.`, { step: 1, only: 1, is: `${c1} ÷ ${n1}` }),
  ];
  const first = { lines: [`${num(c1)} ÷ ${num(n1)} = ${kind === 'one' ? `[${num(unit)}]` : `*${num(unit)}*`}`] };
  s.push(work(`Find the value for one ${one}.`, first, `One ${one} goes with ${val(unit)}.`,
    { step: 1, ...(kind === 'one' ? { ans } : {}), ...mineFor(served, {
      4: kind === 'one' ? 'Share the amount out. Do not multiply it.' : 'Find the value of one first. Then scale that.',
      3: kind === 'one' ? 'Taking away does not find one. Divide.' : undefined,
    }) }));
  let lines, sub;
  if (kind === 'more') {
    const out = unit * n2;
    s.push(check(`What is ${num(n2)} × ${num(unit)}?`, [num(out), num(c1 * n2), num(c1 + (n2 - n1))], num(out), `${num(out)}: ${num(n2)} lots of ${num(unit)}.`,
      `You need ${num(n2)} lots of the value for one.`, { step: 2, only: 1, is: `${n2} × ${unit}` }));
    s.push(work(`Multiply for ${num(n2)} ${many}.`, { lines: [`${num(n2)} × ${num(unit)} = [${num(out)}]`] }, `${num(n2)} ${many} go with ${val(out)}.`,
      { step: 2, ans, ...mineFor(served, {
        2: `That is for one ${one}. Multiply by ${num(n2)} too.`,
        3: 'Adding the difference does not scale it. Use one first.',
      }) }));
    s.push(work('Check it makes sense.', { lines: [`${num(n1)} ${many} → ${num(n2)} ${many}`] }, `More ${many}, so the answer is bigger than before.`, { step: 3 }));
    lines = [`${num(c1)} ÷ ${num(n1)} = ${num(unit)}`, `${num(n2)} × ${num(unit)} = [${num(out)}]`];
    sub = `${num(n2)} ${many}: ${val(out)}.`;
  } else if (kind === 'many') {
    s.push(check(`How many lots of ${num(unit)} are in ${num(pay)}?`, [num(count), num(pay - c1), num(count + n1)], num(count), `${num(count)} lots fit.`,
      `Divide ${num(pay)} by the value of one.`, { step: 2, only: 1, is: `${pay} ÷ ${unit}` }));
    s.push(work(`Count how many ${many} fit.`, { lines: [`${num(pay)} ÷ ${num(unit)} = [${num(count)}]`] }, `Each ${one} takes ${val(unit)}.`,
      { step: 2, ans, ...mineFor(served, {
        1: `Divide by ${num(unit)}, the value of one ${one}.`,
        2: 'That is for just one. The question asks how many.',
        3: 'Taking away does not count them. Divide by one.',
        4: `That is the amount you already knew. Use ${num(pay)}.`,
      }) }));
    s.push(work('Check it makes sense.', { lines: [`${num(count)} × ${num(unit)} = ${num(pay)}`] }, `It builds back to ${val(pay)}.`, { step: 3 }));
    lines = [`${num(c1)} ÷ ${num(n1)} = ${num(unit)}`, `${num(pay)} ÷ ${num(unit)} = [${num(count)}]`];
    sub = `That is ${num(count)} ${many}.`;
  } else {
    s.push(work('Check it makes sense.', { lines: [`${num(n1)} × ${num(unit)} = ${num(c1)}`] }, `${num(n1)} ${many} build back to ${val(c1)}.`, { step: 3 }));
    lines = [`${num(c1)} ÷ ${num(n1)} = ${num(unit)}`];
    sub = `One ${one}: ${val(unit)}.`;
  }
  return {
    text: seg,
    ...shorten(seg, [key('n1', n1T, 'y'), ' ↔ ', key('c1', c1T, 'g'), '. ', key('asked', brief, 'u'), '?']),
    s,
    done: { draw: { lines }, sub },
    ans,
  };
}

const ksh = (n) => `KSh ${num(n)}`;
const u = (name) => (n) => `${num(n)} ${name}`;
const LAB = {
  book: { many: 'books', one: 'book', val: ksh },
  kg: { many: 'kg', one: 'kg', val: ksh },
  orange: { many: 'oranges', one: 'orange', val: ksh },
  pen: { many: 'pens', one: 'pen', val: ksh },
  bus: { many: 'hours', one: 'hour', val: u('km') },
  cloth: { many: 'metres', one: 'metre', val: ksh },
  machine: { many: 'minutes', one: 'minute', val: u('packets') },
  car: { many: 'litres', one: 'litre', val: u('km') },
  bar: { many: 'metres', one: 'metre', val: u('kg') },
  pump: { many: 'minutes', one: 'minute', val: u('litres') },
  farm: { many: 'acres', one: 'acre', val: u('bags') },
};

function make(id, p, served, index, text) {
  const { n1, unit, n2, pay } = p;
  const c1 = n1 * unit;
  const money = `KSh ${num(c1)}`;
  const run = (lab, kind, o) => walk({ text, served, ans: served.answer, kind, n1, unit, n2, pay, ...LAB[lab], c1T: money, ...o });
  const more = (lab, asked, brief, o = {}) => run(lab, 'more', { asked, brief, askSay: `The amount that goes with ${num(n2)} ${LAB[lab].many}.`, ...o });
  const many = (lab, asked, brief, o = {}) => run(lab, 'many', { asked, brief, askSay: `How many ${LAB[lab].many} go with ${LAB[lab].val(pay)}.`, ...o });
  const one = (lab, asked, brief, o = {}) => run(lab, 'one', { asked, brief, askSay: `The amount for just one ${LAB[lab].one}.`, ...o });
  const exam = (lab, o, a, b, c) => [() => one(lab, ...a, o), () => more(lab, ...b, o), () => many(lab, ...c, o)][index]();
  switch (id) {
    case 't-easy-books': return more('book', `cost of ${n2} books`, `The cost of ${n2} books`, { n1T: `${n1} exercise books` });
    case 't-easy-sugar': return more('kg', `How much do ${n2} kg cost`, `The cost of ${n2} kg`, { n1T: `${n1} kg` });
    case 't-easy-oranges': return many('orange', `How many oranges can you buy with KSh ${num(pay)}`, `Oranges for KSh ${num(pay)}`, { n1T: `${n1} oranges` });
    case 't-easy-bus': return more('bus', `How far does it travel in ${n2} hours`, `Distance in ${n2} hours`, { n1T: `${n1} hours`, c1T: `${c1} km` });
    case 't-std-cloth': return more('cloth', `cost of ${n2} m`, `The cost of ${n2} m`, { n1T: `${n1} m` });
    case 't-std-machine': return more('machine', `How many packets does it pack in ${n2} minutes`, `Packets in ${n2} minutes`, { n1T: `${n1} minutes`, c1T: `${c1} packets` });
    case 't-std-fuel': return more('car', `How far does it travel on ${n2} litres`, `Distance on ${n2} litres`, { n1T: `${n1} litres`, c1T: `${c1} km` });
    case 't-std-pens': return many('pen', `How many pens can be bought with KSh ${num(pay)}`, `Pens for KSh ${num(pay)}`, { n1T: `${n1} pens` });
    case 't-std-bar': return more('bar', `mass of a bar of the same metal that is ${n2} m long`, `The mass of ${n2} m`, { n1T: `${n1} m`, c1T: `${c1} kg` });
    case 't-exam-pump': return exam('pump', { n1T: `${n1} minutes`, c1T: `${c1} litres` },
      ['deliver in one minute', 'Litres in one minute'], [`deliver in ${n2} minutes`, `Litres in ${n2} minutes`], [`How long does it take to deliver ${num(pay)} litres`, `Minutes for ${num(pay)} litres`]);
    case 't-exam-farm': return exam('farm', { n1T: `${n1} acres`, c1T: `${c1} bags` },
      ['bags does one acre give', 'Bags from one acre'], [`bags will ${n2} acres give`, `Bags from ${n2} acres`], [`How many acres are needed to get ${num(pay)} bags`, `Acres for ${num(pay)} bags`]);
    case 't-exam-sugar': return exam('kg', { n1T: `${n1} kg`, c1T: money },
      ['cost of one kilogram', 'The cost of one kg'], [`cost of ${n2} kg`, `The cost of ${n2} kg`], [`How many kilograms can a customer buy with KSh ${num(pay)}`, `Kilograms for KSh ${num(pay)}`]);
    case 't-exam-matatu': return exam('car', { n1T: `${n1} litres`, c1T: `${c1} km` },
      ['travel on one litre', 'Distance on one litre'], [`travel on ${n2} litres`, `Distance on ${n2} litres`], [`How many litres does it use to travel ${num(pay)} km`, `Litres for ${num(pay)} km`]);
    default: throw new Error(`no recipe for ${id}`);
  }
}

function build({ template, params, part, index, text }) {
  return arrange(make(template.id.split('/')[1], params, part, index, text), part.id);
}

const example = arrange(make('t-easy-sugar', { n1: 3, unit: 120, n2: 5 }, { answer: '600', distractors: [] }, 0,
  'Imagine 3 kg of sugar cost KSh 360. How much do 5 kg cost?'), 'RATIO-8.08 example');

export default {
  nodeId: 'RATIO-8.08',
  steps: ['Write the pair you know', 'Divide to find one', 'Multiply or divide to scale', 'Check it makes sense'],
  example,
  build,
};
