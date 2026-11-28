// Exact rational evaluator for the "Checked sums" block of a lesson.
// Values are {n, d} with BigInt n and d, always reduced, d > 0. No floating point anywhere.
// Grammar: numbers (integers, decimals), + - * / ^ ( ), unary minus, and the functions
//   gcd lcm mod sqrt cbrt round(x,dp) sf(x,n) digitsum abs
// Notes: ^ takes an integer exponent (negative gives the reciprocal) and binds tighter than unary
// minus (-2^2 = -4). round and sf are half-up on the exact value, away from zero for negatives.

const gcdB = (a, b) => {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b) [a, b] = [b, a % b];
  return a;
};

function mk(n, d = 1n) {
  if (d === 0n) throw new Error('division by zero');
  if (d < 0n) { n = -n; d = -d; }
  const g = gcdB(n, d) || 1n;
  return { n: n / g, d: d / g };
}

const add = (a, b) => mk(a.n * b.d + b.n * a.d, a.d * b.d);
const sub = (a, b) => mk(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a, b) => mk(a.n * b.n, a.d * b.d);
const div = (a, b) => {
  if (b.n === 0n) throw new Error('division by zero');
  return mk(a.n * b.d, a.d * b.n);
};
const neg = (a) => ({ n: -a.n, d: a.d });
const cmp = (a, b) => { const l = a.n * b.d, r = b.n * a.d; return l < r ? -1 : l > r ? 1 : 0; };
const isInt = (a) => a.d === 1n;
const fmt = (a) => (a.d === 1n ? String(a.n) : `${a.n}/${a.d}`);

function needInt(a, what) {
  if (!isInt(a)) throw new Error(`${what} needs a whole number, got ${fmt(a)}`);
  return a.n;
}

function pow(base, e) {
  const k = needInt(e, 'exponent');
  if (k > 1000n || k < -1000n) throw new Error('exponent too large');
  const m = k < 0n ? -k : k;
  const p = mk(base.n ** m, base.d ** m);
  if (k >= 0n) return p;
  if (base.n === 0n) throw new Error('0 to a negative power');
  return div(mk(1n), p);
}

function isqrt(n) {
  if (n < 2n) return n;
  let x = 1n << BigInt((n.toString(2).length + 1) >> 1);
  for (;;) {
    const y = (x + n / x) >> 1n;
    if (y >= x) return x;
    x = y;
  }
}

function icbrt(n) {
  let lo = 0n, hi = 1n << BigInt(Math.ceil(n.toString(2).length / 3) + 1);
  while (lo < hi) {
    const mid = (lo + hi + 1n) >> 1n;
    if (mid * mid * mid <= n) lo = mid; else hi = mid - 1n;
  }
  return lo;
}

function root(x, k) {
  const f = k === 2 ? isqrt : icbrt;
  const name = k === 2 ? 'sqrt' : 'cbrt';
  let sign = 1n;
  if (x.n < 0n) {
    if (k === 2) throw new Error('sqrt of a negative number');
    sign = -1n;
  }
  const n = x.n < 0n ? -x.n : x.n;
  const rn = f(n), rd = f(x.d);
  if (rn ** BigInt(k) !== n || rd ** BigInt(k) !== x.d) throw new Error(`${name}(${fmt(x)}) is not exact`);
  return mk(sign * rn, rd);
}

function roundDp(x, dpv) {
  const dp = needInt(dpv, 'round decimal places');
  if (dp > 200n || dp < -200n) throw new Error('round: too many places');
  const scale = 10n ** (dp < 0n ? -dp : dp);
  const y = dp >= 0n ? mul(x, mk(scale)) : div(x, mk(scale));
  const sign = y.n < 0n ? -1n : 1n;
  const an = sign * y.n; // |y| numerator
  const r = (2n * an + y.d) / (2n * y.d); // floor(|y| + 1/2)
  return dp >= 0n ? mk(sign * r, scale) : mk(sign * r * scale);
}

function sigFigs(x, nv) {
  const n = needInt(nv, 'sf count');
  if (n < 1n) throw new Error('sf needs at least 1 figure');
  if (x.n === 0n) return mk(0n);
  const a = x.n < 0n ? neg(x) : x;
  let e = a.n.toString().length - a.d.toString().length;
  const ten = mk(10n);
  while (cmp(a, pow(ten, mk(BigInt(e + 1)))) >= 0) e++;
  while (cmp(a, pow(ten, mk(BigInt(e)))) < 0) e--;
  return roundDp(x, mk(n - 1n - BigInt(e)));
}

function modB(a, b) {
  if (b === 0n) throw new Error('mod by zero');
  let r = a % b;
  if (r !== 0n && (r < 0n) !== (b < 0n)) r += b;
  return r;
}

