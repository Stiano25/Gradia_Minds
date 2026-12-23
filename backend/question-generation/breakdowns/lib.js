// Small helpers shared by the "Show me" recipes. The checker (../breakdowns-check.js) must not import this.

// A number as the question writes it: thousands commas and a real minus sign.
export const num = (n) => (n < 0 ? '−' : '') + Math.abs(n).toLocaleString('en-US');
export const br = (n) => (n < 0 ? `(${num(n)})` : num(n));
export const parts = (n) => `${n} ${n === 1 ? 'part' : 'parts'}`;

// Exact fractions. A value may be left unreduced: the lesson simplifies only at the end.
export const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export const lcm = (a, b) => (a / gcd(a, b)) * b;
export const reduce = ({ n, d }) => { const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };
export const fracTxt = ({ n, d }) => (d === 1 ? `${n}` : `${n}/${d}`);
export const mixedTxt = (v) => {
  const { n, d } = reduce(v);
  if (d === 1) return `${n}`;
  const w = Math.floor(n / d);
  return w ? `${w} ${n - w * d}/${d}` : `${n}/${d}`;
};

// The question as the learner sees it, cut into plain words and tap phrases.
// marks: [{ k, t, m, after?, last? }]; `after` is words (or a list of them, in order) the phrase must come after, `last` takes its last use.
// `next` is what follows the phrase in the text: it picks the right use and is not marked.
export function segment(text, marks) {
  const found = marks.map(({ k, t, m, after, last, next = '' }) => {
    let from = 0;
    for (const before of [after ?? []].flat()) {
      const i = text.indexOf(before, from);
      if (i < 0) throw new Error(`"${before}" is not in: ${text}`);
      from = i + before.length;
    }
    const at = last ? text.lastIndexOf(t + next) : text.indexOf(t + next, from);
    if (at < 0) throw new Error(`"${t}" is not in: ${text}`);
    return { k, t, m, at };
  }).sort((a, b) => a.at - b.at);
  const out = [];
  let end = 0;
  for (const { k, t, m, at } of found) {
    if (at < end) throw new Error(`tap phrases overlap at "${t}" in: ${text}`);
    if (at > end) out.push(text.slice(end, at));
    out.push({ k, t, m });
    end = at + t.length;
  }
  if (end < text.length) out.push(text.slice(end));
  return out;
}

// The question in its essentials, for the check and work screens. Only a long question needs one.
export const key = (k, t, m) => ({ k, t, m });
export const shorten = (text, short) => (text.map((s) => s.t ?? s).join('').length > 110 ? { short } : {});

// A tap line must say what this question wants. A missing or generic one fails the build.
export function tap(k, ins, after, extra = {}) {
  if (!after || after.includes('That is what you must find')) {
    process.exitCode = 1;
    throw new Error(`generic or missing tap line for "${k}": ${ins}`);
  }
  return { t: 'tap', k, ins, after, ...extra };
}

// Where the right option sits: number options go in order of value, others by a stable hash of the question id.
const NUMERIC = /^[−-]?[\d\s,./]+$/;
const sizeOf = (o) => {
  const sign = /^[−-]/.test(o) ? -1 : 1;
  const [whole, over] = o.replace(/^[−-]|,/g, '').split('/');
  const nums = whole.trim().split(' ').map(Number);
  if (over === undefined) return sign * nums[0];
  return sign * ((nums.length > 1 ? nums[0] : 0) + nums.at(-1) / Number(over)); // "37/0" sorts last
};
const hash = (s) => [...s].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0, 2166136261);
export function arrange(bd, id) {
  for (const sc of bd.s.filter((x) => x.t === 'check')) {
    const right = sc.o[sc.r];
    if (sc.o.every((o) => NUMERIC.test(o))) sc.o = [...sc.o].sort((a, b) => sizeOf(a) - sizeOf(b));
    else {
      const rest = sc.o.filter((o) => o !== right);
      rest.splice((hash(`${id}|${sc.ins}`) >>> 8) % sc.o.length, 0, right);
      sc.o = rest;
    }
    sc.r = sc.o.indexOf(right);
  }
  return bd;
}
// A check's options are given as strings; `right` is the correct one.
export function check(ins, options, right, ok, no, extra = {}) {
  const o = [...new Set(options)];
  return { t: 'check', ins, o, r: o.indexOf(right), ok, no, ...extra };
}
export const work = (ins, draw, after, extra = {}) => ({ t: 'work', ins, draw, after, ...extra });

