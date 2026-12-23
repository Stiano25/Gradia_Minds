// "Show me" for FRAC-8.03: walk the expression, brackets first. Fractions stay unreduced until the last step.
import { lcm, reduce, fracTxt, mixedTxt, segment, tap, check, work, mineFor, arrange, key, shorten } from './lib.js';

const SYM = ['+', '−', '×', '÷'];
const leaf = (o) => ({ t: 'leaf', o });
const br = (e) => ({ t: 'br', e });
const op = (s, l, r) => ({ t: 'op', s, l, r });

// ---------- the expression ----------
const leafTxt = ({ w, n, d }) => (n === 0 ? `${w}` : w ? `${w} ${n}/${d}` : `${n}/${d}`);
const leafVal = ({ w, n, d }) => ({ n: w * d + n, d: n === 0 ? 1 : d });
const show = (nd) => (nd.t === 'leaf' ? leafTxt(nd.o) : nd.t === 'br' ? `(${show(nd.e)})` : `${show(nd.l)} ${nd.s} ${show(nd.r)}`);
const leaves = (nd) => (nd.t === 'leaf' ? [nd.o] : nd.t === 'br' ? leaves(nd.e) : [...leaves(nd.l), ...leaves(nd.r)]);

// "Work out (1 1/2 + 1/2) × 2." -> a tree.
function parse(expr) {
  const tokens = expr.match(/\d+ \d+\/\d+|\d+\/\d+|\d+|[()+−×÷]/g);
  let i = 0;
  const atom = () => {
    const t = tokens[i++];
    if (t === '(') { const e = sum(); i++; return br(e); }
    const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(t);
    return leaf(m ? { w: Number(m[1] || 0), n: Number(m[2]), d: Number(m[3]) } : { w: Number(t), n: 0, d: 1 });
  };
  const term = () => { let x = atom(); while (tokens[i] === '×' || tokens[i] === '÷') x = op(tokens[i++], x, atom()); return x; };
  const sum = () => { let x = term(); while (tokens[i] === '+' || tokens[i] === '−') x = op(tokens[i++], x, term()); return x; };
  return sum();
}

const apply = (s, a, b) => {
  if (s === '+') return reduce({ n: a.n * b.d + b.n * a.d, d: a.d * b.d });
  if (s === '−') return reduce({ n: a.n * b.d - b.n * a.d, d: a.d * b.d });
  if (s === '×') return reduce({ n: a.n * b.n, d: a.d * b.d });
  return reduce({ n: a.n * b.d, d: a.d * b.n });
};
// The same numbers with no brackets: × and ÷ first, then left to right.
function flat(nd) {
  const vals = [], ops = [];
  const go = (x) => {
    if (x.t === 'leaf') vals.push(x.o);
    else if (x.t === 'br') go(x.e);
    else { go(x.l); ops.push(x.s); go(x.r); }
  };
  go(nd);
  return { vals, ops };
}
function flatValue(nd) {
  const { vals, ops } = flat(nd);
  const vs = [leafVal(vals[0])], os = [];
  ops.forEach((s, i) => {
    const v = leafVal(vals[i + 1]);
    if (s === '×' || s === '÷') vs.push(apply(s, vs.pop(), v));
    else { os.push(s); vs.push(v); }
  });
  return os.reduce((t, s, i) => apply(s, t, vs[i + 1]), vs[0]);
}

