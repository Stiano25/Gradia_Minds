// "Show me" for RATIO-8.07: find the change, compare it with the amount at the start, times 100.
import { num, segment, tap, check, work, mineFor, arrange, key, shorten } from './lib.js';

// from / to: the amount at the start and at the end; fromT / toT their words in the question.
function walk({ text, from, to, fromT, toT, fromLead, toLead, asked, brief, thing, last, served }) {
  const up = to > from;
  const [hi, lo] = up ? [to, from] : [from, to];
  const change = hi - lo;
  const exact = (change * 100) / from;
  const ans = served.answer;
  const rounded = Math.abs(Number(ans) - exact) > 1e-9;
  const word = up ? 'increase' : 'decrease';
  const seg = segment(text, [
    { k: 'from', t: fromT, m: 'g', after: fromLead },
    { k: 'to', t: toT, m: 'y', after: toLead },
    { k: 'asked', t: asked, m: 'u', last: true },
  ]);
  const taps = {
    from: tap('from', 'Tap the amount at the start.', `${fromT} is where ${thing} began.`),
    to: tap('to', 'Tap the amount at the end.', `${toT} is what ${thing} became.`),
    asked: tap('asked', 'Tap what the question asks for.', `The ${word}, as a part of each 100.`, { dim: 1 }),
  };
  const s = [
    ...seg.filter((x) => typeof x !== 'string').map((x) => taps[x.k]),
    check('A percentage change is compared with what?', ['The amount at the start', 'The amount at the end'], 'The amount at the start',
      'Yes. The start amount counts as 100%.', 'Ask how much it changed from where it began.'),
    check(`What is ${num(hi)} − ${num(lo)}?`, [num(change), num(hi + lo), num(change * 10)], num(change), `It went ${up ? 'up' : 'down'} by ${num(change)}.`,
      'Count the gap between the two amounts.', { step: 0, only: 1, is: `${hi} − ${lo}` }),
    work('Find the change first.', { lines: [`${num(hi)} − ${num(lo)} = *${num(change)}*`] }, `${thing[0].toUpperCase()}${thing.slice(1)} went ${up ? 'up' : 'down'} by ${num(change)}.`,
      { step: 0, ...mineFor(served, { 2: 'First find the change. Then compare it with the start.' }) }),
    check('Which amount do you divide the change by?', [num(from), num(to)], num(from), `${num(from)}, the amount at the start.`,
      'Use the amount before anything changed.', { step: 1, only: 1, is: String(from) }),
  ];
  const slips = mineFor(served, {
    1: 'Divide by the start amount, not the end amount.',
    4: 'That is the change itself. Compare it with the start.',
    5: 'Divide the change by the start, not one amount by another.',
  });
  const small = mineFor(served, { 3: 'That is still a decimal. Times 100 makes it a percentage.' });
  let lines;
  if (!rounded) {
    const share = change / from;
    lines = [`${num(change)} ÷ ${num(from)} = ${share}`, `${share} × 100 = [${ans}]`];
    s.push(work('Compare the change with the start.', { lines: [`${num(change)} ÷ ${num(from)} = *${share}*`] }, 'This is the change as a part of the start.', { step: 1, ...slips }));
    s.push(check('How do you turn it into a percentage?', ['Multiply by 100', 'Divide by 100'], 'Multiply by 100', 'Yes. Percent means out of 100.', 'Percent means out of 100, so scale it up.', { step: 2, only: 1 }));
    s.push(work('Times 100 for the percentage.', { lines: [lines[1]] }, `So it is a ${ans}% ${word}.`, { step: 2, ans, ...small }));
  } else {
    const c100 = change * 100;
    lines = [`${num(change)} × 100 = ${num(c100)}`, `${num(c100)} ÷ ${num(from)} ≈ [${ans}]`];
    s.push(check('Percent means out of how many?', ['10', '100', '1000'], '100', 'Out of 100.', '"Cent" is the word for a hundred.', { step: 2, only: 1, is: '1000 ÷ 10' }));
    s.push(work('Make the change 100 times bigger.', { lines: [lines[0]] }, 'This gets it ready to be read out of 100.', { step: 2, ...small }));
    s.push(work('Divide by the start amount.', { lines: [lines[1]] }, 'The sign ≈ means about. This is to 1 decimal place.', { step: 1, ...slips }));
  }
  return {
    text: seg,
    ...shorten(seg, ['From ', key('from', fromT, 'g'), ' to ', key('to', toT, 'y'), '. Find ', key('asked', brief, 'u'), '.']),
    s,
    done: { draw: { lines }, sub: rounded ? `The ${word} is about ${ans}%.` : last?.(ans) ?? `That is a ${ans}% ${word}.` },
    ans,
  };
}

