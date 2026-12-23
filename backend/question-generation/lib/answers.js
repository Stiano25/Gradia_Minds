// Typed answers: everything the code can check without an AI.
// Value shapes (all plain JSON so a pool file can store them):
//   { t:'rat', n, d }            a rational number (integers, decimals, fractions, mixed numbers all land here)
//   { t:'mono', c:{n,d}, v:{p:7} }  a monomial: coefficient and letter powers (v empty = plain number)
//   { t:'list', items:[...] }    ordered answers, one box each (e.g. two shares)
//   { t:'primes', f:{2:2,3:1} }  a product of prime powers (index form)
//   { t:'text', s }              exact text (use rarely)
const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));

export function rat(n, d = 1) {
  if (!Number.isInteger(n) || !Number.isInteger(d) || d === 0) throw new Error(`bad rat ${n}/${d}`);
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d) || 1;
  return { t: 'rat', n: n / g, d: d / g };
}
export const mono = (c, v = {}) => {
  const vars = {};
  for (const k of Object.keys(v).sort()) if (v[k] !== 0) vars[k] = v[k];
  return { t: 'mono', c: typeof c === 'number' ? rat(c) : c, v: vars };
};
export const list = (...items) => ({ t: 'list', items });
export const primes = (f) => {
  const out = {};
  for (const k of Object.keys(f).map(Number).sort((a, b) => a - b)) if (f[k] > 0) out[k] = f[k];
  return { t: 'primes', f: out };
};
export const text = (s) => ({ t: 'text', s });

const ratEq = (a, b) => a.n === b.n && a.d === b.d;
const objEq = (a, b) => {
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => a[k] === b[k]);
};

export function equal(a, b) {
  if (!a || !b || a.t !== b.t) return false;
  switch (a.t) {
    case 'rat': return ratEq(a, b);
    case 'mono': return ratEq(a.c, b.c) && objEq(a.v, b.v);
    case 'list': return a.items.length === b.items.length && a.items.every((x, i) => equal(x, b.items[i]));
    case 'primes': return objEq(a.f, b.f);
    case 'text': return a.s === b.s;
    default: return false;
  }
}

const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
const toSup = (s) => String(s).replace(/[0-9-]/g, (c) => Object.keys(SUP).find((k) => SUP[k] === c));
const norm = (s) => String(s).trim().replace(/[−–—]/g, '-').replace(/[×·]/g, '*').replace(/\s+/g, ' ');

export function formatRat(r) {
  if (r.d === 1) return String(r.n);
  return `${r.n}/${r.d}`;
}
export function formatMixed(r) {
  if (r.d === 1) return String(r.n);
  const w = Math.trunc(r.n / r.d), rem = Math.abs(r.n) - Math.abs(w) * r.d;
  return w === 0 ? `${r.n}/${r.d}` : `${w} ${rem}/${r.d}`;
}
export function formatDecimal(r) { // only valid when the denominator is 2^a 5^b
  let d = r.d, k = 0;
  while (d % 2 === 0) { d /= 2; }
  while (d % 5 === 0) { d /= 5; }
  if (d !== 1) throw new Error('not a terminating decimal');
  while (10 ** k % r.d !== 0) k++;
  const n = r.n * (10 ** k / r.d);
  const neg = n < 0, str = String(Math.abs(n)).padStart(k + 1, '0');
  const out = k === 0 ? str : `${str.slice(0, str.length - k)}.${str.slice(str.length - k)}`;
  return (neg ? '-' : '') + out;
}
export function formatMono(m, { sup = false } = {}) {
  const letters = Object.keys(m.v).map((k) => (m.v[k] === 1 ? k : sup ? k + toSup(m.v[k]) : `${k}^${m.v[k]}`)).join('');
  if (!letters) return formatRat(m.c);
  const c = m.c.n === 1 && m.c.d === 1 ? '' : m.c.n === -1 && m.c.d === 1 ? '-' : formatRat(m.c);
  return c + letters;
}
export function formatPrimes(p, { sup = false } = {}) {
  const parts = Object.keys(p.f).map((k) => (p.f[k] === 1 ? k : sup ? k + toSup(p.f[k]) : `${k}^${p.f[k]}`));
  return parts.join(' × ') || '1';
}
// Show a decimal with the number of places the question asked for (12.7 becomes 12.70 for 2 d.p.).
export function padDp(str, dp) {
  if (!Number.isInteger(dp) || dp <= 0 || !/^-?\d+(\.\d+)?$/.test(str)) return str;
  const [i, f = ''] = str.split('.');
  return `${i}.${f.padEnd(dp, '0')}`;
}

