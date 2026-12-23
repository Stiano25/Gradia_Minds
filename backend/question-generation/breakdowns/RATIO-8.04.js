// "Show me" for RATIO-8.04: a rate is the amount for ONE, so divide by the quantity named after "per".
import { num, segment, tap, check, work, mineFor, arrange, key, shorten } from './lib.js';

const ksh = (n) => `KSh ${num(n)}`;

// top: 'KSh' for money, else the unit on top. per: the single unit. many: its plural.
// qty / amt: the two quantities; qtyT / amtT their words in the question.
function walk({ text, qty, amt, qtyT, amtT, after = {}, asked, top, per, many, brief, served }) {
  const value = amt / qty;
  const ans = num(value);
  const money = top === 'KSh';
  const amtWord = money ? 'money' : top === 'GB' ? 'data' : top;
  const floor = Math.floor(value);
  const rem = amt - floor * qty;
  const seg = segment(text, [
    { k: 'qty', t: qtyT, m: 'y', after: after.qty },
    { k: 'amt', t: amtT, m: 'g', after: after.amt },
    { k: 'asked', t: asked, m: 'u', last: true },
  ]);
  const found = seg.filter((x) => typeof x !== 'string').map((x) => x.k);
  const taps = {
    qty: tap('qty', `Tap the number of ${many}.`, `${qtyT}: the ${many} to share between.`),
    amt: tap('amt', money ? 'Tap the money paid.' : `Tap the number of ${top}.`, money ? `${amtT} pays for all ${num(qty)} ${many}.` : `${amtT} covers all ${num(qty)} ${many}.`),
    asked: tap('asked', 'Tap what the question asks for.', money ? `The price of just one ${per}.` : `How many ${top} for just one ${per}.`, { dim: 1 }),
  };
  const rate = money ? `KSh for 1 ${per}` : `${top} for 1 ${per}`;
  const flipped = money ? `${many} for 1 KSh` : `${many} for 1 ${top === 'litres' ? 'litre' : top}`;
  const share = money ? `Share ${ksh(amt)} equally among ${num(qty)} ${many}.` : `Share ${num(amt)} ${top} equally among ${num(qty)} ${many}.`;
  const s = [
    ...found.map((k) => taps[k]),
    check('What does a rate tell you?', ['The amount for just one', 'The amount for all of them'], 'The amount for just one',
      `Yes. Here it is the amount for one ${per}.`, `"Per ${per}" means for each single ${per}.`),
    check('Which number do you divide by?', [num(qty), num(amt)], num(qty),
      `${num(qty)}: the ${many} get the sharing.`, `Look for what you want one of: one ${per}.`, { step: 0, only: 1, is: String(qty) }),
    work(`Share between the ${many}.`, { lines: [`${money ? ksh(amt) : `${num(amt)} ${top}`} ÷ ${num(qty)} ${many}`] }, share,
      { step: 0, ...mineFor(served, { 1: `That is the wrong way round. Divide the ${amtWord} by the ${many}.` }) }),
    check(`What is ${num(amt)} ÷ ${num(qty)}?`, [ans, num(Math.round(value * 1000) / 100), num(amt - qty)], ans,
      `${ans}, because ${num(qty)} lots of it make ${num(amt)}.`, `Ask what number, ${num(qty)} times, makes ${num(amt)}.`,
      { step: 1, only: 1, is: `${amt} ÷ ${qty}` }),
  ];
  const slips = mineFor(served, {
    2: `That multiplied them. One ${per} has less than all ${num(qty)}.`,
    3: 'Part was left over. Share that too, as a decimal.',
    4: 'Taking away does not share it out. Divide instead.',
    5: 'Check where the decimal point goes.',
  });
  if (rem === 0) {
    s.push(work('Divide to get the amount for one.', { lines: [`${num(amt)} ÷ ${num(qty)} = *${ans}*`] }, `${num(qty)} equal shares, and each one is the answer for one.`, { step: 1, ...slips }));
  } else {
    const part = rem / qty;
    s.push(work('Give each one whole ones first.', { lines: [`${num(qty)} × ${floor} = ${num(qty * floor)}`, `${num(amt)} − ${num(qty * floor)} = ${rem}`] },
      `Each gets ${floor}, and ${rem} is left to share.`, { step: 1 }));
    s.push(work('Share what is left over.', { lines: [`${rem} ÷ ${num(qty)} = ${part}`, `${floor} + ${part} = *${ans}*`] }, 'Sharing the rest gives a decimal.', { step: 1, ...slips }));
  }
  s.push(check('Which unit goes with your answer?', [rate, flipped], rate, `Yes: ${rate}.`, `You shared among the ${many}, so it is for one ${per}.`, { step: 2 }));
  s.push(work('Say the rate with its units.', { lines: [`${num(amt)} ÷ ${num(qty)} = [${ans}]`] }, `This is in ${money ? 'KSh' : top}, for one ${per}.`, { step: 2, ans: served.answer }));
  return {
    text: seg,
    ...shorten(seg, [key('qty', qtyT, 'y'), money ? ' cost ' : ' and ', key('amt', amtT, 'g'), '. Find ', key('asked', brief, 'u'), '.']),
    s,
    done: { draw: { lines: [`${num(amt)} ÷ ${num(qty)} = [${ans}]`] }, sub: money ? `1 ${per} costs ${ksh(value)}.` : `That is ${ans} ${top} per ${per}.` },
    ans: served.answer,
  };
}