// ---------- the screens for the sum ----------
function calc(root, served, { sub, unitWords, full }) {
  const s = [];
  const mixed = leaves(root).filter((o) => o.w > 0 && o.n > 0);
  if (mixed.length) {
    const lines = [...new Set(mixed.map((o) => `${leafTxt(o)} = ${fracTxt(leafVal(o))}`))];
    const { w, n, d } = mixed[0];
    const right = fracTxt(leafVal(mixed[0]));
    // Slips: whole + top; whole × bottom without the top; whole and top written side by side; whole × top + bottom.
    const tops = [...new Set([w + n, w * d, Number(`${w}${n}`), w * n + d])].filter((t) => t !== w * d + n);
    s.push(check(`What is ${leafTxt(mixed[0])} as an improper fraction?`, [right, ...tops.slice(0, 2).map((t) => `${t}/${d}`)], right,
      `${right}. ${w} × ${d}, then add ${n}.`, 'Whole number times the bottom, then add the top.',
      { step: 0, only: 1, is: leafTxt(mixed[0]), draw: { lines: [`${leafTxt(mixed[0])} = ?`] } }));
    s.push(work(mixed.length > 1 ? 'Change mixed numbers to improper fractions.' : 'Change the mixed number to an improper fraction.',
      { lines }, 'Now every number is a plain fraction.',
      { step: 0, ...mineFor(served, { 4: 'Check the change: whole number times bottom, then add the top.' }) }));
  }

  // Add or take away two values over one bottom.
  const addSub = (sym, a, b) => {
    const L = lcm(a.d, b.d);
    const over = (v) => ({ n: v.n * (L / v.d), d: L });
    const x = over(a), y = over(b);
    const res = { n: sym === '+' ? x.n + y.n : x.n - y.n, d: L };
    const f = (v) => `${v.n}/${v.d}`;
    return { L, x, y, res, same: a.d === L && b.d === L, start: `${f(a)} ${sym} ${f(b)}`, ready: `${f(x)} ${sym} ${f(y)}`, out: f(res) };
  };

  const addSubCheck = (sym, m, step, extra = {}) => {
    const other = sym === '−' ? m.x.n + m.y.n : (Math.abs(m.x.n - m.y.n) || m.res.n + 1);
    return check(`What is ${m.ready}?`, [m.out, sym === '−' ? `${m.res.n}/0` : `${m.res.n}/${2 * m.L}`, `${other === m.res.n ? other + 1 : other}/${m.L}`], m.out,
      `${m.out}. ${sym === '−' ? 'Take the tops away' : 'Add the tops'}, keep the bottom.`,
      sym === '−' ? `Keep the bottom, ${m.L}. Take ${m.y.n} from ${m.x.n}.` : `Keep the bottom, ${m.L}. Add ${m.x.n} and ${m.y.n}.`,
      { step, ...extra, is: m.ready, draw: { lines: [`${m.ready} = ?`] } });
  };

  // Brackets, the inside one first.
  const bracket = (nd) => {
    if (nd.t === 'leaf') return leafVal(nd.o);
    if (nd.t === 'br') return bracket(nd.e);
    const a = bracket(nd.l), b = bracket(nd.r);
    const m = addSub(nd.s, a, b);
    const nested = nd.l.t === 'br' || nd.r.t === 'br';
    s.push(work(nested ? 'Now finish the outside bracket.' : 'Work out the bracket first.',
      { lines: [m.same ? m.start : `${m.start} = ${m.ready}`] },
      m.same ? `The bottoms already match: ${m.L}.` : `Same bottom first: ${m.L}.`, { step: 1 }));
    s.push(addSubCheck(nd.s, m, 1));
    return m.res;
  };

  // The operation outside the brackets.
  const a = bracket(root.l), b = bracket(root.r);
  const f = (v) => `${v.n}/${v.d}`;
  const value = (t) => { const [w, x] = t.includes(' ') ? t.split(' ') : ['0', t]; const [n, d = 1] = x.split('/').map(Number); return Number(w) + n / Number(d); };
  // The right option and up to two slips; no two options are equal in value.
  const options = (right, slips) => {
    const seen = [value(right)];
    const keep = slips.filter((o) => { const v = value(o); if (!Number.isFinite(v) || seen.some((x) => Math.abs(x - v) < 1e-9)) return false; seen.push(v); return true; });
    return [right, ...keep.slice(0, 2)];
  };
  let res, doneSum;
  if (root.s === '×') {
    res = { n: a.n * b.n, d: a.d * b.d };
    doneSum = `${f(a)} × ${f(b)}`;
    // Slips: added across; flipped the second; added the bottoms only; added the tops only.
    const slips = [`${a.n + b.n}/${a.d + b.d}`, `${a.n * b.d}/${a.d * b.n}`, `${a.n * b.n}/${a.d + b.d}`, `${a.n + b.n}/${a.d * b.d}`];
    s.push(check(`What is ${doneSum}?`, options(fracTxt(res), slips), fracTxt(res),
      `${fracTxt(res)}. ${a.n} × ${b.n} on top, ${a.d} × ${b.d} below.`, 'Multiply the tops, then the bottoms.',
      { step: 2, only: 1, is: doneSum, draw: { lines: [`${doneSum} = ?`] } }));
    s.push(work('Now multiply.', { lines: [`${doneSum} = ${fracTxt(res)}`] }, 'Tops times tops, bottoms times bottoms.', { step: 2 }));
  } else if (root.s === '÷') {
    res = { n: a.n * b.d, d: a.d * b.n };
    doneSum = `${f(a)} × ${b.d}/${b.n}`;
    // When both fractions are the same, the options name the places instead.
    const alike = f(a) === f(b);
    s.push(check('Which fraction flips?', alike ? ['The first one', 'The second one'] : [f(a), f(b)], alike ? 'The second one' : f(b),
      'The one after the ÷.', 'Only the fraction after the ÷ flips.',
      { step: 2, only: 1, ...(!alike && { is: f(b) }), draw: { lines: [`${f(a)} ÷ ${f(b)} = ?`] } }));
    s.push(work('Flip the second fraction and multiply.', { lines: [`${f(a)} ÷ ${f(b)} = ${doneSum} = ${fracTxt(res)}`] },
      'Tops times tops, bottoms times bottoms.', {
        step: 2,
        ...mineFor(served, { 2: 'You did not flip. Flip the number after the ÷ first.', 3: 'Only the number after the ÷ flips.' }),
      }));
  } else {
    const m = addSub(root.s, a, b);
    res = m.res;
    doneSum = m.ready;
    s.push(addSubCheck(root.s, m, 3, { only: 1 }));
    s.push(work(root.s === '−' ? 'Now take away.' : 'Now add.', { lines: [m.same ? `${m.start} = ${m.out}` : `${m.start} = ${m.ready} = ${m.out}`] },
      m.same ? `The bottoms already match: ${m.L}.` : `Same bottom first: ${m.L}.`, { step: 3 }));
  }

  // Simplest form, mixed number, units.
  const low = reduce(res);
  const raw = fracTxt(res);
  const ans = mixedTxt(res);
  const chain = [...new Set([raw, fracTxt(low), ans])];
  chain[chain.length - 1] = `[${chain.at(-1)}]`;
  const smaller = low.n !== res.n;
  const isMixed = ans !== fracTxt(low);
  let ins = 'Is it in simplest form?';
  if (smaller && isMixed) ins = 'Simplify and write a mixed number.';
  else if (smaller) ins = 'Simplify.';
  else if (isMixed) ins = 'Write it as a mixed number.';
  else if (low.d === 1) ins = 'Write it as a whole number.';
  let after = chain.length > 1 ? `The answer is ${ans}.` : `${ans} is already in simplest form.`;
  if (unitWords) after = `The answer is ${ans} ${unitWords}.`;
  // Nothing can slip when the raw answer is already the final one.
  if (raw !== ans) {
    const w = Math.floor(low.n / low.d), r = low.n - w * low.d, g = res.n / low.n;
    let slips;
    if (low.d === 1) slips = [`${res.n - res.d}`, `${res.d}`, `${w + 1}`];
    else if (!isMixed) slips = [`${low.n}/${res.d}`, `${res.n}/${low.d}`, ...(res.d > g ? [`${res.n - g}/${res.d - g}`] : [])];
    // Old bottom kept; whole and top swapped; whole not taken off the top; one whole too many.
    else slips = [...(smaller ? [`${w} ${r}/${res.d}`] : []), ...(w < low.d ? [`${r} ${w}/${low.d}`] : []), `${w} ${low.n}/${low.d}`, `${w + 1} ${r}/${low.d}`];
    let no = 'Count the whole ones. What is left stays on top.';
    if (smaller) no = isMixed ? 'Make top and bottom smaller, then take out the whole ones.' : 'Divide top and bottom by the same number.';
    s.push(check(smaller ? `What is ${raw} in simplest form?` : `What is ${raw} as a mixed number?`, options(ans, slips), ans,
      `${ans}. It has the same value as ${raw}.`, no, { step: 4, only: 1, is: raw, draw: { lines: [`${raw} = ?`] } }));
  }
  const whole = Math.floor(low.n / low.d);
  if (full && low.d !== 1) {
    // Only full plots count: the division is not the answer yet.
    const left = `${low.n - whole * low.d}/${low.d}`;
    const plots = whole === 1 ? 'full plot' : 'full plots';
    s.push(work(ins, { lines: [chain.join(' = ')] }, `The land left makes ${ans} plots.`, { step: 4 }));
    s.push(check(`How many full plots are in ${ans}?`, [`${whole}`, `${whole + 1}`, ans], `${whole}`,
      `${whole}. The ${left} left over is not a full plot.`, 'Count only the whole ones.', { step: 4, only: 1 }));
    const draw = { bars: [{ n: whole, c: 'g', l: '1' }, { n: 1, c: 'w', l: left, part: low.n / low.d - whole }], cap: `${whole} + ${left} = ${ans}` };
    s.push(work('Count only the full plots.', draw, `${left} of a plot is not a full plot. So ${whole} ${plots}.`, {
      step: 4,
      ans: `${whole}`,
      mine: { [ans]: `${ans} is the division. Only full plots count.`, [`${whole + 1}`]: `There is not enough land for ${whole + 1} full plots.` },
    }));
    return { s, done: { draw: { ...draw, bars: [{ ...draw.bars[0], lit: 1 }, draw.bars[1]] }, sub }, ans: served.answer };
  }
  const exact = full && `No land is left over, so that is ${ans} full ${ans === '1' ? 'plot' : 'plots'}.`;
  s.push(work(ins, { lines: [chain.join(' = ')] }, exact || after, { step: 4, ans }));

  const lines = raw === ans ? [`${doneSum} = [${ans}]`] : [`${doneSum} = ${raw}`, `= [${ans}]`];
  return { s, done: { draw: { lines }, sub }, ans: served.answer };
}