const FUNCS = {
  gcd: { min: 2, max: 9, f: (a) => mk(a.map((x) => needInt(x, 'gcd')).reduce(gcdB)) },
  lcm: {
    min: 2, max: 9,
    f: (a) => mk(a.map((x) => needInt(x, 'lcm')).map((x) => (x < 0n ? -x : x)).reduce((p, q) => (p === 0n || q === 0n ? 0n : (p / gcdB(p, q)) * q))),
  },
  mod: { min: 2, max: 2, f: ([a, b]) => mk(modB(needInt(a, 'mod'), needInt(b, 'mod'))) },
  sqrt: { min: 1, max: 1, f: ([x]) => root(x, 2) },
  cbrt: { min: 1, max: 1, f: ([x]) => root(x, 3) },
  round: { min: 2, max: 2, f: ([x, dp]) => roundDp(x, dp) },
  sf: { min: 2, max: 2, f: ([x, n]) => sigFigs(x, n) },
  digitsum: {
    min: 1, max: 1,
    f: ([x]) => mk([...(needInt(x, 'digitsum') < 0n ? -x.n : x.n).toString()].reduce((s, c) => s + BigInt(c), 0n)),
  },
  abs: { min: 1, max: 1, f: ([x]) => (x.n < 0n ? neg(x) : x) },
};

function tokenize(src) {
  const toks = [];
  const re = /\s*(?:(\d+(?:\.\d+)?|\.\d+)|([A-Za-z]+)|([-+*/^(),]))/y;
  let i = 0;
  while (i < src.length) {
    if (/^\s*$/.test(src.slice(i))) break;
    re.lastIndex = i;
    const m = re.exec(src);
    if (!m) throw new Error(`unexpected character "${src.slice(i).trim()[0]}"`);
    if (m[1] !== undefined) toks.push({ t: 'num', v: m[1] });
    else if (m[2] !== undefined) toks.push({ t: 'id', v: m[2].toLowerCase() });
    else toks.push({ t: 'op', v: m[3] });
    i = re.lastIndex;
  }
  return toks;
}

function parseNumber(s) {
  const [ip, fp = ''] = s.split('.');
  return mk(BigInt((ip || '0') + fp), 10n ** BigInt(fp.length));
}

export function evalExpr(str) {
  const toks = tokenize(String(str));
  if (!toks.length) throw new Error('empty expression');
  let p = 0;
  const peek = () => toks[p];
  const isOp = (v) => toks[p] && toks[p].t === 'op' && toks[p].v === v;
  const take = (v) => {
    if (!isOp(v)) throw new Error(`expected "${v}"${toks[p] ? ` but found "${toks[p].v}"` : ' at the end'}`);
    p++;
  };

  function expr() {
    let a = term();
    while (isOp('+') || isOp('-')) {
      const op = toks[p++].v;
      const b = term();
      a = op === '+' ? add(a, b) : sub(a, b);
    }
    return a;
  }
  function term() {
    let a = unary();
    while (isOp('*') || isOp('/')) {
      const op = toks[p++].v;
      const b = unary();
      a = op === '*' ? mul(a, b) : div(a, b);
    }
    return a;
  }
  function unary() {
    if (isOp('-')) { p++; return neg(unary()); }
    if (isOp('+')) { p++; return unary(); }
    return power();
  }
  function power() {
    const a = atom();
    if (isOp('^')) { p++; return pow(a, unary()); }
    return a;
  }
  function atom() {
    const t = peek();
    if (!t) throw new Error('expression ends too early');
    if (t.t === 'num') { p++; return parseNumber(t.v); }
    if (t.t === 'id') {
      const fn = FUNCS[t.v];
      if (!fn) throw new Error(`unknown function "${t.v}"`);
      p++;
      take('(');
      const args = [expr()];
      while (isOp(',')) { p++; args.push(expr()); }
      take(')');
      if (args.length < fn.min || args.length > fn.max) throw new Error(`${t.v} takes ${fn.min === fn.max ? fn.min : `${fn.min} to ${fn.max}`} argument(s), got ${args.length}`);
      return fn.f(args);
    }
    if (isOp('(')) { p++; const v = expr(); take(')'); return v; }
    throw new Error(`unexpected "${t.v}"`);
  }

  const v = expr();
  if (p < toks.length) throw new Error(`unexpected "${toks[p].v}"`);
  return v;
}

// One claim: `lhs = rhs` (chains a = b = c allowed) or `lhs != rhs`.
export function checkLine(line) {
  const s = String(line).trim();
  if (!s || s.startsWith('#')) return { ok: true, msg: 'skipped' };
  const parts = s.split(/(!=|=)/);
  const exprs = parts.filter((_, i) => i % 2 === 0);
  const ops = parts.filter((_, i) => i % 2 === 1);
  if (!ops.length) return { ok: false, msg: 'no "=" or "!=" in the line' };
  const ne = ops.includes('!=');
  if (ne && (ops.length !== 1)) return { ok: false, msg: 'a "!=" line has exactly two sides' };
  let vals;
  try {
    vals = exprs.map((e) => evalExpr(e));
  } catch (e) {
    return { ok: false, msg: e.message };
  }
  if (ne) {
    return cmp(vals[0], vals[1]) !== 0
      ? { ok: true, msg: 'ok' }
      : { ok: false, msg: `both sides equal ${fmt(vals[0])}, but the line says they differ` };
  }
  for (let i = 1; i < vals.length; i++) {
    if (cmp(vals[0], vals[i]) !== 0) return { ok: false, msg: `${fmt(vals[0])} is not ${fmt(vals[i])}` };
  }
  return { ok: true, msg: 'ok' };
}
