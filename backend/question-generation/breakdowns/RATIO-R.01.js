// "Show me" for RATIO-R.01: percent means out of 100; write the fraction, find one part, take the parts.
import { num, gcd, segment, tap, check, work, mineFor, arrange, key, shorten } from './lib.js';

const BEFORE = 'The answer to (a) is';

/* q: the amount, p: the percentage. rest: the question asks what is left after the share is taken. */
function walk({ text, p, q, qT, qLead, pLead, asked, brief, askSay, rest, things, sub, served }) {
  const k = gcd(p, 100);
  const n = p / k, d = 100 / k;
  const one = q / d;
  const part = n * one;
  const out = rest ? q - part : part;
  const ans = served.answer;
  const seg = segment(text, [
    { k: 'q', t: qT, m: 'g', after: qLead },
    { k: 'pct', t: `${p}%`, m: 'y', after: pLead },
    { k: 'asked', t: asked, m: 'u', last: true },
  ]);
  const taps = {
    q: tap('q', 'Tap the whole amount.', `${qT[0].toUpperCase()}${qT.slice(1)}: this is the whole, the full 100%.`),
    pct: tap('pct', 'Tap the percentage.', `${p}% means ${p} out of every 100.`),
    asked: tap('asked', 'Tap what the question asks for.', askSay, { dim: 1 }),
  };
  const s = [
    ...seg.filter((x) => typeof x !== 'string').map((x) => taps[x.k]),
    check('What does "per cent" mean?', ['Out of 100', 'Out of 10'], 'Out of 100', 'Yes. "Cent" is the word for a hundred.', 'Think of 100 cents in a shilling.'),
    check(`Which fraction is ${p}%?`, [`${p}/100`, `${p}/10`, `100/${p}`], `${p}/100`, `${p}/100: ${p} out of 100.`, 'The 100 goes at the bottom.',
      { step: 0, only: 1, is: `${p} ÷ 100` }),
    work('Write it as a fraction, then simplify.', { lines: [`${p} ÷ 100 = ${p}/100 = *${n}/${d}*`] }, `${p}% is the same share as ${n}/${d}.`,
      { step: 0, ...mineFor(served, {
        1: 'Percent means out of 100. Divide by 100 too.',
        2: `${p}% is ${p} out of 100. Check the decimal point.`,
        4: `${p}% is a share of the amount, not ${p} ${things}.`,
      }) }),
    check(`What is ${num(q)} ÷ ${d}?`, [num(one), num(one * 10), num(q - d)], num(one), `${num(one)}: that is one of ${d} equal parts.`,
      `Share ${num(q)} into ${d} equal parts.`, { step: 1, only: 1, is: `${q} ÷ ${d}` }),
    work('Divide by the bottom number.', { lines: [`${num(q)} ÷ ${d} = *${num(one)}*`] }, `${num(q)} is cut into ${d} parts of ${num(one)}.`, { step: 1 }),
  ];
  const topSlip = mineFor(served, { 3: n === 1 ? `Use this question's share: ${p}%.` : `Check the parts: you need ${n} lots of ${num(one)}.` });
  if (n > 1) {
    s.push(check(`What is ${num(one)} × ${n}?`, [num(part), num(one + n), num(part + one)], num(part), `${num(part)}: ${n} lots of ${num(one)}.`,
      `Take ${n} of those parts.`, { step: 2, only: 1, is: `${one} × ${n}` }));
  }
  s.push(work(n > 1 ? 'Multiply by the top number.' : 'Only one part is needed.', { lines: [`${num(one)} × ${n} = ${rest ? `*${num(part)}*` : `[${num(part)}]`}`] },
    `${p}% of ${num(q)} is ${num(part)}.`, { step: 2, ...(rest ? {} : { ans, ...topSlip }) }));
  if (rest) {
    s.push(check(`What is ${num(q)} − ${num(part)}?`, [num(out), num(q - p), num(q + part)], num(out), `${num(out)} is what remains.`,
      'Take the share away from the whole.', { step: 2, only: 1, is: `${q} − ${part}` }));
    s.push(work('Take the share from the whole.', { lines: [`${num(q)} − ${num(part)} = [${num(out)}]`] }, `That leaves ${num(out)}.`,
      { step: 2, ans, ...mineFor(served, {
        3: 'That is the share that goes. Take it from the whole.',
        4: 'Take away the share, not the number itself.',
      }) }));
  }
  s.push(work('Check the size makes sense.', { lines: [rest ? `${num(out)} + ${num(part)} = ${num(q)}` : `part ${num(part)}, whole ${num(q)}`] },
    rest ? 'What is left and what went make the whole.' : 'A share under 100% is smaller than the whole.', { step: 3 }));
  return {
    text: seg,
    ...shorten(seg, [key('q', qT, 'g'), ', ', key('pct', `${p}%`, 'y'), '. Find ', key('asked', brief, 'u'), '.']),
    s,
    done: {
      draw: { lines: [`${num(q)} ÷ ${d} = ${num(one)}`, `${num(one)} × ${n} = ${rest ? num(part) : `[${num(part)}]`}`, ...(rest ? [`${num(q)} − ${num(part)} = [${num(out)}]`] : [])] },
      sub: sub(num(out)),
    },
    ans,
  };
}