const Then = { '+': 'add', '−': 'take away', '×': 'multiply', '÷': 'divide' };

// The check before any working: the bracket, not the left-to-right sum.
function firstCheck(root, served) {
  let inner = null;
  const find = (nd) => {
    if (nd.t === 'leaf') return;
    if (nd.t === 'br') find(nd.e);
    else { find(nd.l); find(nd.r); }
    if (!inner && nd.t === 'br') inner = nd.e;
  };
  find(root);
  const { vals, ops } = flat(root);
  const pair = (i) => `${leafTxt(vals[i])} ${ops[i]} ${leafTxt(vals[i + 1])}`;
  const right = show(inner);
  let i = ops.findIndex((s) => s === '×' || s === '÷');
  if (i < 0 || pair(i) === right) i = ops.findIndex((_, j) => pair(j) !== right);
  // With two brackets the story starts at the total: the natural slip is to begin there.
  let nested = false;
  const deep = (nd, inside) => {
    if (nd.t === 'br') { if (inside) nested = true; deep(nd.e, true); } else if (nd.t === 'op') { deep(nd.l, inside); deep(nd.r, inside); }
  };
  deep(root, false);
  if (nested) i = 0;
  const wrong = pair(i);
  const value = flatValue(root);
  const m = mineFor({ distractors: (served.distractors || []).filter((d) => d.value === mixedTxt(value)) }, { 1: `That skips the bracket. That is how ${mixedTxt(value)} came.` });
  return check('What do you work out first?', [right, wrong], right,
    nested ? `The bracket inside: ${right}.` : `The bracket: ${right}.`,
    nested ? 'Start with the bracket inside the other bracket.' : 'That is not the bracket. The bracket comes first.', m);
}

