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
export function segment(text, marks) {
  const found = marks.map(({ k, t, m, after, last }) => {
    let from = 0;
    for (const before of [after ?? []].flat()) {
      const i = text.indexOf(before, from);
      if (i < 0) throw new Error(`"${before}" is not in: ${text}`);
      from = i + before.length;
    }
    const at = last ? text.lastIndexOf(t) : text.indexOf(t, from);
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
