// Validator: re-builds every stored question from its params (so every answer is recomputed by code),
// checks every ID against the concept brain and the gold lesson, and round-trips the marking.
// Run from backend/: npm run questions:validate [-- --json]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadModules } from './build.js';
import { generateModule, lessonPath, TEMPLATES_DIR } from '../concept-brain/lessons/build-modules.js';
import { splitLesson, stepRows } from '../concept-brain/lessons/lib/parse.js';
import { rebuild, sameQuestion, BANDS } from './lib/engine.js';
import { markAnswer, isListed, LISTED_MISTAKE_NEVER_CLOSE } from '../../frontend/src/pages/learner/player/marking.ts';
import { equal, mark, parseTyped, format, acceptedForms, padDp } from './lib/answers.js';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const BRAIN = path.join(DIR, '..', 'concept-brain');
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

export function loadBrain() {
  return { nodes: readJson(path.join(BRAIN, 'nodes.json')), edges: readJson(path.join(BRAIN, 'edges.json')) };
}

function ancestors(id, edges) {
  const seen = new Set();
  const stack = [id];
  while (stack.length) {
    const cur = stack.pop();
    for (const e of edges) if (e.to === cur && !seen.has(e.from)) { seen.add(e.from); stack.push(e.from); }
  }
  return seen;
}


// Move the decimal point of a plain number string by k places ("1.728", 3 -> "1728"; "0.144", -1 -> "0.0144").
function shiftPoint(str, k) {
  const m = /^(-?)(\d+)(?:\.(\d+))?$/.exec(str);
  if (!m) return null;
  const [, sign, whole, frac = ''] = m;
  const digits = whole + frac;
  const at = whole.length + k;
  let out;
  if (at <= 0) out = '0.' + '0'.repeat(-at) + digits;
  else if (at >= digits.length) out = digits + '0'.repeat(at - digits.length);
  else out = digits.slice(0, at) + '.' + digits.slice(at);
  out = out.replace(/^0+(?=\d)/, '').replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
  return out === '0' || out === '' ? null : sign + out;
}

/** The listed wrong answers the player's marker would call "So close!". There must be none. */
export function listedCalledClose(part) {
  if (!LISTED_MISTAKE_NEVER_CLOSE) return [];
  const distractors = part.distractors.filter((d) => typeof d.display === 'string').map((d) => ({ value: d.display }));
  const target = { answer: part.answer.display, accepted: [], form: part.form || undefined, round: part.round, exact: part.exact, distractors };
  if (typeof target.answer !== 'string') return [];
  return distractors.map((d) => d.value).filter((v) => markAnswer(v, target).close);
}

// Predictable-slip safeguard: for a typed decimal answer, the same digits with the point one, two or
// three places out must be caught by the player's shared marker ("Check where the decimal point goes"),
// and so must the opposite sign. A listed wrong answer comes first: it must not be called close.
// Runs the real marker, so a change there that breaks this fails the validator.
export function slipCoverage(display, form, distractors = []) {
  const missed = [];
  if (!/^-?\d+\.\d+$/.test(display)) return missed; // plain decimals only (not recurring 0.(3))
  const target = { answer: display, accepted: [], form: form || undefined, distractors };
  const tries = [];
  for (const k of [-3, -2, -1, 1, 2, 3]) { const v = shiftPoint(display, k); if (v && v !== display) tries.push(['point', v]); }
  if (!display.startsWith('-')) tries.push(['sign', '-' + display]);
  for (const [kind, typed] of tries) {
    const r = markAnswer(typed, target);
    if (LISTED_MISTAKE_NEVER_CLOSE && isListed(typed, target)) continue;
    if (r.status !== 'wrong' || !r.close || r.close.slip !== kind) missed.push(`${typed} (${kind})`);
  }
  return missed;
}

