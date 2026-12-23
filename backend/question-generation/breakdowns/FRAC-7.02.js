// "Show me" for FRAC-7.02 (add), and the shared recipe for FRAC-7.03 (subtract): make the pieces the same size,
// work on the tops only, keep whole numbers apart, then carry or borrow and simplify.
import { check, work, mineFor, arrange, key, shorten, mix, phrases, samePieces, tidy, reduce, fracTxt, mixedTxt } from './lib.js';

const whole = (o) => o.w || 0;
const top = (o) => whole(o) * o.d + o.n;
const ones = (n) => `${n} whole ${n === 1 ? 'one' : 'ones'}`;
const about = (o) => (whole(o) ? `${ones(o.w)} and ${o.n} of ${o.d} pieces` : `${o.n} of ${o.d} equal pieces`);

// A typed fraction like "13/30" or "1 1/2" back into { w, n, d }.
const parse = (t) => {
  const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(t);
  return m ? { w: Number(m[1] || 0), n: Number(m[2]), d: Number(m[3]) } : null;
};

// Whole numbers and fractions together: the screens after the question has been picked apart.
function calc(items, sign, part, unit) {
  const final = part.answer;
  const add = sign === '+';
  const verb = add ? 'Add' : 'Take away';
  const mine = mineFor(part, add
    ? { 1: 'Do not add the bottoms. The bottom says the size of each piece.', 2: 'When the bottom changes, the top must change too.', 3: 'Both fractions need their tops changed, not just one.' }
    : { 1: 'Do not take away the bottoms. Make the pieces the same size.', 2: 'Change each top to match the new bottom. Keep that bottom.', 3: 'Both fractions need their tops changed, not just one.', 4: 'This takes away. The answer must be smaller than the start.' });
  const sum = items.map(mix).join(` ${sign} `);
  const s = [work('Write it as a sum.', { lines: [sum] }, add ? 'Put the amounts together.' : `Start with ${mix(items[0])}, then take ${mix(items[1])} away.`)];
  const mixed = items.some(whole);
  if (mixed) {
    s.push(work('Split off the whole numbers.', { lines: items.filter(whole).map((o) => `${mix(o)} = ${o.w} + ${o.n}/${o.d}`) },
      'A mixed number is whole ones plus a fraction.'));
  }
  if (mixed && add) {
    const W = items.map(whole);
    s.push(work('Add the whole numbers first.', { lines: [`${W.join(' + ')} = ${W.reduce((a, b) => a + b, 0)}`] }, 'Then work on the fraction parts.'));
  }

  const fracs = items.map(({ n, d }) => ({ n, d }));
  const c = samePieces(fracs, items.length > 2 ? 'Are all the pieces the same size?' : 'Are the pieces the same size?');
  s.push(...c.s);
  const L = c.L;
  const tops = [...c.raw];
  let W = items.reduce((t, o, i) => t + (i && !add ? -whole(o) : whole(o)), 0);
  const line = [];

  if (!add && tops[0] < tops[1]) {
    // The top fraction is too small: break one whole into L pieces.
    const w = whole(items[0]) - 1;
    s.push(check(`Can you take ${tops[1]}/${L} from ${tops[0]}/${L}?`, ['No, the top is too small', 'Yes, take away as it is'], 'No, the top is too small',
      `No. ${tops[0]} ${tops[0] === 1 ? 'piece is' : 'pieces are'} fewer than ${tops[1]}.`, `You only have ${tops[0]} ${tops[0] === 1 ? 'piece' : 'pieces'}, and you need ${tops[1]}.`, { step: 3, draw: { lines: [`${tops[0]}/${L} − ${tops[1]}/${L}`] } }));
    s.push(work('Borrow one whole one.', { lines: [`${w + 1} − 1 = ${w}`, `1 = ${L}/${L}`, `${L}/${L} + ${tops[0]}/${L} = ${tops[0] + L}/${L}`] }, `The borrowed whole is ${L} pieces. Now there are enough.`, { step: 3 }));
    tops[0] += L;
    W -= 1;
  }
  const rawTop = tops.reduce((t, n, i) => (i && !add ? t - n : t + n), 0);
  const over = tops.map((n) => `${n}/${L}`).join(` ${sign} `);
  const out = `${rawTop}/${L}`;
  const slip = add ? `${rawTop}/${items.length * L}` : `${tops[0] + tops[1]}/${L}`;
  const options = [...new Set([out, slip, `${rawTop + 1}/${L}`, `${rawTop}/${2 * L}`])].slice(0, 3);
  s.push(check(`What is ${over}?`, options, out,
    `${out}. ${verb} the tops, keep the bottom.`, `Keep the bottom, ${L}. ${verb} only the tops.`,
    { step: 2, only: 1, is: over, draw: { lines: [`${over} = ?`] } }));

  const res = { n: rawTop, d: L };
  const fracFinal = mixed ? { n: W * L + rawTop, d: L } : res;
  const improper = !final.includes(' ') && final.includes('/') && fracFinal.n > fracFinal.d;
  const expected = improper ? fracTxt(reduce(fracFinal)) : mixedTxt(fracFinal);
  if (expected !== final) throw new Error(`worked out ${expected}, the answer is ${final}`);

  const doneLine = fracTxt(res) === final && !W;
  s.push(work(add ? 'Add the tops.' : 'Take away the tops.', { lines: [`${over} = ${doneLine ? `[${out}]` : out}`] },
    'The bottom stays. Only the tops change.', { step: 2, ...mine, ...(doneLine && { ans: final }) }));
  line.push(`${over} = ${out}`);

  if (!mixed) {
    s.push(...tidy(res, final, 3));
  } else if (add) {
    if (rawTop >= L) {
      // Carry: the fraction part holds at least one whole one.
      const carried = mixedTxt(res);
      s.push(work('Is there a whole one inside?', { lines: [`${out} = ${carried}`, `${W} + ${carried} = [${final}]`] },
        `${out} is at least one whole. Move it across.`, { step: 3, ans: final }));
      line.push(`${W} + ${carried} = [${final}]`);
    } else {
      const low = fracTxt(reduce(res));
      const chain = [...new Set([`${W} + ${out}`, `${W} + ${low}`])];
      s.push(work('Put the whole ones back.', { lines: [`${chain.join(' = ')} = [${final}]`] }, `The answer is ${final}.`, { step: 3, ans: final }));
      line.push(`${W} + ${out} = [${final}]`);
    }
  } else {
    const low = fracTxt(reduce(res));
    const a = whole(items[0]) - (c.raw[0] < c.raw[1] ? 1 : 0), b = whole(items[1]);
    if (a || b) {
      if (b) s.push(work('Now take away the whole ones.', { lines: [`${a} − ${b} = ${W}`] }, 'Whole ones and pieces are kept apart.', { step: 3 }));
      const last = !W ? `${out} = [${final}]` : rawTop ? `${[...new Set([`${W} + ${out}`, `${W} + ${low}`])].join(' = ')} = [${final}]` : `[${final}]`;
      s.push(work('Put the whole ones and pieces together.', { lines: [last] }, `The answer is ${final}.`, { step: 3, ans: final }));
      line.push(W ? `${W} + ${out} = [${final}]` : `${out} = [${final}]`);
    } else s.push(...tidy(res, final, 3));
  }
  if (!s.some((x) => x.ans !== undefined)) throw new Error('no screen shows the answer');
  if (!mixed && fracTxt(res) !== final) line.push(`= [${final}]`);
  if (!mixed && fracTxt(res) === final) line[line.length - 1] = `${over} = [${final}]`;
  if (mixed && line.length > 1) line.shift();
  return { s, done: { draw: { lines: line }, sub: unit ? unit(final) : `${sum} makes ${final}.`.replace(`${sum} makes`, add ? 'The total is' : 'What is left is') } };
}

