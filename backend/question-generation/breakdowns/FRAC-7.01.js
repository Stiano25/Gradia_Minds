// "Show me" for FRAC-7.01: make the pieces the same size, compare the tops, answer with the question's own fraction.
import { segment, tap, check, work, mineFor, arrange, key, shorten, mix, means, commonBottom, rewrite, reduce, fracTxt, mixedTxt } from './lib.js';

const top = (o) => (o.w || 0) * o.d + o.n;
const value = (o) => top(o) / o.d;
const list = (a) => (a.length > 2 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a.join(' and '));

// Tap screens in the order the phrases are read.
function phrases(text, marks) {
  const seg = segment(text, marks);
  const at = seg.filter((x) => typeof x !== 'string').map((x) => x.k);
  return { seg, taps: at.map((k) => { const m = marks.find((x) => x.k === k); return tap(k, m.ins, m.say, k === 'asked' ? { dim: 1 } : {}); }) };
}

// The stretch of the list of words that starts first, so a repeated fraction is found in order.
const inOrder = (text, items) => {
  let from = 0;
  return items.map((t) => { const i = text.indexOf(t, from); from = i + t.length; return { t, at: i }; });
};

function findCommon(fracs, named) {
  const c = commonBottom(fracs);
  const [lo, hi] = [Math.min(...fracs.map((f) => f.d)), Math.max(...fracs.map((f) => f.d))];
  const s = [];
  s.push(check(named, ['Yes', 'No'], lo === hi ? 'Yes' : 'No',
    lo === hi ? `Yes. All are cut into ${lo} equal pieces.` : `No. Cut into ${lo} or ${hi}, pieces differ in size.`,
    lo === hi ? 'Look at the bottom numbers. They match.' : `Cutting into ${lo} gives bigger pieces than cutting into ${hi}.`,
    { step: 0, draw: { lines: [fracs.map(fracTxt).join(' and ')] } }));
  if (lo !== hi) s.push(work('Find a bottom they can share.', { lines: c.lines }, c.after, { step: 0 }));
  return { ...c, s: [...s, ...rewrite(c, 1)] };
}

function compare({ x, y, pick, asked, part, text }) {
  const [first, second] = inOrder(text, [mix(x), mix(y)].sort((a, b) => text.indexOf(a) - text.indexOf(b)));
  const a = first.t === mix(x) ? x : y;
  const b = a === x ? y : x;
  const word = /smaller/.test(asked) ? 'smaller' : /greater/.test(asked) ? 'greater' : /more/.test(asked) ? 'more' : 'bigger';
  const win = (pick === 'bigger') === value(a) > value(b) ? a : b;
  const lose = win === a ? b : a;
  const comp = pick === 'bigger' ? 'bigger' : 'smaller';
  const { seg, taps } = phrases(text, [
    { k: 'a', t: first.t, m: 'g', ins: 'Tap the first fraction.', say: means(a) },
    { k: 'b', t: second.t, m: 'y', after: first.t, ins: 'Tap the other fraction.', say: means(b) },
    { k: 'asked', t: asked, m: 'u', ins: 'Tap what the question asks for.', say: `You must pick the one that is ${comp}.` },
  ]);
  const short = [key('a', mix(a), 'g'), ' or ', key('b', mix(b), 'y'), `: which is ${comp}?`];
  const ans = part.answer;
  const s = [...taps];
  const done = (lines) => ({ draw: { lines }, sub: `${mix(win)} is ${word === 'more' ? 'bigger' : word} than ${mix(lose)}.` });
  const finish = (s2, lines) => ({ text: seg, ...shorten(seg, short), s: s2, done: done(lines), ans });

  const whole = (o) => o.w || 0;
  if (whole(a) !== whole(b)) {
    s.push(check('What do you compare first?', ['The whole numbers', 'The bottom numbers'], 'The whole numbers',
      'The whole numbers. A whole one beats any piece.', 'Whole ones are bigger than pieces. Look at them first.',
      { draw: { lines: [`${mix(a)} and ${mix(b)}`] } }));
    s.push(work('Compare the whole ones.', { lines: [`${whole(a)} and ${whole(b)}`] },
      `${Math.max(whole(a), whole(b))} is more than ${Math.min(whole(a), whole(b))}. The pieces cannot change that.`,
      { ...mineFor(part, { 2: `Check the whole numbers: ${whole(win)} against ${whole(lose)}.` }) }));
    s.push(work(`So which one is ${comp}?`, { lines: [`[${mix(win)}]`] }, `${mix(win)} is ${comp}.`, { ans }));
    return finish(s, [`[${mix(win)}]`]);
  }

  if (whole(a)) {
    s.push(work('Look at the whole ones first.', { lines: [`${whole(a)} and ${whole(b)}`] },
      'The whole ones match. So compare the fraction parts.'));
  }
  const fa = { n: a.n, d: a.d }, fb = { n: b.n, d: b.d };
  const c = findCommon([fa, fb], 'Are the pieces the same size?');
  s.push(...c.s);
  const rawA = `${c.raw[0]}/${c.L}`, rawB = `${c.raw[1]}/${c.L}`;
  const winRaw = win === a ? c.raw[0] : c.raw[1];
  const loseRaw = win === a ? c.raw[1] : c.raw[0];
  const winF = win === a ? fa : fb;
  s.push(check(`Which is ${comp}: ${rawA} or ${rawB}?`, [rawA, rawB], `${winRaw}/${c.L}`,
    `${winRaw}/${c.L}. ${winRaw} pieces against ${loseRaw}.`, `The pieces match now, so compare the tops: ${c.raw[0]} and ${c.raw[1]}.`,
    { step: 2, only: 1, is: `${winRaw}/${c.L}`, draw: { lines: [`${rawA} or ${rawB}?`] }, ...mineFor(part, { 1: 'Bigger digits do not mean bigger. Make the pieces match first.' }) }));
  s.push(work('Now compare the tops.', { lines: [`${rawA} and ${rawB}`] },
    `Same size pieces, so ${winRaw} is ${pick === 'bigger' ? 'more' : 'less'} than ${loseRaw}.`,
    { step: 2, ...mineFor(part, {
      1: 'Bigger digits do not mean bigger. Make the pieces match first.',
      2: `Compare the tops again, and remember you want the ${comp} one.`,
    }) }));
  const rewritten = `${winRaw}/${c.L}` !== mix(win);
  if (rewritten) {
    s.push(check('Which one do you type?', [`${mix(win)}, from the question`, `${winRaw}/${c.L}, from your working`], `${mix(win)}, from the question`,
      `${mix(win)}. Answer with the question's own fraction.`, 'Your working only helps you compare. Give the question fraction.',
      { step: 3, only: 1 }));
  }
  const back = `${whole(win) ? `${whole(win)} ` : ''}${winRaw}/${c.L}`;
  s.push(work(rewritten ? 'Go back to the question fraction.' : 'Give the fraction as your answer.',
    { lines: [rewritten ? `${back} = [${mix(win)}]` : `[${mix(win)}]`] }, `So ${mix(win)} is the ${comp} one.`, { step: 3, ans }));
  const conv = [winF, win === a ? fb : fa].map((f) => { const i = f === fa ? 0 : 1; return `${f.n}/${f.d}` === `${c.raw[i]}/${c.L}` ? null : `${f.n}/${f.d} = ${c.raw[i]}/${c.L}`; }).filter(Boolean);
  return finish(s, [...conv, `[${mix(win)}]`]);
}