// ---------- word questions ----------
const restTree = (p) => br(op('−', leaf(p.total), br(op('+', leaf(p.u1), leaf(p.u2)))));
const STORIES = {
  't-easy-ribbon-word': (p) => ({ start: { ...p, total: p.a }, piece: p.p, units: ['m', 'm'], by: `${leafTxt(p.p)} m`, asked: 'How many pieces', last: 'pieces', says: 'How many pieces the rest makes.' }),
  't-std-tank-word': (p) => ({ start: p, piece: p.k, units: ['litres', p.u2.n === 1 ? 'litre' : 'litres'], by: `${p.k.w} buckets`, asked: 'in each bucket', last: 'litres in each bucket', says: 'The litres in one bucket.' }),
  't-exam-farmer': (p) => ({ start: p, piece: p.plot, units: ['hectares', 'hectares'], by: `${leafTxt(p.plot)} hectares`, asked: ['the area of land left', 'how many full plots'], last: ['hectares', 'full plots'], full: true, says: ['What is left after both uses.', 'How many whole plots fit in the rest.'] }),
  't-exam-ribbon': (p) => ({ start: p, piece: p.piece, units: ['m', 'm'], by: `${leafTxt(p.piece)} m`, asked: ['ribbon is left', 'How many pieces'], last: ['m', 'pieces'], says: ['What is left after both uses.', 'How many pieces the rest makes.'] }),
  't-exam-buckets': (p) => ({ start: p, piece: p.k, units: ['litres', 'litres'], by: `${p.k.w} buckets`, asked: ['litres are left', 'each bucket'], last: ['litres', 'litres in each bucket'], says: ['What is left after both uses.', 'The litres in one bucket.'] }),
  't-exam-rover': (p) => ({ start: p, piece: p.piece, units: ['hours', 'hours'], by: `${leafTxt(p.piece)}${p.piece.w ? ' hours' : ' of an hour'}`, asked: ['hours of charge are left', 'How many tools'], last: ['hours', 'tools'], says: ['What is left after both uses.', 'How many tools can share the rest.'] }),
};

