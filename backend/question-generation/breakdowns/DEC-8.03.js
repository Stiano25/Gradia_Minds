// "Show me" for DEC-8.03: a recurring decimal as a fraction. Shift the point, take away, share out, simplify.
import { mark, asks, key, check, work, mineFor, finish, gcd, places } from './lib.js';

const NOTES = {
  name: { 1: 'The digits never stop. It is not a short decimal.', 6: 'The whole block repeats, not only the last digit.' },
  nines: { 2: 'Match the lots of x to the repeating block.', 3: 'Match the lots of x to the repeating block.' },
  low: { 4: 'Divide the top and the bottom alike.', 5: 'The total stays on top.' },
};

// The recurring decimal w.pre(rep), and everything worked from it.
export function parts(w, pre, rep) {
  const text = `${w}.${pre}(${rep})`;
  const k = pre.length, m = rep.length;
  const small = 10 ** k, big = 10 ** (k + m);
  const y = k ? `${Number(`${w}${pre}`)}.(${rep})` : text;
  const z = `${Number(`${w}${pre}${rep}`)}.(${rep})`;
  const top = Number(`${w}${pre}${rep}`) - Number(`${w}${pre}`);
  const bottom = big - small;
  const g = gcd(top, bottom);
  return { text, k, m, small, big, y, z, top, bottom, low: `${top / g}/${bottom / g}`, g };
}

function solve(d, served) {
  const s = [
    work('Give the number a short name.', { lines: [`x is ${d.text}`] }, 'x stands for the whole number, endless digits too.', { step: 0, ...mineFor(served, NOTES.name) }),
    check('How many digits repeat?', ['1', '2', '3'], String(d.m), `${d.m === 1 ? '1 digit repeats' : `${d.m} digits repeat`}.`, 'Count the digits under the dots.',
      { step: 0, is: Array(d.m).fill('1').join(' + '), draw: { lines: [d.text] } }),
  ];
  const move = 'Times 10 moves the point one place right.';
  if (d.k) {
    s.push(work('Move past the part that stays.', { lines: [`${d.small} × ${d.text} = ${d.y}`] }, `${move} Now only the repeat follows.`, { step: 1 }));
    s.push(work('Move one whole repeat further.', { lines: [`${d.big} × ${d.text} = ${d.z}`] }, `That is ${d.big} lots of x.`, { step: 1 }));
  } else {
    s.push(check('What do we multiply x by?', ['10', '100', '1000'], String(d.big), `${d.big}. It moves one whole repeat.`, 'Move the point past one whole repeating block.',
      { step: 1, only: 1, is: Array(d.m).fill('10').join(' × ') }));
    s.push(work('Move one whole repeat to the left.', { lines: [`${d.big} × ${d.text} = ${d.z}`] }, `The point moves ${places(d.m)}. That is ${d.big} lots of x.`, { step: 1 }));
  }
  s.push(
    work('Take the smaller one away.', { lines: [`${d.z} − ${d.y} = ${d.top}`] }, 'The endless digits are the same, so they cancel.', { step: 2 }),
    work('Count the lots of x left.', { lines: [`${d.big} − ${d.small} = ${d.bottom}`] }, `So ${d.bottom} lots of x make ${d.top}.`, { step: 2, ...mineFor(served, NOTES.nines) }),
  );
  const raw = `${d.top}/${d.bottom}`;
  s.push(work('Share to find one x.', { lines: [d.g === 1 ? `${d.top} ÷ ${d.bottom} = [${raw}]` : `${d.top} ÷ ${d.bottom} = ${raw}`] },
    `${d.top} shared into ${d.bottom} equal lots.`, { step: 3, ...mineFor(served, NOTES.low) }));
  if (d.g > 1) {
    s.push(work('Simplify.', { lines: [`${d.g} × ${d.top / d.g} = ${d.top}`, `${d.g} × ${d.bottom / d.g} = ${d.bottom}`, `${raw} = [${d.low}]`] },
      `Divide the top and the bottom by ${d.g}.`, { step: 3 }));
  }
  s.push(work('Check by dividing back.', { lines: [`${d.low.replace('/', ' ÷ ')} = ${d.text}`] }, 'You get the recurring number again.', { step: 3 }));
  return { s, line: `x is ${d.text}`, last: `${raw} = [${d.low}]` };
}

function make(id, p, part, index, text) {
  const run = (w, pre, rep, { asked, shownAs, after, sub, extra = [] } = {}) => {
    const d = parts(w, pre, rep);
    const t = shownAs ?? d.text;
    const body = solve(d, part);
    const phrase = asked ?? ['as a fraction in its simplest form', 'as an improper fraction', 'to a fraction', 'as a fraction'].find((x) => text.includes(x));
    return finish({
      part, shown: text,
      marks: [mark('a', t, 'g', 'Tap the recurring number.', 'The dots show digits that never stop.', after ? { after } : {}), ...extra, asks(phrase, 'The same number, written as a fraction.', { last: true })],
      short: ['Write ', key('a', t, 'g'), ' as a fraction.'],
      s: body.s, lines: [d.g === 1 ? `${d.top} ÷ ${d.bottom} = [${d.low}]` : `${d.top}/${d.bottom} = [${d.low}]`],
      sub: sub ? sub(d.low) : `The fraction is ${d.low}.`,
    });
  };
  switch (id) {
    case 'e-one': case 'e-simplest': case 'e-two': return run(0, '', p.rep);
    case 'e-word-screen': return run(0, '', p.rep, { sub: (v) => `The screen shows ${v}.` });
    case 's-late': case 's-late2': return run(0, p.pre, p.rep);
    case 's-improper': return run(p.whole, '', p.rep);
    case 's-pair': return run(0, '', index ? p.b : p.a);
    case 's-word-tank': return run(0, '', p.rep, { sub: (v) => `The pump fills ${v} of a tank.` });
    case 'x-three': return run(0, ['', '0', '1'][index], p.d);
    case 'x-late': return run(0, ...(index ? p.b : p.a));
    case 'x-whole': { const v = index ? p.b : p.a; return run(v.whole, '', v.rep); }
    case 'x-word-laps': return index
      ? run(0, p.block[0], p.block[1], { after: '(b) ', sub: (v) => `It is ${v} of a lap.` })
      : run(0, '', p.block, { after: '(a) ', sub: (v) => `It is ${v} of a lap.` });
    default: return null;
  }
}

function build({ template, params, part, index, text }) {
  return make(template.id.split('/').at(-1), params, part, index, text);
}

const example = make('e-one', { rep: '4' }, { answer: '4/9', distractors: [] }, 0, 'Write 0.(4) as a fraction in its simplest form.');

export default {
  nodeId: 'DEC-8.03',
  steps: ['Name it and count the repeat', 'Shift the point', 'Take away', 'Share and simplify'],
  example,
  build,
};
