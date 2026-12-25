// Exports one JSON bundle per node for the browser lesson player.
// Output: frontend/public/player-data/<NODE>.json and index.json. Run from backend/: npm run player:export
// Reads the lesson markdown (gold-lessons/ or lessons/), the template module and fresh seeded questions.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadModules } from './build.js';
import { freshQuestions } from './lib/engine.js';
import { acceptedForms, formsAsked, parseRat, parseMono, parsePrimes } from './lib/answers.js';
import { unitAnswerOk, unitErrors, unitFor } from './lib/units.js';
import { addNearAnswers } from './lib/nearAnswers.js';
import { buildTable } from './lib/tables.js';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const BRAIN = path.join(DIR, '..', 'concept-brain');
const OUT = path.join(DIR, '..', '..', 'frontend', 'public', 'player-data');
const TARGET = 60; // fresh instances wanted per band
const MIN = 30;    // fewer than this is an error (aim for TARGET)
const SALT_CAP = 800; // one question per salt: a template that cannot make a fresh one only loses that salt
const BAND_NAMES = ['easy', 'standard', 'exam'];
const KEY_NAMES = ['minus', 'caret', 'dot', 'recurring', 'times10', 'fraction', 'plus'];

// We do line -> step. The lessons do not annotate steps, so these are inferred from each line's content and the mistake map.
const WE_DO_STEPS = {
  'DEC-7.03': ['s3', 's2', 's1'],
  'FRAC-7.02': ['s4', 's4', 's4'],
  'INT-9.02': ['s2', 's2', 's3'],
  'POW-9.04': ['s2', 's3', 's1'],
  'RATIO-8.05': ['s2', 's3', 's4'],
  'WHL-7.15': ['s1', 's3', 's2'],
};
// Some We do lines carry their own working and "Answer: ...". The learner is asked to type it, so show the question only.
const hideAnswer = (p) => {
  if (!/Answer:/.test(p)) return p;
  const m = /^.*?\?/s.exec(p) || /^.*?Find [^.]*\./s.exec(p);
  if (!m) throw new Error(`We do line shows its answer and has no question to keep: ${p}`);
  return m[0];
};
const numbersOf = (prompt) => prompt.match(/\d+(?:\.\d+)?/g) || [];

