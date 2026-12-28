// Which wrong answers to a practice question count as a small slip, decided here so the player does no guessing.
// Adds two fields to each question, only when they have something in them:
//   nearOk   typed values that are "So close": one or ten out in the last place, or two neighbouring digits swapped.
//   partials results from earlier in the worked line, "right for one part".
// A listed wrong answer is never in either list.

const num = (s) => {
  const t = String(s).replace(/−/g, '-').replace(/,(?=\d{3})/g, '');
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
};
const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const dp = (s) => (String(s).split('.')[1] ?? '').length;
/** The answer's size counted in its last place: 6.1 is 61. */
const sizeOf = (a, answer) => Math.round(Math.abs(a) * 10 ** dp(answer));

/** How far out a value is, in units of the answer's last place. */
function distance(w, a, answer) {
  const u = 10 ** -dp(answer), d = Math.abs(w - a);
  return near(d, u) ? 'one' : near(d, 10 * u) ? 'ten' : null;
}

/** The distances at which some listed mistake of this lesson lands in 10% or more of its uses. */
function methodDistances(questions) {
  const uses = {}, lands = {};
  for (const q of questions) {
    const a = num(q.answer);
    for (const d of q.distractors) {
      uses[d.mistakeId] = (uses[d.mistakeId] ?? 0) + 1;
      const w = num(d.value);
      const k = a === null || w === null ? null : distance(w, a, q.answer);
      if (k) (lands[k] ??= {})[d.mistakeId] = (lands[k][d.mistakeId] ?? 0) + 1;
    }
  }
  return new Set(Object.keys(lands).filter((k) => Object.entries(lands[k]).some(([m, c]) => c / uses[m] >= 0.1)));
}

/** What the question's own numbers give with the wrong operation. */
function wrongOperations(q) {
  const n = [...new Set((q.numbers ?? []).map(num).filter((x) => x !== null))].slice(0, 6);
  const out = new Set();
  const add = (v) => out.add(+v.toPrecision(12));
  for (let i = 0; i < n.length; i++) for (let j = 0; j < n.length; j++) {
    if (i === j) continue;
    const [a, b] = [n[i], n[j]];
    for (const x of [a + b, a - b, -a - b, a * b, b ? a / b : 0, -a * b]) {
      add(x);
      for (let k = 0; k < n.length; k++) if (k !== i && k !== j) { add(x + n[k]); add(x - n[k]); add(x * n[k]); }
    }
  }
  return out;
}

/** The answer with one pair of neighbouring digits swapped, each way it can be. */
function swaps(a, answer) {
  const x = Math.abs(a).toFixed(dp(answer));
  const out = [];
  for (let i = 0; i < x.length - 1; i++) {
    if (x[i] === '.' || x[i + 1] === '.' || x[i] === x[i + 1]) continue;
    const y = x.slice(0, i) + x[i + 1] + x[i] + x.slice(i + 2);
    if (!/^0\d/.test(y)) out.push(Number(y) * Math.sign(a));
  }
  return out;
}

function nearValues(q, blocked) {
  const a = num(q.answer);
  if (a === null) return [];
  const size = sizeOf(a, q.answer);
  if (size < 20) return [];
  const listed = q.distractors.map((d) => num(d.value)).filter((v) => v !== null);
  const inQuestion = (w) => (q.numbers ?? []).some((n) => num(n) !== null && near(Math.abs(num(n)), Math.abs(w)));
  const ops = wrongOperations(q);
  const fits = (w) => w !== 0 && Math.sign(w) === Math.sign(a) && !listed.some((v) => near(v, w)) && !inQuestion(w) && !ops.has(+w.toPrecision(12));
  const u = 10 ** -dp(q.answer);
  const out = [];
  // A sum slip: never on a rounding question, never at a distance a method mistake of this lesson lands on.
  if (!q.round) {
    for (const [k, m] of [['one', 1], ['ten', 10]]) {
      if (blocked.has(k) || (k === 'ten' && size < 50)) continue;
      for (const s of [1, -1]) out.push(Number((a + s * m * u).toFixed(dp(q.answer))));
    }
  }
  out.push(...swaps(a, q.answer));
  return [...new Set(out.filter(fits).map((w) => w.toFixed(dp(q.answer))))];
}

// ---------- partial results, read from the worked "why" lines ----------
const SUM = /(?<![\w.^/(])(-?\(?-?\d+(?:\.\d+)?\)?(?:\s*[+\-×÷]\s*\(?-?\d+(?:\.\d+)?\)?)+)\s*=\s*(-?\d+(?:\.\d+)?)(?![\d\/^])/g;
const op = (a, o, b) => (o === '+' ? a + b : o === '-' ? a - b : o === '×' ? a * b : a / b);

function tokens(expression) {
  const e = expression.trim();
  const re = /\s*(\(-?\d+(?:\.\d+)?\)|(?:^-)?\d+(?:\.\d+)?|[+\-×÷])/y;
  const out = [];
  let i = 0;
  while (i < e.length) {
    re.lastIndex = i;
    const m = re.exec(e);
    if (!m) return null;
    out.push(m[1].replace(/[()]/g, ''));
    i = re.lastIndex;
  }
  return out;
}

/** The single sums of the worked lines, in the order they are done. */
function workedSums(q) {
  const found = new Map();
  for (const why of Object.values(q.whys ?? {})) {
    for (const m of why.replace(/−/g, '-').matchAll(SUM)) {
      const t = tokens(m[1]);
      if (t && t.length % 2 === 1) found.set(m[0], { t, v: Number(m[2]) });
    }
  }
  const sums = [];
  for (const e of found.values()) {
    let t = e.t.map((x, i) => (i % 2 ? x : Number(x)));
    if (t.some((x, i) => i % 2 === 0 && Number.isNaN(x))) continue;
    const own = [];
    for (const level of ['×÷', '+-']) {
      for (let i = 1; i < t.length;) {
        if (level.includes(t[i])) {
          const v = op(t[i - 1], t[i], t[i + 1]);
          own.push({ a: t[i - 1], o: t[i], b: t[i + 1], v });
          t = [...t.slice(0, i - 1), v, ...t.slice(i + 2)];
        } else i += 2;
      }
    }
    if (near(t[0], e.v)) for (const s of own) if (!sums.some((x) => near(x.a, s.a) && x.o === s.o && near(x.b, s.b))) sums.push(s);
  }
  return sums;
}

function partialValues(q) {
  const a = num(q.answer);
  if (a === null) return [];
  const sums = workedSums(q);
  // Only a worked line that really ends at the answer.
  if (sums.length < 2 || !near(Math.abs(sums.at(-1).v), Math.abs(a))) return [];
  const listed = q.distractors.map((d) => num(d.value)).filter((v) => v !== null);
  const values = sums.slice(0, -1).map((s) => s.v)
    .filter((v) => Number.isFinite(v) && !near(Math.abs(v), Math.abs(a)) && !listed.some((w) => near(w, v)));
  return [...new Set(values.map((v) => String(+v.toPrecision(12))))];
}

/** Add nearOk and partials to every band question (and the parts kept beside a band) of one lesson. */
export function addNearAnswers({ bands, partners }) {
  const blocked = methodDistances(Object.values(bands).flat());
  for (const q of [...Object.values(bands), ...Object.values(partners)].flat()) {
    const nearOk = nearValues(q, blocked);
    const partials = partialValues(q);
    if (nearOk.length) q.nearOk = nearOk;
    if (partials.length) q.partials = partials;
  }
}
