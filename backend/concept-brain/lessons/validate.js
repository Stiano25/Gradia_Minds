// Lesson validator.
//   node concept-brain/lessons/validate.js [--json]
// Checks lessons/<NODE>.md against FORMAT.md (everything a script can check). Exit 1 when there is an ERROR.
// The six gold lessons live in ../gold-lessons/ and are not checked here.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkLine } from './lib/sums.js';
import {
  LESSONS_DIR, loadBrain, lessonFiles, splitLesson, sectionText, stepRows, mistakeRows, sumsLines,
  revealTokens, looksLikeId,
} from './lib/parse.js';

const HERE = fileURLToPath(import.meta.url);

const REQUIRED = [
  'Step boxes', 'I do', 'You do (check) — typed', 'We do', 'You do — rounds of 5 (illustration)',
  'Re-teach', 'Mistake map', 'Wording variations', 'Contexts',
];
const OPTIONAL_BEFORE_SUMS = 'Word-question marks';
const SUMS = 'Checked sums';
const OPTIONAL_LAST = 'For the generator';
const ORDER = [...REQUIRED, OPTIONAL_BEFORE_SUMS, SUMS, OPTIONAL_LAST];
const FORBIDDEN = /\b(claude|anthropic|vibe|kai|remy)\b/i;

function ancestors(id, edges) {
  const seen = new Set();
  const stack = [id];
  while (stack.length) {
    const cur = stack.pop();
    for (const e of edges) if (e.to === cur && !seen.has(e.from)) { seen.add(e.from); stack.push(e.from); }
  }
  return seen;
}

