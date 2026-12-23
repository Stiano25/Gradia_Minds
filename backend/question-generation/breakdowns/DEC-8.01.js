// "Show me" for DEC-8.01: a fraction as a decimal. The line means divide; divide until nothing is left.
import { dec, trim, read, mix, mark, asks, key, check, work, mineFor, finish, longDivide, tenthsScreen, PLACE } from './lib.js';

const NOTES = {
  read: { 1: 'The two numbers do not sit each side of a point.', 2: 'Top divided by bottom, not the other way.' },
  top: { 3: 'The top counts too. Divide the top, not just 1.' },
  point: { 4: 'Check where the point goes.', 5: 'Check where the point goes.' },
  stop: { 6: 'Keep dividing until nothing is left over.' },
};

// a/b as a decimal, with w wholes in front.
export function decimalOf(a, b) {
  const d = longDivide(a, b);
  const p = d.digits.length;
  const n = d.digits.reduce((v, x) => v * 10 + x.q, d.q0);
  return { ...d, n, p, text: trim(dec(n, p)) };
}

function solve(a, b, w, served) {
  const d = decimalOf(a, b);
  const frac = `${a}/${b}`;
  const s = [
    work('The line in a fraction means divide.', { lines: ['top ÷ bottom'] }, 'The top is shared by the bottom number.', { step: 0 }),
    check(`Which division does ${frac} mean?`, [`${a} ÷ ${b}`, `${b} ÷ ${a}`], `${a} ÷ ${b}`, `${a} ÷ ${b}. The top comes first.`, 'The top number is the one being shared.',
      { step: 0, ...mineFor(served, NOTES.read) }),
    work('See how many whole ones fit.', { lines: [...d.whole.lines, `[${d.q0}.]`] }, d.q0 ? `${b} goes into ${a} ${d.q0 === 1 ? 'once' : `${d.q0} times`}. Write ${d.q0}, then the point.` : 'So write 0, then the point.', { step: 1, ...mineFor(served, NOTES.top) }),
    tenthsScreen(d.whole.r, { step: 1 }),
  ];
  d.digits.forEach((x, i) => {
    if (i === 0) {
      s.push(check(`How many times does ${b} go into ${x.t}?`, [...new Set([x.q, x.q + 1, x.q ? x.q - 1 : x.q + 2])].sort((u, v) => u - v).map(String), String(x.q),
        `${x.q}. One more would be too big.`, `Count in steps of ${b}. Do not go past ${x.t}.`,
        { step: 1, only: 1, is: `(${x.t} − ${x.rest}) ÷ ${b}`, draw: { lines: [`${x.t} ÷ ${b}`] } }));
    }
    s.push(work(`Find the ${PLACE[i + 1]}.`, { lines: x.lines }, `Write ${x.q}. ${x.rest ? `${x.rest} is left, so go on.` : 'Nothing is left, so stop.'}`,
      { step: i ? 2 : 1, ...mineFor(served, x.rest ? NOTES.stop : NOTES.point) }));
  });
  const total = trim(dec(d.n + w * 10 ** d.p, d.p));
  if (w) {
    s.push(work('Read the fraction part.', { lines: [`${a} ÷ ${b} = ${d.text}`] }, 'The digits after the point, in order.', { step: 2 }));
    s.push(work('Put the whole ones back.', { lines: [`${w} + ${d.text} = [${total}]`] }, 'The whole number goes in front of the point.', { step: 2 }));
  } else {
    s.push(work('Read the answer off.', { lines: [`${a} ÷ ${b} = [${total}]`] }, 'The digits after the point, in order.', { step: 2 }));
  }
  const whole = w ? w + 1 : 1;
  const half = d.n * 2;
  const more = half === 10 ** d.p ? 'exactly a half' : half > 10 ** d.p ? 'more than a half' : 'less than a half';
  s.push(w
    ? work('Check the size.', { lines: [`the next whole number: ${w} + 1 = ${whole}`, `[${total}] is between ${w} and ${whole}`] }, `${mix({ w, n: a, d: b })} is also between them. It makes sense.`, { step: 3 })
    : work('Check the size.', { lines: [`[${total}] is ${more}`, `[${total}] is less than 1`] }, `${frac} is a part of one whole. It makes sense.`, { step: 3 }));
  return { s, ans: total, line: w ? `${w} + ${d.text} = [${total}]` : `${a} ÷ ${b} = [${total}]` };
}

// "Hence": something times the answer to (a).
function times(value, n) {
  const v = read(value);
  const ans = trim(dec(v.n * n, v.p));
  return { ans, line: `${value} × ${n} = [${ans}]` };
}