// The learner's own wrong answer -> the line said. Built from the served distractors by mistake number.
export function mineFor(served, lines) {
  const out = {};
  for (const d of served.distractors || []) {
    const say = lines[Number(/m(\d+)$/.exec(d.mistakeId)?.[1])];
    if (!say) continue;
    out[d.value] = say;
    if (d.value.includes('-')) out[d.value.replace(/-/g, '−')] = say;
  }
  return Object.keys(out).length ? { mine: out } : {};
}

// ---------- fraction lessons ----------
// A fraction as the question writes it: { w, n, d } -> "2 1/3".
export const mix = ({ w = 0, n, d }) => (n === 0 ? `${w}` : w ? `${w} ${n}/${d}` : `${n}/${d}`);
// The tap line that says what a fraction means.
export const means = (o) => (o.w
  ? `${mix(o)} is ${o.w} whole ${o.w === 1 ? 'one' : 'ones'} and ${o.n} of ${o.d} pieces.`
  : o.n > o.d
    ? `${mix(o)}: ${o.n} pieces, and ${o.d} make one whole.`
    : `${mix(o)}: cut into ${o.d} equal pieces, take ${o.n}.`);

// Find one bottom for several fractions { n, d }. `lines` show each bottom going into it.
export function commonBottom(fracs) {
  const L = fracs.reduce((l, f) => lcm(l, f.d), 1);
  const ds = [...new Set(fracs.map((f) => f.d))];
  const lines = ds.filter((d) => d !== L).map((d) => `${d} × ${L / d} = ${L}`);
  const after = lines.length < ds.length
    ? `${L} is already a bottom here, so use ${L}.`
    : `Every bottom goes into ${L}. That is the smallest such number.`;
  const raw = fracs.map((f) => f.n * (L / f.d));
  const changed = fracs.map((f, i) => ({ ...f, raw: raw[i] })).filter((f) => f.d !== L);
  return { L, raw, lines, after, changed };
}

// "Cut both into 24ths": a check on the first fraction that changes, then every rewrite.
export function rewrite(c, step) {
  if (!c.changed.length) return [];
  const f = c.changed[0];
  const k = c.L / f.d;
  const right = `${f.raw}/${c.L}`;
  // Slips: kept the top; added the same number to the top; changed the top by one too many.
  const slips = [`${f.n}/${c.L}`, `${f.n + c.L - f.d}/${c.L}`, `${f.raw + 1}/${c.L}`];
  return [
    check(`What is ${f.n}/${f.d} with bottom ${c.L}?`, [...new Set([right, ...slips])].slice(0, 3), right,
      `${right}. Top and bottom both times ${k}.`, `The bottom was multiplied by ${k}. Do the same to the top.`,
      { step, only: 1, is: `${f.n}/${f.d}`, draw: { lines: [`${f.n}/${f.d} = ?`] } }),
    work('Rewrite with the new bottom.', { lines: c.changed.map((x) => `${x.n}/${x.d} = ${x.raw}/${c.L}`) },
      'Same amount, smaller pieces. Multiply top and bottom alike.', { step }),
  ];
}

// Tap screens in the order the phrases are read. marks also carry `ins` and `say`; 'asked' dims the names.
export function phrases(text, marks) {
  const seg = segment(text, marks);
  const at = seg.filter((x) => typeof x !== 'string').map((x) => x.k);
  return { seg, taps: at.map((k) => { const m = marks.find((x) => x.k === k); return tap(k, m.ins, m.say, k === 'asked' ? { dim: 1 } : {}); }) };
}

// "Are the pieces the same size?", then, if not, one shared bottom and the rewrites.
export function samePieces(fracs, named) {
  const c = commonBottom(fracs);
  const [lo, hi] = [Math.min(...fracs.map((f) => f.d)), Math.max(...fracs.map((f) => f.d))];
  const s = [];
  s.push(check(named, ['Yes', 'No'], lo === hi ? 'Yes' : 'No',
    lo === hi ? `Yes. All are cut into ${lo} equal pieces.` : `No. Cutting into ${lo} and into ${hi} gives different sizes.`,
    lo === hi ? 'Look at the bottom numbers. They match.' : `Cutting into ${lo} gives bigger pieces than cutting into ${hi}.`,
    { step: 0, draw: { lines: [fracs.map(fracTxt).join(' and ')] } }));
  if (lo !== hi) s.push(work('Find a bottom they can share.', { lines: c.lines }, c.after, { step: 0 }));
  return { ...c, s: [...s, ...rewrite(c, 1)] };
}

