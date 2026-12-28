// "Show me" for RATIO-8.03: each ratio as a fraction, one shared bottom, compare the tops, answer with the ratios.
import { segment, tap, check, work, mineFor, arrange, key, shorten, commonBottom } from './lib.js';

const colon = (p) => p.join(' : ');
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const ORD = ['first', 'second', 'third'];
const COUNT = { 2: 'two', 3: 'three' };

// The words of each ratio in the question, then the words that ask.
function question(text, shown, asked, askSay, ratioSays) {
  const marks = shown.map((t, i) => ({ k: `r${i}`, t, m: i === 1 ? 'y' : 'g', after: shown.slice(0, i) }));
  marks.push({ k: 'asked', t: asked, m: 'u', last: true });
  const seg = segment(text, marks);
  const order = seg.filter((x) => typeof x !== 'string').map((x) => x.k);
  const taps = order.map((k) => (k === 'asked'
    ? tap(k, 'Tap what the question asks for.', askSay, { dim: 1 })
    : tap(k, shown.length === 1 ? 'Tap the ratios.' : k === 'r0' ? 'Tap the first ratio.' : 'Tap the next ratio.', ratioSays(Number(k.slice(1))))));
  return { seg, taps };
}

// A fraction and what it becomes, or that it needs no change.
const rewritten = (x, y, to) => (`${x}/${y}` === to ? `${to} stays the same` : `${x}/${y} = ${to}`);

// Screens that turn the ratios into fractions with one bottom.
function sameBottom(rs, served) {
  const fr = rs.map(([n, d]) => ({ n, d }));
  const c = commonBottom(fr);
  const tops = c.raw;
  const raw = tops.map((t) => `${t}/${c.L}`);
  const [a, b] = rs[0];
  const s = [];
  s.push(check('How can ratios be compared fairly?', ['Write each one as a fraction', 'Look only at the first numbers'], 'Write each one as a fraction',
    'Yes. Then their sizes can be compared.', 'The first number means little without the second one.'));
  s.push(check(`Which fraction is ${colon(rs[0])}?`, [`${a}/${b}`, `${b}/${a}`], `${a}/${b}`,
    `${a}/${b}: first number on top.`, 'The first number goes on top, the second below.', { step: 0, only: 1, is: `${a} ÷ ${b}` }));
  s.push(work('Write each ratio as a fraction.', { lines: rs.map(([x, y]) => `${x} ÷ ${y} = ${x}/${y}`) }, 'First number on top, second number below, every time.',
    { step: 0, ...mineFor(served, { 4: 'Keep the first number on top for every ratio.' }) }));
  const i = fr.findIndex((f) => f.d !== c.L);
  const lines = rs.map(([x, y], j) => rewritten(x, y, raw[j]));
  if (i >= 0) {
    const f = fr[i];
    const right = raw[i];
    const slips = [`${f.n}/${c.L}`, `${f.n + c.L - f.d}/${c.L}`, `${tops[i] + 1}/${c.L}`];
    s.push(check(`What is ${f.n}/${f.d} with bottom ${c.L}?`, [...new Set([right, ...slips])].slice(0, 3), right,
      `${right}. Top and bottom were multiplied alike.`, 'Whatever the bottom was multiplied by, do to the top.',
      { step: 1, only: 1, is: `${f.n}/${f.d}`, draw: { lines: [`${f.n}/${f.d} = ?`] } }));
  }
  const mine = mineFor(served, {
    1: 'Single numbers cannot decide it. Use the same bottom first.',
    2: 'The second numbers alone cannot decide. Use the same bottom.',
  });
  s.push(work(c.changed.length ? (tops.length > 2 ? 'Give them all the same bottom.' : 'Give both the same bottom.') : 'Check the bottom numbers.', { lines },
    c.changed.length ? 'Same size pieces now, so the tops can be compared.' : 'The bottoms already match, so the tops can be compared.', { step: 1, ...mine }));
  return { s, L: c.L, tops, raw };
}

const shortQ = (seg, shown, asked, lead, brief = shown) => shorten(seg, [
  ...brief.flatMap((t, i) => [key(`r${i}`, t, i === 1 ? 'y' : 'g'), i < shown.length - 1 ? ' and ' : '. ']),
  lead, key('asked', asked, 'u'), '.',
]);