// What the question says to do, the words that say it, and which fraction comes first in the sum.
const ADD = [
  ['Add your answer', 'Add means put the two amounts together.'],
  ['more than', 'More than means add the two amounts.'],
  ['Find the sum of', 'Sum means add them all together.'],
  ['Add', 'Add means put the amounts together.'],
  ['Work out', 'The + sign says put them together.'],
];
const SUB = [
  ['How much cloth is left', '"Left" means take away the used part.'],
  ['How much fuel is left', '"Left" means take away the used part.'],
  ['How much of the battery is left', '"Left" means take away the used part.'],
  ['How much is left now', '"Left" means take away the used part.'],
  ['less than', '"Less than" means start with the other one.'],
  ['Subtract', 'Subtract means take one amount away.'],
  ['Take away', 'Take away means remove that amount.'],
  ['take away', 'Take away means remove the second amount.'],
  ['difference', 'Difference means the gap: take the smaller away.'],
  ['minus', 'Minus means take the second amount away.'],
];
const FORMS = [
  ['as a mixed number', 'A mixed number is whole ones and a fraction.'],
  ['as an improper fraction', 'Leave it as one fraction, even above one whole.'],
  ['in its simplest form', 'Use the smallest numbers that show the same amount.'],
];
const UNITS = {
  't-easy-cloth-word': (a) => `${a} metres of cloth is left.`,
  't-std-pizza-word': (a) => `${a} of a tank is left.`,
  't-exam-rover-word': (a) => `${a} of the battery is left.`,
};