function order({ items, dir, part, text }) {
  const listT = items.map(mix).join(', ');
  const asked = dir === 'asc' ? 'smallest first' : 'largest first';
  const first = dir === 'asc' ? 'smallest' : 'largest';
  const sorted = [...items].sort((p, q) => (dir === 'asc' ? value(p) - value(q) : value(q) - value(p)));
  const { seg, taps } = phrases(text, [
    { k: 'list', t: listT, m: 'g', ins: 'Tap the fractions to put in order.', say: 'Three fractions. Each bottom says how many pieces.' },
    { k: 'asked', t: asked, m: 'u', ins: 'Tap which one comes first.', say: `The ${first} fraction goes first.` },
  ]);
  const c = findCommon(items, 'Are all the pieces the same size?');
  const rawOf = (o) => `${c.raw[items.indexOf(o)]}/${c.L}`;
  const raws = items.map(rawOf);
  const firstRaw = rawOf(sorted[0]);
  const s = [...taps, ...c.s];
  s.push(check(`Which of these is the ${first}?`, raws, firstRaw,
    `${firstRaw}. It has the ${first} top.`, `The pieces match, so find the ${first} top number.`,
    { step: 2, only: 1, is: firstRaw, draw: { lines: [raws.join(', ')] } }));
  s.push(work('Line them up by their tops.', { lines: [sorted.map(rawOf).join(', ')] },
    `${first[0].toUpperCase()}${first.slice(1)} top first.`, { step: 2, ...mineFor(part, { 2: `Check the order. The ${first} goes first.` }) }));
  s.push(check('Which fractions do you type?', ['The ones in the question', 'The rewritten ones'], 'The ones in the question',
    'Yes. Answer with the question fractions.', 'The new bottoms were only for comparing. Use the question fractions.',
    { step: 3, only: 1 }));
  const back = sorted.map((o) => (rawOf(o) === mix(o) ? `[${mix(o)}]` : `${rawOf(o)} = [${mix(o)}]`));
  s.push(work('Change each one back.', { lines: back }, 'Type them with a comma between each.', { step: 3, ans: part.answer }));
  return { text: seg, s, done: { draw: { lines: [sorted.map((o) => `[${mix(o)}]`).join(', ')] }, sub: `${first[0].toUpperCase()}${first.slice(1)} first.` }, ans: part.answer };
}