function story(id, params, index, part, text) {
  const c = STORIES[id](params);
  const exam = Array.isArray(c.asked);
  const shared = !exam || index === 1;
  const { total, u1, u2 } = c.start;
  const rest = restTree(c.start);
  const root = shared ? op('÷', rest, leaf(c.piece)) : rest.e;
  const totalT = `${leafTxt(total)} ${c.units[0]}`;
  const t1 = `${leafTxt(u1)} ${c.units[0]}`;
  const t2 = `${leafTxt(u2)} ${c.units[1]}`;
  const asked = exam ? c.asked[index] : c.asked;
  const words = exam ? c.last[index] : c.last;
  const seg = segment(text, [
    { k: 'total', t: totalT, m: 'g' },
    { k: 'u1', t: t1, m: 'y', after: totalT },
    { k: 'u2', t: t2, m: 'y', after: [totalT, t1] },
    ...(shared ? [{ k: 'piece', t: c.by, m: 'y', after: [totalT, t1, t2] }] : []),
    { k: 'asked', t: asked, m: 'u', last: true },
  ]);
  const buckets = c.by.endsWith('buckets');
  const sum = shared ? `(${show(rest.e)}) ÷ ${leafTxt(c.piece)}` : show(rest.e);
  const ans = part.answer;
  // "1 piece", not "1 pieces".
  const unit = (w) => (ans === '1' ? w.replace(/s\b(?= in|$)/, '') : w);
  const be = ans === '1' ? 'is' : 'are';
  let sub = `There ${words === 'm' ? 'is' : be} ${ans} ${unit(words)} left.`;
  if (shared && buckets) sub = `There ${be} ${ans} ${unit(words)}.`;
  else if (shared) sub = { pieces: `She cuts ${ans} ${unit(words)}.`, 'full plots': `The farmer makes ${ans} ${unit(words)}.`, tools: `${ans} ${unit(words)} can share the charge.` }[words];
  const body = calc(root, part, { sub, unitWords: unit(words.replace(/ in each bucket$/, '')), full: shared && c.full });
  const short = [
    ...(shared ? ['('] : []), key('total', leafTxt(total), 'g'), ' − (', key('u1', leafTxt(u1), 'y'), ' + ', key('u2', leafTxt(u2), 'y'), ')',
    ...(shared ? [') ÷ ', key('piece', buckets ? `${c.piece.w}` : leafTxt(c.piece), 'y')] : []),
  ];
  return {
    text: seg,
    ...shorten(seg, short),
    s: [
      tap('total', 'Tap what there is at the start.', `${totalT} is what you start with.`),
      tap('u1', 'Tap the first amount used.', `${t1} is used up, so it comes off.`),
      tap('u2', 'Tap the other amount used.', `${t2} is used up too.`),
      ...(shared ? [tap('piece', buckets ? 'Tap how many buckets there are.' : 'Tap the size of each piece.', buckets ? `The rest is shared into ${c.by}.` : `The rest is split into lots of ${c.by}.`)] : []),
      tap('asked', 'Tap what the question asks for.', exam ? c.says[index] : c.says, { dim: 1 }),
      work('Write it as one sum.', { lines: [sum] }, shared ? 'Take away what is used, then divide the rest.' : 'Take both used amounts away from the start.'),
      firstCheck(root, part),
      ...body.s,
    ],
    done: body.done,
    ans: body.ans,
  };
}