export function addSubtract({ items, sign, template, part, index, text }) {
  const id = template?.id.split('/')[1];
  const add = sign === '+';
  let shown = text;
  if (part.earlier?.length && items.some((o) => !shown.includes(mix(o)))) shown = `${text} The answer to (a) is ${part.earlier[0].answer}.`;
  const [phrase, meaning] = (add ? ADD : SUB).find(([p]) => shown.includes(p)) ?? [];
  if (!phrase) return null;
  const form = FORMS.find(([p]) => shown.includes(p));
  // Where each fraction stands in the words. Two the same are taken in the order written.
  const used = [];
  const spot = items.map((o) => {
    const t = mix(o);
    let at = -1;
    do { at = shown.indexOf(t, at + 1); } while (at >= 0 && used.some(([p, q]) => at < q && at + t.length > p));
    // A part that uses a fraction of the story must not take the one from the part's earlier sentence.
    if (at < 0) throw new Error(`${t} is not in: ${shown}`);
    used.push([at, at + t.length]);
    return { t, at };
  });
  const keys = ['x', 'y', 'z'];
  const marks = items.map((o, i) => ({
    k: keys[i], t: spot[i].t, m: !add && i === 0 ? 'g' : 'y', after: shown.slice(0, spot[i].at),
    ins: add ? 'Tap an amount to add.' : i === 0 ? 'Tap the amount you start with.' : 'Tap the amount taken away.',
    say: add ? `${mix(o)} is ${about(o)}.` : `${i ? 'Take away' : 'Start with'} ${mix(o)}: ${about(o)}.`,
  }));
  marks.push({ k: 'asked', t: phrase, m: 'u', ins: 'Tap the words that say what to do.', say: meaning });
  if (form) marks.push({ k: 'form', t: form[0], m: 'u', ins: 'Tap how to write the answer.', say: form[1] });
  const { seg, taps } = phrases(shown, marks);
  const short = items.flatMap((o, i) => [...(i ? [` ${sign} `] : []), key(keys[i], mix(o), !add && i === 0 ? 'g' : 'y')]).concat(' = ?');
  const body = calc(items, sign, part, UNITS[id] && index !== undefined ? UNITS[id] : null);
  return { text: seg, ...shorten(seg, short), s: [...taps, ...body.s], done: body.done, ans: part.answer };
}

export { parse };

function recipe({ template, params, part, index, text }) {
  const { x, y, z } = params;
  const id = template.id.split('/')[1];
  let items;
  if (id === 't-exam-hence-mixed') items = index ? [x, y, z] : [x, y];
  else if (id === 't-easy-more-than') items = [y, x].reverse();
  else items = [x, y, ...(z ? [z] : [])];
  return addSubtract({ items, sign: '+', template, part, index, text });
}

function build(args) {
  const bd = recipe(args);
  return bd ? arrange(bd, args.part.id) : null;
}

const x = { w: 0, n: 1, d: 2 }, y = { w: 0, n: 1, d: 3 };
const example = arrange(addSubtract({ items: [x, y], sign: '+', part: { answer: '5/6', distractors: [] }, text: 'Add 1/2 and 1/3.' }), 'FRAC-7.02 example');

export default {
  nodeId: 'FRAC-7.02',
  steps: ['Find a common bottom', 'Rewrite each fraction', 'Add the tops', 'Carry and simplify'],
  example,
  build,
};