function make(id, p, served, index, text) {
  const { p: pc, q, q2 } = p;
  const ksh = (n) => `KSh ${num(n)}`;
  const lead = `(${'abc'[index]})`;
  const run = (o) => walk({ text, served, p: pc, q, ...o });
  switch (id) {
    case 't-easy-grade7': return run({ qT: `${num(q)} learners`, things: 'learners', asked: 'How many of the learners are in Grade 7', brief: 'the Grade 7 learners', askSay: 'The learners in Grade 7.', sub: (v) => `${v} learners are in Grade 7.` });
    case 't-easy-walk': return run({ qT: `${num(q)} learners`, things: 'learners', asked: 'How many of the learners walk to school', brief: 'how many walk', askSay: 'The learners who walk.', sub: (v) => `${v} learners walk to school.` });
    case 't-easy-mangoes': return run({ qT: `${num(q)} mangoes`, things: 'mangoes', asked: 'How many of the mangoes are ripe', brief: 'the ripe mangoes', askSay: 'The mangoes that are ripe.', sub: (v) => `${v} mangoes are ripe.` });
    case 't-easy-shoes': return run({ qT: ksh(q), things: 'shillings', asked: 'How many shillings is the cut', brief: 'the cut', askSay: 'The money taken off.', sub: (v) => `The cut is ${v} shillings.` });
    case 't-std-maize': return run({ qT: `${num(q)} bags of maize`, things: 'bags', asked: 'How many bags are spoilt', brief: 'the spoilt bags', askSay: 'The bags that are spoilt.', sub: (v) => `${v} bags are spoilt.` });
    case 't-std-fare': return run({ qT: ksh(q), things: 'shillings', asked: 'How many shillings does the learner save', brief: 'the saving', askSay: 'The money the learner saves.', sub: (v) => `The learner saves ${v} shillings.` });
    case 't-std-bundle': return run({ qT: `${num(q)} MB`, things: 'MB', asked: 'How many megabytes are used on videos', brief: 'the MB on videos', askSay: 'The data used on videos.', sub: (v) => `${v} MB are used on videos.` });
    case 't-std-quiz': return run({ qT: `out of ${num(q)}`, things: 'marks', asked: 'How many marks does the learner score', brief: 'the marks scored', askSay: "The learner's marks.", sub: (v) => `The learner scores ${v} marks.` });
    case 't-std-two-shops': return run({ q: index ? q2 : q, qT: ksh(index ? q2 : q), qLead: lead, things: 'shillings', asked: 'How many shillings is cut', brief: 'the cut', askSay: 'The money taken off this price.', sub: (v) => `The cut is ${v} shillings.` });
    case 't-exam-school': {
      if (index === 0) return run({ qT: `${num(q)} learners`, things: 'learners', asked: 'How many learners are in Grade 7', brief: 'the Grade 7 learners', askSay: 'The learners in Grade 7.', sub: (v) => `${v} learners are in Grade 7.` });
      if (index === 2) return run({ q: q2, qT: `${num(q2)} learners`, qLead: lead, pLead: lead, things: 'learners', asked: 'How many learners will be in Grade 7 then', brief: 'Grade 7 next year', askSay: 'Grade 7 next year.', sub: (v) => `${v} learners will be in Grade 7.` });
      const grade = Number(served.earlier[0].answer.replace(/,/g, ''));
      return run({ text: `${text} ${BEFORE} ${num(grade)}.`, p: p.pb, q: grade, qT: num(grade), qLead: BEFORE, pLead: lead, things: 'learners', asked: 'How many Grade 7 learners walk to school', brief: 'how many walk', askSay: 'The Grade 7 learners who walk.', sub: (v) => `${v} Grade 7 learners walk to school.` });
    }
    case 't-exam-sale': {
      if (index === 0) return run({ qT: ksh(q), things: 'shillings', asked: 'How many shillings is the cut', brief: 'the cut', askSay: 'The money taken off.', sub: (v) => `The cut is ${v} shillings.` });
      const sale = { rest: true, things: 'shillings', sub: (v) => `The sale price is KSh ${v}.`, askSay: 'The price left after the cut.' };
      return index === 1
        ? run({ ...sale, qT: ksh(q), asked: 'What is the price of the radio in the sale', brief: 'the sale price' })
        : run({ ...sale, q: q2, qT: ksh(q2), qLead: lead, asked: 'what does it cost in the sale', brief: 'its sale price' });
    }
    case 't-exam-duka': {
      if (index === 0) return run({ qT: `${num(q)} tins`, things: 'tins', asked: 'How many tins were sold on Monday', brief: 'the tins sold', askSay: 'The tins sold on Monday.', sub: (v) => `${v} tins were sold.` });
      const left = { rest: true, things: 'tins', askSay: 'The tins not yet sold.', sub: (v) => `${v} tins are left.` };
      return index === 1
        ? run({ ...left, qT: `${num(q)} tins`, asked: 'How many tins were left', brief: 'the tins left' })
        : run({ ...left, q: q2, qT: `${num(q2)} tins`, qLead: lead, pLead: lead, asked: 'How many tins of the new stock are left', brief: 'new tins left' });
    }
    default: throw new Error(`no recipe for ${id}`);
  }
}

function build({ template, params, part, index, text }) {
  return arrange(make(template.id.split('/')[1], params, part, index, text), part.id);
}

const example = arrange(make('t-easy-mangoes', { p: 20, q: 60 }, { answer: '12', distractors: [] }, 0,
  'A trader has 60 mangoes in a basket. 20% of them are ripe. How many of the mangoes are ripe?'), 'RATIO-R.01 example');

export default {
  nodeId: 'RATIO-R.01',
  steps: ['Write the percent as a fraction', 'Divide by the bottom number', 'Take the parts you need', 'Check the size makes sense'],
  example,
  build,
};