// The last step: from the raw result (n over d) to the answer asked for. Returns [] when nothing changes.
export function tidy(res, final, step) {
  const raw = fracTxt(res);
  if (raw === final) return [];
  const low = reduce(res);
  const chain = [...new Set([raw, fracTxt(low), final])];
  chain[chain.length - 1] = `[${final}]`;
  const smaller = low.n !== res.n;
  const isMixed = final !== fracTxt(low);
  let ins = 'Write it as a mixed number.';
  if (smaller && isMixed) ins = 'Simplify and write a mixed number.';
  else if (smaller) ins = 'Simplify.';
  else if (low.d === 1) ins = 'Write it as a whole number.';
  const w = Math.floor(low.n / low.d), r = low.n - w * low.d, g = res.n / low.n;
  let slips;
  if (low.d === 1) slips = [`${res.n - res.d}`, `${res.d}`, `${w + 1}`];
  else if (!isMixed) slips = [`${low.n}/${res.d}`, `${res.n}/${low.d}`, ...(res.d > g ? [`${res.n - g}/${res.d - g}`] : [])];
  // Old bottom kept; whole and top swapped; whole not taken off the top; one whole too many.
  else slips = [...(smaller ? [`${w} ${r}/${res.d}`] : []), ...(w < low.d ? [`${r} ${w}/${low.d}`] : []), `${w} ${low.n}/${low.d}`, `${w + 1} ${r}/${low.d}`];
  const value = (t) => { const [a, b] = t.includes(' ') ? t.split(' ') : ['0', t]; const [n, d = 1] = b.split('/').map(Number); return Number(a) + n / Number(d); };
  const seen = [value(final)];
  const options = [final, ...slips.filter((o) => { const v = value(o); if (!Number.isFinite(v) || seen.some((x) => Math.abs(x - v) < 1e-9)) return false; seen.push(v); return true; }).slice(0, 2)];
  let no = 'Count the whole ones. What is left stays on top.';
  if (smaller) no = isMixed ? 'Make top and bottom smaller, then take out the whole ones.' : 'Divide top and bottom by the same number.';
  return [
    check(smaller ? `What is ${raw} in simplest form?` : `What is ${raw} as a mixed number?`, options, final,
      `${final}. It has the same value as ${raw}.`, no, { step, only: 1, is: raw, draw: { lines: [`${raw} = ?`] } }),
    work(ins, { lines: [chain.join(' = ')] }, smaller ? 'Same amount, written as simply as possible.' : `${low.d} of those pieces make 1 whole.`, { step, ans: final }),
  ];
}

// ---------- integer lessons: sizes and signs ----------
export const size = (n) => Math.abs(n);
// Which sign a × or ÷ of x and y gets: the rule, the two signs, then plus or minus.
export function signScreens(x, y, step, served, lines = {}) {
  const same = (x < 0) === (y < 0);
  const sign = same ? 'Plus' : 'Minus';
  const pair = { lines: [`${br(x)} and ${br(y)}`] };
  const each = [x, y].map((v) => `${num(v)} is ${v < 0 ? 'minus' : 'plus'}`).join(x === y ? '' : ', ');
  return [
    work('Two rules give the sign.', { lines: ['Same signs give plus', 'Different signs give minus'] },
      'A number with no minus in front is plus.', { step }),
    check('Do the two signs match?', ['Yes', 'No'], same ? 'Yes' : 'No',
      x === y ? `Yes. Both are ${x < 0 ? 'minus' : 'plus'}.` : `${same ? 'Yes' : 'No'}. ${each}.`,
      'Look for a minus in front of each number.', { step, only: 1, draw: pair }),
    check('Will the answer be plus or minus?', ['Plus', 'Minus'], sign,
      `${sign}. ${same ? 'Same' : 'Different'} signs give ${sign.toLowerCase()}.`,
      `The signs are ${same ? 'the same' : 'different'}. Which rule is that?`, { step, draw: pair, ...mineFor(served, lines) }),
  ];
}