function make(id, p, part, index, text) {
  const { a, b, w = 0, who, n } = p;
  const F = mix({ w, n: a, d: b });
  const frac = (t, say = 'This is the fraction to change.', ins = 'Tap the fraction.', extra = {}) => mark('a', t, 'g', ins, say, extra);
  const done = (ww, marks, sub, { shown = text, short, aa = a, bb = b } = {}) => {
    const body = solve(aa, bb, ww, part);
    return finish({ part, shown, marks, s: body.s, lines: [body.line], sub: sub(body.ans), short: short ?? ['Write ', key('a', marks.find((m) => m.k === 'a').t, 'g'), ' as a decimal.'] });
  };
  const plain = (sub = (v) => `The answer is ${v}.`, ww = 0, t = `${a}/${b}`) => done(ww, [frac(t), asks(text.includes('as a decimal') ? 'as a decimal' : 'to a decimal', 'A number with a point.', { after: t })], sub);
  const first = () => decimalOf(a, b);
  // A later part worked from the answer to (a).
  const later = (value, mult, marks, body, short) => finish({
    part,
    shown: `${text} The answer to (a) is ${value}.`,
    marks: [...marks, mark('v', value, 'g', 'Tap the answer to (a).', `Start from ${value}.`, { after: 'The answer to (a) is ' })],
    short,
    s: body.s, lines: [body.line], sub: body.sub,
  });
  const scaled = (mult, sub, why, ww = w) => {
    const value = trim(dec(first().n + ww * 10 ** first().p, first().p));
    const t = times(value, mult);
    return { value, t, body: { s: [work(why, { lines: [`${value} × ${mult} = [${t.ans}]`] }, mult === 10 ? 'Times 10 moves the point one place right.' : 'So multiply the answer to (a).')], line: t.line, sub: sub(t.ans) } };
  };
  switch (id) {
    case 'e-frac-dec': case 'e-express-dec': case 'e-convert-dec': case 's-eighths': case 's-hard-den': return plain();
    case 's-mixed': return plain(undefined, w, F);
    case 'e-score-word': return done(0, [
      mark('a', `${a} out of ${b}`, 'g', 'Tap the score.', `${a} out of ${b} is ${a}/${b}.`), asks('as a decimal', 'A number with a point.'),
    ], (v) => `The score is ${v}.`, { short: ['Write ', key('a', `${a} out of ${b}`, 'g'), ' as a decimal.'] });
    case 's-shared-word': return done(0, [
      mark('a', `${a} ${a === 1 ? 'litre' : 'litres'}`, 'g', 'Tap what is shared.', `${a} to be shared.`),
      mark('c', `${b} cups`, 'y', 'Tap how many cups share it.', `${a} shared by ${b} is ${a}/${b}.`),
      asks('in each cup', 'The juice in one cup.'),
    ], (v) => `Each cup holds ${v} litres.`, { short: [key('a', `${a} ${a === 1 ? 'litre' : 'litres'}`, 'g'), ' shared into ', key('c', `${b} cups`, 'y'), '. How much each?'] });
    case 's-drone-word': return done(0, [frac(`${a}/${b}`, 'This is how full it is.'), asks('how full the battery is', 'The same amount, as a decimal.')], (v) => `The battery is ${v} full.`);
    case 'x-frac-hence': {
      if (index === 0) return plain();
      if (index === 1) return done(p.w, [frac(F, 'This is a whole number and a fraction.', 'Tap the mixed number.'), asks('as a decimal', 'A number with a point.', { after: F })], (v) => `The answer is ${v}.`);
      const { value, body } = scaled(3, (v) => `The answer is ${v}.`, `${3 * a}/${b} is 3 lots of ${a}/${b}.`, 0);
      return later(value, 3, [frac(`${3 * a}/${b}`, `It is 3 times ${a}/${b}.`, 'Tap the new fraction.')], body,
        [key('a', `${3 * a}/${b}`, 'g'), ' as a decimal. (a) gave ', key('v', value, 'g'), '.']);
    }
    case 'x-milk-hence': {
      if (index === 0) return done(0, [frac(`${a}/${b}`, `One packet holds ${a}/${b} of a litre.`, 'Tap the amount in one packet.'), asks('as a decimal', 'A number with a point.')], (v) => `One packet holds ${v} litres.`);
      const { value, body } = scaled(n, (v) => `${who} buys ${v} litres.`, 'Each packet holds the same amount.');
      return later(value, n, [mark('c', `${n} of these packets`, 'y', 'Tap how many packets.', `${n} packets.`), asks('how many litres', 'All the milk together.')], body,
        [key('c', `${n} of these packets`, 'y'), '. One holds ', key('v', value, 'g'), ' litres.']);
    }
    case 'x-timber-hence': {
      if (index === 0) return plain();
      const { value, body } = scaled(10, (v) => `The answer is ${v}.`, '10 lots of the answer to (a).');
      return later(value, 10, [mark('c', '10 ×', 'y', 'Tap what you do to (a).', 'Multiply the answer to (a) by 10.')], body,
        [key('c', '10 ×', 'y'), ' your answer to (a), which is ', key('v', value, 'g'), '.']);
    }
    case 'x-fence-mixed': {
      if (index === 0) return done(p.w, [frac(F, 'This is the number of rolls.', 'Tap the number of rolls.'), asks('as a decimal', 'A number with a point.')], (v) => `There are ${v} rolls.`);
      const value = trim(dec(first().n + p.w * 10 ** first().p, first().p));
      const v = read(value);
      const ans = trim(dec(v.n * 2, v.p));
      const line = `${value} + ${value} = [${ans}]`;
      const body = { s: [work('Two fences need the rolls twice.', { lines: [line] }, 'Add the rolls for one fence to the same again.')], line, sub: `${ans} rolls are needed.` };
      return later(value, 2, [mark('c', 'two fences', 'y', 'Tap how many fences.', 'Twice as many rolls.'), asks('how many rolls are needed', 'The rolls for both fences.')], body,
        ['Rolls for ', key('c', 'two fences', 'y'), '. One needs ', key('v', value, 'g'), '.']);
    }
    default: return null;
  }
}

function build({ template, params, part, index, text }) {
  return make(template.id.split('/').at(-1), params, part, index, text);
}

const example = make('e-frac-dec', { a: 3, b: 4 }, { answer: '0.75', distractors: [] }, 0, 'Write 3/4 as a decimal.');

export default {
  nodeId: 'DEC-8.01',
  steps: ['Read it as a division', 'Divide', 'Divide until nothing is left', 'Check the size'],
  example,
  build,
};
