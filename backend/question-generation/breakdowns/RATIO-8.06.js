// "Show me" for RATIO-8.06: the ratio is new : old, so find one old part and take the new number of them.
import { num, parts, segment, tap, check, work, mineFor, arrange, key, shorten } from './lib.js';

const BEFORE = 'The answer to (a) is';

// amt(n): the amount with its unit. lead: the words the amount's phrase must come after.
function walk({ text, qty, a, b, qtyT, lead, asked, brief, amt, done, served }) {
  const one = qty / b;
  const next = one * a;
  const up = next > qty;
  const colon = `${a} : ${b}`;
  const seg = segment(text, [
    { k: 'qty', t: qtyT, m: 'g', after: lead },
    { k: 'ratio', t: colon, m: 'y' },
    { k: 'asked', t: asked, m: 'u', last: true },
  ]);
  const taps = {
    qty: tap('qty', 'Tap the old amount.', `${qtyT} is what there was before the change.`),
    ratio: tap('ratio', 'Tap the ratio.', `It reads new : old, so ${a} is new and ${b} is old.`),
    asked: tap('asked', 'Tap what the question asks for.', 'The amount after the change.', { dim: 1 }),
  };
  const bars = (cap) => ({ bars: [{ n: a, c: 'g', who: 'New' }, { n: b, c: 'y', who: 'Old' }], ...(cap ? { cap } : {}) });
  const s = [
    ...seg.filter((x) => typeof x !== 'string').map((x) => taps[x.k]),
    check('Which number stands for the old amount?', [String(a), String(b)], String(b), `${b}: the second number is the old one.`, 'The ratio is written new first, then old.',
      { step: 0, only: 1, is: String(b) }),
    work('Read the ratio as new : old.', bars(), `The old amount is ${parts(b)}. The new one is ${parts(a)}.`,
      { step: 0, ...mineFor(served, { 2: 'Do not share it out. This ratio compares new with old.' }) }),
    check('Will the new amount be bigger or smaller?', ['Bigger', 'Smaller'], up ? 'Bigger' : 'Smaller',
      `${up ? 'Bigger' : 'Smaller'}: new has ${parts(a)}, old has ${b}.`, 'Compare the new parts with the old parts.'),
    check('Which fraction do you multiply by?', [`${a}/${b}`, `${b}/${a}`], `${a}/${b}`, `${a}/${b}: new over old.`, 'The new number goes on top, the old below.',
      { step: 1, only: 1, is: `${a} ÷ ${b}` }),
    work('Write new over old.', { lines: [`${a} ÷ ${b} = *${a}/${b}*`] }, 'This fraction is what you multiply by.',
      { step: 1, ...mineFor(served, { 1: 'That fraction is upside down. New goes on top.' }) }),
    check(`What is ${num(qty)} ÷ ${b}?`, [num(one), num(one * 10), num(qty - b)], num(one), `${num(one)}, because ${b} lots of it make ${num(qty)}.`,
      `Share ${num(qty)} into ${b} equal parts.`, { step: 2, only: 1, is: `${qty} ÷ ${b}` }),
    work('Find one old part.', bars(`${num(qty)} ÷ ${b} = *${num(one)}*`), `The old amount is ${parts(b)}, each worth ${num(one)}.`,
      { step: 2, ...mineFor(served, { 3: `You also need to divide by ${b}, the old number.`, 4: `${num(one)} is one part. Now take ${a} of them.` }) }),
    work('Take the new number of parts.', bars(`${a} × ${num(one)} = [${num(next)}]`), `The new amount is ${parts(a)} of ${num(one)}.`, { step: 2, ans: served.answer }),
    work('Check it moved the right way.', { lines: [`before: ${num(qty)}`, `after: ${num(next)}`] }, `It got ${up ? 'bigger' : 'smaller'}, just as ${colon} says.`,
      { step: 3, ...mineFor(served, { 5: 'That is only the change. Give the whole new amount.' }) }),
  ];
  return {
    text: seg,
    ...shorten(seg, [key('qty', amt(qty), 'g'), ', new : old = ', key('ratio', colon, 'y'), '. Find ', key('asked', brief, 'u'), '.']),
    s,
    done: { draw: { lines: [`${num(qty)} ÷ ${b} = ${num(one)}`, `${a} × ${num(one)} = [${num(next)}]`] }, sub: done(num(next)) },
    ans: served.answer,
  };
}