// Which of the ratios is biggest (or smallest).
function pick({ text, rs, shown, brief, asked, small, whose, say, ratioSays, served }) {
  const q = question(text, shown, asked, say, ratioSays);
  const c = sameBottom(rs, served);
  const best = c.tops.indexOf((small ? Math.min : Math.max)(...c.tops));
  const size = small ? (rs.length > 2 ? 'smallest' : 'smaller') : (rs.length > 2 ? 'biggest' : 'bigger');
  const win = rs[best];
  const s = [...q.taps, ...c.s];
  s.push(check(`Which fraction is ${size}?`, c.raw, c.raw[best], `${c.raw[best]} has the ${size} top.`, 'The bottoms match, so look only at the tops.',
    { step: 2, only: 1, is: c.raw[best] }));
  s.push(work('Compare the tops.', { lines: [`tops: ${c.tops.join(', ')}`] }, `${c.tops[best]} is the ${size} top.`, { step: 2 }));
  s.push(work('Go back to the ratio it came from.', { lines: [`${c.raw[best]} = ${win[0]}/${win[1]}`] }, "Answer with the question's own two numbers.",
    { step: 3, ans: served.answer }));
  return {
    text: q.seg,
    ...shortQ(q.seg, shown, asked, 'Question: ', brief),
    s,
    done: { draw: { lines: rs.map(([x, y], j) => rewritten(x, y, c.raw[j])) }, sub: whose(best, colon(win), size) },
    ans: served.answer,
  };
}

// All the ratios in order.
function order({ text, rs, shown, brief, asked, desc, say, ratioSays, served }) {
  const q = question(text, shown, asked, say, ratioSays);
  const c = sameBottom(rs, served);
  const idx = rs.map((_, i) => i).sort((x, y) => (desc ? c.tops[y] - c.tops[x] : c.tops[x] - c.tops[y]));
  const first = desc ? 'biggest' : 'smallest';
  const s = [...q.taps, ...c.s];
  s.push(check(`Which fraction is the ${first}?`, c.raw, c.raw[idx[0]], `${c.raw[idx[0]]} goes first.`, `The bottoms match, so find the ${first} top.`,
    { step: 2, only: 1, is: c.raw[idx[0]] }));
  s.push(work('Put the tops in order.', { lines: [`${idx.map((i) => c.tops[i]).join(', ')}`] }, `${cap(first)} top first, as the question asks.`,
    { step: 2 }));
  s.push(check('What do you write as the answer?', ['The ratios from the question', 'The new fractions'], 'The ratios from the question',
    'Yes. The new bottom was only for comparing.', 'The fractions were only for comparing. Write the ratios.', { step: 3 }));
  s.push(work('Write the ratios in that order.', { lines: idx.map((i) => `${c.raw[i]} came from the ${ORD[i]} ratio`) }, `${cap(first)} first, biggest and smallest never swapped.`,
    { step: 3, ans: served.answer, ...mineFor(served, { 3: `Right order, wrong end. Start with the ${first}.` }) }));
  s.at(-1).after = `Start with the ${first}, and keep each ratio's two numbers.`;
  return {
    text: q.seg,
    ...shortQ(q.seg, shown, asked, 'Order: ', brief),
    s,
    done: { draw: { lines: idx.map((i) => rewritten(rs[i][0], rs[i][1], c.raw[i])) }, sub: `${cap(first)} first: ${idx.map((i) => colon(rs[i])).join(', ')}.` },
    ans: served.answer,
  };
}