function build(args) {
  const bd = recipe(args);
  return bd ? arrange(bd, args.part.id) : null;
}

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/')[1];
  if (STORIES[id]) return story(id, params, index, part, text);
  const m = /^(?:Work out|Evaluate|Find the value of|Calculate) (.*?)(?:\.|, giving your answer as a mixed number\.)$/.exec(text);
  if (!m) return null;
  const expr = m[1];
  const root = parse(expr);
  // The printed bracket, and what sits outside it.
  const open = expr.indexOf('(');
  const close = expr.lastIndexOf(')');
  const bracketT = expr.slice(open, close + 1);
  const outT = (open > 0 ? expr.slice(0, open) : expr.slice(close + 1)).trim();
  const sym = SYM.find((x) => outT.includes(x));
  const body = calc(root, part, {});
  body.done.sub = `Bracket first, then ${Then[root.s]}. The answer is ${part.answer}.`;
  // With one bracket, tapping it has already said what comes first: only the learner's own slip is kept.
  const first = firstCheck(root, part);
  const nested = /\([^()]*\(/.test(expr);
  if (!nested && first.mine) {
    const at = body.s.find((x) => x.t === 'work' && x.step === 1);
    if (at) at.mine = { ...first.mine, ...at.mine };
  }
  return {
    text: segment(text, [{ k: 'br', t: bracketT, m: 'g' }, { k: 'out', t: outT, m: 'y', ...(open > 0 ? {} : { after: bracketT }) }]),
    s: [
      tap('br', 'Tap the bracket.', 'The bracket is worked out first.'),
      tap('out', 'Tap what sits outside the bracket.', `The ${sym} waits until the bracket is done.`),
      ...(nested ? [first] : []),
      ...body.s,
    ],
    done: body.done,
    ans: body.ans,
  };
}

// The approved example, word for word.
const L = (...lines) => ({ lines });
const example = {
  text: segment('Work out 2/3 × (1/2 + 1/4).', [{ k: 'out', t: '2/3 ×', m: 'y' }, { k: 'br', t: '(1/2 + 1/4)', m: 'g' }]),
  s: [
    tap('br', 'Tap the bracket.', 'The bracket is worked out first.'),
    tap('out', 'Tap what sits outside the bracket.', 'The × waits until the bracket is done.'),
    work('Any mixed numbers to change?', { lines: ['2/3, 1/2, 1/4'], dim: 1 }, 'None here, so step 1 is already done.', { step: 0 }),
    work('Work out the bracket first.', L('1/2 + 1/4 = 2/4 + 1/4 = 3/4'), 'Same bottom first: 4.', { step: 1 }),
    check('What is 1/2 + 1/4?', ['2/6', '3/4', '1/8'], '3/4', '3/4. Two quarters and one quarter.', 'Make the bottoms the same first: 1/2 is 2/4.', { step: 1, only: 1, is: '1/2 + 1/4', draw: L('1/2 + 1/4 = ?') }),
    work('Now multiply.', L('2/3 × 3/4 = 6/12'), 'Tops times tops, bottoms times bottoms.', { step: 2 }),
    check('What is 2/3 × 3/4?', ['5/7', '6/12', '9/8'], '6/12', '6/12. 2 × 3 on top, 3 × 4 below.', 'Multiply the tops, then the bottoms.', { step: 2, only: 1, is: '2/3 × 3/4', draw: L('2/3 × 3/4 = ?') }),
    work('Anything left to add or take away?', { lines: ['6/12'], dim: 1 }, 'No, so step 4 is already done.', { step: 3 }),
    work('Simplify.', L('6/12 = [1/2]'), '6/12 is the same as 1/2.', { step: 4, ans: '1/2' }),
  ],
  done: { draw: L('2/3 × 3/4 = 6/12 = [1/2]'), sub: 'Bracket first, then multiply. The answer is 1/2.' },
  ans: '1/2',
};
arrange(example, 'FRAC-8.03 example');

export default {
  nodeId: 'FRAC-8.03',
  steps: ['Mixed numbers to improper fractions', 'Brackets first', 'Then multiply or divide', 'Then add or subtract', 'Simplify, put the units back'],
  example,
  build,
};
