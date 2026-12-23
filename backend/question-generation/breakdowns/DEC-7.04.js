// "Show me" for DEC-7.04: a decimal divided by a whole number. Long division, one digit at a time.
import { dec, trim, mark, asks, key, check, work, mineFor, finish } from './lib.js';
import { scaleScreens } from './DEC-7.02.js';

const NOTES = { point: { 1: 'The point has to go in the answer too.', 2: 'Check where the point goes.', 3: 'Check where the point goes.' } };
const PLACE = ['ones', 'tenths', 'hundredths', 'thousandths', 'ten-thousandths'];

// The dividend k·f / 10^p, written with as few places as it needs.
function dividendOf(k, p, f) {
  let n = k * f, d = p;
  while (d > 0 && n % 10 === 0) { n /= 10; d--; }
  return { n, p: d };
}

function solve(k, p, f, served) {
  const dv = dividendOf(k, p, f);
  const A = dec(dv.n, dv.p), ans = trim(dec(k, p));
  const whole = Math.floor(dv.n / 10 ** dv.p);
  const digit = (j) => (j <= dv.p ? Math.floor(dv.n / 10 ** (dv.p - j)) % 10 : 0);
  const first = Math.floor(whole / f);
  let r = whole - first * f;
  const s = [];
  if (dv.p) {
    const split = [String(whole), ...Array.from({ length: dv.p }, (_, i) => (digit(i + 1) ? dec(digit(i + 1), i + 1) : null)).filter(Boolean)];
    s.push(work('Split the number into its places.', { lines: [`${A} = ${split.join(' + ')}`] }, 'Each digit after the point is a smaller piece.', { step: 0 }));
  } else {
    s.push(work('A whole number has a point too.', { lines: [`${A} = ${A}.0`] }, 'The point sits at the end.', { step: 0 }));
  }
  s.push(check('Where does the point go in the answer?', ['Straight above the point', 'Anywhere, the point does not matter'], 'Straight above the point',
    'Yes. Point above point.', 'Think of the point in the number you divide.', { step: 0, ...mineFor(served, NOTES.point) }));
  s.push(check(`How many times does ${f} go into ${whole}?`, [...new Set([first, first + 1, first ? first - 1 : first + 2])].map(String), String(first),
    `${first}. One more would be too big.`, `Count in steps of ${f}. Do not go past ${whole}.`,
    { step: 1, only: 1, is: `(${whole} − ${r}) ÷ ${f}`, draw: { lines: [`${whole} ÷ ${f}`] } }));
  s.push(work('Start with the whole ones.', { lines: [`${whole} = ${first} × ${f} + ${r}`] }, `Write ${first} before the point. ${r} is left over.`, { step: 1 }));
  for (let j = 1; j <= p; j++) {
    const d = digit(j);
    const t = r * 10 + d;
    const q = Math.floor(t / f);
    const rest = t - q * f;
    const added = j > dv.p;
    const lines = [];
    if (r) lines.push(d ? `${r} × 10 + ${d} = ${t}` : `${r} × 10 = ${t}`);
    lines.push(`${t} = ${q} × ${f} + ${rest}`);
    if (j === 1) s.push(work('One whole is ten tenths.', { lines: ['1 = 10 × 0.1'] }, 'So what is left over moves to the next place.', { step: 1 }));
    s.push(work(added ? 'Write a zero and keep dividing.' : `Now the ${PLACE[j]}.`, { lines },
      `Write ${q} in the ${PLACE[j]} place. ${rest ? `${rest} is left over.` : 'Nothing is left over.'}`,
      { step: added ? 2 : 1, ...mineFor(served, { 4: 'Carry what is left over to the next digit.' }) }));
    r = rest;
  }
  s.push(work('Read the answer off.', { lines: [`${A} ÷ ${f} = [${ans}]`] }, 'The digits, with the point above the point.', { step: 1 }));
  s.push(work('Check by multiplying back.', { lines: [`${ans} × ${f} = ${A}`] }, 'You get the number you started with.', { step: 3 }));
  return { s, A, ans, line: `${A} ÷ ${f} = [${ans}]` };
}