function make(id, p, served, index, text) {
  const { rs, who } = p;
  const list = rs.map(colon);
  const parts = (i) => `${list[i]} means ${rs[i][0]} for every ${rs[i][1]}.`;
  const named = (what) => (i) => `${who[i]}'s ${what}: ${rs[i][0]} for every ${rs[i][1]}.`;
  const who1 = (what, more) => (i, ratio) => `${who[i]}'s ${what} has ${more}: ${ratio}.`;
  const two = (o) => pick({ text, rs, shown: list, served, ratioSays: parts, whose: (i, ratio, size) => `${ratio} is the ${size} ratio.`, ...o });
  const paint = rs.map(([a, b]) => `${a} ${a === 1 ? 'litre' : 'litres'} of paint with ${b} ${b === 1 ? 'litre' : 'litres'} of thinner`);
  const mixes = id === 't-exam-paint' ? { brief: rs.map(([a, b]) => `${a} to ${b}`) } : {};
  const oneList = (asked, desc) => order({
    text, rs, shown: id === 't-exam-paint' ? paint : rs.length === 3 ? [list.join(', ')] : list, ...mixes, asked, desc, served,
    say: `${rs.length > 2 ? 'All of them' : 'Both of them'}, ${desc ? 'biggest' : 'smallest'} first.`,
    ratioSays: rs.length === 3 ? () => `${COUNT[3][0].toUpperCase()}${COUNT[3].slice(1)} ratios, each with a first and second number.` : parts,
  });
  switch (id) {
    case 't-easy-pair': return two({ asked: 'Which ratio is bigger', say: 'You need the bigger one of the two.' });
    case 't-easy-small':
    case 't-std-smaller': return two({ asked: 'Which ratio is smaller', small: true, say: 'You need the smaller one of the two.' });
    case 't-std-same-first': return two({ asked: 'Which is greater', say: 'You need the bigger one of the two.' });
    case 't-easy-mix': return two({ asked: 'more white for its blue', say: 'You need the mix with the bigger ratio.', ratioSays: named('mix'), whose: who1('mix', 'more white for its blue') });
    case 't-std-strong': return two({ asked: 'more squash for its water', say: 'You need the drink with the bigger ratio.', ratioSays: named('drink'), whose: who1('drink', 'more squash for its water') });
    case 't-easy-wins': return two({
      shown: rs.map(([a, b]) => `${a} of every ${b}`), asked: 'wins more often', say: 'You need the team with the bigger share of wins.',
      ratioSays: (i) => `${who[i]}'s team: ${rs[i][0]} ${rs[i][0] === 1 ? 'win' : 'wins'} in ${rs[i][1]} matches.`,
      whose: (i, ratio) => `${who[i]}'s team wins more often: ${ratio}.`,
    });
    case 't-std-order': return oneList('smallest first', false);
    case 't-std-order-desc': return oneList('starting with the biggest', true);
    case 't-exam-paint':
      return index ? oneList('smallest first', false) : two({
        shown: paint, ...mixes,
        asked: 'more paint for its thinner', say: 'You need the mix with the bigger ratio.',
        ratioSays: (i) => `${who[i]}'s paint to thinner is ${list[i]}.`, whose: who1('mix', 'more paint for its thinner'),
      });
    case 't-exam-class':
      return index ? oneList('biggest first', true) : two({ asked: 'more boys for its girls', say: 'You need the class with the bigger ratio.', ratioSays: named('class'), whose: who1('class', 'more boys for its girls') });
    case 't-exam-fuel':
      return index ? oneList('biggest first', true) : two({
        asked: 'more oxygen for its fuel', say: 'You need the stand with the bigger ratio.',
        ratioSays: (i) => `The ${ORD[i]} stand: ${rs[i][0]} oxygen for ${rs[i][1]} fuel.`,
        whose: (i, ratio) => `The ${ORD[i]} test stand has more oxygen for its fuel: ${ratio}.`,
      });
    case 't-exam-squash':
      return index
        ? two({ shown: [list.join(', ')], asked: 'the strongest', say: 'The jug with the most squash for its water.', ratioSays: () => 'One ratio for each jug, in order: squash : water.', whose: (i, ratio) => `The ${ORD[i]} jug is strongest: ${ratio}.` })
        : oneList('smallest first', false);
    default: throw new Error(`no recipe for ${id}`);
  }
}

function build({ template, params, part, index, text }) {
  return arrange(make(template.id.split('/')[1], params, part, index, text), part.id);
}

const example = arrange(make('t-easy-pair', { rs: [[3, 4], [2, 3]] }, { answer: '3 : 4', distractors: [] }, 0,
  'Which ratio is bigger, 3 : 4 or 2 : 3?'), 'RATIO-8.03 example');

export default {
  nodeId: 'RATIO-8.03',
  steps: ['Write each ratio as a fraction', 'Give them the same bottom', 'Compare the tops', 'Give your answer in order'],
  example,
  build,
};
