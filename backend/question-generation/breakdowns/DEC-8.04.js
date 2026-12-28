// "Show me" for DEC-8.04: rounding to decimal places. Keep, look at the next digit, add one or keep.
// Also the shared rounding screens used by DEC-8.05.
import { dec, trim, read, mark, asks, key, check, work, mineFor, finish, chart, PLACE_NAME } from './lib.js';

const pow = (p) => 10 ** p;
// A place value as text: place 2 is 0.01, place -3 is 1000.
const unitText = (k) => (k > 0 ? dec(1, k) : String(pow(-k)));
// How big one step is at that place, said in words. The sum is its meaning: ten tenths make 1.
const STEP = ['tenth', 'hundredth', 'thousandth', 'ten-thousandth', 'hundred-thousandth', 'millionth'];
const MANY = ['ten', 'a hundred', 'a thousand', 'ten thousand', 'a hundred thousand', 'a million'];
const unitScreen = (k, extra) => work(`We kept ${STEP[k - 1]}s.`, { lines: [`${pow(k)} × ${unitText(k)} = 1`] },
  `${MANY[k - 1].replace(/^./, (c) => c.toUpperCase())} ${STEP[k - 1]}s make 1. So one ${STEP[k - 1]} is ${unitText(k)}.`, extra);

/**
 * Round n / 10^p at place k (k places after the point; negative for tens, hundreds...).
 * `shown` is the answer as the question wants it written.
 */
export function roundScreens({ n, p }, k, served, { shown, notes = {}, drop = [], lead = [], on = { keep: 0, look: 1, up: 2, write: 3 } }) {
  const N = dec(n, p);
  const step = pow(p - k);
  const kept = Math.floor(n / step);
  const cut = k >= 0 ? dec(kept, k) : String(kept * pow(-k));
  const digits = String(n).padStart(p + 1, '0');
  const at = digits.length - (p - k); // index of the deciding digit
  const decider = Number(digits[at]);
  const last = Number(digits[at - 1] ?? 0);
  const up = decider >= 5;
  const ans = shown;
  const others = [last, Number(digits.at(-1)), (decider + 1) % 10, (decider + 3) % 10].filter((x) => x !== decider);
  // The part cut off, one place at a time, so each digit can be seen on its own.
  const tail = [];
  for (let j = at; j < digits.length; j++) {
    const d = Number(digits[j]);
    const q = digits.length - 1 - j; // places from the right end of n
    if (d) tail.push({ text: trim(dec(d * pow(q), p)) });
  }
  const split = `${N} = ${[cut, ...tail.map((t) => t.text)].join(' + ')}`;
  // In a whole number, say what the deciding value is made of.
  const tens = digits.length - 1 - at - p;
  const worth = tens >= 1 && decider ? [`${decider} × ${pow(tens)} = ${tail[0].text}`] : [];
  const s = [
    ...lead,
    work('See the last place we keep.', { chart: chart([N], { lit: [k] }) }, `We keep up to the ${PLACE_NAME(k)} place.`, { step: on.keep }),
    work('Split after the last digit we keep.', { lines: [split, ...worth] }, `We keep ${cut}. The rest is cut off.`, { step: on.keep, ...mineFor(served, notes.keep ?? {}) }),
    check('Which digit decides what happens?', [...new Set([decider, others[0], others[1]])].map(String), String(decider),
      `${decider}. It is just after the kept part.`, 'Look at the first digit of the part cut off.', { step: on.look, is: String(decider), draw: { lines: [split] } }),
    work('The rule for that digit.', { lines: ['five or more: add one', 'four or less: keep it'] }, 'Only the next digit decides. Ignore the others.', { step: on.look, ...mineFor(served, notes.look ?? {}) }),
    check('So what happens to the kept part?', ['Add one', 'Leave it'], up ? 'Add one' : 'Leave it',
      `${up ? 'Add one' : 'Leave it'}. ${decider} is ${up ? 'five or more' : 'four or less'}.`, `Is ${decider} five or more?`, { step: on.up }),
  ];
  if (up) {
    const bumped = k >= 0 ? dec(kept + 1, k) : String((kept + 1) * pow(-k));
    if (k > 0) s.push(unitScreen(k, { step: on.up }));
    // Ten is said on the add-one screen itself. A bigger step is first shown as part of the kept number.
    if (k < -1) s.push(work('One step at the last kept place.', { lines: [`${kept} × ${unitText(k)} = ${cut}`] }, `That step is ${unitText(k)}.`, { step: on.up }));
    s.push(work(k === -1 ? 'One more ten.' : 'Add one to the last kept digit.', { lines: [`${cut} + ${unitText(k)} = ${bumped}`] },
      /9$/.test(String(kept)) ? 'A nine becomes ten, so carry one to the left.' : 'Only the last kept digit goes up.', { step: on.up, ...mineFor(served, notes.carry ?? {}) }));
  }
  const zero = /\.\d*0$/.test(ans);
  s.push(work('Write the answer.', { lines: [`[${ans}]`] }, k < 0 ? 'Zeros fill the empty places, so the size stays.' : zero ? 'The zero at the end stays. It shows the places.' : drop[0] ?? 'Nothing is written after the last kept place.',
    { step: on.write, ...mineFor(served, notes.write ?? {}) }));
  return { s, ans, line: `${N} → [${ans}]` };
}

