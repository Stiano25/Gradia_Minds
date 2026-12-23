// "Show me" for DEC-8.06: standard form. First number from 1 up to 10, count the places, give the power its sign.
import { dec, trim, read, mark, asks, key, check, work, mineFor, finish, places } from './lib.js';

const pow = (e) => `10^${e < 0 ? '−' : ''}${Math.abs(e)}`;
const ones = (k) => (k ? Array(k).fill('1').join(' + ') : '0');
const NOTES = {
  sign: { 1: 'Check the sign of the power.' },
  count: { 2: 'Count the places the point moves, not the zeros.', 3: 'Count only the places the point moves.' },
  first: { 4: 'The first number must be less than ten.', 5: 'The first number must be at least one.' },
};

// An ordinary number as { mant, e }: mant from 1 up to 10.
export function standard(text) {
  const v = read(text);
  const digits = String(v.n).replace(/0+$/, '');
  const e = String(v.n).length - 1 - v.p;
  const mant = digits.length > 1 ? `${digits[0]}.${digits.slice(1)}` : digits;
  return { mant, e };
}

// Ordinary number → standard form.
function toForm(N, served) {
  const { mant, e } = standard(N);
  const k = Math.abs(e);
  const big = e > 0;
  const times = (m) => { const v = read(mant); const p = v.p - m; return p > 0 ? trim(dec(v.n, p)) : String(v.n * 10 ** -p); };
  const answer = `${mant} x 10^${e}`;
  const s = [
    work('Standard form has two parts.', { lines: ['first: from one up to ten', 'then: times ten to a power'] }, 'The first number has one digit before the point.', { step: 0 }),
    check('Which can be the first number?', [mant, times(1), times(-1)], mant, `${mant}. It is from one up to ten.`, 'One digit, not zero, goes before the point.',
      { step: 0, is: `${N} ÷ ${pow(e)}`, ...mineFor(served, NOTES.first) }),
    check('How many places does the point move?', [k - 1, k, k + 1].filter((x) => x > 0).map(String), String(k), `${places(k)}. Count each jump of the point.`,
      'Count from where the point is to its new place.', { step: 1, is: ones(k), draw: { lines: [`${N} → ${mant}`] }, ...mineFor(served, NOTES.count) }),
    work('Big or small gives the sign.', { lines: ['ten or more: positive power', 'below one: negative power'] }, 'A minus power makes a number small.', { step: 2 }),
    check('Is this power positive or negative?', ['Positive', 'Negative'], big ? 'Positive' : 'Negative', `${big ? 'Positive' : 'Negative'}. ${N} is ${big ? 'ten or more' : 'below one'}.`,
      `Is ${N} a big number or a small one?`, { step: 2, ...mineFor(served, NOTES.sign) }),
    work('Put the two parts together.', { lines: [`${N} = ${mant} × ${pow(e)}`] }, 'First number, then ten to the power.', { step: 3, ans: answer }),
  ];
  return { s, line: `${N} = ${mant} × ${pow(e)}`, mant, e };
}

// Standard form → ordinary number.
function toOrdinary(mant, e, answer) {
  const k = Math.abs(e);
  const big = e > 0;
  const tens = `1${'0'.repeat(k)}`;
  return {
    s: [
      work('The power says how far to move.', { lines: ['positive: move right, bigger', 'negative: move left, smaller'] }, 'The point moves one place for each ten.', { step: 2 }),
      check('Which way does the point move?', ['Right', 'Left'], big ? 'Right' : 'Left', `${big ? 'Right' : 'Left'}. The power is ${big ? 'positive' : 'negative'}.`, 'Look for a minus on the power.', { step: 2 }),
      work('See what the power means.', { lines: [big ? `${pow(e)} = ${tens}` : `${pow(e)} = 1 ÷ ${tens}`] }, `So the point moves ${places(k)}.`, { step: 1 }),
      work(`Move the point ${places(k)} ${big ? 'right' : 'left'}.`, { lines: [`${mant} × ${pow(e)} = [${answer}]`] }, 'Fill any empty places with zeros.', { step: 3 }),
    ],
    line: `${mant} × ${pow(e)} = [${answer}]`,
  };
}

const ASKED = ['in standard form', 'in correct standard form', 'as a number in standard form', 'in the form a x 10^n', 'as an ordinary number', 'in millions of shillings'];