export function format(a, opts = {}) {
  switch (a.t) {
    case 'rat':
      if (opts.style === 'decimal' && a.d !== 1) { try { return formatDecimal(a); } catch { /* fall through */ } }
      if (opts.style === 'mixed') return formatMixed(a);
      return formatRat(a);
    case 'mono': return formatMono(a, opts);
    case 'list': return a.items.map((x) => format(x, opts)).join(' and ');
    case 'primes': return formatPrimes(a, opts);
    case 'text': return a.s;
    default: throw new Error('unknown answer type');
  }
}

// ---- forms a question's wording rules out ----
// The player treats an equal value outside `accepted` as "right value, wrong form" (a nudge, not a wrong).
const AS_DECIMAL = /\b(?:as|to|into) a (?:terminating )?decimal\b(?! places?)|\bin decimal form\b/i;
const EITHER_FORM = /fraction or (?:a )?decimal|decimal or (?:a )?fraction/i;
const AS_IMPROPER = /\b(?:as|to|into) an improper fraction\b/i;
// "as a mixed number" alone wants a mixed number; "a fraction or a mixed number" takes either, but not a decimal.
const AS_MIXED = /\b(?:(?:as|to|into) a|type (?:a|the)) mixed number\b/i;
const AS_FRACTION = /\b(?:as|to|into|type|give) (?:a|the|one) (?:(?:simplest|greater|smaller|single) )?fraction\b|\bwhat fraction\b|\bfraction or (?:a )?mixed number\b/i;
const OR_MIXED = /\bfraction or (?:a )?mixed number\b/i;
const ASKS_ROUNDING = /decimal places?\b|\bd\.p\b|significant figures?\b|\bs\.f\b/i;

// Returns { accepted, round }: the accepted forms the wording allows, and the rounding spec with the
// number of places to insist on when the shown answer ends in a zero (4.70 must not pass as 4.7).
export function formsAsked(prompt, answer, accepted, round) {
  const zero = /^-?\d[\d,]*\.(\d*0)$/.exec(answer);
  const places = zero && (round || ASKS_ROUNDING.test(prompt)) ? zero[1].length : null;
  let keep = () => true;
  if (places !== null || (AS_DECIMAL.test(prompt) && !EITHER_FORM.test(prompt) && /^-?\d+\.\d+$/.test(answer))) {
    keep = (f) => !f.includes('/');
  } else if (AS_IMPROPER.test(prompt) && /^-?\d+\/\d+$/.test(answer)) {
    keep = (f) => /^[-−]?\d+\/\d+$/.test(f);
  } else if (answer.includes('/') && !EITHER_FORM.test(prompt)) {
    if (AS_MIXED.test(prompt) && !OR_MIXED.test(prompt) && /^[-−]?\d+ \d+\/\d+$/.test(answer)) {
      keep = (f) => /^[-−]?\d+ \d+\/\d+$/.test(f);
    } else if (AS_FRACTION.test(prompt) || AS_MIXED.test(prompt)) {
      keep = (f) => !f.includes('.');
    }
  }
  return {
    accepted: accepted.filter((f) => f === answer || keep(f)),
    round: places === null ? round : { ...round, places },
  };
}

// ---- parsing what a learner types ----
export function parseRat(input) {
  const s = norm(input);
  let m;
  if ((m = /^([+-]?)(\d+) (\d+)\/(\d+)$/.exec(s))) {
    const whole = Number(m[2]), n = Number(m[3]), d = Number(m[4]);
    if (d === 0) return null;
    const r = rat(whole * d + n, d);
    return m[1] === '-' ? rat(-r.n, r.d) : r;
  }
  if ((m = /^([+-]?)(\d+)\/(\d+)$/.exec(s))) {
    if (Number(m[3]) === 0) return null;
    return rat(Number(m[1] + m[2]), Number(m[3]));
  }
  if ((m = /^([+-]?)(\d*)\.?(\d+)$/.exec(s)) && /^[+-]?\d*\.?\d+$/.test(s)) {
    const dot = s.indexOf('.');
    if (dot < 0) return rat(Number(s));
    const [ip, fp] = s.replace(/^\+/, '').split('.');
    const neg = ip.startsWith('-');
    const digits = Number((ip.replace('-', '') || '0') + fp);
    return rat(neg ? -digits : digits, 10 ** fp.length);
  }
  return null;
}
export function parseMono(input, { strict = true } = {}) {
  let s = norm(input).replace(/ /g, '');
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => '^' + [...m].map((c) => SUP[c]).join(''));
  const m = /^([+-]?)(\d+(?:\.\d+)?|\d+\/\d+)?((?:[a-z](?:\^-?\d+)?)*)$/.exec(s);
  if (!m || (m[2] === undefined && m[3] === '')) return null;
  const c = m[2] === undefined ? rat(1) : parseRat(m[2]);
  if (c === null) return null;
  const v = {};
  for (const part of m[3].matchAll(/([a-z])(?:\^(-?\d+))?/g)) v[part[1]] = (v[part[1]] || 0) + (part[2] === undefined ? 1 : Number(part[2]));
  const sign = m[1] === '-' ? -1 : 1;
  return mono(rat(sign * c.n, c.d), v);
}
export function parsePrimes(input) {
  const s = norm(input).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => '^' + [...m].map((c) => SUP[c]).join(''));
  const f = {};
  for (const term of s.split(/\*|x/i).map((t) => t.trim()).filter(Boolean)) {
    const m = /^(\d+)(?:\^(\d+))?$/.exec(term.replace(/ /g, ''));
    if (!m) return null;
    f[Number(m[1])] = (f[Number(m[1])] || 0) + (m[2] ? Number(m[2]) : 1);
  }
  return Object.keys(f).length ? primes(f) : null;
}
export function parseList(inputs, kind) {
  const items = inputs.map((x) => parseTyped(x, kind));
  return items.some((x) => x === null) ? null : list(...items);
}
export function parseTyped(input, kind) {
  if (kind === 'rat') return parseRat(input);
  if (kind === 'mono') return parseMono(input);
  if (kind === 'primes') return parsePrimes(input);
  if (kind === 'text') return text(String(input).trim());
  return null;
}