function make(id, p, served, index, text) {
  const money = (n) => `KSh ${num(n)}`;
  const run = (from, to, f, o = {}) => walk({ text, served, from, to, fromT: f(from), toT: f(to), thing: 'the price', asked: `percentage ${to > from ? 'increase' : 'decrease'}`, brief: `the percentage ${to > from ? 'increase' : 'decrease'}`, ...o });
  const lead = `(${'abc'[index]})`;
  switch (id) {
    case 't-easy-rice': return run(p.old, p.next, money);
    case 't-easy-enrol': return run(p.old, p.next, (n) => String(n), { thing: 'the school roll' });
    case 't-easy-mass': return run(p.old, p.next, (n) => `${n} kg`, { thing: 'the mass' });
    case 't-easy-fare': return run(p.old, p.next, money, { thing: 'the fare', asked: 'percentage did the fare rise', brief: 'the percentage rise' });
    case 't-std-discount': return run(p.old, p.next, money, { asked: 'percentage discount', brief: 'the percentage discount' });
    case 't-std-shirt':
    case 't-std-season': return run(p.old, p.next, money);
    case 't-std-town': return run(p.old, p.next, num, { thing: 'the population' });
    case 't-std-battery': return run(p.next, p.old, (n) => `${n} minutes`, { thing: 'the battery life' });
    case 't-exam-maize': {
      if (index === 0) return run(p.old, p.next, money);
      const [a, b] = index === 1 ? [p.next, p.end] : [p.old, p.end];
      return run(a, b, money, { fromLead: lead, toLead: lead, ...(index === 2 ? { asked: `overall percentage ${b > a ? 'increase' : 'decrease'}`, brief: 'the overall decrease' } : {}) });
    }
    case 't-exam-phone': {
      if (index === 0) return run(p.old, p.next, money, { asked: 'first percentage discount', brief: 'the first discount' });
      const [a, b] = index === 1 ? [p.next, p.end] : [p.old, p.end];
      return run(a, b, money, { fromLead: lead, toLead: lead, ...(index === 1 ? { asked: 'second percentage discount', brief: 'the second discount' } : { asked: 'overall percentage decrease', brief: 'the overall decrease' }) });
    }
    case 't-exam-two-stories':
      return index
        ? run(p.b.old, p.b.next, (n) => `${n} learners`, { thing: 'the school roll' })
        : run(p.a.old, p.a.next, num, { thing: 'the population' });
    case 't-exam-trader':
      return index
        ? run(p.buy, p.sold2, money, { toLead: 'same price', asked: 'percentage loss', brief: 'the percentage loss', last: (v) => `The loss is ${v}%.` })
        : run(p.buy, p.sold, money, { asked: 'percentage profit', brief: 'the percentage profit', last: (v) => `The profit is ${v}%.` });
    default: throw new Error(`no recipe for ${id}`);
  }
}

function build({ template, params, part, index, text }) {
  return arrange(make(template.id.split('/')[1], params, part, index, text), part.id);
}

const example = arrange(make('t-easy-rice', { old: 200, next: 250 }, { answer: '25', distractors: [] }, 0,
  'Imagine the price of a bag of rice goes from KSh 200 to KSh 250. Find the percentage increase.'), 'RATIO-8.07 example');

export default {
  nodeId: 'RATIO-8.07',
  steps: ['Find the change', 'Divide by the start amount', 'Turn it into a percentage'],
  example,
  build,
};