export function validateLesson(text, nodeId, brain) {
  const errors = [];
  const warnings = [];
  const err = (code, msg) => errors.push({ node: nodeId, code, msg });
  const warn = (code, msg) => warnings.push({ node: nodeId, code, msg });
  const ids = new Map(brain.nodes.map((n) => [n.id, n]));
  const node = ids.get(nodeId);
  if (!node) { err('node-missing', `${nodeId} is not in nodes.json`); return { errors, warnings }; }

  // forbidden words
  text.split(/\r?\n/).forEach((l, i) => {
    const m = FORBIDDEN.exec(l);
    if (m) err('forbidden-word', `line ${i + 1}: forbidden word "${m[0]}"`);
  });

  const { header, sections } = splitLesson(text);

  // ---- header --------------------------------------------------------------
  const hLines = header.filter((l) => l.text.trim());
  const title = hLines[0] && /^#\s+(\S+)\s+·\s+(.+?)\s*$/.exec(hLines[0].text);
  if (!title) err('header', 'first line must be "# NODE-ID · Node name"');
  else {
    if (title[1] !== nodeId) err('header-id', `header names ${title[1]}, expected ${nodeId}`);
    if (title[2] !== node.name) err('header-name', `header name "${title[2]}" differs from nodes.json "${node.name}"`);
  }
  const fam = hLines.find((l) => l.text.startsWith('Family:'));
  if (!fam) err('header-family', 'missing the "Family: ..." line');
  else {
    const f = fam.text;
    const lv = /Level\s+(\d+\.\d+|R\.\d+)/.exec(f);
    if (!lv) warn('header-level', 'no "Level x.yy" in the Family line');
    else {
      // lessons write 7.03, nodes.json stores 7.3: compare grade and order as numbers
      const norm = (x) => x.split('.').map((p2) => (/^\d+$/.test(p2) ? String(Number(p2)) : p2)).join('.');
      if (norm(lv[1]) !== norm(node.level)) err('header-level', `Level ${lv[1]} differs from nodes.json ${node.level}`);
    }
    const bd = /Bands\s+(\d+)\/(\d+)\/(\d+)/.exec(f);
    if (!bd) warn('header-bands', 'no "Bands a/b/c" in the Family line');
    else if (node.bands && (+bd[1] !== node.bands.easy || +bd[2] !== node.bands.standard || +bd[3] !== node.bands.exam)) {
      err('header-bands', `Bands ${bd[1]}/${bd[2]}/${bd[3]} differ from nodes.json ${node.bands.easy}/${node.bands.standard}/${node.bands.exam}`);
    }
    const src = /(KICD-checked|Innodems-unchecked)/.exec(f);
    if (!src) warn('header-source', 'no KICD-checked / Innodems-unchecked tag');
    else if ((src[1] === 'KICD-checked') !== (node.sourceCheck === 'kicd')) err('header-source', `${src[1]} contradicts nodes.json sourceCheck "${node.sourceCheck}"`);
    if (!/Status:/.test(f)) warn('header-status', 'no "Status:" tag in the Family line');
    const hp = /Hard prerequisites:\s*(.*?)(?:\s+·\s+Bands|$)/.exec(f);
    if (hp) {
      const hard = new Set(brain.edges.filter((e) => e.to === nodeId && e.type === 'hard').map((e) => e.from));
      for (const id of hp[1].match(/\b(?:[A-Z]+-(?:\d\.\d{2}|R\.\d{2})|ROOT-[a-z0-9-]+)/g) || []) {
        if (!ids.has(id)) err('header-prereq', `hard prerequisite ${id} is not in nodes.json`);
        else if (!hard.has(id)) warn('header-prereq', `${id} is not a hard prerequisite of ${nodeId} in edges.json`);
      }
    } else warn('header-prereq', 'no "Hard prerequisites:" in the Family line');
  }
  if (!hLines.some((l) => l.text.startsWith('**Why this node:**'))) err('header-why', 'missing the "**Why this node:**" line');

  // ---- sections ------------------------------------------------------------
  const sec = new Map();
  let lastIdx = -1;
  for (const s of sections) {
    const idx = ORDER.indexOf(s.name);
    if (idx < 0) { warn('section-unknown', `line ${s.no}: unknown section "${s.name}"`); continue; }
    if (sec.has(s.name)) { err('section-duplicate', `section "${s.name}" appears twice`); continue; }
    if (idx < lastIdx) err('section-order', `line ${s.no}: "${s.name}" is out of order`);
    lastIdx = Math.max(lastIdx, idx);
    sec.set(s.name, s);
  }
  for (const name of [...REQUIRED, SUMS]) {
    if (!sec.has(name)) err('section-missing', `missing section "## ${name}"`);
    else if (!sectionText(sec.get(name)).trim()) err('section-empty', `section "${name}" is empty`);
  }

  // ---- step boxes ----------------------------------------------------------
  let steps = [];
  if (sec.has('Step boxes')) {
    const rows = stepRows(sec.get('Step boxes'));
    steps = rows.map((r) => r.id);
    if (rows.length < 3 || rows.length > 5) err('step-count', `${rows.length} steps, need 3 to 5`);
    rows.forEach((r, i) => {
      if (r.id !== `${nodeId}/s${i + 1}`) err('step-id', `line ${r.no}: step id "${r.id}", expected ${nodeId}/s${i + 1}`);
      if (!r.text.trim()) err('step-text', `line ${r.no}: ${r.id} has no step text`);
      const sd = r.stepDown;
      const stay = /^stay \(([^)]+)\)$/.exec(sd);
      if (stay) { if (stay[1] !== nodeId) err('step-down', `line ${r.no}: "${sd}" must stay on ${nodeId}`); }
      else if (!ids.has(sd)) err('step-down', `line ${r.no}: step-down "${sd}" is not a node id or "stay (${nodeId})"`);
    });
  }

  // ---- I do ----------------------------------------------------------------
  if (sec.has('I do')) {
    const body = sectionText(sec.get('I do'));
    const a = body.search(/\*\*Example A/);
    const b = body.search(/\*\*Example B/);
    if (a < 0) err('i-do-a', 'I do has no "**Example A"');
    if (b < 0) err('i-do-b', 'I do has no "**Example B"');
    if (a >= 0) {
      const seg = b > a ? body.slice(a, b) : body.slice(a);
      if (!/~~[^~]+~~/.test(seg)) err('i-do-crossed', 'Example A has no crossed-out ~~wrong working~~');
    }
  }

  // ---- check question ------------------------------------------------------
  if (sec.has('You do (check) — typed') && !/Answer:\s*\S+/.test(sectionText(sec.get('You do (check) — typed')))) {
    err('check-answer', 'the check section has no "Answer: ..." line');
  }

  // ---- we do / rounds / re-teach ------------------------------------------
  if (sec.has('We do')) {
    const n = sec.get('We do').lines.filter((l) => /^\d+\.\s/.test(l.text)).length;
    if (n < 2 || n > 3) err('we-do-count', `We do has ${n} numbered questions, need 2 or 3`);
  }
  const roundsName = 'You do — rounds of 5 (illustration)';
  if (sec.has(roundsName)) {
    const ls = sec.get(roundsName).lines.map((l) => l.text);
    for (const k of ['Easy', 'Standard']) if (!ls.some((l) => l.startsWith(`- ${k}:`))) err('rounds-missing', `rounds section has no "- ${k}:" line`);
    const ex = ls.find((l) => l.startsWith('- Exam-style:'));
    if (!ex) err('rounds-missing', 'rounds section has no "- Exam-style:" line');
    else {
      const m = /\[\d+ marks?\]/.exec(ex);
      if (!m) err('exam-marks', 'exam-style line has no marks tag like [3 marks]');
      const after = m ? ex.slice(m.index + m[0].length) : ex;
      if (!/\([^()]+\)/.test(after) && !/answer/i.test(ex)) err('exam-answer', 'exam-style line gives no answer (put it in brackets after the marks tag)');
    }
  }
  if (sec.has('Re-teach')) {
    const n = sec.get('Re-teach').lines.filter((l) => /^- /.test(l.text)).length;
    if (n < 2 || n > 3) err('reteach-count', `Re-teach has ${n} options, need 2 or 3`);
  }

  // ---- mistake map ---------------------------------------------------------
  if (sec.has('Mistake map')) {
    const rows = mistakeRows(nodeId, sec.get('Mistake map'));
    if (rows.length < 4 || rows.length > 7) err('mistake-count', `${rows.length} mistakes, need 4 to 7`);
    const anc = ancestors(nodeId, brain.edges);
    rows.forEach((r, i) => {
      const at = `line ${r.no}`;
      if (r.cols !== 6) err('mistake-columns', `${at}: ${r.cols} columns, need 6 (ID, wrong, did, step, reveals, feedback)`);
      if (r.id !== `${nodeId}/m${i + 1}`) err('mistake-id', `${at}: mistake id "${r.id}", expected ${nodeId}/m${i + 1}`);
      if (!steps.includes(r.step)) err('mistake-step', `${at}: failing step "${r.step}" is not a step of this lesson`);
      if (!r.feedback) err('mistake-feedback', `${at}: ${r.id} has no feedback`);
      const toks = revealTokens(r.revealCell);
      if (!toks.length) err('mistake-reveals', `${at}: ${r.id} reveals nothing`);
      for (const t of toks) {
        if (!looksLikeId(t) || !ids.has(t)) err('reveal-id', `${at}: ${r.id} reveals unknown node "${t}"`);
        else if (t !== nodeId && !t.startsWith('ROOT-') && ids.get(t).kind !== 'root' && !anc.has(t)) {
          warn('reveal-not-prereq', `${at}: ${r.id} reveals ${t}, which is neither this node, a prerequisite, nor a ROOT stub`);
        }
      }
    });
  }

  // ---- checked sums --------------------------------------------------------
  if (sec.has(SUMS)) {
    const lines = sumsLines(sec.get(SUMS));
    const real = lines.filter((l) => l.text.trim() && !l.text.trim().startsWith('#'));
    if (!lines.length && !/```sums/.test(sectionText(sec.get(SUMS)))) err('sums-block', 'no ```sums block in Checked sums');
    else if (real.length < 8) err('sums-count', `${real.length} checked lines, need at least 8`);
    for (const l of real) {
      const r = checkLine(l.text);
      if (!r.ok) err('sum-fail', `line ${l.no}: "${l.text.trim()}" fails: ${r.msg}`);
    }
  }
  return { errors, warnings };
}

export function validateAll() {
  const brain = loadBrain();
  const all = { errors: [], warnings: [], lessons: [] };
  for (const f of lessonFiles()) {
    const id = f.replace(/\.md$/, '');
    all.lessons.push(id);
    const r = validateLesson(fs.readFileSync(path.join(LESSONS_DIR, f), 'utf8'), id, brain);
    all.errors.push(...r.errors);
    all.warnings.push(...r.warnings);
  }
  all.ok = all.errors.length === 0;
  return all;
}

if (process.argv[1] && path.resolve(process.argv[1]) === HERE) {
  const r = validateAll();
  if (process.argv.includes('--json')) console.log(JSON.stringify(r, null, 2));
  else {
    for (const e of r.errors) console.log(`ERROR ${e.node} [${e.code}] ${e.msg}`);
    for (const w of r.warnings) console.log(`warn  ${w.node} [${w.code}] ${w.msg}`);
    console.log(`${r.ok ? 'OK' : 'FAILED'}: ${r.lessons.length} lessons, ${r.errors.length} errors, ${r.warnings.length} warnings`);
  }
  process.exit(r.ok ? 0 : 1);
}