// Mark one typed input against an expected answer and the stored distractors.
// Returns { verdict: 'correct'|'nudge'|'wrong'|'unreadable', mistakeId? }.
export function inferForm(prompt) {
  if (/as an improper fraction/i.test(prompt)) return 'improper';
  if (/as a mixed number/i.test(prompt)) return 'mixed';
  return null;
}
// Does what the learner typed use the form the question names? (only 'mixed' and 'improper' for now)
function usesForm(input, form) {
  const s = norm(Array.isArray(input) ? input.join(' ') : input);
  const isMixed = /^[+-]?\d+ \d+\/\d+$/.test(s), isFrac = /^[+-]?\d+\/\d+$/.test(s);
  if (form === 'mixed') return isMixed || !/\//.test(s); // whole numbers count as mixed numbers
  if (form === 'improper') return isFrac || !/\//.test(s);
  return true;
}
export function mark(expected, input, distractors = [], { form = null } = {}) {
  const kind = expected.t === 'list' ? expected.items[0].t : expected.t;
  const parsed = expected.t === 'list'
    ? parseList(Array.isArray(input) ? input : String(input).split(/,|\band\b/), kind)
    : parseTyped(input, kind);
  if (parsed !== null && equal(parsed, expected)) return form && typeof input === 'string' && !usesForm(input, form) ? { verdict: 'nudge', form } : { verdict: 'correct' };
  // "p7" for p^7 cannot be read as a power: nudge the learner to use ^ and let them retype.
  if (expected.t === 'mono' && typeof input === 'string') {
    const m = /^([+-]?\d*)([a-z])(\d+)$/.exec(norm(input).replace(/ /g, ''));
    if (m) {
      const guess = mono(rat(m[1] === '' || m[1] === '+' ? 1 : m[1] === '-' ? -1 : Number(m[1])), { [m[2]]: Number(m[3]) });
      if (equal(guess, expected)) return { verdict: 'nudge' };
    }
  }
  if (parsed === null) return { verdict: 'unreadable' };
  const hit = distractors.find((d) => equal(d.value, parsed));
  const out = hit ? { verdict: 'wrong', mistakeId: hit.mistakeId } : { verdict: 'wrong' };
  // One slip from right: same number, opposite sign. Still wrong; the player shows "So close!".
  if (expected.t === 'rat' && parsed.t === 'rat' && expected.n !== 0 && parsed.n === -expected.n && parsed.d === expected.d) out.slip = 'sign';
  return out;
}

// Every way the player must accept a correct answer (strings the learner may type).
// For a list answer this returns one array of forms per box.
export function acceptedForms(a) {
  const uniq = (xs) => [...new Set(xs)];
  switch (a.t) {
    case 'rat': {
      const out = [formatRat(a)];
      if (a.d !== 1) {
        if (Math.abs(a.n) > a.d) out.push(formatMixed(a));
        try { out.push(formatDecimal(a)); } catch { /* not terminating */ }
      } else {
        out.push(`${a.n}.0`);
        if (a.n > 0) out.push(`+${a.n}`);
      }
      const dec = out.find((x) => /\./.test(x) && !/\//.test(x));
      if (dec) out.push(dec + '0');
      return uniq(out);
    }
    case 'mono': return uniq([formatMono(a), formatMono(a, { sup: true })]);
    case 'primes': return uniq([formatPrimes(a), formatPrimes(a, { sup: true }), formatPrimes(a).replace(/ × /g, ' x ')]);
    case 'list': return a.items.map(acceptedForms);
    case 'text': return [a.s];
    default: throw new Error('unknown answer type');
  }
}