// ---------- the place value chart ----------
export const PLACE_NAME = (k) => ({ '-8': 'hundred millions', '-7': 'ten millions', '-6': 'millions', '-5': 'hundred thousands', '-4': 'ten thousands', '-3': 'thousands', '-2': 'hundreds', '-1': 'tens', 0: 'ones', 1: 'tenths', 2: 'hundredths', 3: 'thousandths', 4: 'ten-thousandths', 5: 'hundred-thousandths', 6: 'millionths' })[k];
// cols are places after the point: 0 ones, 1 tenths, -1 tens. Each row is a number with a digit (or none) per column.
export function chart(numbers, { lit, hide, tags, places: atLeast = 0 } = {}) {
  const split = numbers.map((n) => String(n).replace(/,/g, '').split('.'));
  const top = Math.max(...split.map(([w]) => w.length)) - 1;
  const low = Math.max(atLeast, ...split.map(([, d = '']) => d.length), ...(lit ?? []));
  const cols = Array.from({ length: top + low + 1 }, (_, i) => i - top);
  const rows = split.map(([w, d = ''], i) => ({ n: String(numbers[i]), ...(tags && { tag: tags[i] }), d: cols.map((k) => (k <= 0 ? w[w.length - 1 + k] : d[k - 1]) ?? '') }));
  return { cols, rows, ...(lit && { lit }), ...(hide && { hide }) };
}

// ---------- decimal lessons ----------
// A decimal is kept as a whole number and its places: (5, 3) -> "0.005". Exact: no floating point.
export const dec = (n, p) => {
  const s = String(Math.abs(n)).padStart(p + 1, '0');
  return `${n < 0 ? '−' : ''}${p ? `${s.slice(0, -p)}.${s.slice(-p)}` : s}`;
};
export const trim = (s) => (s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s);
export const read = (s) => { const [w, d = ''] = String(s).replace(/,/g, '').split('.'); return { n: Number(w + d), p: d.length }; };
export const places = (k) => `${k} ${k === 1 ? 'place' : 'places'}`;
// A tap mark: the phrase, what to tap, and the line said after.
export const mark = (k, t, m, ins, say, extra = {}) => ({ k, t, m, ins, say, ...extra });
export const asks = (t, say, extra = {}) => mark('asked', t, 'u', 'Tap what the question asks for.', say, extra);
// The whole breakdown from the question, its tap marks and the working screens.
export function finish({ part, shown, marks, short, s, lines, sub }) {
  const { seg, taps } = phrases(shown, marks);
  return arrange({ text: seg, ...(short ? shorten(seg, short) : {}), ...(short && part.earlier ? { spare: short } : {}), s: [...taps, ...s], done: { draw: { lines }, sub }, ans: part.answer }, part.id ?? 'example');
}

// How many b fit into t, said in the order it is worked out: "16 × 9 = 144", then "144 + 6 = 150".
export function shares(t, b) {
  const q = Math.floor(t / b);
  if (!q) return [`${b} does not fit into ${t}`];
  return t === q * b ? [`${b} × ${q} = ${t}`] : [`${b} × ${q} = ${q * b}`, `${q * b} + ${t - q * b} = ${t}`];
}
// What is left over, cut into tenths (or the next smaller place): "3 = 30/10", so 3 is 30 tenths.
export const tenthsScreen = (r, extra, j = 1) => work(`Turn what is left into ${PLACE[j]}.`, { lines: [`${r} = ${r * 10}/10`] },
  j === 1 ? `${r} ${r === 1 ? 'whole one is' : 'whole ones are'} the same as ${r * 10} tenths.` : `Each ${PLACE[j - 1].replace(/s$/, '')} left is ten ${PLACE[j]}.`, extra);

// Long division of a by b, written as true sums. Each decimal digit: what is left becomes tenths of the next place.
export function longDivide(a, b, max = 8) {
  const q0 = Math.floor(a / b);
  let r = a - q0 * b;
  const whole = { value: a, q: q0, r, lines: shares(a, b) };
  const digits = [];
  const seen = [r];
  let repeatAt = null;
  while (r && digits.length < max) {
    const t = r * 10;
    const q = Math.floor(t / b);
    const rest = t - q * b;
    digits.push({ r, t, q, rest, lines: [`${r} × 10 = ${t}`, ...shares(t, b)] });
    r = rest;
    const at = seen.indexOf(r);
    if (r && at >= 0) { repeatAt = at; break; }
    seen.push(r);
  }
  return { q0, whole, digits, repeatAt };
}
export const PLACE = ['ones', 'tenths', 'hundredths', 'thousandths', 'ten-thousandths', 'hundred-thousandths', 'millionths'];