// "Hence": f lots of the rounded answer.
export function lots(value, f, shown, { repeat } = {}) {
  const v = read(value);
  const line = repeat ? `${Array(f).fill(value).join(' + ')} = [${shown}]` : `${value} × ${f} = [${shown}]`;
  return { s: [work(repeat ? 'Add it up that many times.' : 'Use the rounded value, not the long one.', { lines: [line] }, 'Multiply the answer you rounded.')], line, v };
}

export const NOTES = {
  keep: { 4: 'Keep only as many places as asked.', 5: 'Keep the places after the point.' },
  look: { 1: 'Look at the next digit before you cut.' },
  carry: { 3: 'A nine plus one carries to the next digit.' },
  write: { 2: 'Keep the number of places asked, zeros too.' },
};

function round(n, p, k) { return Math.floor(n / pow(p - k)) + (Math.floor(n / pow(p - k - 1)) % 10 >= 5 ? 1 : 0); }
const fixed = (m, k) => (k >= 0 ? dec(m, k) : String(m * pow(-k)));

function make(id, { n, p }, part, index, text) {
  const N = dec(n, p);
  const places = { 'easy-1dp': 1, 'easy-2dp': 2, 'easy-correct-to': 2, 'easy-till': 2, 'std-2dp': 2, 'std-stopwatch': 1, 'std-hundredth': 2, 'std-3dp': 3, 'std-probe': 1, 'exam-rice': 2, 'exam-plain': 1, 'exam-bill': 2, 'exam-market': 2 }[id];
  if (places === undefined) return null;
  const rounded = round(n, p, places);
  const first = fixed(rounded, places);
  const num = (t, say = 'This is the number to round.') => mark('n', t, 'g', 'Tap the number to round.', say);
  const single = (numT, howT, say, sub, { words } = {}) => {
    const body = roundScreens({ n, p }, places, part, { shown: part.answer, notes: NOTES,
      lead: words ? [check(`How many places is ${words}?`, ['1', '2', '3'], String(places), `${places} places after the point.`, 'A cent is one hundredth of a shilling.', { step: 0, is: Array(places).fill('1').join(' + ') })] : [] });
    return finish({ part, shown: text, marks: [num(numT), mark('how', howT, 'u', 'Tap how far to round.', say)], s: body.s, lines: [body.line], sub: sub(body.ans),
      short: ['Round ', key('n', numT, 'g'), ': ', key('how', howT, 'u'), '.'] });
  };
  const ans = (v) => `The answer is ${v}.`;
  switch (id) {
    case 'easy-1dp': case 'std-3dp': case 'std-2dp': case 'easy-2dp': case 'easy-correct-to': case 'std-hundredth': {
      const how = ['1 decimal place', '2 decimal places', '3 decimal places', '2 d.p.', 'the nearest hundredth'].find((x) => text.includes(x));
      return single(N, how, how.includes('hundredth') ? 'Hundredths are the second place.' : `Keep ${places} after the point.`, ans, how.includes('hundredth') ? { words: 'a hundredth' } : {});
    }
    case 'easy-till': return single(`KSh ${N}`, 'the nearest cent', 'A cent is one hundredth of a shilling.', (v) => `The bill is KSh ${v}.`, { words: 'a cent' });
    case 'std-stopwatch': return single(`${N} seconds`, '1 d.p.', 'Keep one digit after the point.', (v) => `The time is ${v} seconds.`);
    case 'std-probe': return single(`${N} million km`, '1 decimal place', 'Keep one digit after the point.', (v) => `The distance is ${v} million km.`);
  }
  // Exam questions: (a) rounds, (b) multiplies the answer, (c) rounds again.
  const later = (phrase, say, asked, asksFor, body, sub, short) => finish({
    part,
    shown: `${text} The answer to (a) is ${first}.`,
    marks: [mark('a', first, 'g', 'Tap the answer to (a).', `Start from ${first}.`, { after: 'The answer to (a) is ' }), mark('b', phrase, 'y', 'Tap what the new part adds.', say), ...(asked ? [asks(asked, asksFor)] : [])],
    short: short ?? [key('b', phrase, 'y'), ': use your answer to (a), ', key('a', first, 'g'), '.'],
    s: body.s, lines: [body.line], sub: sub(part.answer),
  });
  const times = (f) => lots(first, f, part.answer);
  switch (id) {
    case 'exam-rice':
      if (index === 0) return single(`KSh ${N}`, '2 decimal places', 'Keep two digits after the point.', (v) => `The price is KSh ${v}.`);
      if (index === 1) return later('3 kg', 'Three kilograms means 3 times.', 'the cost', 'The money for all of it.', times(3), (v) => `3 kg cost KSh ${v}.`);
      {
        const cost = 3 * rounded;
        const C = dec(cost, 2);
        const body = roundScreens({ n: cost, p: 2 }, -1, part, { shown: part.answer, notes: NOTES, lead: [work('(b) asked the cost of 3 kg.', { lines: [`${first} + ${first} + ${first} = ${C}`] }, 'Three kilograms is three lots.')] });
        return later('the nearest 10 shillings', 'Round to whole tens.', null, null, body, (v) => `It is about KSh ${v}.`, ['(b) was the cost of 3 kg. Round it to ', key('b', 'the nearest 10 shillings', 'y'), '.']);
      }
    case 'exam-plain':
      if (index === 0) return single(N, '1 decimal place', 'Keep one digit after the point.', ans);
      return later('4 ×', 'Multiply by 4.', null, null, times(4), ans);
    case 'exam-bill':
      if (index === 0) return single(`KSh ${N}`, 'the nearest cent', 'A cent is one hundredth of a shilling.', (v) => `The bill is KSh ${v}.`, { words: 'a cent' });
      return later('2 bills', 'Two bills means 2 times.', 'the total', 'The money for both bills.', times(2), (v) => `The total is KSh ${v}.`);
    case 'exam-market':
      if (index === 0) return single(`${N} kg`, '2 decimal places', 'Keep two digits after the point.', (v) => `The mass is ${v} kg.`);
      return later('5 such bags', 'Five bags means 5 times.', 'the mass', 'All the bags together.', times(5), (v) => `5 bags are ${v} kg.`);
    default: return null;
  }
}

function build({ template, params, part, index, text }) {
  return make(template.id.split('/t-')[1], params, part, index, text);
}

const example = make('easy-2dp', { n: 41632, p: 4 }, { answer: '4.16', distractors: [] }, 0, 'Round off 4.1632 to 2 decimal places.');

export default {
  nodeId: 'DEC-8.04',
  steps: ['Find what to keep', 'Look at the next digit', 'Decide', 'Write the answer'],
  example,
  build,
};
