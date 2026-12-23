// "Show me" for DEC-8.02: a fraction that gives a recurring decimal. Divide until what is left comes back.
import { mark, asks, key, check, work, mineFor, finish, longDivide, PLACE } from './lib.js';

const NOTES = {
  turn: { 5: 'Divide the top by the bottom.', 6: 'The two numbers do not sit each side of a point.' },
  stop: { 2: 'Only the repeating digits are marked.', 4: 'Check which digits come back.' },
  show: { 1: 'Show the repeat. Do not just stop.', 3: 'Keep the digits that come before the repeat.' },
};

// p/q as { q0, pre, rep }: the digits before the repeat and the repeating block, all as text.
export function recurring(p, q) {
  const d = longDivide(p, q, 40);
  const all = d.digits.map((x) => x.q).join('');
  const pre = all.slice(0, d.repeatAt), rep = all.slice(d.repeatAt);
  return { ...d, pre, rep, text: `${d.q0}.${pre}(${rep})` };
}

function solve(p, q, served) {
  const d = recurring(p, q);
  const step = (x) => `${x.r} × 10 = ${x.q} × ${q} + ${x.rest}`;
  const [one, ...more] = d.digits;
  const back = d.digits.at(-1).rest;
  const s = [
    work('See how many whole ones fit.', { lines: [`${p} = ${d.q0} × ${q} + ${d.whole.r}`] },
      `Write ${d.q0}, then the point. ${d.whole.r} is left.`, { step: 0, ...mineFor(served, NOTES.turn) }),
    work('One whole is ten tenths.', { lines: ['1 = 10 × 0.1'] }, 'So multiply what is left by 10 each time.', { step: 0 }),
    check(`How many times does ${q} go into ${one.t}?`, [...new Set([one.q, one.q + 1, one.q ? one.q - 1 : one.q + 2])].sort((a, b) => a - b).map(String), String(one.q),
      `${one.q}. One more would be too big.`, `Count in steps of ${q}. Do not go past ${one.t}.`,
      { step: 0, only: 1, is: `(${one.t} − ${one.rest}) ÷ ${q}`, draw: { lines: [`${one.t} ÷ ${q}`] } }),
    work(`Find the ${PLACE[1]}.`, { lines: one.lines }, `Write ${one.q}. ${one.rest} is left over.`, { step: 0 }),
  ];
  if (more.length) {
    s.push(work('Carry on the same way.', { lines: more.map(step) }, more.length === 1 ? `The next digit is ${more[0].q}.` : `The next digits are ${more.map((x) => x.q).join(', ')}.`, { step: 0 }));
  }
  s.push(
    check(`${back} is left over again. What happens next?`, ['The digits repeat', 'The division ends'], 'The digits repeat',
      'Yes. The same steps come round again.', 'You had that left over before. What came after it?', { step: 1 }),
    work('Stop when a left over comes back.', { lines: d.pre ? [`Before the repeat: ${[...d.pre].join(', ')}`, `Repeating: ${[...d.rep].join(', ')}`] : [`Repeating: ${[...d.rep].join(', ')}`] },
      'These digits go on for ever.', { step: 1, ...mineFor(served, NOTES.stop) }),
  );
  s.push(work('Mark only the digits that repeat.', { lines: [`${p} ÷ ${q} = [${d.text}]`] },
    'The dots mark the repeat. When you type, use a bracket.', { step: 2, ...mineFor(served, NOTES.show) }));
  // The bottom in its simplest form has a factor that is not 2 or 5, so the division never ends.
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const low = q / gcd(p, q);
  const factor = [3, 7, 11, 13].find((f) => low % f === 0);
  s.push(work('Check the bottom number.', { lines: [...(low !== q ? [`${p}/${q} = ${p / (q / low)}/${low}`] : []), `${low} = ${factor} × ${low / factor}`] },
    `It has ${factor} in it, not just twos and fives. So it recurs.`, { step: 3 }));
  return { s, d, line: `${p} ÷ ${q} = [${d.text}]` };
}

function make(id, p, part, index, text) {
  const done = (a, b, marks, sub, short) => {
    const body = solve(a, b, part);
    return finish({ part, shown: text, marks, s: body.s, lines: [body.line], sub: sub(body.d.text), short });
  };
  const ASKED = ['with a bracket round the digits that repeat', 'as a recurring decimal', 'to a recurring decimal'];
  const plain = (a, b) => {
    const t = `${a}/${b}`;
    const asked = ASKED.find((x) => text.includes(x));
    return done(a, b, [
      mark('a', t, 'g', 'Tap the fraction.', 'This is the fraction to change.'),
      asks(asked, 'A decimal whose digits go on for ever.', { after: t }),
    ], (v) => `The answer is ${v}.`, ['Write ', key('a', t, 'g'), ' as a recurring decimal.']);
  };
  switch (id) {
    case 'e-single': case 'e-pre': case 'e-express': case 's-two': case 's-late': case 's-improper': case 's-prime-check': return plain(p.p, p.q);
    case 'e-word-chapatis': {
      const t = `${p.p}/${p.q}`;
      return done(p.p, p.q, [mark('a', t, 'g', "Tap one friend's share.", `Each friend gets ${t} of a chapati.`, { last: true }), asks('as a recurring decimal', 'A decimal whose digits go on for ever.')],
        (v) => `Each friend gets ${v} of a chapati.`, ["One friend's share ", key('a', t, 'g'), ' as a recurring decimal.']);
    }
    case 's-word-laps': {
      const k = index ? 5 : 1;
      const lap = `${p.q} minutes`;
      const marks = index
        ? [mark('a', lap, 'g', 'Tap the time for one lap.', `One lap takes ${p.q} minutes.`), mark('b', '5 minutes', 'y', 'Tap the time asked about.', 'The time is 5 minutes.', { after: lap }), asks('How many laps', 'Laps in that time.')]
        : [mark('a', lap, 'g', 'Tap the time for one lap.', `One lap takes ${p.q} minutes.`), mark('b', 'one minute', 'y', 'Tap the time asked about.', 'We want just one minute.', { after: lap }), asks('the fraction of a lap', 'How much of a lap is covered.')];
      const body = solve(k, p.q, part);
      return finish({
        part, shown: text, marks,
        s: [work(index ? 'In 5 minutes, take five shares.' : 'One lap is shared over the minutes.', { lines: [`${k}/${p.q}`] }, `That is ${k}/${p.q} of a lap.`), ...body.s],
        lines: [body.line], sub: `${p.who} covers ${body.d.text} of a lap.`,
        short: ['One lap takes ', key('a', lap, 'g'), '. How much in ', key('b', index ? '5 minutes' : 'one minute', 'y'), '?'],
      });
    }
    case 'x-hence': return plain(index ? p.k : 1, p.q);
    case 'x-eleven': return plain(index ? p.b : p.a, 11);
    case 'x-improper': return plain(index ? p.p + p.q : p.p, p.q);
    case 'x-twist': return plain(...(index ? p.b : p.a));
    default: return null;
  }
}

function build({ template, params, part, index, text }) {
  return make(template.id.split('/').at(-1), params, part, index, text);
}

const example = make('e-single', { p: 2, q: 3 }, { answer: '0.(6)', distractors: [] }, 0, 'Write 2/3 as a recurring decimal.');

export default {
  nodeId: 'DEC-8.02',
  steps: ['Divide', 'Spot the pattern', 'Mark the repeat', 'Check the bottom'],
  example,
  build,
};
