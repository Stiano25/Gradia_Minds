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

const NUMBER = /\d+ \d+\/\d+|\d+\/\d+|\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?/g;
const valueOf = (t) => {
  const s = t.replace(/,/g, '');
  let m = /^(\d+) (\d+)\/(\d+)$/.exec(s);
  if (m) return frac(Number(m[1]) * Number(m[3]) + Number(m[2]), Number(m[3]));
  m = /^(\d+)\/(\d+)$/.exec(s);
  if (m) return frac(Number(m[1]), Number(m[2]));
  const [w, dp = ''] = s.split('.');
  return frac(Number(w + dp), 10 ** dp.length);
};
const tokensOf = (s) => s.match(NUMBER) || [];

export function evaluate(expr) {
  const tokens = expr.match(new RegExp(`${NUMBER.source}|[()+−×÷-]|\\S`, 'g')) || [];
  let i = 0;
  const atom = () => {
    const t = tokens[i++];
    if (t === '−' || t === '-') { const v = atom(); return frac(-v.n, v.d); }
    if (t === '+') return atom();
    if (t === '(') { const v = sum(); if (tokens[i++] !== ')') throw new Error('bracket not closed'); return v; }
    if (!t || !/^\d/.test(t)) throw new Error(`cannot read "${expr}"`);
    return valueOf(t);
  };
  const term = () => {
    let x = atom();
    while (tokens[i] === '×' || tokens[i] === '÷') {
      const s = tokens[i++], y = atom();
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

// The sums written inside a string: runs of numbers and signs that hold an "=".
function sumsIn(s) {
  const clean = s.replace(/[*[\]]/g, '');
  const runs = clean.split(/[^\d\s()+−×÷=/,.?]+|[,.](?=\s|$)|\?(?=\s+[A-Za-z])/);
  return runs.map((r) => r.trim()).filter((r) => r.includes('='));
}

// ---------- the checks ----------
export function checkBreakdown(bd, { text, answer, earlier } = {}) {
  const errors = [];
  const bad = (m) => errors.push(m);
  const segs = bd.text.filter((x) => typeof x !== 'string');
  const joined = bd.text.map((x) => (typeof x === 'string' ? x : x.t)).join('');

  // 1. The question, and the tap keys.
  let appended = ''; // the earlier answer added to the question, once it is proved to be the stored one
  if (text !== undefined && joined !== text) {
    const extra = joined.startsWith(text) ? joined.slice(text.length) : null;
    const m = extra === null ? null : /^ The answer to \(a\) is (.+)\.$/.exec(extra);
    const norm = (x) => (x.match(/[−-]?\d[\d,./]*/g) || []).map((n) => n.replace(/−/g, '-').replace(/,/g, '').replace(/\.$/, '')).join(' ');
    if (!m || !earlier?.length || norm(m[1]) !== norm(earlier[0].answer)) bad('text is not the question shown');
    else appended = m[1];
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
  };
  for (const sc of bd.s) {
    for (const f of ['ins', 'after', 'ok', 'no', 'ans']) if (sc[f] !== undefined) groups.push([sc[f]]);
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

  // 3. The final answer.
  if (bd.ans !== answer) bad(`ans "${bd.ans}" is not the stored answer "${answer}"`);
  const plain = (x) => x.replace(/−/g, '-').replace(/,/g, '');
  const shownAns = bd.s.filter((sc) => sc.t === 'work' && sc.ans !== undefined);
  if (!shownAns.length) bad('no screen shows the answer');
  for (const sc of shownAns) if (plain(sc.ans) !== plain(answer)) bad(`screen answer "${sc.ans}" is not "${answer}"`);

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
  tokensOf(`${text ?? joined} ${appended}`).forEach(allow);
  tokensOf(joined).filter(allowed).forEach(allow);
  if (joined.includes('%')) allow('10');
  for (const sc of bd.s) {
    if (sc.t === 'check') sc.o.forEach((o, i) => { if (i !== sc.r) tokensOf(o).forEach(allow); });
    // Jumps and their size are proved by the number line check below.
    if (sc.draw?.line) { allow(String(sc.draw.line.unit)); allow(String(sc.draw.line.jumps)); }
  }
  const seen = new Set();
  const take = (t) => { if (!seen.has(t)) { allow(t); seen.add(t); return true; } return false; };
  for (let changed = true; changed;) {
    changed = false;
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

  // 5. Bars and number lines.
  const ratio = /(\d+) : (\d+)(?: : (\d+))?/.exec(joined)?.slice(1).filter(Boolean)
    ?? /(\d+) to (\d+)/.exec(joined)?.slice(1)
    ?? /[Ff]or every (\d+) \D+?(\d+)/.exec(joined)?.slice(1);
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

  // Wording limits.
  if (bd.s.some((sc) => sc.t === 'tap' && sc.after.includes('That is what you must find'))) bad('a tap line says nothing about this question');
  const words = (s) => s.split(/\s+/).filter((w) => /[A-Za-z\d]/.test(w)).length;
  for (const sc of bd.s) {
    if (words(sc.ins) > 9) bad(`ins too long: "${sc.ins}"`);
    for (const s of [sc.after, sc.ok, sc.no, ...Object.values(sc.mine || {})]) if (s && words(s) > 16) bad(`line too long: "${s}"`);
  }
  return errors;
}

// ---------- re-check the written files ----------
export function checkFile(file, dir = OUT) {
  const data = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
  const bundle = JSON.parse(fs.readFileSync(path.join(PLAYER, file), 'utf8'));
  const served = new Map(servedQuestions(bundle).map(({ band, question }) => [`${band}|${question.id}`, question]));
  const failures = [];
  for (const [k, bd] of Object.entries(data.q)) {
    const q = served.get(k);
    if (!q) { failures.push(`${k}: not a served question`); continue; }
    const errors = checkBreakdown(bd, { text: shownText(stripTypingInstructions(q.prompt)), answer: q.answer, earlier: q.earlier });
    if (errors.length) failures.push(`${k}: ${errors.join('; ')}`);
  }
  const example = checkBreakdown(data.example, { answer: data.example.ans });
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
