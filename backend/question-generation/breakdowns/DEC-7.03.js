// "Show me" for DEC-7.03: a decimal times a decimal. The product screens are those of DEC-7.02.
import { dec, trim, mark, asks, key, work, finish } from './lib.js';
import { productScreens } from './DEC-7.02.js';

const NOTES = {
  times: { 5: 'Check your times table for the digits.' },
  count: { 1: 'Add the places from both numbers.', 2: 'Count the places in both numbers.' },
  point: { 3: 'That is one place too many. Count again.', 4: 'The point has to go back in.' },
};
const txt = (v) => dec(v.n, v.p);

function product({ a, b, part, shown, marks, sub, lead = [], known }) {
  const body = productScreens(a, b, part, NOTES, { known });
  const at = (k) => marks.find((m) => m.k === k).t;
  return finish({
    part, shown, marks, s: [...lead, ...body.s], lines: [body.line], sub: sub(body.ans),
    short: [key('a', at('a'), 'g'), ' × ', key('b', at('b'), 'y'), '. Find the answer.'],
  });
}

const A = (t, say, ins = 'Tap the first number.', extra = {}) => mark('a', t, 'g', ins, say, extra);
const B = (t, say, ins = 'Tap the second number.', extra = {}) => mark('b', t, 'y', ins, say, extra);

function make(id, p, part, index, text) {
  const answer = (v) => `The answer is ${v}.`;
  const plain = (a, b, more = {}) => product({
    a, b, part, shown: text, sub: answer,
    marks: [A(txt(a), 'This is one of the numbers.'), B(txt(b), 'This is the number it is times.', undefined, { after: txt(a) })],
    ...more,
  });
  switch (id) {
    case 'easy-of':
      return plain(p.a, p.b, { lead: [work('Here, *of* means times.', { lines: [`${txt(p.a)} × ${txt(p.b)}`] }, `So we multiply ${txt(p.a)} by ${txt(p.b)}.`)] });
    case 'exam-hence-gold':
    case 'exam-hence-shift':
    case 'exam-two-products':
      return index ? plain(p.c, p.d, { known: id !== 'exam-two-products' }) : plain(p.a, p.b);
    case 'std-ribbon-word': {
      const rate = `KSh ${trim(txt(p.rate))}${txt(p.rate).endsWith('.5') ? '0' : ''}`;
      const len = `${txt(p.len)} m`;
      return product({
        a: p.rate, b: p.len, part, shown: text, sub: (v) => `It costs KSh ${v}.`,
        marks: [A(rate, `One metre costs ${rate}.`, 'Tap the price of one metre.'), B(len, `${p.name} buys ${len}.`, 'Tap how much is bought.', { after: rate }), asks('the cost', 'The money to pay.', { after: len })],
      });
    }
    case 'exam-drone-word': {
      const t = { n: p.t, p: index ? 2 : 1 };
      const rate = `${txt(p.rate)} km`;
      return product({
        a: p.rate, b: t, part, shown: text, sub: (v) => `It flies ${v} km.`,
        marks: [A(rate, `In one minute it flies ${rate}.`, 'Tap the distance for one minute.'), B(txt(t), `It flies for ${txt(t)} of a minute.`, 'Tap the time it flies.', { after: rate }), asks(index ? 'how far it flies' : 'How far does it fly', 'The distance in that time.')],
      });
    }
    default: return plain(p.a, p.b);
  }
}

function build({ template, params, part, index, text }) {
  return make(template.id.split('/t-')[1], params, part, index, text);
}

const example = make('easy-work-out', { a: { n: 4, p: 1 }, b: { n: 6, p: 1 } }, { answer: '0.24', distractors: [] }, 0, 'Work out 0.4 × 0.6.');

export default {
  nodeId: 'DEC-7.03',
  steps: ['Multiply as whole numbers', 'Add the places', 'Put the point back', 'Check the size'],
  example,
  build,
};