function make(id, p, served, index, text) {
  const pick = index ? p.b : p.a;
  const { qty, amt } = pick ?? p;
  const AB = index ? 'B' : 'A';
  const kg = { per: 'kg', many: 'kg', top: 'KSh' };
  const cloth = { per: 'metre', many: 'metres', top: 'KSh' };
  const litre = { per: 'litre', many: 'litres', top: 'km' };
  const minute = { per: 'minute', many: 'minutes', top: 'litres' };
  const one = { text, qty, amt, served };
  switch (id) {
    case 't-easy-flour': return walk({ ...one, ...kg, qtyT: `${qty} kg`, amtT: ksh(amt), asked: 'price of 1 kg', brief: 'the price of 1 kg' });
    case 't-easy-eggs': return walk({ ...one, top: 'KSh', per: 'egg', many: 'eggs', qtyT: `${qty} eggs`, amtT: ksh(amt), asked: 'price of one egg', brief: 'the price of one egg' });
    case 't-easy-tap': return walk({ ...one, ...minute, qtyT: `${qty} minutes`, amtT: `${amt} litres`, asked: 'per minute', brief: 'litres per minute' });
    case 't-easy-boda': return walk({ ...one, ...litre, qtyT: `${qty} litres`, amtT: `${amt} km`, asked: 'per litre', brief: 'km per litre' });
    case 't-std-cloth': return walk({ ...one, ...cloth, qtyT: `${qty} m`, amtT: ksh(amt), asked: 'price per metre', brief: 'the price per metre' });
    case 't-std-petrol': return walk({ ...one, ...litre, qtyT: `${qty} litres`, amtT: `${amt} km`, asked: 'km per litre', brief: 'km per litre' });
    case 't-std-charge': return walk({ ...one, per: 'unit', many: 'units', top: 'km', qtyT: `${qty} units`, amtT: `${amt} km`, asked: 'per unit', brief: 'km per unit' });
    case 't-std-data': return walk({ ...one, per: 'month', many: 'months', top: 'GB', qtyT: `${qty} months`, amtT: `${amt} GB`, asked: 'per month', brief: 'GB per month' });
    case 't-std-price': return walk({ ...one, ...kg, qtyT: `${qty} kg`, amtT: ksh(amt), asked: 'unit price per kg', brief: 'the price per kg' });
    case 't-exam-shops': return walk({ ...one, ...kg, qtyT: `${qty} kg`, amtT: ksh(amt), after: index ? { qty: 'shop B sells', amt: 'shop B sells' } : {}, asked: `price per kg at shop ${AB}`, brief: `price per kg at shop ${AB}` });
    case 't-exam-cloth': return walk({ ...one, ...cloth, qtyT: `${qty} m`, amtT: ksh(amt), after: index ? { qty: 'cloth A cost', amt: 'cloth B cost' } : {}, asked: `price per metre of cloth ${AB}`, brief: `price per metre of cloth ${AB}` });
    case 't-exam-trips': {
      const who = index ? 'lorry' : 'matatu';
      return walk({ ...one, ...litre, qtyT: `${qty} litres`, amtT: `${amt} km`, after: index ? { qty: 'lorry used', amt: 'lorry used' } : {}, asked: `km per litre did the ${who} travel`, brief: `the ${who}'s km per litre` });
    }
    case 't-exam-taps':
      return walk({ ...one, ...minute, qtyT: `${qty} minutes`, amtT: `${amt} litres`, after: index ? { qty: 'tap B fills', amt: 'tap B fills' } : {}, asked: `per minute does tap ${AB} give`, brief: `tap ${AB}'s litres per minute` });
    default: throw new Error(`no recipe for ${id}`);
  }
}

function build({ template, params, part, index, text }) {
  return arrange(make(template.id.split('/')[1], params, part, index, text), part.id);
}

const example = arrange(make('t-easy-flour', { qty: 4, amt: 200 }, { answer: '50', distractors: [] }, 0,
  'Imagine 4 kg of maize flour cost KSh 200. What is the price of 1 kg?'), 'RATIO-8.04 example');

export default {
  nodeId: 'RATIO-8.04',
  steps: ['Find what you divide by', 'Divide to get the amount for one', 'Say the units'],
  example,
  build,
};