function make(id, p, part, index, text) {
  const asked = [...ASKED].reverse().find((x) => text.includes(x));
  const phrase = text.includes('as a number in standard form') ? 'as a number in standard form' : asked;
  const tail = (t) => asks(phrase, 'This is the way to write the answer.', { last: true, ...t });
  const done = (body, marks, sub, short, shown = text) => finish({ part, shown, marks, s: body.s, lines: [body.line], sub, short });
  const single = (N, numT = N, say = 'This is the number to change.', sub = (v) => `The answer is ${v}.`) => {
    const body = toForm(N, part);
    return done(body, [mark('n', numT, 'g', 'Tap the number to change.', say), tail()], sub(part.answer), ['Write ', key('n', numT, 'g'), ' ', key('asked', phrase, 'u'), '.']);
  };
  const back = (mant, e, t, sub = (v) => `The answer is ${v}.`) => {
    const body = toOrdinary(mant, e, part.answer);
    return done(body, [mark('n', t, 'g', 'Tap the number in standard form.', 'This is short for a long number.'), tail()], sub(part.answer), ['Write ', key('n', t, 'g'), ' ', key('asked', phrase, 'u'), '.']);
  };
  // A later part that starts from the answer to (a).
  const later = (marks, body, sub, short) => {
    const first = part.earlier[0].answer;
    return finish({
      part, shown: `${text} The answer to (a) is ${first}.`,
      marks: [...marks, mark('a', first, 'g', 'Tap the answer to (a).', 'This was found in part (a).', { after: 'The answer to (a) is ' })],
      s: body.s, lines: [body.line], sub, short: [...short, ' (a) gave ', key('a', first, 'g'), '.'],
    });
  };
  const num = (n, pl) => trim(dec(n, pl));
  switch (id) {
    case 'e-small-sf': case 'e-big-sf': case 's-express-small': case 's-form-an': return single(num(p.n, p.p));
    case 'e-word-thin': { const N = num(p.n, p.p); return single(N, `${N} m`, `One sheet is ${N} m thick.`, (v) => `The thickness is ${v} m.`); }
    case 's-word-cell': { const N = num(p.n, p.p); return single(N, `${N} m`, `The cell is ${N} m across.`, (v) => `The width is ${v} m.`); }
    case 'e-ord-big': case 's-ord-small': {
      const { mant, e } = standard(num(p.n, p.p));
      return back(mant, e, `${mant} x 10^${e}`);
    }
    case 's-fix': {
      const N = num(p.n, p.p);
      const { mant, e } = standard(N);
      const v = read(mant);
      const wide = v.p ? trim(dec(v.n, v.p - 1)) : String(v.n * 10);
      const t = `${wide} x 10^${e - 1}`;
      const from = `${wide} × ${pow(e - 1)}`, to = `${mant} × ${pow(e)}`;
      const body = {
        s: [
          work('The first number has a rule.', { lines: ['from one up to ten'] }, `${wide} breaks the rule, so change it.`, { step: 0 }),
          check('Which can be the first number?', [mant, wide], mant, `${mant}. It is from one up to ten.`, 'It has one digit before the point.', { step: 0, is: `${wide} ÷ 10`, ...mineFor(part, NOTES.first) }),
          work('See what was taken out.', { lines: [`${wide} = ${mant} × 10`] }, 'One ten must move into the power.', { step: 1 }),
          check('What happens to the power?', ['Goes up by one', 'Goes down by one'], 'Goes up by one', 'Up. The extra ten joins the power.', 'The extra ten has to be kept somewhere.', { step: 2, ...mineFor(part, NOTES.sign) }),
          work('Write it correctly.', { lines: [`${from} = ${to}`] }, 'Same value, now in standard form.', { step: 3, ans: part.answer }),
        ],
        line: `${from} = ${to}`,
      };
      return done(body, [mark('n', t, 'g', 'Tap what was written.', `${p.who} wrote this.`), tail()], `The answer is ${part.answer}.`, ['Rewrite ', key('n', t, 'g'), ' correctly.']);
    }
    case 'x-paper-stack': {
      const thick = num(p.tn, p.tp), count = num(p.cn, p.cp);
      if (index === 0) return single(thick, `${thick} m`, `One sheet is ${thick} m thick.`);
      if (index === 1) return single(count, `${count} sheets`, `The stack has ${count} sheets.`);
      const a = standard(thick), b = standard(count);
      const ma = read(a.mant), mb = read(b.mant);
      const prod = trim(dec(ma.n * mb.n, ma.p + mb.p));
      const sum = a.e + b.e;
      const last = standard(prod);
      const E = sum + last.e;
      const body = {
        s: [
          work('Height is thickness times number of sheets.', { lines: [`${thick} × ${count}`] }, 'Every sheet adds its thickness.'),
          work('Write both in standard form.', { lines: [`${thick} = ${a.mant} × ${pow(a.e)}`, `${count} = ${b.mant} × ${pow(b.e)}`] }, 'Now the big and small parts are easy.', { step: 3 }),
          work('Multiply the first numbers.', { lines: [`${a.mant} × ${b.mant} = ${prod}`] }, 'The question gives you this one.'),
          check('What do we do with the powers?', ['Add them', 'Multiply them'], 'Add them', 'Add them. Each power counts tens.', 'Each power counts how many tens. Put them together.', { step: 2 }),
          work('Put the tens together.', { lines: [`${pow(a.e)} × ${pow(b.e)} = ${pow(sum)}`] }, 'Add the two powers.', { step: 2 }),
          ...(last.e ? [
            work('The first number must be under ten.', { lines: [`${prod} = ${last.mant} × ${pow(last.e)}`] }, 'Take one ten out and give it to the power.', { step: 0 }),
          ] : []),
          work('Write the height.', { lines: [`${prod} × ${pow(sum)} = ${last.mant} × ${pow(E)}`] }, 'That is the height in metres.', { step: 3, ans: part.answer }),
        ],
        line: `${thick} × ${count} = ${last.mant} × ${pow(E)}`,
      };
      return later([mark('t', `${thick} m`, 'y', 'Tap how thick one sheet is.', 'One sheet.'), mark('c', `${count} sheets`, 'y', 'Tap how many sheets there are.', 'All the sheets.'), asks('the height of the stack', 'How tall the whole pile is.')],
        body, `The height is ${part.answer} m.`, ['Height of ', key('c', `${count} sheets`, 'y'), ', each ', key('t', `${thick} m`, 'y'), '.']);
    }
    case 'x-times-1000': case 'x-chip': {
      const N = num(p.n, p.p);
      const { mant, e } = standard(N);
      if (index === 0) return single(N, id === 'x-chip' ? `${N} m` : N, undefined, id === 'x-chip' ? (v) => `The width is ${v} m.` : undefined);
      const E = e + 3;
      const times = {
        s: [
          work('Write one thousand as a power.', { lines: ['1000 = 10^3'] }, 'Three tens multiplied together.', { step: 1 }),
          check('What happens to the power?', ['It goes up', 'It goes down'], 'It goes up', 'Up. Times 1000 adds three tens.', 'Times 1000 makes the number bigger.', { step: 2 }),
          work('Add the powers.', { lines: [`${mant} × ${pow(e)} × 1000 = ${mant} × ${pow(E)}`] }, 'The first number stays the same.', { step: 3, ans: part.answer }),
        ],
        line: `${mant} × ${pow(e)} × 1000 = ${mant} × ${pow(E)}`,
      };
      if (id === 'x-times-1000') {
        return later([mark('t', 'x 1000', 'y', 'Tap what you do to the number.', 'Make it 1000 times bigger.'), tail()], times, `The answer is ${part.answer}.`, [key('t', 'x 1000', 'y'), ' to your number.']);
      }
      if (index === 1) {
        return later([mark('t', '1000 of these switches', 'y', 'Tap how many switches.', '1000 switches side by side.'), asks('the width', 'All the switches in a row.')], times, `The width is ${part.answer} m.`,
          ['Width of ', key('t', '1000 of these switches', 'y'), '.']);
      }
      const body = toOrdinary(mant, E, part.answer);
      body.s.unshift(work('First find the answer to (b).', { lines: ['1000 = 10 × 10 × 10', `${mant} × ${pow(e)} × 1000 = ${mant} × ${pow(E)}`] }, 'Times 1000 adds three to the power.'));
      return later([tail()], body, `The answer is ${part.answer}.`, ['Write part (b) ', key('asked', phrase, 'u'), '.']);
    }
    case 'x-fund': {
      const N = num(p.n, p.p);
      if (index === 0) return single(N, `${N} shillings`, 'This is the money raised.', (v) => `The amount is ${v} shillings.`);
      const millions = part.answer;
      const body = {
        s: [
          work('One million has six zeros.', { lines: ['1000000 = 10^6'] }, 'A million is a thousand thousands.', { step: 1 }),
          check('How do we count the millions?', ['Divide by a million', 'Multiply by a million'], 'Divide by a million', 'Yes. See how many millions fit.', 'Count how many millions fit inside.', {}),
          work('Take the six zeros off.', { lines: [`${N} = ${millions} × 1000000`, `${N} ÷ 1000000 = [${millions}]`] }, 'That many millions.', { step: 3 }),
        ],
        line: `${N} ÷ 1000000 = [${millions}]`,
      };
      return done(body, [mark('n', `${N} shillings`, 'g', 'Tap the money raised.', 'This is the amount.'), asks('in millions of shillings', 'Count how many millions there are.')],
        `That is ${millions} million shillings.`, ['Write ', key('n', `${N} shillings`, 'g'), ' ', key('asked', 'in millions of shillings', 'u'), '.']);
    }
    default: return null;
  }
}

function build({ template, params, part, index, text }) {
  return make(template.id.split('/').at(-1), params, part, index, text);
}

const example = make('e-big-sf', { n: 45000, p: 0 }, { answer: '4.5 x 10^4', distractors: [] }, 0, 'Write 45000 in standard form.');

export default {
  nodeId: 'DEC-8.06',
  steps: ['Place the point', 'Count the places', 'Sign of the power', 'Write it'],
  example,
  build,
};
