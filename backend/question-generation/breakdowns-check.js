// Independent checker for the "Show me" breakdowns (handover/show-me/breakdown-format.md).
// It has its own exact-fraction arithmetic and must not import the recipes or breakdowns/lib.js.
// Run from backend/: npm run breakdowns:check
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { stripTypingInstructions } from './export-player.js';

const DIR = path.dirname(fileURLToPath(import.meta.url));
export const PLAYER = path.join(DIR, '..', '..', 'frontend', 'public', 'player-data');
export const OUT = path.join(PLAYER, 'breakdowns');

// A part label stored bare ("a Find ...") is shown bracketed: "(a) Find ...".
export const shownText = (s) => s.replace(/^([a-h]) (?=[A-Z])/gm, '($1) ').replace(/\s*\n\s*/g, ' ');
export function servedQuestions(bundle, bands = ['easy', 'standard', 'exam']) {
  return bands.flatMap((band) => [...(bundle.bands?.[band] || []), ...(bundle.partners?.[band] || [])].map((question) => ({ band, question })));
}

// ---------- exact arithmetic ----------
const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const frac = (n, d = 1) => {
  if (d === 0) throw new Error('division by zero');
  const g = (gcd(n, d) || 1) * (d < 0 ? -1 : 1);
  return { n: n / g, d: d / g };
};
const key = (v) => `${Math.abs(v.n)}/${v.d}`;
const same = (a, b) => a.n === b.n && a.d === b.d;

const NUMBER = /\d+\.\d*\(\d+\)|\d+ \d+\/\d+|\d+\/\d+|\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?/g;
const valueOf = (t) => {
  const s = t.replace(/,/g, '');
  // A recurring decimal, "0.8(3)": the digits in the bracket go on for ever. Its exact value is a fraction.
  const r = /^(\d+)\.(\d*)\((\d+)\)$/.exec(s);
  if (r) return frac(Number(r[1] + r[2] + r[3]) - Number(r[1] + r[2]), 10 ** r[2].length * (10 ** r[3].length - 1));
  let m = /^(\d+) (\d+)\/(\d+)$/.exec(s);
  if (m) return frac(Number(m[1]) * Number(m[3]) + Number(m[2]), Number(m[3]));
  m = /^(\d+)\/(\d+)$/.exec(s);
  if (m) return frac(Number(m[1]), Number(m[2]));
  const [w, dp = ''] = s.split('.');
  return frac(Number(w + dp), 10 ** dp.length);
};
const tokensOf = (s) => s.match(NUMBER) || [];

function root(v, k) {
  const of = (x) => {
    const r = Math.round(Math.abs(x) ** (1 / k));
    if (r ** k !== Math.abs(x) || (x < 0 && k === 2)) throw new Error(`${x} has no exact root`);
    return Math.sign(x) * r;
  };
  return frac(of(v.n), of(v.d));
}

export function evaluate(expr) {
  const tokens = expr.match(new RegExp(`${NUMBER.source}|[()+−×÷^-]|\\S`, 'g')) || [];
  let i = 0;
  const atom = () => {
    const t = tokens[i++];
    if (t === '−' || t === '-') { const v = atom(); return frac(-v.n, v.d); }
    if (t === '+') return atom();
    // A square or cube root. Only an exact one is a value here; a rounded root is written with ≈.
    if (t === '√' || t === '∛') return root(atom(), t === '√' ? 2 : 3);
    if (t === '(') { const v = sum(); if (tokens[i++] !== ')') throw new Error('bracket not closed'); return v; }
    if (!t || !/^\d/.test(t)) throw new Error(`cannot read "${expr}"`);
    return valueOf(t);
  };
  // A power: 10^−3. The power is a whole number.
  const factor = () => {
    const x = atom();
    if (tokens[i] !== '^') return x;
    i++;
    const e = atom();
    if (e.d !== 1) throw new Error(`cannot read "${expr}"`);
    const [n, d] = e.n < 0 ? [x.d, x.n] : [x.n, x.d];
    return frac(n ** Math.abs(e.n), d ** Math.abs(e.n));
  };
  const term = () => {
    let x = factor();
    while (tokens[i] === '×' || tokens[i] === '÷') {
      const s = tokens[i++], y = factor();
      x = s === '×' ? frac(x.n * y.n, x.d * y.d) : frac(x.n * y.d, x.d * y.n);
    }
    return x;
  };
  const sum = () => {
    let x = term();
    while (['+', '−', '-'].includes(tokens[i])) {
      const s = tokens[i++], y = term();
      x = frac(x.n * y.d + (s === '+' ? 1 : -1) * y.n * x.d, x.d * y.d);
    }
    return x;
  };
  const out = sum();
  if (i !== tokens.length) throw new Error(`cannot read "${expr}"`);
  return out;
}