const uniq = (xs) => [...new Set(xs)];
const strip = (s) => s.replace(/\*\*/g, '').replace(/`/g, '').trim();

// Lesson markdown sometimes wraps a whole question in quotation marks; drop them.
// Quotes inside a sentence are left alone.
export function unquote(s) {
  const m = /^\s*["“]([^"“”]*)["”]([.?!]?)\s*$/.exec(s);
  return m ? m[1].trim() + m[2] : s;
}

// How to type the current box means nothing once a part is shown as already answered.
export function stripTypingInstructions(s) {
  return s
    .replace(/,\s*then type the answer/gi, '')
    // A bracket opened before the instruction ("(Area = length × width. Leave out ....)") keeps its closing half.
    .replace(/\s*\(?\b(?:Leave out|Type)\b(?:[^.]|\.(?![\s)]|$))*\.\)?/g, (cut) => (cut.endsWith(')') && !cut.includes('(') ? ')' : ''))
    .trim();
}

// An earlier part of a multi-part question: its own question and answer. The player shows the
// answer only after that part has been attempted, so it is never written into a prompt.
function earlierPart(e) {
  const label = e.label ? e.label + ' ' : '';
  const text = stripTypingInstructions(e.label && e.prompt.startsWith(e.label) ? e.prompt.slice(e.label.length) : e.prompt);
  return { prompt: onceLabelled(`${label}${text}`), answer: shownAnswer(e.prompt, e.answer.display) };
}
// "(b) (b) ...": the part's own wording sometimes repeats its label.
const onceLabelled = (s) => s.replace(/(\([a-h]\))(?: \1)+/g, '$1');

// ---------- how a list answer is shown ----------
// "5 and 6" reads wrongly where the question asks for commas or a ratio: show it the way it is asked.
// Display only: every spelling accepted before is still accepted.
const ASKS_COMMAS = /\bwith (?:a )?commas?(?: between)?\b/i;
const ASKS_SHARES = /\bshare[ds]?\b|\bdivide\b|\bfor every \d|\bfor each crop\b/i;
const ASKS_RATIO = /\bratios?\b|\S\s:\s\S|\d:\d|\bwrite the .+ to the .+/i;
const LIST_BREAK = /\s+and\s+|,\s+/;
export function shownAnswer(prompt, answer) {
  const items = String(answer).split(LIST_BREAK);
  if (items.length < 2) return answer;
  if (ASKS_COMMAS.test(prompt)) return items.join(', ');
  if (ASKS_SHARES.test(prompt) || !ASKS_RATIO.test(prompt) || ![2, 3, 4, 6].includes(items.length)) return answer;
  if (!items.every((x) => /^\d[\d,]*(\.\d+)?$/.test(x))) return answer;
  // Four or six numbers are two or three ratios of two.
  const size = items.length > 3 ? 2 : items.length;
  return Array.from({ length: items.length / size }, (_, i) => items.slice(i * size, (i + 1) * size).join(' : ')).join(', ');
}
// The shown answer first, then every form that was accepted before the change of display.
function shownForms(prompt, answer, accepted) {
  const shown = shownAnswer(prompt, answer);
  return { answer: shown, accepted: shown === answer ? accepted : uniq([shown, ...accepted]) };
}

// ---------- accepted-form helpers ----------
function cartesian(boxes, sep) {
  let out = [''];
  boxes.forEach((forms, i) => { out = out.flatMap((pre) => forms.map((f) => (i ? pre + sep + f : f))); });
  return out;
}
function flattenAccepted(acc) { // single answer: string[]; list answer: string[][]
  if (!acc.length || !Array.isArray(acc[0])) return acc;
  const combos = acc.reduce((n, b) => n * b.length, 1);
  const boxes = combos > 60 ? acc.map((b) => b.slice(0, 2)) : acc;
  return uniq([...cartesian(boxes, ' and '), ...cartesian(boxes, ', '), ...cartesian(boxes, ' ')]);
}
function withVariants(list) {
  const out = [];
  for (const s of list) {
    out.push(s);
    if (s.includes('-')) out.push(s.replace(/-/g, '−'));
  }
  return uniq(out);
}

// A recurring decimal is written with brackets round the repeating digits (0.(3), 0.8(3), 1.(18))
// and is typed exactly as written, spaces ignored.
const RECURRING_TEXT = /^-?\d+\.\d*\(\d+\)$/;
// A standard-form answer (5.2 x 10^-4) is typed as written too; x, * or × may join the two parts.
const SCI_TEXT = /^-?\d+(?:\.\d+)?\s*[x×*]\s*10\^?-?\d+$/i;
const typedAsWritten = (s) => RECURRING_TEXT.test(s) || SCI_TEXT.test(s);
// "4 pieces", "15 litres per minute": the phone keypad has no letters for the unit, so the number alone
// must count. The written answer stays the one shown.
const WITH_UNIT = /^(-?\d[\d,]*(?:\.\d+)?(?:\/\d+|\s+\d+\/\d+)?)\s+[A-Za-z]{2,}(?:\s+per\s+[A-Za-z]+)?$/;
// "5,000,000" is one number, not a list: a list comma has a space after it, or no three digits.
const THOUSANDS = /^-?\d{1,3}(?:,\d{3})+(?:\.\d+)?$/;
const LIST_SPLIT = /,(?!\d{3}(?!\d))|\band\b/;
// Parse an answer written in a lesson ("p⁷", "17/12 or 1 5/12", "36 and 48") into accepted forms. null if unreadable.
function lessonAccepted(raw) {
  const clean = (s) => s.replace(/^KES\s*/i, '').replace(/\s+more$/i, '').replace(/\.$/, '').trim();
  const options = raw.split(/\s+or\s+/).map(clean);
  const forms = [];
  let ok = false;
  for (const opt of options) {
    let parsed = null;
    const bare = WITH_UNIT.exec(opt)?.[1].replace(/,/g, '');
    const value = bare ? parseRat(bare) : null;
    if (value) { forms.push(bare, ...flattenAccepted(acceptedForms(value)), opt); ok = true; continue; }
    if (THOUSANDS.test(opt)) {
      const plain = opt.replace(/,/g, '');
      const whole = parseRat(plain);
      if (whole) { forms.push(plain, ...flattenAccepted(acceptedForms(whole)), opt); ok = true; continue; }
    }
    if (LIST_SPLIT.test(opt)) {
      const parts = opt.split(LIST_SPLIT).map((x) => x.trim()).filter(Boolean);
      const items = parts.map((x) => parseRat(THOUSANDS.test(x) ? x.replace(/,/g, '') : x));
      if (items.length > 1 && items.every(Boolean)) {
        forms.push(...flattenAccepted(items.map(acceptedForms)));
        ok = true;
        continue;
      }
    }
    parsed = parseRat(opt) || parseMono(opt) || parsePrimes(opt);
    if (parsed) { forms.push(...flattenAccepted(acceptedForms(parsed))); ok = true; }
    forms.push(opt);
    if (typedAsWritten(opt)) ok = true;
  }
  return ok ? withVariants(uniq(forms)) : null;
}

// ---------- lesson markdown ----------
function section(md, name) {
  const lines = md.split('\n');
  const start = lines.findIndex((l) => l.startsWith('## ') && l.slice(3).startsWith(name));
  if (start < 0) return null;
  let end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
  if (end < 0) end = lines.length;
  return lines.slice(start + 1, end).join('\n');
}
const itemText = (l) => { const m = /^\s*(?:\d+\.|-)\s+(.*)$/.exec(l); return m ? m[1].trim() : null; };

function parseSteps(body, nodeId) {
  const steps = [];
  for (const l of body.split('\n')) {
    const cells = l.split('|').map((c) => c.trim());
    if (cells.length < 4 || !cells[1].startsWith(`${nodeId}/s`)) continue;
    const down = strip(cells[3]);
    const m = /^stay\b/i.test(down) ? null : down.match(/[A-Z]+-[\w.-]+/);
    const why = cells[4] ? strip(cells[4]) : '';
    steps.push({ id: cells[1], label: strip(cells[2]), prereq: m ? m[0] : null, why: why || null });
  }
  return steps;
}

const NOTE_RE = /~~(.+?)~~\s*\([^()"]*?margin note:\s*"(.*)"\)/;
function parseIDo(body) {
  const blocks = [];
  let cur = null;
  for (const l of body.split('\n')) {
    if (/^\*\*Example [AB]/.test(l)) { cur = { heading: strip(l), raw: [] }; blocks.push(cur); continue; }
    if (/^\*\*Rule card/.test(l)) { cur = null; continue; }
    if (cur && itemText(l) !== null) cur.raw.push(itemText(l));
  }
  if (!blocks.length) throw new Error('no I do example found');
  const withNote = blocks.find((b) => b.raw.some((r) => NOTE_RE.test(r)));
  const chosen = withNote || blocks[0];
  let mistake = null;
  const lines = [];
  for (const r of chosen.raw) {
    const m = NOTE_RE.exec(r);
    if (m) { mistake = { wrong: strip(m[1]), note: m[2].trim() }; continue; }
    const text = strip(r);
    const kind = /\*\*[^*]+\*\*/.test(r) ? 'result' : /^(check|sense)/i.test(text) ? 'say' : text.includes('=') ? 'work' : 'say';
    lines.push({ kind, text });
  }
  return { heading: chosen.heading, lines, mistake, chosenIsA: chosen === blocks[0] };
}

function parseCheck(body, nodeId = '') {
  const prompt = /\*\*(.+?)\*\*/.exec(body);
  const ans = /Answer:\s*\*\*(.+?)\*\*/.exec(body);
  if (!prompt || !ans) throw new Error('You do (check): prompt or answer not found');
  const answerRaw = ans[1].trim();
  const accepted = lessonAccepted(answerRaw);
  if (!accepted) throw new Error(`You do (check): cannot read answer "${answerRaw}"`);
  const answer = answerRaw.split(/\s+or\s+/)[0].trim();
  if (!accepted.includes(answer)) accepted.unshift(answer);
  let form = null;
  if (/as an improper fraction/i.test(prompt[1])) form = 'improper';
  else if (/as a mixed number/i.test(prompt[1])) form = 'mixed';
  const nudges = [];
  const nm = /"([^"]+)" is not marked wrong: show a gentle nudge "([^"]+)"/.exec(body);
  if (nm) nudges.push({ match: nm[1], text: nm[2] });
  const text = unquote(strip(prompt[1]));
  const unit = unitAnswerOk(answer) ? unitFor(`${nodeId}/check`, 0, { prompt: text, nodeId }) : null;
  const asked = formsAsked(text, answer, accepted);
  const shown = shownForms(text, answer, asked.accepted);
  return { youDoCheck: { prompt: text, answer: shown.answer, accepted: shown.accepted, ...(asked.round ? { round: asked.round } : {}), form, ...(unit ? { unit } : {}) }, nudges };
}

function parseWeDo(body, nodeId = '') {
  const out = [];
  for (const l of body.split('\n')) {
    const t = itemText(l);
    if (t === null || !/^\d+\./.test(l.trim())) continue;
    const parts = t.split('→');
    const aimed = /\((?:aimed at )?(s\d+)[^)]*\)/i.exec(strip(t));
    const prompt = unquote(strip(parts[0]).replace(/\s*\((?:aimed at )?s\d+[^)]*\)\s*/i, ' ').trim()).replace(/[.:]$/, '');
    const bold = [...t.matchAll(/\*\*([^*]+)\*\*/g)].map((m) => m[1]);
    let ansRaw = null;
    if (bold.length) ansRaw = bold[bold.length - 1];
    else if (parts.length > 1) {
      ansRaw = parts[parts.length - 1].replace(/\s*\([^)]*\)\s*\.?\s*$/, '').trim();
      if (ansRaw.includes('=')) ansRaw = ansRaw.split('=').pop().trim();
    }
    const accepted = ansRaw ? lessonAccepted(ansRaw) : null;
    let answer = null;
    if (accepted) { answer = ansRaw.replace(/^KES\s*/i, '').replace(/\s+more$/i, '').replace(/\.$/, '').split(/\s+or\s+/)[0].trim(); if (!accepted.includes(answer)) accepted.unshift(answer); }
    const n = out.length + 1;
    const unit = answer && unitAnswerOk(answer) ? unitFor(`${nodeId}/we${n}`, 0, { prompt, nodeId }) : null;
    const asked = answer ? formsAsked(prompt, answer, accepted) : { accepted: [] };
    const shown = answer ? shownForms(prompt, answer, asked.accepted) : { answer, accepted: asked.accepted };
    out.push({ prompt, stepId: null, aimed: aimed ? aimed[1] : null, answer: shown.answer, accepted: shown.accepted, ...(asked.round ? { round: asked.round } : {}), ...(unit ? { unit } : {}) });
  }
  return out;
}

// Wrong answers for the You do check, from the lesson's Mistake map table.
// Row i of the table is module mistake i (ids line up: m1, m2, ... in table order); each concrete row's
// failing step must match the module mistake's step, otherwise the export fails.
function parseCheckDistractors(body, mod, warnings) {
  const mods = Object.values(mod.mistakes);
  const out = [];
  let row = -1;
  for (const l of (body || '').split('\n')) {
    if (!l.startsWith('|')) continue;
    let cells = l.split('|').map((c) => c.trim());
    // generated lessons have a 6-column table with an ID column first (NODE/m1 | wrong answer | ...); gold lessons have 5
    if (cells.length > 6 && /\/m\d+$/.test(cells[1])) cells = [cells[0], ...cells.slice(2)];
    if (cells.length < 5 || /^[-\s:]+$/.test(cells[1]) || /^(id$|wrong answer)/i.test(cells[1])) continue;
    row++;
    const m = mods[row];
    if (!m) continue;
    let raw = strip(cells[1]);
    if (/\(for\b|e\.g\.|≠/i.test(raw)) continue;
    // A bracketed recurring decimal keeps its brackets; any other trailing note is dropped.
    if (!typedAsWritten(raw)) raw = raw.replace(/\s*\([^)]*\)\s*$/, '').trim();
    if (!raw || /[a-z]{3,}/i.test(raw.replace(/\band\b/g, '')) || !/^[\d\s.\-−+/^a-z⁰¹²³⁴⁵⁶⁷⁸⁹(),]+$/i.test(raw)) continue;
    const steps = strip(cells[3]).split('/').map((x) => `${mod.nodeId}/${x.trim()}`);
    if (!steps.includes(m.step)) throw new Error(`${mod.nodeId}: Mistake map row ${row + 1} (${raw}) step ${cells[3]} does not match ${m.id} (${m.step})`);
    out.push({ value: raw, mistakeId: m.id, failingStep: m.step });
  }
  if (!out.length) warnings.push(`${mod.nodeId}: no concrete You do check wrong answers in Mistake map`);
  return out;
}

// ---------- fresh questions ----------
// `{ kind, A }` in a template part or a screens file becomes the piece of the table the player draws.
const tableOf = (spec) => (spec ? { table: buildTable(spec.kind, spec.A) } : {});

function flatten(q, mod) {
  const out = [];
  // The stored question keeps no table spec, so the template is asked again.
  const built = mod.templates.find((t) => t.id === q.templateId).build(q.params).parts;
  q.parts.forEach((p, i) => {
    // `bits` is the short form (earlier parts as answers only). It is only the source of `numbers` (the why
    // placeholders {n1..n4} count along it) and of the duplicate check. The learner reads `prompt`: the
    // shared context and this part; the player adds the earlier parts once they are settled.
    const bits = [];
    if (q.stem) bits.push(q.stem);
    for (const e of q.parts.slice(0, i)) {
      bits.push(`${e.label ? e.label + ' ' : ''}Answer: ${e.answer.display}`);
    }
    bits.push(`${p.label ? p.label + ' ' : ''}${p.prompt}`);
    const stem = q.stem ? onceLabelled(q.stem) : null;
    const prompt = [...(stem ? [stem] : []), onceLabelled(bits.at(-1))].join('\n');
    const accepted = withVariants(flattenAccepted(p.accepted));
    if (!accepted.includes(p.answer.display)) accepted.unshift(p.answer.display);
    const asked = formsAsked(p.prompt, p.answer.display, accepted, p.round);
    const shown = shownForms(p.prompt, p.answer.display, asked.accepted);
    out.push({
      id: q.parts.length > 1 ? `${q.id}.${i + 1}` : q.id,
      prompt,
      ...(q.parts.length > 1 ? {
        group: q.id,
        part: i + 1,
        parts: q.parts.length,
        ...(stem ? { stem } : {}),
        ...(i ? { earlier: q.parts.slice(0, i).map(earlierPart) } : {}),
      } : {}),
      dedupeKey: bits.join('\n'),
      context: q.context ?? null,
      answer: shown.answer,
      accepted: shown.accepted,
      form: p.form ?? null,
      ...(p.unit ? { unit: p.unit } : {}),
      ...(asked.round ? { round: asked.round } : {}),
      ...(p.round ? { exact: p.exact } : {}),
      ...(p.why ? { whys: p.why } : {}),
      ...tableOf(built[i].table),
      ...(built[i].right ? { whyRight: built[i].right } : {}),
      templateId: q.templateId ?? null,
      numbers: numbersOf(bits.join(' ')),
      distractors: p.distractors.map((d) => ({ value: shownAnswer(p.prompt, d.display), mistakeId: d.mistakeId, failingStep: d.failingStep, reveals: Array.isArray(d.reveals) ? [...d.reveals] : [] })),
    });
  });
  return out;
}

function makeBands(mod, node) {
  const bands = {}, partners = {};
  for (const band of BAND_NAMES) {
    const list = [], seen = new Set(), sigs = new Set(), groups = new Map();
    for (let salt = 1; salt <= SALT_CAP && list.length < TARGET; salt++) {
      let batch;
      try { batch = freshQuestions(mod, node, band, 1, salt); } catch { continue; }
      for (const q of batch) for (const { dedupeKey, ...pq } of flatten(q, mod)) {
        if (pq.group) groups.set(pq.group, [...(groups.get(pq.group) || []), pq]);
        if (seen.has(dedupeKey) || list.length >= TARGET) continue;
        const sig = `${pq.templateId}|${[...pq.numbers].sort().join(',')}`;
        if (sigs.has(sig)) continue;
        seen.add(dedupeKey); sigs.add(sig); list.push(pq);
      }
    }
    bands[band] = list;
    // The duplicate check and the cap can leave out one part of a question. Its other parts
    // cannot be asked without it, so it goes beside the band.
    const kept = new Set(list.map((pq) => pq.id));
    partners[band] = [...new Set(list.map((pq) => pq.group).filter(Boolean))]
      .flatMap((g) => groups.get(g).filter((pq) => !kept.has(pq.id)));
  }
  return { bands, partners };
}

// A band's questions plus the parts kept beside it.
const allOf = (b, band) => [...(b.bands?.[band] || []), ...(b.partners?.[band] || [])];
const MAX_PARTS = 5; // one round; the player never splits a question over two rounds

// Unit chips: 2 to 4 distinct chips with the right one among them and named in the question.
function validateUnit(spec, prompt, answer, at) {
  if (spec === undefined) return;
  must(unitAnswerOk(answer), `${at}: a unit needs a plain-number answer (got "${answer}")`);
  const errs = unitErrors(spec, prompt);
  must(errs.length === 0, `${at}: ${errs.join('; ')}`);
}

// Parts of one question: all present, in order, and no prompt gives an answer away.
function validateParts(qs, id) {
  const groups = new Map();
  for (const q of qs) {
    must(!/Answer:/.test(q.prompt), `${id}: PQ ${q.id} prompt prints an answer`);
    if (q.group) groups.set(q.group, [...(groups.get(q.group) || []), q]);
  }
  for (const [g, parts] of groups) {
    parts.sort((a, b) => a.part - b.part);
    must(parts.length <= MAX_PARTS && parts.every((q, i) => q.part === i + 1 && q.parts === parts.length), `${id}: ${g} parts are incomplete or out of order`);
    must(parts.every((q, i) => (q.earlier?.length ?? 0) === i && (q.earlier || []).every((e, j) => isStr(e.prompt) && e.answer === parts[j].answer)), `${id}: ${g} earlier parts do not match`);
  }
}

// ---------- keys ----------
function keysFor(bundle) {
  const answers = [bundle.youDoCheck.answer, ...bundle.weDo.map((w) => w.answer).filter(Boolean)];
  for (const b of BAND_NAMES) for (const q of allOf(bundle, b)) answers.push(q.answer);
  const keys = new Set();
  for (const a of answers) {
    if (/[-−]/.test(a)) keys.add('minus');
    if (a.includes('^')) keys.add('caret');
    if (/\./.test(a)) keys.add('dot');
    if (/\(\d+\)/.test(a)) keys.add('recurring');
    if (/[x×*]\s*10\^/i.test(a)) keys.add('times10');
    if (/recurring|̇|\.\.\./.test(a)) keys.add('recurring');
    if (/\//.test(a)) keys.add('fraction');
  }
  return KEY_NAMES.filter((k) => keys.has(k));
}

// ---------- validation ----------
function must(cond, msg) { if (!cond) throw new Error(msg); }
const isStr = (x) => typeof x === 'string' && x.length > 0;

// ---------- step "why" line (shown on a right answer) ----------
// Only the named placeholders are allowed. A numbered placeholder is only valid when that
// position can always be filled, i.e. its number is no larger than the smallest numbers.length
// among the node's questions. `minLen` is Infinity when there are no questions (nothing to fill).
const WHY_PLACEHOLDER = /\{[^}]*\}/g;
function validateStepWhy(why, minLen, id, sid) {
  must(why.length >= 3 && why.length <= 120, `${id}: step ${sid} why must be 3..120 characters (got ${why.length})`);
  for (const t of why.match(WHY_PLACEHOLDER) || []) {
    must(/^\{n[1-4]\}$/.test(t) || t === '{answer}', `${id}: step ${sid} why has unknown placeholder ${t}`);
  }
  for (let k = 1; k <= 4; k++) {
    if (why.includes(`{n${k}}`)) must(k <= minLen, `${id}: step ${sid} why uses {n${k}} but a question has only ${minLen} number(s)`);
  }
}
function minNumbersLength(b) {
  let min = Infinity;
  for (const band of BAND_NAMES) for (const q of allOf(b, band)) min = Math.min(min, (q.numbers || []).length);
  return min;
}
// ---------- tile lesson style (see concept-brain/gold-lessons/UNDERSTAND-FIRST-SCREENS.md) ----------
const MAX_WORDS = 12; // an instruction line is about 8 words; more than this is a paragraph
const RESERVED_TARGETS = ['tiles', 'tile-last']; // tiles on a build or join screen
const wordCount = (t) => String(t).trim().split(/\s+/).filter(Boolean).length;
const TILE_FIELDS = ['build', 'join', 'counters', 'notes', 'highlights', 'rule', 'recap', 'result'];
const usesTileStyle = (sc) => TILE_FIELDS.some((k) => sc[k] !== undefined);

function validateTileScreen(sc, at, strict, longLines) {
  // Part ids: unique inside a screen, and every note or highlight must point at one.
  const idRows = [...(sc.big || []), ...(sc.result ? [sc.result] : []), ...(sc.reveal || []).flatMap((r) => r.rows || [])];
  const ids = new Set();
  (sc.big || []).concat(sc.result ? [sc.result] : []).forEach((row) => row.forEach((p) => {
    if (p.id === undefined) return;
    must(isStr(p.id), `${at}: part id must be a non-empty string`);
    ids.add(p.id);
  }));
  (sc.big || []).forEach((row) => { const own = row.map((p) => p.id).filter(Boolean); must(new Set(own).size === own.length, `${at}: duplicate part id in a row`); });
  const tiles = !!(sc.build || sc.join || sc.counters);
  const checkTargets = (targets, what) => {
    must(Array.isArray(targets) && targets.length > 0, `${at}: ${what} needs at least one target`);
    targets.forEach((t) => must(ids.has(t) || (tiles && RESERVED_TARGETS.includes(t)), `${at}: ${what} target "${t}" is not a part id on this screen`));
  };
  void idRows;
  (sc.notes || []).forEach((n) => { must(isStr(n.text), `${at}: note needs text`); checkTargets(n.targets, 'note'); });
  (sc.highlights || []).forEach((h) => checkTargets(h.targets, 'highlight'));
  if (sc.build) {
    const bd = sc.build;
    must(isStr(bd.base) && Number.isInteger(bd.count) && bd.count > 0 && typeof bd.slots === 'boolean' && typeof bd.counter === 'boolean' && isStr(bd.done), `${at}: build needs base, count, slots, counter and done`);
    must(!bd.counter || (sc.big || []).flat().some((p) => p.role === 'index' || String(p.t).startsWith('^')), `${at}: build counter needs a raised number in big`);
    if (bd.note) { must(isStr(bd.note.text), `${at}: build.note needs text`); checkTargets(bd.note.targets, 'build note'); }
    must(isDigit(bd.base) || bd.base.length <= 2, `${at}: build tile text too long`);
  }
  if (sc.join) {
    const j = sc.join;
    must(Array.isArray(j.groups) && j.groups.length === 2 && j.groups.every((g) => isStr(g.base) && Number.isInteger(g.n) && g.n > 0), `${at}: join needs two groups {base, n}`);
    const same = j.groups[0].base === j.groups[1].base;
    if (same) must(isStr(j.right), `${at}: join of the same base needs a "right" line`);
    else must(isStr(j.bounce) && sc.check, `${at}: join of different bases needs a "bounce" line and a check that asks why`);
    if (j.predict) must(Array.isArray(j.predict) && j.predict.length >= 2 && j.predict.every(Number.isInteger), `${at}: join.predict must list 2+ whole numbers`);
    if (j.note) must(isStr(j.note.text), `${at}: join.note needs text`);
  }
  if (sc.counters) validateCounters(sc.counters, at);
  if (sc.rule) must(isStr(sc.rule.text), `${at}: rule needs text`);
  if (sc.result) must(Array.isArray(sc.result) && sc.result.every((p) => typeof p.t === 'string') && sc.check, `${at}: result needs parts and a check`);
  if (sc.recap) {
    must(Array.isArray(sc.recap) && sc.recap.length >= 1 && sc.recap.length <= 3, `${at}: recap needs 1 to 3 checkpoints`);
    sc.recap.forEach((r) => {
      must(isStr(r.text), `${at}: recap checkpoint needs text`);
      checkTargets(r.targets, 'recap');
      if (r.highlight) checkTargets(r.highlight, 'recap highlight');
      if (r.show !== undefined) must(Number.isInteger(r.show) && r.show >= 0 && r.show < (sc.big || []).length, `${at}: recap show must be a row of big`);
    });
  }
  // Short lines only: no paragraphs on screen.
  const lines = [['instruction', sc.instruction], ['tap.say', sc.tap?.say], ['build.done', sc.build?.done], ['join.locked', sc.join?.locked], ['join.right', sc.join?.right], ['join.wrong', sc.join?.wrong], ['join.bounce', sc.join?.bounce], ['check.say', sc.check?.say], ['rule.say', sc.rule?.say], ['counters.locked', sc.counters?.locked], ['counters.flip', sc.counters?.flip], ['counters.done', sc.counters?.done], ['counters.wrong', sc.counters?.wrong]];
  for (const [name, text] of lines) {
    if (text === undefined || wordCount(text) <= MAX_WORDS) continue;
    must(!strict, `${at}: ${name} has ${wordCount(text)} words (max about ${MAX_WORDS}): "${text}"`);
    longLines.push(`${at} ${name}`);
  }
}
const isDigit = (x) => /^\d$/.test(x);

// Plus and minus counters: small single-digit groups, and a predict list that holds the real total.
function validateCounters(c, at) {
  const small = (n) => Number.isInteger(n) && n >= 1 && n <= 5;
  must(['build', 'check', 'flip'].includes(c.mode), `${at}: counters.mode must be build, check or flip`);
  must(small(c.groups) && small(c.size), `${at}: counters needs groups and size from 1 to 5`);
  must(c.sign === 'pos' || c.sign === 'neg', `${at}: counters.sign must be pos or neg`);
  must(isStr(c.done), `${at}: counters needs a done line`);
  must(c.make === undefined || (c.mode === 'flip' && typeof c.make === 'boolean'), `${at}: counters.make is only for flip mode`);
  must(c.mode === 'flip' || c.flip === undefined, `${at}: counters.flip is only for flip mode`);
  if (c.predict !== undefined) {
    const total = c.groups * c.size * (c.sign === 'neg' ? -1 : 1) * (c.mode === 'flip' ? -1 : 1);
    const shown = total < 0 ? `\u2212${-total}` : `${total}`;
    must(Array.isArray(c.predict) && c.predict.length >= 2 && c.predict.every(isStr) && c.predict.includes(shown), `${at}: counters.predict needs 2+ guesses, one of them the total ${shown}`);
    must(isStr(c.wrong), `${at}: counters with predict needs a "wrong" line`);
  }
  if (c.note) must(isStr(c.note.text), `${at}: counters.note needs text`);
}

// Lesson-level rules. A lesson that uses the tile style must meet all of them; older screens only get warnings.
// build, join and counters screens exist only for powers and integers. Other families use "tile-lite":
// the read-and-tap core plus a handwritten rule and a final recap, under the same short-line rule.
const HANDS_ON_FAMILIES = ['POW', 'INT'];
function validateTileLesson(screens, id, warnings) {
  const tile = screens.some(usesTileStyle);
  const recaps = screens.map((s, i) => (s.recap ? i : -1)).filter((i) => i >= 0);
  const handsOn = screens.some((s) => s.build || s.join || s.counters);
  if (!tile) {
    warnings.push(`${id}: screens are the older read-and-tap style (no handwritten rule, no recap)`);
    return;
  }
  must(screens.some((s) => s.rule), `${id}: needs a handwritten rule screen (sc.rule)`);
  must(recaps.length >= 1, `${id}: needs at least one recap screen`);
  must(recaps.at(-1) === screens.length - 1, `${id}: the last screen must be a recap`);
  if (HANDS_ON_FAMILIES.includes(String(id).split('-')[0])) {
    must(handsOn, `${id}: powers and integers lessons need at least one build, join or counters screen`);
  }
}

// ---------- reading-first pilot: lure and twin screens (see UNDERSTAND-FIRST-SCREENS.md) ----------
// A lure screen has a wrong answer that only someone who did not read the instruction would pick (choice.lure).
// Its twin asks the same kind of thing in plain words with no lure. The player logs the pair; it never scores them.
function validateReadScreen(sc, at) {
  must(sc.id === undefined || isStr(sc.id), `${at}: id must be a non-empty string`);
  must(sc.lure === undefined || typeof sc.lure === 'boolean', `${at}: lure must be true or false`);
  must(sc.twinOf === undefined || isStr(sc.twinOf), `${at}: twinOf must be the id of a lure screen`);
  const choices = sc.check?.choices || [];
  const lureChoices = choices.filter((c) => c.lure !== undefined);
  must(lureChoices.every((c) => c.lure === true && !c.ok), `${at}: choice.lure must be true and only on a wrong choice`);
  if (sc.lure) {
    must(isStr(sc.id), `${at}: a lure screen needs an id`);
    must(sc.check && choices.some((c) => c.lure), `${at}: a lure screen needs a check with at least one lure choice`);
    must(sc.twinOf === undefined, `${at}: a screen cannot be both a lure and a twin`);
  } else {
    must(lureChoices.length === 0, `${at}: choice.lure is only allowed on a lure screen`);
  }
  if (sc.twinOf !== undefined) must(sc.check, `${at}: a twin needs a check`);
}

function validateReadPairs(screens, id) {
  const ids = new Set();
  screens.forEach((s) => { if (s.id !== undefined) { must(!ids.has(s.id), `${id}: duplicate screen id ${s.id}`); ids.add(s.id); } });
  for (const lure of screens.filter((s) => s.lure)) {
    const twins = screens.filter((s) => s.twinOf === lure.id);
    must(twins.length === 1, `${id}: lure screen ${lure.id} needs exactly one twin (found ${twins.length})`);
  }
  for (const tw of screens.filter((s) => s.twinOf !== undefined)) {
    const target = screens.find((s) => s.id === tw.twinOf);
    must(target && target.lure, `${id}: twinOf "${tw.twinOf}" is not a lure screen`);
  }
}

export function validateBundle(b, warnings = []) {
  const id = b?.nodeId;
  for (const k of ['nodeId', 'title', 'why']) must(isStr(b[k]), `${id}: missing ${k}`);
  must(b.prereqNodeId === null || isStr(b.prereqNodeId), `${id}: bad prereqNodeId`);
  must(b.prereqTitle === null || isStr(b.prereqTitle), `${id}: bad prereqTitle`);
  must(Array.isArray(b.steps) && b.steps.length >= 3, `${id}: steps`);
  const minLen = minNumbersLength(b);
  b.steps.forEach((s) => {
    must(isStr(s.id) && isStr(s.label) && (s.prereq === null || isStr(s.prereq)), `${id}: bad step ${s.id}`);
    must(s.why === null || s.why === undefined || typeof s.why === 'string', `${id}: step ${s.id} why must be a string or null`);
    if (typeof s.why === 'string') validateStepWhy(s.why, minLen, id, s.id);
  });
  // A line written for one exact question: a known step, plain text, no placeholders left over.
  for (const band of BAND_NAMES) for (const q of allOf(b, band)) {
    for (const [sid, line] of Object.entries(q.whys || {})) {
      must(b.steps.some((s) => s.id === sid), `${id}: ${q.id} whys names unknown step ${sid}`);
      must(typeof line === 'string' && line.length >= 3 && line.length <= 120 && !/[{}]/.test(line), `${id}: ${q.id} whys line for ${sid} is not plain text of 3..120 characters`);
    }
  }
  must(isStr(b.iDo?.heading) && Array.isArray(b.iDo.lines) && b.iDo.lines.length > 0, `${id}: iDo`);
  b.iDo.lines.forEach((l) => must(['say', 'work', 'result'].includes(l.kind) && isStr(l.text), `${id}: iDo line`));
  must(b.iDo.mistake === null || (isStr(b.iDo.mistake.wrong) && isStr(b.iDo.mistake.note)), `${id}: iDo.mistake`);
  if (b.iDoScreens !== undefined) {
    must(Array.isArray(b.iDoScreens) && b.iDoScreens.length >= 6, `${id}: iDoScreens needs at least 6 screens`);
    const strict = b.iDoScreens.some(usesTileStyle), longLines = [];
    b.iDoScreens.forEach((sc, i) => {
      const at = `${id}: iDoScreens[${i}]`;
      must(isStr(sc.instruction), `${at}: instruction (every screen needs a plain instruction line)`);
      const rows = [...(sc.big || []), ...(sc.reveal || []).flatMap((r) => r.rows || [])];
      rows.forEach((row) => must(Array.isArray(row) && row.every((p) => typeof p.t === 'string'), `${at}: bad row`));
      if (sc.tap) must(isStr(sc.tap.role) && isStr(sc.tap.done) && (sc.big || []).flat().some((p) => p.role === sc.tap.role), `${at}: tap needs a role, a done line and parts with that role`);
      if (sc.reveal) sc.reveal.forEach((r) => must(isStr(r.button) && ((r.rows || []).length || (r.lines || []).length || (r.mark && sc.table)), `${at}: reveal step`));
      if (sc.check) {
        const ch = sc.check.choices || [];
        must((sc.check.question === undefined || isStr(sc.check.question)) && ch.length >= 2 && ch.filter((x) => x.ok).length === 1 && ch.every((x) => isStr(x.t) && isStr(x.why)), `${at}: check needs a question, 2+ choices with a reason each, exactly one correct`);
      }
      validateTileScreen(sc, at, strict, longLines);
      validateReadScreen(sc, at);
    });
    validateReadPairs(b.iDoScreens, id);
    if (longLines.length) warnings.push(`${id}: ${longLines.length} on-screen lines are longer than ${MAX_WORDS} words (older style, not enforced)`);
    validateTileLesson(b.iDoScreens, id, warnings);
    must(b.iDoScreens.some((sc) => sc.check), `${id}: iDoScreens needs at least one check`);
    must(isStr(b.youDoCheck?.instruction), `${id}: youDoCheck.instruction (plain instruction line)`);
    must(b.weDo.every((w) => isStr(w.instruction)), `${id}: every weDo item needs an instruction`);
  }
  const c = b.youDoCheck;
  must(c && isStr(c.prompt) && isStr(c.answer) && Array.isArray(c.accepted) && c.accepted.includes(c.answer) && 'form' in c, `${id}: youDoCheck`);
  must(Array.isArray(c.distractors) && c.distractors.every((d) => isStr(d.value) && isStr(d.mistakeId) && isStr(d.failingStep)), `${id}: youDoCheck.distractors`);
  validateUnit(c.unit, c.prompt, c.answer, `${id} youDoCheck`);
  must(Array.isArray(b.weDo) && b.weDo.length >= 2, `${id}: weDo`);
  must(b.nextNodeId === null || isStr(b.nextNodeId), `${id}: bad nextNodeId`);
  must(b.nextNodeTitle === null || isStr(b.nextNodeTitle), `${id}: bad nextNodeTitle`);
  must((b.nextNodeId === null) === (b.nextNodeTitle === null), `${id}: nextNodeId/nextNodeTitle mismatch`);
  const sids = new Set(b.steps.map((s) => s.id));
  b.weDo.forEach((w) => must(isStr(w.stepId) && sids.has(w.stepId), `${id}: weDo stepId ${w.stepId}`));
  b.weDo.forEach((w) => must(isStr(w.prompt) && Array.isArray(w.accepted) && (w.answer === null || w.accepted.includes(w.answer)), `${id}: weDo item`));
  b.weDo.forEach((w) => validateUnit(w.unit, w.prompt, w.answer, `${id} weDo "${w.prompt.slice(0, 40)}"`));
  must(Array.isArray(b.mistakes) && b.mistakes.length > 0, `${id}: mistakes`);
  b.mistakes.forEach((m) => must(isStr(m.id) && isStr(m.did) && isStr(m.stepId) && isStr(m.feedback) && (m.prereqNodeId === null || isStr(m.prereqNodeId)), `${id}: bad mistake ${m.id}`));
  must(Array.isArray(b.nudges), `${id}: nudges`);
  b.nudges.forEach((n) => must(isStr(n.match) && isStr(n.text), `${id}: nudge`));
  const mids = new Set(b.mistakes.map((m) => m.id));
  for (const band of BAND_NAMES) {
    const qs = b.bands?.[band];
    must(Array.isArray(qs) && qs.length >= MIN, `${id}: band ${band} has ${qs?.length ?? 0} questions (need ${MIN})`);
    const ids = new Set(), sigs = new Set();
    const beside = b.partners?.[band] || [];
    validateParts(allOf(b, band), id);
    for (const q of [...qs, ...beside]) {
      must(isStr(q.id) && isStr(q.prompt) && isStr(q.answer) && Array.isArray(q.accepted) && 'form' in q && 'context' in q, `${id}: bad PQ ${q.id}`);
      must(q.accepted.includes(q.answer), `${id}: PQ ${q.id} answer "${q.answer}" not in accepted`);
      must(!ids.has(q.id), `${id}: duplicate PQ id ${q.id}`); ids.add(q.id);
      must(Array.isArray(q.numbers) && q.numbers.every(isStr), `${id}: PQ ${q.id} numbers`);
      validateUnit(q.unit, q.prompt, q.answer, `${id} PQ ${q.id}`);
      const sig = `${q.templateId}|${[...q.numbers].sort().join(',')}`;
      must(beside.includes(q) || !sigs.has(sig), `${id}: near-duplicate PQ ${q.id} in ${band}`); sigs.add(sig);
      q.distractors.forEach((d) => must(isStr(d.value) && mids.has(d.mistakeId) && isStr(d.failingStep) && Array.isArray(d.reveals) && d.reveals.every(isStr), `${id}: bad distractor in ${q.id}`));
    }
  }
  must(Array.isArray(b.keys) && b.keys.every((k) => KEY_NAMES.includes(k)), `${id}: keys`);
}

// ---------- main ----------
// Every lesson has <NODE>.screens.json (the 58 one-page lessons were rebuilt by 16 Dec 2026): the export fails
// if a lesson with a template and a pool has no understand-first screens.

function findLesson(nodeId) {
  for (const d of ['gold-lessons', 'lessons']) {
    const p = path.join(BRAIN, d, `${nodeId}.md`);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

// Understand-first I do: <NODE>.screens.json beside the lesson markdown (see concept-brain/gold-lessons/README.md).
function loadScreens(file) {
  const sp = file.replace(/\.md$/, '.screens.json');
  return fs.existsSync(sp) ? JSON.parse(fs.readFileSync(sp, 'utf8')) : null;
}

function buildNode(mod, node, byId, edges, warnings, nodes) {
  const file = findLesson(mod.nodeId);
  if (!file) throw new Error(`${mod.nodeId}: no lesson markdown`);
  const md = fs.readFileSync(file, 'utf8');
  const title = /^#\s+\S+\s+·\s+(.+)$/m.exec(md)?.[1].trim();
  const whyM = /\*\*Why this node[^*]*:\*\*\s*(.+)/.exec(md);
  const prereq = edges.find((e) => e.type === 'hard' && e.to === mod.nodeId && byId.has(e.from))?.from ?? null;
  const steps = parseSteps(section(md, 'Step boxes') || '', mod.nodeId);
  const iDoParsed = parseIDo(section(md, 'I do') || '');
  const { youDoCheck, nudges } = parseCheck(section(md, 'You do (check)') || '', mod.nodeId);
  youDoCheck.distractors = parseCheckDistractors(section(md, 'Mistake map'), mod, warnings)
    .map((d) => ({ ...d, value: shownAnswer(youDoCheck.prompt, d.value) }));
  const weDo = parseWeDo(section(md, 'We do') || '', mod.nodeId);
  // gold lessons use the hand-set map; generated lessons mark each line "(aimed at sN)"
  const wsteps = WE_DO_STEPS[mod.nodeId] || (weDo.every((w) => w.aimed) ? weDo.map((w) => w.aimed) : null);
  if (!wsteps || wsteps.length !== weDo.length) throw new Error(`${mod.nodeId}: no We do step assignment for ${weDo.length} lines`);
  weDo.forEach((w, i) => { w.stepId = `${mod.nodeId}/${wsteps[i]}`; delete w.aimed; });
    weDo.forEach((w) => { w.prompt = hideAnswer(w.prompt); });
  const ladder = nodes.filter((n) => n.familyId === byId.get(mod.nodeId).familyId && n.kind === 'node').sort((a, b) => a.grade - b.grade || a.order - b.order);
  const next = ladder[ladder.findIndex((n) => n.id === mod.nodeId) + 1] ?? null;
  if (!iDoParsed.chosenIsA) warnings.push(`${mod.nodeId}: Example A has no crossed-out mistake; used Example B for I do`);
  const stepIds = new Set(steps.map((s) => s.id));
  const mistakes = Object.values(mod.mistakes).map((m) => {
    if (!stepIds.has(m.step)) warnings.push(`${mod.nodeId}: mistake ${m.id} step ${m.step} not in lesson steps`);
    return { id: m.id, did: m.did, stepId: m.step, prereqNodeId: (m.reveals || []).find((r) => r !== mod.nodeId) ?? null, feedback: m.feedback };
  });
  const sc = loadScreens(file);
  if (sc) {
    if (sc.youDoInstruction) youDoCheck.instruction = sc.youDoInstruction;
    (sc.weDoInstructions || []).forEach((t, i) => { if (weDo[i]) weDo[i].instruction = t; });
    Object.assign(youDoCheck, tableOf(sc.youDoTable));
    (sc.weDoTables || []).forEach((t, i) => { if (weDo[i]) Object.assign(weDo[i], tableOf(t)); });
    // The instruction line can name the form too ("Type the mixed number.").
    for (const q of [youDoCheck, ...weDo]) {
      if (q.instruction && q.answer) q.accepted = formsAsked(`${q.instruction} ${q.prompt}`, q.answer, q.accepted, q.round).accepted;
    }
  } else {
    throw new Error(`${mod.nodeId}: no <NODE>.screens.json. Write its understand-first screens.`);
  }
  const { bands, partners } = makeBands(mod, node);
  addNearAnswers({ bands, partners });
  const bundle = {
    nodeId: mod.nodeId,
    title: title || byId.get(mod.nodeId).name,
    why: whyM ? strip(whyM[1]) : '',
    prereqNodeId: prereq,
    prereqTitle: prereq ? byId.get(prereq).name : null,
    nextNodeId: next ? next.id : null,
    nextNodeTitle: next ? next.name : null,
    steps,
    iDo: { heading: iDoParsed.heading, lines: iDoParsed.lines, mistake: iDoParsed.mistake },
    ...(sc && sc.iDoScreens ? { iDoScreens: sc.iDoScreens.map((s) => ({ ...s, ...(s.check?.question ? { check: { ...s.check, question: unquote(s.check.question) } } : {}), ...tableOf(s.table) })) } : {}),
    youDoCheck,
    weDo,
    mistakes,
    nudges,
    bands,
    partners,
    keys: [],
  };
  bundle.keys = keysFor(bundle);
  for (const w of weDo) if (w.answer === null) warnings.push(`${mod.nodeId}: We do "${w.prompt}" has no readable answer`);
  validateBundle(bundle, warnings);
  return bundle;
}

// With node ids, only those nodes' JSON files are written: index.json and the mistake prerequisites
// cover every node, so a partial run leaves them alone.
export async function exportAll(only = []) {
  const nodes = JSON.parse(fs.readFileSync(path.join(BRAIN, 'nodes.json'), 'utf8'));
  const edges = JSON.parse(fs.readFileSync(path.join(BRAIN, 'edges.json'), 'utf8'));
  const byId = new Map(nodes.map((n) => [n.id, n]));
  fs.mkdirSync(OUT, { recursive: true });
  const bundles = [], index = [], warnings = [], mistakePrereqs = {};
  // Build and validate every bundle first: a broken lesson fails the export before any file is written.
  for (const mod of await loadModules()) {
    if (mod.pending) continue;
    if (only.length && !only.includes(mod.nodeId)) continue;
    if (!fs.existsSync(path.join(DIR, 'pools', `${mod.nodeId}.json`))) continue;
    const node = byId.get(mod.nodeId);
    if (!node) throw new Error(`${mod.nodeId} is not in nodes.json`);
    bundles.push(buildNode(mod, node, byId, edges, warnings, nodes));
  }
  const missing = only.filter((id) => !bundles.some((b) => b.nodeId === id));
  if (missing.length) throw new Error(`no exportable node: ${missing.join(', ')}`);
  for (const bundle of bundles) {
    fs.writeFileSync(path.join(OUT, `${bundle.nodeId}.json`), JSON.stringify(bundle, null, 2) + '\n');
    index.push({ nodeId: bundle.nodeId, title: bundle.title, prereqNodeId: bundle.prereqNodeId, prereqTitle: bundle.prereqTitle });
    for (const mistake of bundle.mistakes) {
      if (mistake.prereqNodeId != null) mistakePrereqs[mistake.id] = mistake.prereqNodeId;
    }
    const c = BAND_NAMES.map((b) => `${b} ${bundle.bands[b].length}`).join(', ');
    console.log(`${bundle.nodeId}: ${c}; keys [${bundle.keys.join(', ')}]; nudges ${bundle.nudges.length}`);
  }
  if (only.length) {
    for (const w of warnings) console.warn(`warning: ${w}`);
    return index;
  }
  fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index, null, 2) + '\n');
  const MISTAKE_PREREQS_OUT = path.join(DIR, '..', 'learner', 'data', 'mistake-prereqs.json');
  fs.mkdirSync(path.dirname(MISTAKE_PREREQS_OUT), { recursive: true });
  const sortedMistakePrereqs = Object.fromEntries(
    Object.entries(mistakePrereqs).sort(([a], [b]) => a.localeCompare(b))
  );
  fs.writeFileSync(MISTAKE_PREREQS_OUT, `${JSON.stringify(sortedMistakePrereqs, null, 2)}\n`);
  for (const w of warnings) console.warn(`warning: ${w}`);
  return index;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await exportAll(process.argv.slice(2));