// How much more one is than the other.
function gap({ x, y, part, text }) {
  const [big, small] = value(x) > value(y) ? [x, y] : [y, x];
  let shown = text;
  if (!shown.includes(mix(big)) || !shown.includes(mix(small))) shown = `${text} The answer to (a) is ${part.earlier[0].answer}.`;
  const order2 = [mix(big), mix(small)].sort((p, q) => shown.indexOf(p) - shown.indexOf(q));
  const [first, second] = inOrder(shown, order2);
  const oa = first.t === mix(big) ? big : small;
  const ob = oa === big ? small : big;
  const { seg, taps } = phrases(shown, [
    { k: 'a', t: first.t, m: 'g', ins: 'Tap one of the fractions.', say: means(oa) },
    { k: 'b', t: second.t, m: 'y', after: first.t, ins: 'Tap the other fraction.', say: means(ob) },
    { k: 'asked', t: 'How much more', m: 'u', ins: 'Tap what the question asks for.', say: 'You must find the gap between them.' },
  ]);
  const short = [key('asked', 'How much more', 'u'), ' is ', key(oa === big ? 'a' : 'b', mix(big), oa === big ? 'g' : 'y'), ' than ', key(oa === big ? 'b' : 'a', mix(small), oa === big ? 'y' : 'g'), '?'];
  const s = [...taps];
  s.push(check('Which sum finds how much more?', ['Take the smaller from the bigger', 'Add the two together'], 'Take the smaller from the bigger',
    'Take away. It leaves just the extra.', 'Adding gives both together. You want only the extra.',
    { draw: { lines: [`${mix(big)} and ${mix(small)}`] } }));
  const improper = [big, small].filter((o) => o.w);
  if (improper.length) {
    s.push(work('Turn mixed numbers into one fraction.', { lines: improper.map((o) => `${mix(o)} = ${top(o)}/${o.d}`) },
      'Whole number times the bottom, then add the top.'));
  }
  const fb = { n: top(big), d: big.d }, fs = { n: top(small), d: small.d };
  const c = findCommon([fb, fs], 'Are the pieces the same size?');
  s.push(...c.s);
  const [nb, ns] = c.raw;
  const sum = `${nb}/${c.L} − ${ns}/${c.L}`;
  const raw = `${nb - ns}/${c.L}`;
  const res = { n: nb - ns, d: c.L };
  const final = mixedTxt(res);
  s.push(check(`What is ${sum}?`, [raw, `${nb + ns}/${c.L}`, `${nb - ns}/${2 * c.L}`], raw,
    `${raw}. Take the tops away, keep the bottom.`, `Keep the bottom, ${c.L}. Take ${ns} from ${nb}.`,
    { step: 2, only: 1, is: sum, draw: { lines: [`${sum} = ?`] } }));
  const mine = mineFor(part, { 3: 'That is one of the fractions, not the gap between them.', 4: 'Keep the bottom number too. Then subtract the tops.' });
  s.push(work('Take away the tops.', { lines: [`${sum} = ${raw === final ? `[${raw}]` : raw}`] }, 'The bottom stays. Only the tops subtract.',
    { step: 2, ...mine, ...(raw === final && { ans: part.answer }) }));
  if (raw !== final) {
    const chain = [...new Set([raw, fracTxt(reduce(res)), final])];
    chain[chain.length - 1] = `[${final}]`;
    s.push(work('Now write it as simply as possible.', { lines: [chain.join(' = ')] }, `The gap is ${final}.`, { step: 3, ans: part.answer }));
  }
  return {
    text: seg, ...shorten(seg, short), s,
    done: { draw: { lines: raw === final ? [`${sum} = [${final}]`] : [`${sum} = ${raw}`, `= [${final}]`] }, sub: `${mix(big)} is ${final} more than ${mix(small)}.` },
    ans: part.answer,
  };
}

const ASKED = /Which is bigger|Which is smaller|Which is greater|Who ate more|Who has more planted|Which rover used more|Which fraction of a loaf is bigger/;

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/')[1];
  if (id === 't-std-ascending') return order({ items: params.items, dir: 'asc', part, text });
  if (id === 't-std-descending' || id === 't-exam-order-three') return order({ items: params.items, dir: 'desc', part, text });
  const { x } = params;
  const y = params.y ?? params.z;
  if (index === 1) return gap({ x, y, part, text });
  if (index !== 0) return null;
  const asked = ASKED.exec(text)?.[0];
  if (!asked) return null;
  return compare({ x, y, pick: /smaller/.test(asked) ? 'smaller' : 'bigger', asked, part, text });
}

function build(args) {
  const bd = recipe(args);
  return bd ? arrange(bd, args.part.id) : null;
}

const x = { w: 0, n: 2, d: 3 }, y = { w: 0, n: 5, d: 8 };
const example = arrange(compare({ x, y, pick: 'bigger', asked: 'Which is bigger', part: { answer: '2/3', distractors: [] }, text: 'Which is bigger, 2/3 or 5/8?' }), 'FRAC-7.01 example');

export default {
  nodeId: 'FRAC-7.01',
  steps: ['Find a common bottom', 'Rewrite each fraction', 'Compare the tops', "Answer with the question's fraction"],
  example,
  build,
};