function make(id, { k, p, f, who }, part, index, text) {
  const dv = dividendOf(k, p, f);
  const A = dec(dv.n, dv.p), F = String(f);
  const num = (t, say, ins = 'Tap the number you divide.', extra = {}) => mark('a', t, 'g', ins, say, extra);
  const by = (t, say, ins = 'Tap what you divide by.', extra = {}) => mark('b', t, 'y', ins, say, extra);
  const done = (marks, sub) => {
    const body = solve(k, p, f, part);
    const at = (key_) => marks.find((m) => m.k === key_).t;
    return finish({ part, shown: text, marks, s: body.s, lines: [body.line], sub: sub(body.ans), short: [key('a', at('a'), 'g'), ' shared by ', key('b', at('b'), 'y'), '. Find one share.'] });
  };
  const plain = () => done([num(A, 'This is the number to be shared.'), by(F, `It is divided by ${F}.`, undefined, { after: A })], (v) => `The answer is ${v}.`);
  const story = (aT, aSay, bT, bSay, asked, asksFor, sub) => done(
    [num(aT, aSay), by(bT, bSay, undefined, { after: aT }), asks(asked, asksFor, { after: aT })], sub,
  );
  const scale = (mult, phrase, say, asked, asksFor, sub) => {
    const first = trim(dec(k, p));
    const body = scaleScreens({ n: k, p }, mult, part, {}, { s0: undefined, s2: undefined });
    return finish({
      part,
      shown: `${text} The answer to (a) is ${first}.`,
      marks: [
        mark('a', first, 'g', 'Tap the answer to (a).', `Start from ${first}.`, { after: 'The answer to (a) is ' }),
        mark('b', phrase, 'y', 'Tap how many times more.', say),
        ...(asked ? [asks(asked, asksFor)] : []),
      ],
      short: [key('b', phrase, 'y'), ' of your answer to (a), which is ', key('a', first, 'g'), '.'],
      s: body.s, lines: [body.line], sub: sub(body.ans),
    });
  };
  switch (id) {
    case 'easy-work-out': case 'easy-divide': case 'easy-calculate': case 'std-two-places': case 'std-needs-zero': case 'std-small-quotient': return plain();
    case 'easy-jugs': return story(`${A} litres`, `${A} litres of juice to share.`, `${F} jugs`, `Shared into ${F} jugs.`, 'in each jug', 'The juice in one jug.', (v) => `Each jug holds ${v} litres.`);
    case 'std-milk': return story(`${A} litres`, `${A} litres of milk to share.`, `${F} households`, `Shared among ${F} households.`, 'does each household get', 'The milk for one household.', (v) => `Each household gets ${v} litres.`);
    case 'std-cloth': return story(`${A} m`, `The cloth is ${A} m long.`, `${F} equal pieces`, `Cut into ${F} pieces.`, 'How long is each piece', 'The length of one piece.', (v) => `Each piece is ${v} m long.`);
    case 'std-days': return story(`${A} km`, `${A} km in all.`, `${F} days`, `Over ${F} days.`, 'cover each day', 'The distance for one day.', (v) => `The driver covers ${v} km each day.`);
    case 'exam-rope':
      if (index === 0) return story(`${A} m`, `The rope is ${A} m long.`, `${F} equal pieces`, `Cut into ${F} pieces.`, 'the length of one piece', 'One piece of the rope.', (v) => `One piece is ${v} m long.`);
      return scale(2, '2 pieces', 'Two pieces means 2 times one.', 'the total length', 'The two pieces together.', (v) => `2 pieces are ${v} m long.`);
    case 'exam-ten-times':
      if (index === 0) return plain();
      return scale(10, '10 ×', 'Multiply the answer to (a) by 10.', null, null, (v) => `The answer is ${v}.`);
    case 'exam-hundred-times':
      if (index === 0) return plain();
      return scale(100, '100 ×', 'Multiply the answer to (a) by 100.', null, null, (v) => `The answer is ${v}.`);
    case 'exam-sessions':
      if (index === 0) return story(`${A} units`, `${A} units of power in all.`, `${F} equal sessions`, `Over ${F} sessions.`, 'in one session', 'The power for one session.', (v) => `It uses ${v} units in one session.`);
      return scale(10, '10 sessions', '10 sessions means 10 times one.', 'the units used', 'The power for all of them.', (v) => `It uses ${v} units in 10 sessions.`);
    default: return null;
  }
}

function build({ template, params, part, index, text }) {
  return make(template.id.split('/t-')[1], params, part, index, text);
}

const example = make('easy-work-out', { k: 24, p: 1, f: 3 }, { answer: '2.4', distractors: [] }, 0, 'Work out 7.2 ÷ 3.');

export default {
  nodeId: 'DEC-7.04',
  steps: ['Place the point', 'Divide digit by digit', 'Add zeros if needed', 'Check by multiplying'],
  example,
  build,
};