// ---------- equalities with letters ----------
// "a^7 × a^2 = a^9": both sides are a number and each letter's count, so they can be compared exactly.
// Read here: numbers, single letters with whole indices, ×, ÷ or /, and a bracket raised to an index.
export function monomial(expr) {
  const tokens = expr.match(/\d+|[a-z]|\^-?\d+|\^−\d+|[()×÷/]|\S/g) || [];
  let i = 0;
  const power = (v, e) => ({ n: e < 0 ? v.d ** -e : v.n ** e, d: e < 0 ? v.n ** -e : v.d ** e, of: Object.fromEntries(Object.entries(v.of).map(([k, c]) => [k, c * e])) });
  const times = (a, b, sign = 1) => {
    const of = { ...a.of };
    for (const [k, c] of Object.entries(b.of)) of[k] = (of[k] ?? 0) + sign * c;
    return { n: a.n * (sign > 0 ? b.n : b.d), d: a.d * (sign > 0 ? b.d : b.n), of };
  };
  const factor = () => {
    const t = tokens[i++];
    let v;
    if (t === '(') { v = product(); if (tokens[i++] !== ')') throw new Error('bracket not closed'); }
    else if (/^\d+$/.test(t ?? '')) v = { n: Number(t), d: 1, of: {} };
    else if (/^[a-z]$/.test(t ?? '')) v = { n: 1, d: 1, of: { [t]: 1 } };
    else throw new Error(`cannot read "${expr}"`);
    while (tokens[i]?.startsWith('^')) v = power(v, Number(tokens[i++].slice(1).replace('−', '-')));
    return v;
  };
  // Factors written side by side ("30x^9") belong together.
  const term = () => { let v = factor(); while (/^(\d+|[a-z]|\()$/.test(tokens[i] ?? '')) v = times(v, factor()); return v; };
  const product = () => {
    let v = term();
    while (['×', '÷', '/'].includes(tokens[i])) { const s = tokens[i++]; v = times(v, term(), s === '×' ? 1 : -1); }
    return v;
  };
  const out = product();
  if (i !== tokens.length) throw new Error(`cannot read "${expr}"`);
  const g = gcd(out.n, out.d) || 1;
  return `${out.n / g}/${out.d / g} ${Object.entries(out.of).filter(([, c]) => c).sort().map(([k, c]) => `${k}^${c}`).join(' ')}`;
}
// A line that is wholly an equality between terms with letters, or null.
export function letterSides(line) {
  const clean = line.replace(/[*[\]]/g, '').trim();
  if (!/^[\da-z^()×÷/ −-]+(=[\da-z^()×÷/ −-]+)+$/.test(clean) || /[a-z]{2}|\b[a-z] [a-z]\b|\d\s+[a-z]\b/.test(clean)) return null; // units such as mm are not letters
  if (!/[a-z]/.test(clean) || !/[\^×÷/]/.test(clean)) return null;
  return clean.split('=').map((x) => x.trim());
}

// The sums written inside a string: runs of numbers and signs that hold an "=".
function sumsIn(s) {
  const clean = s.replace(/[*[\]]/g, '');
  const runs = clean.split(/[^\d\s()+−×÷=/,.?^√∛-]+|[,.](?=\s|$)|\?(?=\s+[A-Za-z])/);
  return runs.map((r) => r.trim()).filter((r) => r.includes('='));
}

// ---------- numbers written in words, and facts about digits and multiples ----------
const UNITS = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const TENS = ['twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const WORD = `(?:${[...UNITS, ...TENS, 'hundred', 'thousand', 'million'].join('|')})`;
// "sixty nine million, sixty six thousand and ninety four" -> the whole number and the number in each group.
export function wordNumbers(text) {
  const runs = text.toLowerCase().match(new RegExp(`\\b${WORD}\\b(?:(?:,? and |, | |-)${WORD}\\b)*`, 'g')) || [];
  const out = [];
  for (const run of runs) {
    let total = 0, group = 0;
    for (const w of run.split(/[^a-z]+/)) {
      if (UNITS.includes(w)) group += UNITS.indexOf(w);
      else if (TENS.includes(w)) group += 20 + 10 * TENS.indexOf(w);
      else if (w === 'hundred') group = (group || 1) * 100;
      else if (w === 'thousand' || w === 'million') { out.push(group || 1); total += (group || 1) * (w === 'million' ? 1e6 : 1e3); group = 0; }
    }
    out.push(total + group);
    if (group) out.push(group);
  }
  return out;
}

// A line that states a list or an end of a number: "Digits of 4,395: 4, 3, 9, 5". Each kind is proved.
const isPrimeNumber = (n) => n > 1 && Array.from({ length: Math.floor(Math.sqrt(n)) - 1 }, (_, i) => i + 2).every((d) => n % d);
const FACT = /^(?:Primes in ((?:\d+ × )*\d+): (\d+)$)|^(Even ends|Odd ends|Primes|(\d+) times table|Digits of ([\d,■]+)|Groups of ([\d,]+)|Odd numbers between (\d+) and (\d+)|(\d*■\d*)|Last (digit|two digits|three digits) of ([\d,]+)): (\d[\d,]*(?:, \d[\d,]*)*)$/;
export function fact(line) {
  const m = FACT.exec(line.replace(/[*[\]]/g, ''));
  if (!m) return null;
  const [, product, howMany, kind, k, whole, grouped, lo, hi, mask, end, of, listed] = m;
  // "Primes in 2 × 2 × 3: 3": every factor prime, and counted right.
  if (product) {
    const fs = product.split(' × ').map(Number);
    return { ok: fs.every(isPrimeNumber) && fs.length === Number(howMany), needs: fs.reduce((a, b) => a * b, 1).toLocaleString('en-US'), gives: [howMany] };
  }
  const list = listed.split(', ');
  const ns = list.map((x) => Number(x.replace(/,/g, '')));
  const plain = (x) => x.replace(/,/g, '');
  let ok;
  if (kind === 'Even ends') ok = ns.every((n) => n < 10 && n % 2 === 0);
  else if (kind === 'Odd ends') ok = ns.every((n) => n < 10 && n % 2 === 1);
  else if (kind === 'Primes') ok = ns.every(isPrimeNumber);
  else if (lo) ok = list.join() === Array.from({ length: Math.max(0, hi - lo - 1) }, (_, i) => Number(lo) + 1 + i).filter((n) => n % 2).join();
  // "3■6: 306, 316, ..., 396": the box filled with every digit from 0 to 9, in order.
  else if (mask) ok = list.join() === Array.from({ length: 10 }, (_, i) => mask.replace('■', i)).join();
  else if (k) ok = ns.length > 2 && ns.every((n) => n % Number(k) === 0);
  else if (whole) ok = list.join('') === plain(whole).replace('■', '');
  // "Groups of 4,066,017: 4, 066, 017": the groups of three, cut from the right.
  else if (grouped) ok = list.join(',') === Number(plain(grouped)).toLocaleString('en-US');
  else ok = list.length === 1 && plain(of).endsWith(list[0]) && list[0].length === { digit: 1, 'two digits': 2, 'three digits': 3 }[end];
  // The box pattern must be written in the question.
  const boxed = mask ?? (whole?.includes('■') ? whole : undefined);
  return { ok, needs: boxed ? undefined : k ?? whole ?? grouped ?? lo ?? of, also: hi, mask: boxed, gives: mask ? [...list, '0', '9'] : list };
}

// ---------- what a screen shows ----------
const flat = (t) => String(t).replace(/[*[\]()]/g, '').replace(/-/g, '−').replace(/bigger than/gi, 'more than').replace(/\s+/g, ' ').trim().toLowerCase();
const segText = (segs) => segs.map((x) => (typeof x === 'string' ? x : x.t)).join('');
// `o` standing on its own in `s`: not inside a longer number, fraction or word.
function stands(s, o) {
  const esc = o.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&');
  const before = /^\d/.test(o) ? '(?<![\\d/.,])(?<!\\d )' : /^\p{L}/u.test(o) ? '(?<!\\p{L})' : '';
  const after = /\d$/.test(o) ? '(?![\\d/]|[.,]\\d| \\d+/)' : /\p{L}$/u.test(o) ? '(?!\\p{L})' : '';
  return new RegExp(`${before}${esc}${after}`, 'u').test(s);
}
// A number standing as an answer: not one side of a sum, and not an amount such as "1 litre".
const answers = (s, o) => {
  if (!/^−?[\d /]+$/.test(o)) return stands(s, o);
  const rest = s.replace(/[+−×÷] ?\d+( \d+\/\d+|\/\d+)?|\d+( \d+\/\d+|\/\d+)? ?(?=[+−×÷])|\d+( \d+\/\d+|\/\d+)? (?=\p{L}{3,})/gu, ' _ ');
  return stands(rest, o);
};
const SUM = /^[\d /]+( [+−×÷] [\d /]+)+$/;
const kind = (t) => (/^−?[\d /]+$/.test(t) ? 'number' : SUM.test(t) ? 'sum' : 'words');
// The words, numbers and × ÷ signs of an option or a step name.
const bitsOf = (t) => new Set(flat(t).match(/\d+(?:\/\d+)?|[×÷]|\p{L}{4,}/gu) || []);

/** Why a check's own screen gives its answer away. Empty when it does not. */
export function givesAway(bd, sc, { steps } = {}) {
  const right = flat(sc.o?.[sc.r] ?? '');
  if (!right) return [];
  const wrong = sc.o.filter((_, i) => i !== sc.r).map(flat);
  // The question as the player shows it on this screen.
  const question = segText(sc.full || sc.ins === 'Write it as one sum.' ? bd.text : bd.short ?? bd.text);
  const drawn = sc.draw ? [...(sc.draw.lines ?? []), sc.draw.cap ?? '', ...(sc.draw.bars ?? []).flatMap((b) => [b.l ?? '', b.who ?? ''])] : [];
  const found = [];
  const card = [sc.ins, question, ...drawn].map(flat);
  if (card.some((c) => answers(c, right)) && !wrong.some((w) => card.some((c) => stands(c, w)))) found.push('the card');
  // Phrases already tapped stay boxed on the card.
  const at = bd.s.indexOf(sc);
  const tapped = new Set(bd.s.slice(0, at).filter((x) => x.t === 'tap').map((x) => x.k));
  const boxed = bd.text.filter((x) => typeof x !== 'string' && tapped.has(x.k) && x.m !== 'n').map((x) => flat(x.t));
  // Only when it is the one boxed thing of its kind: two boxed fractions do not pick one.
  // A "Check ..." screen compares working with a number the question states, so that number stays boxed.
  if (!sc.ins.startsWith('Check ') && boxed.includes(right) && !wrong.some((w) => boxed.includes(w)) && boxed.filter((b) => kind(b) === kind(right)).length === 1) found.push('a boxed phrase');
  const label = sc.step !== undefined && steps?.[sc.step];
  if (label) {
    const others = new Set(sc.o.filter((_, i) => i !== sc.r).flatMap((o) => [...bitsOf(o)]));
    const own = bitsOf(label);
    if ([...bitsOf(sc.o[sc.r])].some((b) => own.has(b) && !others.has(b))) found.push('the step name');
  }
  return found;
}

// Does a work screen's drawing already end on the answer?
export function drawnAnswer(sc, answer) {
  const last = sc.draw?.cap ?? sc.draw?.lines?.at(-1);
  if (last === undefined) return false;
  const plain = (x) => x.replace(/−/g, '-').replace(/,/g, '').trim();
  const l = plain(last), a = plain(String(answer));
  return l === `[${a}]` || l.endsWith(`= [${a}]`) || l.endsWith(`= ${a}`) || l.endsWith(`≈ [${a}]`);
}

// ---------- each result is found once ----------
const bare = (t) => String(t).replace(/[*[\]]/g, '').replace(/,/g, '').replace(/-/g, '−').trim();
const linesOf = (sc) => [...(sc.draw?.lines ?? []), sc.draw?.cap ?? ''].filter(Boolean).map(bare);

/** The work screen, seen by every learner, that already finds what a check asks. */
export function foundElsewhere(bd, sc) {
  const right = bare(sc.o?.[sc.r] ?? '');
  if (!right) return null;
  const asked = sc.is ?? /^What is (.+)\?$/.exec(sc.ins)?.[1];
  const side = /^(left|right)( end)?$/i.exec(right)?.[1];
  return bd.s.find((w) => {
    if (w.t !== 'work' || w.only) return false;
    const lines = linesOf(w);
    // "a + b = c": the sum asked, then its value further along.
    if (asked && lines.some((l) => {
      const sides = l.split(/[=→≈]/).map((x) => x.trim());
      const at = sides.indexOf(bare(asked));
      return at >= 0 && sides.indexOf(right, at + 1) > at;
    })) return true;
    if (w.step !== sc.step) return false;
    // The answer of the check is the whole of a line: a part of the sum to do first, a number to read off, or "... is *x*".
    if (/\d/.test(right) && lines.some((l) => l === right || l === `First: ${right}` || l.endsWith(` is ${right}`))) return true;
    // Which way, or which end, said in words.
    return !!side && new RegExp(`moves? ${side}|${side} of 0|${side} end`, 'i').test(`${w.ins} ${w.after}`);
  }) ?? null;
}

// Work screens that only find again what earlier ones have found.
function againErrors(bd) {
  const out = [];
  const seen = new Set();
  for (const sc of bd.s.filter((x) => x.t === 'work' && !x.only)) {
    const results = linesOf(sc).filter((l) => /^[^=]*[+−×÷][^=]*=/.test(l));
    if (results.length && results.every((l) => seen.has(l))) out.push(`"${sc.ins}" works the same sum again`);
    // "a/b × c/d = e/f" on its own, after the tops and the bottoms were each multiplied.
    const m = results.length === 1 && linesOf(sc).length === 1 && /^(\d+)\/(\d+) × (\d+)\/(\d+) = (\d+)\/(\d+)$/.exec(results[0]);
    if (m && seen.has(`${m[1]} × ${m[3]} = ${m[5]}`) && seen.has(`${m[2]} × ${m[4]} = ${m[6]}`)) out.push(`"${sc.ins}" puts together a product already found`);
    results.forEach((l) => seen.add(l));
  }
  return out;
}

// The person a "Who ..., A or B?" question picks: the one whose number, read in the question, is the answer.
function winnerOf(text, answer) {
  const m = /\bWho\b[^?]*?, (\p{Lu}\p{L}+) or (\p{Lu}\p{L}+)\?/u.exec(text);
  if (!m) return null;
  return [m[1], m[2]].find((name) => {
    const after = new RegExp(`${name}[^\\d?]*?(\\d+ \\d+/\\d+|\\d+/\\d+|\\d+)`, 'u').exec(text)?.[1];
    return after === String(answer);
  }) ?? null;
}

/** The done screen must finish with the thing the question asked for. */
function endingErrors(bd, question, answer) {
  const out = [];
  const sub = bd.done.sub;
  const plain = (x) => String(x).replace(/−/g, '-');
  const shown = new Set(tokensOf(sub).map((t) => key(valueOf(t))));
  for (const t of tokensOf(plain(answer))) if (!shown.has(key(valueOf(t)))) out.push(`the last line "${sub}" does not say ${t}`);
  if (/\bWho\b/.test(question)) {
    const name = winnerOf(question, answer);
    if (name ? !sub.includes(name) : /\bWho\b[^?]* or /.test(question)) out.push(`the last line "${sub}" does not say who`);
  }
  const noun = /\bWhich (rover|person|child|one)\b/i.exec(question)?.[1];
  if (noun && !sub.toLowerCase().includes(noun.toLowerCase())) out.push(`the last line "${sub}" does not say which ${noun}`);
  if (/(?:^|[.?!] )(?:\([a-h]\) )?(?:Is|Are|Can|Does|Do|Will) [^?]*\?/.test(question) && !/^(Yes|No)\b/.test(sub)) out.push(`the last line "${sub}" does not say yes or no`);
  return out;
}

// ---------- teaching order, repeats, instruction phrases, step numbers ----------
const OPERAND = String.raw`(?:\d+ \d+\/\d+|\d+\/\d+|\d+)`;
const SUMS = new RegExp(`${OPERAND}(?: [+−×÷] ${OPERAND})+`, 'g');
// The fraction method a sum uses, or null for one in whole numbers.
function methodOfSum(expr) {
  const m = new RegExp(`^(${OPERAND}) ([+−×÷]) (${OPERAND})(?: [+−×÷] ${OPERAND})*$`).exec(expr);
  if (!m || !expr.match(/\d\/\d/)) return null;
  const [, a, op, b] = m;
  if (op === '+' || op === '−') return 'addsub';
  if (op !== '×') return null;
  if (a.includes('/') && b.includes('/')) return 'multiply';
  return a === '1' || b === '1' ? null : 'whole';
}
const ASKED_BY_NAME = [
  [/^Flip |flipped\?$|reciprocal of /, 'flip'], [/with bottom \d+\?$/, 'rewrite'], [/\d\/\d+ in simplest form\?$/, 'simplest'],
  [/as a mixed number\?$/, 'mixed'], [/as an improper fraction\?$/, 'improper'],
];
const methodOfCheck = (sc) => ASKED_BY_NAME.find(([re]) => re.test(sc.ins))?.[1]
  ?? (/fit in 1 whole\?$/.test(sc.ins) && !/^1 ÷ 1\//.test(sc.is ?? '') ? 'flip' : sc.is === undefined ? null : methodOfSum(sc.is));

// The method a check asks for: the fraction method it needs, else its wording with the numbers taken out.
export function askedMethod(sc) {
  const named = methodOfCheck(sc);
  if (named) return named;
  const words = sc.ins.replace(/\(?−?\d+(?: \d+\/\d+|\/\d+|,\d{3})*%?\)?/g, 'N').replace(/^(Which factor goes with the) .+\?$/, '$1 ...?').replace(/^.+: what about (the )?[\p{L} ]+\?$/u, 'Which way does it move?');
  const signs = (sc.is?.match(/ [+−×÷] /g) ?? []).join('').replace(/[ ]/g, '').replace(/[+−]/g, '±');
  return `${words} ${signs}`;
}

// Is every lesson step there, in order, for every learner? Only then do the screens show step numbers.
function wholeLesson(bd, steps) {
  const stepped = bd.s.filter((s) => s.step !== undefined);
  const order = stepped.map((s) => s.step).filter((s, i, all) => s !== all[i - 1]);
  const count = steps?.length ?? Math.max(-1, ...order) + 1;
  const forAll = new Set(stepped.filter((s) => !s.only).map((s) => s.step));
  return order.length === count && order.every((s, i) => s === i) && forAll.size === count;
}

function shapeErrors(bd, steps) {
  const out = [];
  const asked = new Set();
  for (const sc of bd.s.filter((x) => x.t === 'check')) {
    const method = askedMethod(sc);
    if (asked.has(method)) out.push(`check "${sc.ins}" asks a method a second time`);
    asked.add(method);
  }
  const taught = (e, method) => e.t === 'work' && (e.rule ? e.rule === method
    : (e.draw?.lines ?? []).some((l) => /=[^=+−×÷]*$/.test(l) && methodOfSum(l.split('=')[0].replace(/[*[\]]/g, '').trim()) === method));
  bd.s.forEach((sc, i) => {
    const method = sc.t === 'check' ? methodOfCheck(sc) : null;
    // The earlier screen must be one that every learner who sees this check also sees.
    if (method && !bd.s.slice(0, i).some((e) => (!e.only || (sc.only && e.step === sc.step)) && taught(e, method))) out.push(`check "${sc.ins}" asks before the method is taught`);
    if (sc.draw) {
      const question = flat(segText(sc.full || sc.ins === 'Write it as one sum.' ? bd.text : bd.short ?? bd.text));
      const drawn = [...(sc.draw.lines ?? []), sc.draw.cap ?? ''].map(flat);
      for (const [sum] of flat(sc.ins).matchAll(SUMS)) if (question.includes(sum) && drawn.some((d) => d.includes(sum))) out.push(`"${sum}" is on one card three times`);
    }
    if (sc.t === 'tap' && /counts (up|down)wards|^Tap the start\.$/.test(sc.ins)) out.push(`"${sc.ins}" does not say what to tap`);
    if (sc.t === 'tap' && sc.ins === 'Tap the number that waits.' && !/^\d+$/.test(bd.text.find((x) => x.k === sc.k)?.t ?? '')) out.push(`"${sc.ins}" marks more than the number`);
    if (sc.t === 'tap' && (sc.k === 'asked' || /what the question asks/.test(sc.ins)) && /^hence\b/i.test(bd.text.find((x) => x.k === sc.k)?.t ?? '')) out.push('"Hence" is marked as what is asked');
    if (sc.t === 'tap' && /what the question asks/.test(sc.ins)) {
      const phrase = bd.text.find((x) => x.k === sc.k)?.t ?? '';
      if (/^(cancel|quick method|giving)\b|before you|^(in )?(its )?(simplest form|lowest terms)|^as an? (mixed number|improper fraction|decimal|percentage)/i.test(phrase)) out.push(`"${phrase}" is an instruction, not what is asked`);
    }
  });
  // Step numbers only where the question goes through every step in order; otherwise names alone.
  const whole = wholeLesson(bd, steps);
  bd.s.forEach((sc, i) => {
    if (Boolean(sc.nonum) !== (sc.step !== undefined && !whole)) out.push(`screen ${i + 1} ${whole ? 'hides a number that is in order' : 'shows a number out of order'}`);
  });
  return out;
}

// ---------- a later part shows the earlier parts it uses ----------
const LETTERS = 'abcde';
const BOTH = /\b(?:your two|two answers|your answers|two total values)\b/i;
function unshownErrors({ bd, text, joined, earlier, strings, chains }) {
  if (text === undefined || !earlier?.length) return [];
  // Worked out here: on a later side of a sum and not on its first side, the right answer of a check with a
  // sum, a listed fact, or a green result line.
  const keys = (x) => tokensOf(x).flatMap((t) => [t, ...(/^\d+\/\d+$/.test(t) ? t.split('/') : [])]).map((t) => key(valueOf(t)));
  const made = new Set([
    ...chains.flatMap(([first, ...rest]) => { const given = new Set(keys(first)); return rest.flatMap(keys).filter((k) => !given.has(k)); }),
    ...bd.s.filter((sc) => sc.t === 'check' && sc.is !== undefined).flatMap((sc) => keys(sc.o[sc.r] ?? '')),
    ...strings.flatMap((s) => fact(s)?.gives ?? []).flatMap(keys),
    ...strings.filter((s) => /^\[[^\]]+\]$/.test(s)).flatMap(keys),
  ]);
  // Seen means written: 3/8 is not shown by a question that says 0.375.
  const written = (t) => t.replace(/,/g, '');
  const seen = new Set([...tokensOf(joined).map(written), ...wordNumbers(joined).map(String)]);
  const used = new Set(strings.flatMap(tokensOf).map((t) => key(valueOf(t))));
  const out = [];
  earlier.forEach((e, i) => {
    const prompt = shownText(e.prompt ?? '').replace(/^\([a-h]\) /, '');
    if (!prompt || joined.includes(prompt)) return;
    const letter = `(${LETTERS[i]})`;
    if (text.includes(letter) || BOTH.test(text)) out.push(`the question points at part ${letter}, which is not shown`);
    // Its own numbers (not single digits) and its answer, unless this breakdown works them out itself.
    // Single digits are too common to tell apart. An answer counts only when it is one number, and not a place
    // value such as 1,000.
    const whole = String(e.answer);
    const one = /^[−-]?(\d[\d,]*(\.\d+)?|\d+\/\d+)$/.test(whole) && !/^10+$/.test(whole.replace(/,/g, ''));
    const hidden = [...tokensOf(prompt), ...(one ? tokensOf(String(e.answer)) : [])].filter((t) => t.length > 1);
    for (const t of new Set(hidden)) {
      const k = key(valueOf(t));
      if (used.has(k) && !seen.has(written(t)) && !made.has(k)) out.push(`${t} is from part ${letter}, which is not shown`);
    }
  });
  return out;
}

// ---------- two screens in a row never say the same line ----------
const spoken = (sc) => (sc.t === 'check' ? sc.ok : sc.after);
// Each way the screens can be shown: all of them, or with one step's own screens.
export function spokenTwice(bd) {
  const found = [];
  for (const step of [null, ...new Set(bd.s.map((s) => s.step))]) {
    const pages = bd.s.filter((s) => step === null || s.t === 'tap' || !s.only || s.step === step);
    for (let i = 1; i < pages.length; i++) if (spoken(pages[i]) === spoken(pages[i - 1])) found.push([pages[i - 1], pages[i]]);
  }
  return found;
}

// ---------- a place value chart shows the number it says ----------
export function chartErrors({ chart, cap }) {
  const { cols, rows, lit = [] } = chart;
  const out = [];
  if (!cols.includes(0) || cols.some((k, i) => k !== cols[0] + i)) out.push('chart columns skip a place');
  if (lit.some((k) => !cols.includes(k))) out.push('chart lights a column it does not have');
  for (const r of rows) {
    const at = `chart row "${r.n}"`;
    if (r.d.length !== cols.length || r.d.some((x) => !/^\d?$/.test(x))) { out.push(`${at}: not one digit for each column`); continue; }
    const whole = r.d.filter((_, i) => cols[i] <= 0);
    const after = r.d.filter((_, i) => cols[i] > 0);
    const gap = whole.some((x, i) => !x && whole.slice(0, i).some(Boolean)) || after.some((x, i) => x && after.slice(0, i).includes(''));
    const built = `${whole.join('')}${after.join('') ? `.${after.join('')}` : ''}`;
    if (gap || !r.d[cols.indexOf(0)] || built !== r.n.replace(/,/g, '')) out.push(`${at}: the digits read ${built}`);
  }
  // Two rows are a move: one number is 10, 100 or 1,000 times the other, and the caption says which.
  if (rows.length === 2 && !out.length) {
    const [a, b] = rows.map((r) => valueOf(r.n));
    const times = frac(b.n * a.d, b.d * a.n);
    if (![10, 100, 1000].includes(times.d === 1 ? times.n : times.n === 1 ? times.d : 0)) out.push('chart rows are not a move by 10, 100 or 1,000');
    if (!rows.every((r) => tokensOf(cap ?? '').includes(r.n))) out.push('chart caption does not say the two numbers');
  }
  if (rows.length < 1 || rows.length > 2) out.push('chart needs one or two rows');
  return out;
}

// ---------- rounding, proved with whole numbers only ----------
/** Why `c` is not the rounding of `lhs`, or null. */
function roundingError(lhs, c) {
  const read = (t) => { const [w, d = ''] = t.replace(/,/g, '').split('.'); return { n: BigInt(w + d), p: d.length }; };
  const ten = (k) => 10n ** BigInt(k);
  const root = lhs.startsWith('√');
  const square = lhs.endsWith('^2');
  // The exact value as top / bottom. For a root this is what sits under the sign.
  let top, bottom;
  if (root || square) {
    const v = read(lhs.replace('√', '').replace('^2', ''));
    [top, bottom] = square ? [v.n * v.n, ten(2 * v.p)] : [v.n, ten(v.p)];
  } else {
    const [a, b] = lhs.split(' ÷ ').map(read);
    if (!b.n) return 'division by zero in';
    [top, bottom] = [a.n * ten(b.p), b.n * ten(a.p)];
  }
  const r = read(c);
  // The place c is rounded at: its decimal places, or (squares and roots) its fourth figure.
  const places = [r.p];
  const figures = String(r.n).length;
  if ((root || square) && r.n) places.push(r.p - figures + 4);
  let exact = false;
  for (const k of places) {
    // c written in halves of the unit 10^-k: 2m, so the bounds are (2m - 1) and (2m + 1) over 2 × 10^k.
    const shift = k - r.p;
    if (shift < 0 && r.n % ten(-shift) !== 0n) continue;
    const m = shift >= 0 ? r.n * ten(shift) : r.n / ten(-shift);
    const [up, down] = k >= 0 ? [ten(k), 1n] : [1n, ten(-k)];
    const [lo, hi] = [2n * m - 1n, 2n * m + 1n];
    const [value, low, high, mid] = root
      // lo ≤ √v × 2 × 10^k < hi, squared.
      ? [4n * top * up * up, lo * lo * bottom * down * down, hi * hi * bottom * down * down, 4n * m * m * bottom * down * down]
      : [2n * top * up, lo * bottom * down, hi * bottom * down, 2n * m * bottom * down];
    if (value === mid) exact = true;
    else if (value >= low && value < high) return null;
  }
  return exact ? 'is exact, so write =, in' : 'false rounding';
}

// ---------- a later part: the story, the earlier parts with their answers, then the question ----------
/** What stands between the story and the question, when it is exactly the stored earlier parts. Else null. */
function earlierBlock(text, joined, earlier, stem) {
  if (!earlier?.length || earlier.some((e) => !e.prompt)) return null;
  const label = text.lastIndexOf(`(${LETTERS[earlier.length]}) `);
  // With no (b) label, the story is the stored stem, and it still comes first.
  const told = stem ? shownText(stem) : '';
  const cut = label >= 0 ? label : told && text.startsWith(`${told} `) ? told.length + 1 : 0;
  const [story, rest] = [text.slice(0, cut), text.slice(cut)];
  if (!joined.startsWith(story) || !joined.endsWith(rest)) return null;
  const middle = joined.slice(story.length, joined.length - rest.length);
  // The same numbers in the same order (a unit may follow them); an answer with no number, word for word.
  const norm = (x) => (String(x).match(/[−-]?\d[\d,./]*/g) || [String(x)]).map((n) => n.replace(/−/g, '-').replace(/,/g, '').replace(/\.$/, '')).join(' ');
  const prompts = earlier.map((e) => shownText(e.prompt));
  let at = 0;
  for (let i = 0; i < prompts.length; i++) {
    const head = `${prompts[i]} The answer to (${LETTERS[i]}) is `;
    if (!middle.startsWith(head, at)) return null;
    at += head.length;
    const end = i + 1 < prompts.length ? middle.indexOf(`. ${prompts[i + 1]} `, at) : middle.length - 2;
    if (end < at || middle.slice(end, end + 2) !== '. ' || norm(middle.slice(at, end)) !== norm(earlier[i].answer)) return null;
    at = end + 2;
  }
  return at === middle.length ? middle : null;
}

// ---------- notes about the learner's own slip, and checks that lean on what was shown ----------
// Its own reading of "this note fits this screen": a telling word or a number in both.
const EVERYDAY = new Set(('check that this each with number first then same look step from your what which both only have more than '
  + 'into every them they does will when here just must need still also again next last count the and not you for its are was '
  + 'can out how did too any but has had get put use').split(' '));
const stems = (t) => new Set([
  ...(t.toLowerCase().match(/[a-z]{3,}/g) || []).map((w) => w.replace(/(?<=...)s$/, '')).filter((w) => !EVERYDAY.has(w)).map((w) => w.slice(0, 5)),
  ...(t.replace(/,/g, '').match(/\d+(?:\.\d+)?/g) || []),
]);
function noteErrors(bd) {
  const out = [];
  const seen = new Set();
  for (const sc of bd.s) {
    for (const [wrote, line] of Object.entries(sc.mine || {})) {
      if (sc.t !== 'work') { out.push(`check "${sc.ins}": a wrong option must be answered about that option, not with the slip note`); continue; }
      if (seen.has(wrote)) out.push(`the note for "${wrote}" is said twice`);
      seen.add(wrote);
      const shown = stems([sc.ins, sc.after, ...(sc.draw.lines ?? []), sc.draw.cap ?? ''].join(' '));
      if (![...stems(line)].some((w) => shown.has(w))) out.push(`the note "${line}" does not fit "${sc.ins}"`);
    }
  }
  // "A zero goes in front" is said only under a result that really has one: 0.0… or a padded 007.
  const added = /\b(write|put|add)\b[^.]*\bzeros? in front\b|\bzeros? (goes|go) in front\b/i;
  for (const sc of bd.s) {
    const said = [sc.after, sc.draw?.cap, ...Object.values(sc.mine || {})].find((t) => t && added.test(t));
    if (!said) continue;
    const results = [sc.ans, sc.is, ...(sc.draw?.lines ?? []).map((l) => l.split(/[=≈]/).pop())];
    if (!results.some((r) => r !== undefined && /^\[?0(\.0|\d)/.test(String(r).trim()))) out.push(`"${said}": no zero is put in front here`);
  }
  // "Which do you keep?" needs what it keeps from on the same screen.
  for (const sc of bd.s.filter((x) => x.t === 'check' && /counts differ|primes do you take|do you keep\?|grew alike/i.test(x.ins))) {
    if (!sc.draw?.lines?.length) out.push(`check "${sc.ins}" does not show what it asks about`);
  }
  // A chart already showing names and digits answers a later "which place" question about that number.
  bd.s.forEach((sc, i) => {
    if (sc.t !== 'check' || !/^Which (place|digit is in)/.test(sc.ins)) return;
    const n = sc.draw?.chart?.rows[0].n ?? sc.draw?.lines?.[0];
    if (bd.s.slice(0, i).some((e) => e.t === 'work' && !e.draw.chart?.hide && e.draw.chart?.rows.some((r) => r.n === n))) out.push(`check "${sc.ins}": an earlier chart already shows it`);
  });
  return out;
}

// How long each written-out product of one token is: "2 × 2 × 2 × 5 × 5" has a run of 3 twos.
const runsOf = (s, e) => [...String(s).matchAll(new RegExp(`(?<![\\w^.])(?<!${e} × )${e}(?: × ${e})*(?![\\w^]|\\.\\d)`, 'g'))].map((m) => m[0].split(' × ').length);

// A drawing must be the numbers of this question: never a grid or cube with the wrong count, never a label from elsewhere.
function shapeDrawingErrors(bd, question) {
  const out = [];
  const read = (t) => (String(t).replace(/,/g, '').match(/\d+(\.\d+)?/g) || []).map(Number);
  const asked = new Set(read(question));
  const sums = [...bd.s.flatMap((sc) => [...(sc.o?.[sc.r] === undefined ? [] : [sc.o[sc.r]]), ...(sc.draw?.lines ?? []), sc.draw?.cap ?? '']), ...(bd.done.draw?.lines ?? [])].join(' | ').replace(/[,[\]]/g, '');
  for (const sc of [...bd.s, bd.done]) {
    const d = sc.draw;
    if (!d) continue;
    const cap = String(d.cap ?? '').replace(/,/g, '');
    const known = (label) => label === undefined || label === '?' || read(label).every((v) => asked.has(v) || read(cap).includes(v));
    const bad = (what) => out.push(`the ${what} drawing on "${sc.ins}" does not match the question`);
    // The count drawn must be the count multiplied: the same number twice (or three times) in the sums.
    const times = (n, k) => new RegExp(`(?<![\\d.])${Array(k).fill(n).join(' × ')}(?![\\d.])`).test(sums);
    if (d.grid && !(Number.isInteger(d.grid.side) && d.grid.side >= 2 && d.grid.side <= 12 && times(d.grid.side, 2))) bad('grid');
    if (d.cube && !(Number.isInteger(d.cube.side) && d.cube.side >= 2 && d.cube.side <= 5 && times(d.cube.side, 3))) bad('cube');
    if (d.copies) {
      // Each group of tiles is a power the question (or a sum on the way) really has: same base, same count.
      const { top, bottom = [], cut = 0 } = d.copies;
      const said = question.replace(/,/g, '');
      const escape = (x) => String(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const real = ({ t, n }) => {
        // A number may stand for a letter: "when p = 2" lets p's own powers be drawn with 2s.
        const names = [String(t), ...[...said.matchAll(/\b([a-z]) = (\d+)\b/g)].filter((m) => m[2] === String(t)).map((m) => m[1])];
        // A letter may sit straight after its front number: "5x^6". A number may not.
        return names.map(escape).some((e) => new RegExp(`${/^\d/.test(e) ? '(?<![\\d.])' : '(?<![a-z^])'}${e}\\^[-−]?${n}(?!\\d)`).test(said)
          || runsOf(said, e).includes(n) || runsOf(sums, e).includes(n)
          || (n === 1 && new RegExp(`${/^\d/.test(e) ? '(?<![\\w^.])' : '(?<![a-z^])'}${e}(?![a-z0-9^])`).test(said)));
      };
      const total = (gs) => gs.reduce((s, g) => s + g.n, 0);
      if (![...top, ...bottom].every((g) => Number.isInteger(g.n) && g.n >= 1 && real(g))) bad('tile');
      else if (cut && !(bottom.length && cut === Math.min(total(top), total(bottom)) && top[0].t === bottom[0].t)) bad('tile');
    }
    if (d.square && !(known(d.square.side) && known(d.square.inside))) bad('square');
    // Every length, area and volume in a drawing carries its unit. (A grid without one counts tiles.)
    for (const label of [d.square?.side, d.square?.inside, d.box?.side, d.box?.inside]) if (/^[\d,./ ]+$/.test(label ?? '')) out.push(`"${label}" in a drawing has no unit`);
    if (d.cube && !d.cube.unit) out.push('a cube drawing has no unit');
    if (d.box && !(known(d.box.side) && known(d.box.inside))) bad('plain cube');
    if (d.ladder && !(asked.has(d.ladder.long) && known(String(d.ladder.out)) && d.ladder.out < d.ladder.long && d.ladder.up === '?')) bad('ladder');
    if (d.tri && !(asked.has(d.tri.a) && asked.has(d.tri.b))) bad('triangle');
  }
  return out;
}

// ---------- the checks ----------
export function checkBreakdown(bd, { text, answer, earlier, stem, distractors, steps } = {}) {
  const errors = [];
  const bad = (m) => errors.push(m);
  const segs = bd.text.filter((x) => typeof x !== 'string');
  const joined = bd.text.map((x) => (typeof x === 'string' ? x : x.t)).join('');

  // 1. The question, and the tap keys.
  // The stored earlier parts, when they are shown: after the story and before the question.
  let lead = '';
  if (text !== undefined && joined !== text) {
    lead = earlierBlock(text, joined, earlier, stem) ?? '';
    if (!lead) bad('text is not the question shown');
  }
  if (new Set(segs.map((x) => x.k)).size !== segs.length) bad('a tap key is used twice');
  for (const sc of bd.s) if (sc.t === 'tap' && segs.filter((x) => x.k === sc.k).length !== 1) bad(`tap key "${sc.k}" is not in the text once`);

  // Every string shown, with the lists of worked lines kept in order.
  const strings = [];
  const groups = [];
  const drawStrings = (d) => {
    if (!d) return;
    if (d.lines) groups.push(d.lines);
    if (d.cap) groups.push([d.cap]);
    for (const b of d.bars || []) { if (b.l !== undefined) groups.push([b.l]); if (b.who) groups.push([b.who]); }
    for (const r of d.chart?.rows || []) { groups.push([r.n]); if (r.tag) groups.push([r.tag]); }
    for (const v of [d.square?.side, d.square?.inside, d.box?.side, d.box?.inside]) if (v !== undefined) groups.push([v]);
  };
  for (const sc of bd.s) {
    for (const f of ['ins', 'after', 'ok', 'no', 'ans', 'name']) if (sc[f] !== undefined) groups.push([sc[f]]);
    drawStrings(sc.draw);
    for (const line of Object.values(sc.mine || {})) groups.push([line]);
  }
  drawStrings(bd.done.draw);
  groups.push([bd.done.sub]);
  for (const g of groups) strings.push(...g);

  // The short question: needed when the question is long, and it only reuses the question's own tap keys.
  if (bd.short) {
    const short = bd.short.map((x) => (typeof x === 'string' ? x : x.t)).join('');
    if (short.length > 90) bad(`short question is over 90 characters: "${short}"`);
    for (const x of bd.short) {
      if (typeof x !== 'string' && !segs.some((y) => y.k === x.k && y.m === x.m)) bad(`short question has an unknown key "${x.k}"`);
    }
    strings.push(short);
  } else if (joined.length > 110) bad('a long question needs a short one');

  // 2. Every sum is true.
  const chains = [];
  const readSide = (side) => {
    try { return evaluate(side); } catch (e) { bad(`sum: ${e.message}`); return null; }
  };
  for (const g of groups) {
    let last = null;
    for (const line of g) {
      // "log 10,000 = 4": the log of a number is the index that 10 needs to make it.
      const log = /^log (\d[\d,]*(?:\.\d+)?) = ([−-]?\d+)$/.exec(line.replace(/[*[\]]/g, ''));
      if (log) {
        if (Math.abs(Math.log10(Number(log[1].replace(/,/g, ''))) - Number(log[2].replace('−', '-'))) > 1e-9) bad(`false sum "${line}"`);
        continue;
      }
      const letters = letterSides(line);
      if (letters) {
        try {
          if (new Set(letters.map(monomial)).size > 1) bad(`false sum "${line}"`);
          else chains.push(letters);
        } catch (e) { bad(`sum: ${e.message}`); }
        continue;
      }
      for (const run of sumsIn(line)) {
        const sides = run.split('=').map((x) => x.trim());
        if (sides[0] === '') {
          if (!last) { bad(`sum "${run}" follows nothing`); continue; }
          sides[0] = last;
        }
        const known = sides.filter((x) => x !== '?');
        const values = known.map(readSide);
        if (values.every(Boolean) && values.some((v) => !same(v, values[0]))) bad(`false sum "${run}"`);
        chains.push(known);
        last = known.at(-1);
      }
    }
  }

  // 2b. Rounded values: a whole line "a ÷ b ≈ c", c being a ÷ b rounded half up to c's decimal places.
  // Also "a^2 ≈ c" and "√a ≈ c", where c may instead be given to four figures, as a table gives it.
  const rounded = [];
  for (const line of strings.filter((x) => x.includes('≈') && /\d/.test(x))) {
    if (/≈ means/.test(line)) continue;
    const m = /^([\d,.]+ ÷ [\d,.]+|[\d,.]+\^2|√[\d,.]+) ≈ (\d[\d,]*(?:\.\d+)?)$/.exec(line.replace(/[*[\]]/g, ''));
    if (!m) { bad(`cannot read the rounding "${line}"`); continue; }
    const why = roundingError(m[1], m[2]);
    if (why) bad(`${why} "${line}"`);
    else rounded.push([m[1], m[2]]);
  }

  // 3. The final answer.
  if (bd.ans !== answer) bad(`ans "${bd.ans}" is not the stored answer "${answer}"`);
  const plain = (x) => x.replace(/−/g, '-').replace(/,/g, '');
  const works = bd.s.filter((sc) => sc.t === 'work');
  const shownAns = works.filter((sc) => sc.ans !== undefined);
  if (!shownAns.length && !works.some((sc) => drawnAnswer(sc, answer))) bad('no screen shows the answer');
  for (const sc of shownAns) if (plain(sc.ans) !== plain(answer)) bad(`screen answer "${sc.ans}" is not "${answer}"`);
  for (const sc of shownAns) if (drawnAnswer(sc, sc.ans)) bad(`the answer is shown twice on "${sc.ins}"`);

  // 4. No number out of nowhere.
  const values = new Set(['0/1']);
  const ints = new Set([0]);
  const noValue = (t) => /\/0$/.test(t); // "37/0" is a wrong option: it has digits but no value
  const allow = (t) => {
    if (noValue(t)) { for (const x of t.match(/\d+/g)) ints.add(Number(x)); return; }
    const v = valueOf(t);
    values.add(key(v));
    ints.add(Math.abs(v.n));
    ints.add(v.d);
    for (const x of t.replace(/,/g, '').match(/\d+/g)) ints.add(Number(x));
  };
  const allowed = (t) => (!noValue(t) && values.has(key(valueOf(t)))) || (/^[\d,]+$/.test(t) && ints.has(Number(t.replace(/,/g, ''))));
  tokensOf(`${lead}${text ?? joined}`).forEach(allow);
  tokensOf(joined).filter(allowed).forEach(allow);
  if (joined.includes('%')) allow('10');
  wordNumbers(joined).forEach((n) => allow(String(n)));
  // Counting the copies in a written-out product is a fact of the question: "7 × 7 × 7" holds three 7s.
  for (const m of `${lead}${text ?? joined}`.matchAll(/(?<![\w^.])(\d+|[a-z])(?: × \1(?![\w^]|\.\d))+/g)) allow(String(m[0].split(' × ').length));
  const facts = [];
  for (const line of strings) {
    const f = fact(line);
    if (!f) continue;
    if (f.ok) facts.push(f);
    if (f.ok && f.mask && joined.includes(f.mask)) tokensOf(f.mask).forEach(allow);
    if (f.ok) continue;
    else bad(`false fact "${line}"`);
  }
  // A chart that reads as its number shows that number's digits.
  for (const d of [...bd.s.map((sc) => sc.draw), bd.done.draw]) {
    if (d?.chart && !chartErrors(d).length) for (const r of d.chart.rows) facts.push({ needs: r.n, gives: r.d.filter(Boolean) });
  }
  for (const sc of bd.s) {
    if (sc.t === 'check') sc.o.forEach((o, i) => { if (i !== sc.r) tokensOf(o).forEach(allow); });
    // Jumps and their size are proved by the number line check below.
    if (sc.draw?.line) { allow(String(sc.draw.line.unit)); allow(String(sc.draw.line.jumps)); }
  }
  const seen = new Set();
  const take = (t) => { if (!seen.has(t)) { allow(t); seen.add(t); return true; } return false; };
  for (let changed = true; changed;) {
    changed = false;
    for (const f of facts) if ((!f.needs || allowed(f.needs)) && (!f.also || allowed(f.also)) && (!f.mask || joined.includes(f.mask))) for (const t of f.gives) if (take(t)) changed = true;
    for (const [sum, out] of rounded) if (tokensOf(sum).every(allowed) && take(out)) changed = true;
    for (const sides of chains) {
      if (!sides.some((x) => tokensOf(x).every(allowed))) continue;
      for (const t of sides.flatMap(tokensOf)) if (take(t)) changed = true;
    }
    for (const sc of bd.s) {
      if (sc.t !== 'check' || sc.is === undefined || !tokensOf(sc.is).every(allowed)) continue;
      for (const t of tokensOf(sc.o[sc.r] ?? '')) if (take(t)) changed = true;
    }
  }
  const mineNumbers = new Map();
  for (const sc of bd.s) for (const [wrote, line] of Object.entries(sc.mine || {})) mineNumbers.set(line, new Set(tokensOf(wrote).map((t) => key(valueOf(t)))));
  for (const s of strings) {
    for (const t of tokensOf(s.replace(/\bsteps? \d+/g, ''))) {
      if (!allowed(t) && !mineNumbers.get(s)?.has(key(valueOf(t)))) bad(`number ${t} comes from nowhere in "${s}"`);
    }
  }

  // 4b. A later part shows what the part it leans on asked: never a part or a number the learner has not seen.
  for (const e of unshownErrors({ bd, text, joined, earlier, strings, chains })) bad(e);

  // 5. Bars and number lines.
  // The question's own ratio first: an earlier part's answer now stands in front of it.
  const ratioIn = (t) => /(\d+) : (\d+)(?: : (\d+))?/.exec(t)?.slice(1).filter(Boolean)
    ?? /(\d+) to (\d+)/.exec(t)?.slice(1)
    ?? /[Ff]or every (\d+) \D+?(\d+)/.exec(t)?.slice(1);
  const ratio = ratioIn(text ?? joined) ?? ratioIn(joined);
  const draws = [...bd.s.map((sc) => sc.draw), bd.done.draw].filter(Boolean);
  const totalSeg = segs.find((x) => x.k === 'total');
  const total = totalSeg && tokensOf(totalSeg.t).length ? valueOf(tokensOf(totalSeg.t)[0]) : null;
  // "How many full ...": whole blocks of 1 and one piece left over, which is not counted.
  const full = /how many full /i.test(joined);
  for (const d of draws.filter((x) => x.bars)) {
    const ns = d.bars.map((b) => b.n);
    if (full) {
      const [one, left] = d.bars;
      const over = left ? valueOf(left.l) : null;
      const sum = over && evaluate(tokensOf(d.cap ?? '').at(-1) ?? '0');
      if (d.bars.length !== 2 || one.l !== '1' || left.n !== 1 || over.n <= 0 || over.n >= over.d || Math.abs(left.part - over.n / over.d) > 1e-9) bad('full blocks and the piece left over are drawn wrong');
      else if (String(one.n) !== String(answer) || !same(frac(one.n * over.d + over.n, over.d), sum)) bad(`${one.n} full blocks and ${left.l} do not match the answer`);
      continue;
    }
    if (!ratio || ns.join() !== ratio.map(Number).join()) { bad(`bars ${ns.join(':')} do not match the ratio`); continue; }
    const parts = ns.reduce((a, b) => a + b, 0);
    for (const b of d.bars) {
      if (b.l === undefined || b.l === '?') continue;
      const t = tokensOf(b.l).at(-1);
      if (!t || !total) { bad(`bar label "${b.l}" cannot be checked`); continue; }
      const v = valueOf(t);
      const each = b.solid ? frac(v.n, v.d * b.n) : v;
      if (!same(frac(each.n * parts, each.d), total)) bad(`blocks of ${b.l} do not add up to the total`);
    }
  }
  const signed = (s) => evaluate(tokensOf(s).length ? `${/−\d/.test(s) || /loss of/.test(s) ? '−' : ''}${tokensOf(s)[0]}` : s);
  const startSeg = segs.find((x) => x.k === 'start');
  const start = startSeg ? signed(startSeg.t) : null;
  const lines = draws.filter((x) => x.line);
  const goal = lines.length ? evaluate(String(answer)) : null;
  for (const { line } of lines) {
    if (!start || !same(frac(line.from), start)) bad(`number line starts at ${line.from}, not the start number`);
    if (line.dir !== 0 && goal && line.dir !== Math.sign(goal.n * (start?.d ?? 1) - (start?.n ?? 0) * goal.d)) bad('number line points the wrong way');
    if ((line.jumps > 0 || line.land) && !(goal && same(frac(line.from + line.dir * line.jumps * line.unit), goal))) bad('number line does not land on the answer');
  }

  // 5b. Place value charts.
  for (const d of draws.filter((x) => x.chart)) for (const e of chartErrors(d)) bad(e);
  for (const sc of bd.s.filter((x) => x.t === 'check' && x.draw?.chart)) {
    if (/^Which (place|group|digit is in)/.test(sc.ins) && sc.draw.chart.hide !== 'names') bad(`check "${sc.ins}": the chart names the places`);
    if (sc.draw.chart.rows.length > 1) bad(`check "${sc.ins}": the chart shows the move before it is asked`);
  }

  // 6. Checks.
  for (const sc of bd.s.filter((x) => x.t === 'check')) {
    const at = `check "${sc.ins}"`;
    if (!Number.isInteger(sc.r) || sc.r < 0 || sc.r >= sc.o.length) { bad(`${at}: no right option`); continue; }
    if (new Set(sc.o).size !== sc.o.length || sc.o.length < 2) bad(`${at}: options repeat`);
    const numeric = sc.o.every((o) => /^[−-]?[\d\s,./]+$/.test(o));
    if (full && /^How many full /.test(sc.ins)) {
      const v = evaluate(tokensOf(sc.ins)[0]);
      if (sc.o[sc.r] !== String(Math.floor(v.n / v.d))) bad(`${at}: ${sc.o[sc.r]} is not the whole part`);
    } else if (numeric && sc.is === undefined) bad(`${at}: number options need a sum to prove`);
    if (sc.is !== undefined) {
      try {
        const want = evaluate(sc.is);
        if (!same(evaluate(sc.o[sc.r]), want)) bad(`${at}: option ${sc.o[sc.r]} is not ${sc.is}`);
      } catch (e) { bad(`${at}: ${e.message}`); }
    }
    // Word options that the question itself decides.
    const right = sc.o[sc.r];
    let side = /^Which side of 0 is (.+)\?$/.exec(sc.ins);
    if (side && right !== (evaluate(side[1]).n < 0 ? 'Left' : 'Right')) bad(`${at}: wrong side`);
    if (sc.ins === 'Which way do you move?' && start && right !== (evaluate(String(answer)).n * start.d < start.n * evaluate(String(answer)).d ? 'Left' : 'Right')) bad(`${at}: wrong way`);
    side = /larger|largest|more|most/.test(sc.ins) && ratio && sc.o.length === ratio.length;
    if (side) {
      // Who holds each share, in the ratio's order: the bar names, or the two people named.
      const who = draws.find((d) => d.bars?.every((b) => b.who))?.bars.map((b) => b.who) ?? segs.filter((x) => x.m === 'n').map((x) => x.t);
      const biggest = who[ratio.map(Number).indexOf(Math.max(...ratio.map(Number)))];
      if (!biggest || !right.replace(/^The /, '').toLowerCase().startsWith(biggest.toLowerCase())) bad(`${at}: not the biggest share`);
    }
  }

  // 12. Plain wording: a real minus sign, "3/4 of a metre", and no typing instruction left in the question.
  const said = [joined, ...strings, ...bd.s.map((sc) => sc.ins)];
  for (const s of said) {
    if (/[\d)] - [\d(]/.test(s)) bad(`take away is written with a hyphen in "${s}"`);
    for (const m of s.matchAll(/(?<![\d/])(?<!\d )(\d+)\/(\d+) (?:square )?(?:metres|litres|kilometres|kilograms|acres|hours|hectares)\b/g)) {
      if (Number(m[1]) < Number(m[2])) bad(`"${m[0]}" should say "of a ..." in "${s}"`);
    }
  }
  if (/and type the answer/i.test(joined)) bad('a typing instruction is left in the question');

  // 8. No screen gives away what it asks.
  for (const sc of bd.s.filter((x) => x.t === 'check')) {
    const where = givesAway(bd, sc, { steps });
    if (where.length) bad(`check "${sc.ins}": ${where.join(' and ')} shows the answer`);
  }

  // 9. The ending answers the question.
  for (const e of endingErrors(bd, text ?? joined, answer)) bad(e);

  // 10. A reminder of the learner's own mistake sits only on the step that slipped.
  if (distractors) {
    const same = (a, b) => a.replace(/−/g, '-') === b.replace(/−/g, '-');
    const stepped = new Set(bd.s.map((sc) => sc.step).filter((s) => s !== undefined));
    for (const sc of bd.s) {
      for (const wrote of Object.keys(sc.mine || {})) {
        const slips = distractors.filter((d) => same(d.value, wrote) && d.failingStep).map((d) => Number(/s(\d+)$/.exec(d.failingStep)?.[1]) - 1);
        // A follow-on part with no steps at all has nowhere else to put it.
        const fine = sc.step === undefined ? !slips.some((s) => stepped.has(s)) : slips.includes(sc.step);
        if (!fine) bad(`the note for "${wrote}" on "${sc.ins}" is not on the step that slipped`);
      }
    }
  }

  errors.push(...shapeErrors(bd, steps));
  errors.push(...noteErrors(bd));
  for (const e of shapeDrawingErrors(bd, [text ?? joined, joined, ...[earlier ?? []].flat().map((x) => x?.prompt ?? x?.text ?? '')].join(' '))) bad(e);

  // 11. Each result is found once. Only the learner whose step slipped also gets the check about it.
  for (const sc of bd.s.filter((x) => x.t === 'check' && !x.only)) {
    const w = foundElsewhere(bd, sc);
    if (w) errors.push(`check "${sc.ins}" asks what "${w.ins}" works out`);
  }
  errors.push(...againErrors(bd));

  for (const [, sc] of spokenTwice(bd)) errors.push(`two screens in a row say "${spoken(sc)}"`);

  // Wording limits.
  if (bd.s.some((sc) => sc.t === 'tap' && sc.after.includes('That is what you must find'))) bad('a tap line says nothing about this question');
  const words = (s) => s.split(/\s+/).filter((w) => /[A-Za-z\d]/.test(w)).length;
  for (const sc of bd.s) {
    if (words(sc.ins) > 9) bad(`ins too long: "${sc.ins}"`);
    for (const s of [sc.after, sc.ok, sc.no, ...Object.values(sc.mine || {})]) if (s && words(s) > 16) bad(`line too long: "${s}"`);
  }
  return errors;
}

// The question as a breakdown shows it. "Type the two numbers of that mix's white : blue ratio" says what is
// asked, and the player keeps it, so it stays; only how to type it goes.
export function breakdownText(prompt) {
  const asks = /Type the two numbers of [^.\n]*?(?=, with and between them\.|\.)/.exec(prompt)?.[0];
  const text = shownText(stripTypingInstructions(prompt));
  return asks ? `${text} ${asks}.` : text;
}

// What a served question says a breakdown must agree with.
export const factsFor = (q, steps) => ({ text: breakdownText(q.prompt), answer: q.answer, earlier: q.earlier, stem: q.stem, distractors: q.distractors, steps });

// ---------- re-check the written files ----------
export function checkFile(file, dir = OUT) {
  const data = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
  const bundle = JSON.parse(fs.readFileSync(path.join(PLAYER, file), 'utf8'));
  const served = new Map(servedQuestions(bundle).map(({ band, question }) => [`${band}|${question.id}`, question]));
  const failures = [];
  for (const [k, bd] of Object.entries(data.q)) {
    const q = served.get(k);
    if (!q) { failures.push(`${k}: not a served question`); continue; }
    const errors = checkBreakdown(bd, factsFor(q, data.steps));
    if (errors.length) failures.push(`${k}: ${errors.join('; ')}`);
  }
  const example = checkBreakdown(data.example, { answer: data.example.ans, steps: data.steps });
  if (example.length) failures.push(`example: ${example.join('; ')}`);
  const used = [data.example, ...Object.values(data.q)].flatMap((bd) => bd.s.map((s) => s.step)).filter((s) => s !== undefined);
  if (used.some((s) => !data.steps[s])) failures.push('a screen names a step that does not exist');
  const written = Object.keys(data.q).length;
  if (written < served.size) failures.push(`only ${written} of ${served.size} served questions have a breakdown`);
  return { written, served: served.size, failures };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = fs.existsSync(OUT) ? fs.readdirSync(OUT).filter((f) => f.endsWith('.json')).sort() : [];
  if (!files.length) { console.error('no breakdown files: run npm run breakdowns:build'); process.exit(1); }
  let failed = 0;
  for (const file of files) {
    const r = checkFile(file);
    console.log(`${file}: ${r.written} of ${r.served} served questions, ${r.failures.length} failures`);
    for (const f of r.failures) console.log(`  ${f}`);
    failed += r.failures.length;
  }
  process.exit(failed ? 1 : 0);
}
