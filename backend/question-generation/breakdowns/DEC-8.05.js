// "Show me" for DEC-8.05: significant figures. Find the first figure, count, then round as in DEC-8.04.
import { dec, trim, mark, asks, key, check, work, finish } from './lib.js';
import { roundScreens, lots } from './DEC-8.04.js';

const NOTES = {
  keep: { 3: 'Keep only as many figures as asked.', 5: 'Keep as many figures as asked, not just one.' },
  look: { 2: 'Look at the next digit and round.' },
  write: { 4: 'Keep the zeros that hold the places.' },
  first: { 1: 'Count figures from the first one, not places after the point.' },
};
const figures = (k) => `${k} significant ${k === 1 ? 'figure' : 'figures'}`;

// The place (digits after the point) that the last kept figure falls on.
function placeOf(n, p, sf) {
  const s = String(n).padStart(p + 1, '0');
  const i = s.search(/[1-9]/);
  return sf - 1 - (s.length - p - 1 - i);
}
const rounded = (n, p, k) => Math.floor(n / 10 ** (p - k)) + (Math.floor(n / 10 ** (p - k - 1)) % 10 >= 5 ? 1 : 0);
const written = (m, k) => (k >= 0 ? dec(m, k) : String(m * 10 ** -k));

function solve({ n, p }, sf, served, shown, lead = []) {
  const N = dec(n, p);
  const digits = String(n).padStart(p + 1, '0');
  const i = digits.search(/[1-9]/);
  const d1 = Number(digits[i]);
  const power = digits.length - p - 1 - i; // 0 for ones, 1 for tens, -1 for tenths
  const value = trim(dec(d1 * 10 ** (power + p), p));
  const rest = trim(dec(n - d1 * 10 ** (power + p), p));
  const lines = [`${N} = ${value} + ${rest}`];
  if (power >= 1 && d1 > 1) lines.push(`${d1} × ${10 ** power} = ${value}`);
  const others = [0, Number(digits.at(-1)), (d1 % 9) + 1].filter((x) => x !== d1);
  const first = [
    check('Which is the first digit that is not zero?', [...new Set([d1, others[0], others[1]])].map(String), String(d1), `${d1}. This is the first significant figure.`,
      'Start from the left and skip zeros.', { step: 0, is: String(d1), draw: { lines: [N] } }),
    work('Count figures from that digit.', { lines }, `We need ${figures(sf)}, starting at the ${d1}. Zeros after it count.`, { step: 1 }),
  ];
  const k = placeOf(n, p, sf);
  const body = roundScreens({ n, p }, k, served, { shown, notes: NOTES, lead: [...lead, ...first], on: { keep: 1, look: 2, up: 2, write: 3 } });
  const note = (served.distractors || []).filter((d) => d.mistakeId.endsWith('/m1'));
  if (note.length) first[1].mine = Object.fromEntries(note.map((d) => [d.value, NOTES.first[1]]));
  return body;
}

function make(id, { n, p }, part, index, text) {
  const N = dec(n, p);
  const single = (numT, sf, sub, { say = `Keep ${figures(sf)}.` } = {}) => {
    const body = solve({ n, p }, sf, part, part.answer);
    const how = [`${sf} significant figures`, `${sf} significant figure`, `${sf} s.f.`].find((x) => text.includes(x));
    return finish({ part, shown: text, marks: [mark('n', numT, 'g', 'Tap the number to round.', 'This is the number to round.'), mark('how', how, 'u', 'Tap how many figures to keep.', say, { last: true })],
      s: body.s, lines: [body.line], sub: sub(body.ans), short: ['Round ', key('n', numT, 'g'), ': ', key('how', how, 'u'), '.'] });
  };
  const ans = (v) => `The answer is ${v}.`;
  switch (id) {
    case 'easy-2sf': case 'easy-leading': return single(N, 2, ans);
    case 'easy-3sf': case 'std-3sf': case 'std-whole': return single(N, 3, ans);
    case 'easy-hair': return single(`${N} m`, 2, (v) => `The width is ${v} m.`);
    case 'std-county': return single(`KSh ${N}`, 2, (v) => `It is about KSh ${v}.`);
    case 'std-probe': return single(`${N} seconds`, 3, (v) => `The time is ${v} seconds.`);
    case 'std-bottle': return single(`${N} litres`, 2, (v) => `The volume is ${v} litres.`);
  }
  const sfA = id === 'exam-plain' ? 2 : 3;
  const k = placeOf(n, p, sfA);
  const firstA = written(rounded(n, p, k), k);
  const later = (phrase, say, asked, asksFor, body, sub, short) => finish({
    part,
    shown: `${text} The answer to (a) is ${firstA}.`,
    marks: [mark('a', firstA, 'g', 'Tap the answer to (a).', `Start from ${firstA}.`, { after: 'The answer to (a) is ' }), mark('b', phrase, 'y', 'Tap what the new part asks.', say), ...(asked ? [asks(asked, asksFor)] : [])],
    short: short ?? [key('b', phrase, 'y'), ': use your answer to (a), ', key('a', firstA, 'g'), '.'],
    s: body.s, lines: [body.line], sub: sub(part.answer),
  });
  switch (id) {
    case 'exam-plain':
      return single(N, index ? 3 : 2, ans);
    case 'exam-lab':
      if (index === 0) return single(`${N} g`, 3, (v) => `The mass is ${v} g.`);
      return later('4 such samples', 'Four samples means 4 times.', 'the mass', 'All the samples together.', lots(firstA, 4, part.answer), (v) => `4 samples are ${v} g.`);
    case 'exam-newsroom': {
      if (index === 0) return single(`KSh ${N}`, 3, (v) => `It is about KSh ${v}.`);
      const body = solve({ n: Number(firstA), p: 0 }, 1, part, part.answer);
      return later('1 significant figure', 'Keep just one figure.', null, null, body, (v) => `It is about KSh ${v}.`);
    }
    case 'exam-rectangle': {
      if (index === 0) return single(`${N} cm`, 3, (v) => `The length is ${v} cm.`);
      const m = 2 * rounded(n, p, k);
      const area = dec(m, k);
      if (index === 1) return later('2 cm', 'The other side is 2 cm.', 'the area', 'Length times width.', {
        s: [work('Area is length times width.', { lines: [`${firstA} + ${firstA} = [${part.answer}]`] }, 'Times 2 is the length added twice.')],
        line: `${firstA} + ${firstA} = [${part.answer}]`,
      }, (v) => `The area is ${v} square cm.`);
      const body = solve({ n: m, p: k }, 2, part, part.answer, [work('(b) asked the area of the rectangle.', { lines: [`${firstA} + ${firstA} = ${area}`] }, 'The other side is 2 cm, so take it twice.')]);
      return later('2 significant figures', 'Keep two figures.', null, null, body, (v) => `The area is about ${v} square cm.`, ['(b) was the area. Write it to ', key('b', '2 significant figures', 'y'), '.']);
    }
    default: return null;
  }
}

function build({ template, params, part, index, text }) {
  return make(template.id.split('/t-')[1], params, part, index, text);
}

const example = make('easy-2sf', { n: 3824, p: 3 }, { answer: '3.8', distractors: [] }, 0, 'Round 3.824 to 2 significant figures.');

export default {
  nodeId: 'DEC-8.05',
  steps: ['First figure', 'Count the figures', 'Decide', 'Write the answer'],
  example,
  build,
};