function make(id, p, served, index, text) {
  const money = (n) => `KSh ${num(n)}`;
  const unit = (u) => { const f = (n) => `${num(n)} ${u}`; f.as = (n) => `${n} ${u}`; return f; };
  const one = (o) => {
    const q = o.qty ?? p.qty;
    return walk({ text, served, a: p.a, b: p.b, qty: q, qtyT: o.amt === money ? money(q) : o.plain ? String(q) : o.amt.as(q), brief: o.asked, ...o });
  };
  switch (id) {
    case 't-easy-increase':
    case 't-easy-decrease': return one({ plain: true, amt: num, asked: 'new amount', brief: 'the new amount', done: (v) => `The new amount is ${v}.` });
    case 't-easy-bags': return one({ amt: unit('bags'), asked: 'harvest this year', brief: "this year's bags", done: (v) => `The farmer harvested ${v} bags this year.` });
    case 't-easy-shoes': return one({ amt: money, asked: 'new price', brief: 'the new price', done: (v) => `The new price is KSh ${v}.` });
    case 't-std-ratio-of': return one({ amt: money, asked: 'Find the new price', brief: 'the new price', done: (v) => `The new price is KSh ${v}.` });
    case 't-std-roll': return one({ amt: unit('learners'), asked: 'have now', brief: 'the learners now', done: (v) => `The school will have ${v} learners.` });
    case 't-std-photo': return one({ amt: unit('cm'), asked: 'How wide is the new photo', brief: 'the new width', done: (v) => `The new photo is ${v} cm wide.` });
    case 't-std-fare': return one({ amt: money, asked: 'new fare', brief: 'the new fare', done: (v) => `The new fare is KSh ${v}.` });
    case 't-std-recipe': return one({ amt: unit('guests'), asked: 'serve now', brief: 'the guests now', done: (v) => `The recipe will serve ${v} guests.` });
    case 't-exam-battery': return one({ amt: unit('units'), asked: 'new pack store', brief: 'the new pack', done: (v) => `The new pack stores ${v} units.` });
    case 't-exam-tank': return one({ amt: unit('litres'), asked: 'smaller tank hold', brief: "the smaller tank", done: (v) => `The smaller tank holds ${v} litres.` });
    case 't-exam-harvest':
    case 't-exam-phone': {
      const phone = id === 't-exam-phone';
      const amt = phone ? money : unit('bags');
      const { first, second } = p;
      if (!index) {
        return walk({ text, served, ...first, qtyT: amt(first.qty), amt, asked: phone ? 'new price' : 'harvest this year', brief: phone ? 'the new price' : "this year's bags",
          done: (v) => (phone ? `The new price is KSh ${v}.` : `This year's harvest is ${v} bags.`) });
      }
      const from = Number(served.earlier[0].answer.replace(/,/g, ''));
      return walk({ text: `${text} ${BEFORE} ${num(from)}.`, served, ...second, qty: from, qtyT: num(from), lead: BEFORE, amt,
        asked: phone ? 'final price' : 'harvest next year', brief: phone ? 'the final price' : "next year's bags",
        done: (v) => (phone ? `The final price is KSh ${v}.` : `Next year's harvest is ${v} bags.`) });
    }
    default: throw new Error(`no recipe for ${id}`);
  }
}

function build({ template, params, part, index, text }) {
  return arrange(make(template.id.split('/')[1], params, part, index, text), part.id);
}

const example = arrange(make('t-easy-increase', { qty: 60, a: 5, b: 3 }, { answer: '100', distractors: [] }, 0,
  'Increase 60 in the ratio 5 : 3. What is the new amount?'), 'RATIO-8.06 example');

export default {
  nodeId: 'RATIO-8.06',
  steps: ['Read the ratio as new : old', 'Write new over old', 'Multiply the amount', 'Check it makes sense'],
  example,
  build,
};