export function validatePool(pool, mod, brain, goldText) {
  const errors = [], warnings = [];
  const err = (code, msg) => errors.push({ node: pool.nodeId, code, msg });
  const warn = (code, msg) => warnings.push({ node: pool.nodeId, code, msg });
  const ids = new Set(brain.nodes.map((n) => n.id));
  const node = brain.nodes.find((n) => n.id === pool.nodeId);
  if (!node) { err('node-missing', `${pool.nodeId} not in concept brain`); return { errors, warnings }; }
  if (!node.bands) err('no-bands', 'node has no band targets');

  // pool size and band counts
  const total = pool.questions.length;
  if (total < 12 || total > 15) err('pool-size', `pool has ${total} questions, need 12-15`);
  for (const b of BANDS) {
    const n = pool.questions.filter((q) => q.band === b).length;
    if (node.bands && n !== node.bands[b]) err('band-count', `${b}: ${n} questions, concept brain says ${node.bands[b]}`);
  }

  // mistake map IDs
  const anc = ancestors(pool.nodeId, brain.edges);
  for (const m of pool.mistakes) {
    if (!m.id.startsWith(pool.nodeId + '/m')) err('mistake-id', `${m.id} should start with ${pool.nodeId}/m`);
    if (!pool.steps.includes(m.step)) err('mistake-step', `${m.id} step ${m.step} is not a step of the node`);
    if (!m.reveals?.length) err('mistake-reveals', `${m.id} reveals nothing`);
    for (const r of m.reveals || []) {
      if (!ids.has(r)) err('reveal-id', `${m.id} reveals unknown node ${r}`);
      // A ROOT- stub (a Grade 1-6 root) is always an allowed reveal, as in concept-brain/lessons/validate.js and FORMAT.md.
      else if (r !== pool.nodeId && !r.startsWith('ROOT-') && !anc.has(r)) warn('reveal-not-prereq', `${m.id} reveals ${r}, which is neither this node, a prerequisite, nor a ROOT stub`);
    }
    if (!m.feedback) err('mistake-feedback', `${m.id} has no feedback text`);
  }
  for (const s of pool.steps) {
    if (!ids.has(pool.nodeId)) break;
    if (goldText && !goldText.includes(s)) err('step-not-in-gold', `${s} not found in the gold lesson`);
  }

  let decimalParts = 0;
  const seenId = new Set(), seenPrompt = new Set(), contexts = new Set(), usedMistakes = new Set(), wordings = new Set();
  for (const q of pool.questions) {
    const at = q.id;
    if (seenId.has(q.id)) err('dup-id', `${at} duplicated`);
    seenId.add(q.id);
    if (q.nodeId !== pool.nodeId) err('node-id', `${at} has nodeId ${q.nodeId}`);
    if (!BANDS.includes(q.band)) err('band', `${at} band ${q.band}`);
    const tpl = mod.templates.find((t) => t.id === q.templateId);
    if (!tpl) { err('template-id', `${at} template ${q.templateId} not in module`); continue; }
    if (tpl.band !== q.band) err('template-band', `${at} band differs from its template`);
    if (!q.params || typeof q.params !== 'object') err('params', `${at} has no params`);

    // recompute everything from params
    let again;
    try { again = rebuild(mod, q); } catch (e) { err('rebuild', `${at} cannot be rebuilt: ${e.message}`); continue; }
    if (!sameQuestion(again, q)) err('recompute-mismatch', `${at} stored question differs from the one recomputed from its params`);

    const key = (q.stem || '') + '|' + q.parts.map((p) => p.prompt).join('|');
    if (seenPrompt.has(key)) err('dup-prompt', `${at} repeats an earlier question`);
    seenPrompt.add(key);
    if (q.context) { if (contexts.has(q.context)) err('dup-context', `${at} repeats context "${q.context}"`); contexts.add(q.context); }
    wordings.add(q.wording);
    if (!q.wording) err('wording', `${at} has no wording tag`);
    if (!['plain', 'word'].includes(q.kind)) err('kind', `${at} kind ${q.kind}`);

    let marks = 0;
    for (const p of q.parts) {
      if (/undefined|NaN|\[object/.test((q.stem || '') + p.prompt)) err('prompt-text', `${at} prompt has broken text`);
      if (!equal(p.answer.value, again.parts[q.parts.indexOf(p)].answer.value)) err('answer', `${at} answer wrong`);
      if (p.answer.display !== padDp(format(p.answer.value, { style: p.form === 'improper' ? 'fraction' : mod.displayStyle }), p.dp)) err('display', `${at} display differs from the value`);
      // accepted forms must all read back to the answer, and the answer must mark correct
      const forms = acceptedForms(p.answer.value);
      if (JSON.stringify(forms) !== JSON.stringify(p.accepted)) err('accepted', `${at} accepted forms differ from the recomputed ones`);
      const flat = p.answer.value.t === 'list' ? p.answer.value.items.map((it, i) => forms[i].map((f) => [f, it])) .flat() : forms.map((f) => [f, p.answer.value]);
      for (const [f, target] of flat) {
        const back = parseTyped(f, target.t);
        if (!back || !equal(back, target)) err('accepted-form', `${at} accepted form "${f}" does not read back to the answer`);
      }
      const m0 = mark(p.answer.value, p.answer.value.t === 'list' ? p.answer.value.items.map((x) => format(x, { style: mod.displayStyle })) : p.answer.display, p.distractors, { form: p.form });
      if (m0.verdict !== 'correct') err('mark-correct', `${at} the answer "${p.answer.display}" does not mark correct (${m0.verdict})`);
      if (typeof p.answer.display === 'string') {
        const missed = slipCoverage(p.answer.display, p.form, p.distractors.map((d) => ({ value: String(d.display) })));
        if (missed.length) err('slip-uncovered', `${at} answer ${p.answer.display}: the marker does not catch ${missed.join(', ')}`);
        const called = listedCalledClose(p);
        if (called.length) err('listed-close', `${at} listed mistakes ${called.join(', ')} are called close`);
        if (/\./.test(p.answer.display)) decimalParts += 1;
      }
      if (p.distractors.length < 2) err('distractors', `${at} has fewer than 2 distractors`);
      const shown = new Set();
      for (const d of p.distractors) {
        const k = JSON.stringify(d.value);
        if (shown.has(k)) err('dup-distractor', `${at} duplicate distractor ${d.display}`);
        shown.add(k);
        if (equal(d.value, p.answer.value)) err('distractor-is-answer', `${at} distractor ${d.display} equals the answer`);
        const mm = pool.mistakes.find((m) => m.id === d.mistakeId);
        if (!mm) { err('distractor-mistake', `${at} distractor points to unknown mistake ${d.mistakeId}`); continue; }
        usedMistakes.add(d.mistakeId);
        if (JSON.stringify(d.reveals) !== JSON.stringify(mm.reveals)) err('distractor-reveals', `${at} distractor reveals differ from mistake map`);
        for (const r of d.reveals) if (!ids.has(r)) err('reveal-id', `${at} unknown node ${r}`);
        if (!pool.steps.includes(d.failingStep)) err('distractor-step', `${at} unknown step ${d.failingStep}`);
        // round trip: typing the distractor must be recognised as that mistake
        const mt = mark(p.answer.value, d.value.t === 'list' ? d.value.items.map((x) => format(x, { style: mod.displayStyle })) : d.display, p.distractors, { form: p.form });
        if (mt.verdict !== 'wrong' || mt.mistakeId !== d.mistakeId) err('mark-distractor', `${at} typing ${d.display} gives ${mt.verdict}/${mt.mistakeId}, expected wrong/${d.mistakeId}`);
      }
      if (q.band === 'exam') {
        if (!Number.isInteger(p.marks) || p.marks < 1) err('exam-marks', `${at} exam part has no marks`);
      }
      marks += p.marks || 0;
    }
    if (q.band === 'exam' && q.marksTotal !== marks) err('marks-total', `${at} marksTotal ${q.marksTotal} != ${marks}`);
  }
  // A node with decimal answers should say, in its own mistake list, what a decimal-point slip looks like.
  if (decimalParts > 0 && !pool.mistakes.some((m) => /decimal|point|place/i.test(m.did || ''))) {
    warn('no-point-mistake', `${decimalParts} parts have decimal answers but no mistake in the map names a decimal-point or place-value slip`);
  }
  if (wordings.size < 3) err('wording-variety', `only ${wordings.size} instruction wordings in the pool, need at least 3`);
  for (const m of pool.mistakes) if (!usedMistakes.has(m.id)) warn('mistake-unused', `${m.id} is not used by any question`);
  const exam = pool.questions.filter((q) => q.band === 'exam');
  if (exam.length && !exam.some((q) => q.parts.length > 1)) warn('no-multipart-exam', 'no multi-part exam question');
  return { errors, warnings };
}

// Pending module (generated from a lesson, no templates yet): no pool; check it against the lesson and the brain.
export function validatePending(mod, brain) {
  const errors = [];
  const err = (code, msg) => errors.push({ node: mod.nodeId, code, msg });
  const ids = new Set(brain.nodes.map((n) => n.id));
  if (!ids.has(mod.nodeId)) err('node-missing', `${mod.nodeId} not in concept brain`);
  const lf = lessonPath(mod.nodeId);
  if (!fs.existsSync(lf)) err('no-lesson', `pending module has no lesson file ${path.relative(BRAIN, lf)}`);
  else {
    const sec = splitLesson(fs.readFileSync(lf, 'utf8')).sections.find((s) => s.name === 'Step boxes');
    const lessonSteps = sec ? stepRows(sec).map((r) => r.id) : [];
    if (JSON.stringify(lessonSteps) !== JSON.stringify(mod.steps)) err('steps-mismatch', `module steps [${mod.steps}] differ from the lesson step table [${lessonSteps}]`);
  }
  for (const m of Object.values(mod.mistakes || {})) {
    if (!mod.steps.includes(m.step)) err('mistake-step', `${m.id} step ${m.step} is not a step of the node`);
    for (const r of m.reveals || []) if (!ids.has(r)) err('reveal-id', `${m.id} reveals unknown node ${r}`);
    if (!m.feedback) err('mistake-feedback', `${m.id} has no feedback text`);
  }
  if (fs.existsSync(lf)) {
    const file = path.join(TEMPLATES_DIR, `${mod.nodeId}.js`);
    let want = null;
    try { want = generateModule(mod.nodeId); } catch (e) { err('generate', e.message); }
    if (want !== null && (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== want)) err('module-stale', 'module differs from what build-modules.js generates, run npm run lessons:modules');
  }
  return { errors, warnings: [] };
}

export async function validateAll() {
  const brain = loadBrain();
  const mods = await loadModules();
  const all = { errors: [], warnings: [], nodes: [], pending: [], questions: 0 };
  const gold = path.join(BRAIN, 'gold-lessons');
  for (const mod of mods) {
    if (mod.pending) {
      const r = validatePending(mod, brain);
      all.errors.push(...r.errors); all.warnings.push(...r.warnings);
      all.pending.push(mod.nodeId);
      continue;
    }
    const file = path.join(DIR, 'pools', `${mod.nodeId}.json`);
    if (!fs.existsSync(file)) { all.errors.push({ node: mod.nodeId, code: 'no-pool', msg: 'pool file missing, run questions:build' }); continue; }
    const pool = readJson(file);
    const goldFile = path.join(gold, `${mod.nodeId}.md`);
    const r = validatePool(pool, mod, brain, fs.existsSync(goldFile) ? fs.readFileSync(goldFile, 'utf8') : null);
    all.errors.push(...r.errors); all.warnings.push(...r.warnings);
    all.nodes.push(mod.nodeId); all.questions += pool.questions.length;
  }
  // every pool file must have a module
  for (const f of fs.readdirSync(path.join(DIR, 'pools'))) {
    const id = f.replace(/\.json$/, '');
    if (f.endsWith('.json') && !mods.some((m) => m.nodeId === id)) all.errors.push({ node: id, code: 'orphan-pool', msg: 'pool file without a template module' });
  }
  all.ok = all.errors.length === 0;
  return all;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = await validateAll();
  if (process.argv.includes('--json')) console.log(JSON.stringify(r, null, 2));
  else {
    for (const e of r.errors) console.log(`ERROR ${e.node} [${e.code}] ${e.msg}`);
    for (const w of r.warnings) console.log(`warn  ${w.node} [${w.code}] ${w.msg}`);
    console.log(`${r.ok ? 'OK' : 'FAILED'}: ${r.nodes.length} nodes, ${r.questions} questions, ${r.pending.length} pending modules, ${r.errors.length} errors, ${r.warnings.length} warnings`);
  }
  process.exit(r.ok ? 0 : 1);
}
