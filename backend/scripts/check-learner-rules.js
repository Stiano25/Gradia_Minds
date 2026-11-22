/**
 * Automated rule check for Grade 1-3 learner activity content.
 * Run: cd backend && npm run check:learner-rules   (exit 0 = no violations, exit 1 = violations remain)
 *
 * Rules come from decisions/DECISIONS.md (22 Nov 2026: Kai speech bubbles up to 5 words in Grade 1, up to 8 in Grades 2-3)
 * and docs/ui-developer-brief-vibe-lessons.md section 1 (rules 1-8) and A.4 (56 px targets, no Next button in play).
 *
 * Checks
 *   1 word-cap-generated   Show me narration, why prompts, reasons and explanations built by the engine for every step
 *                          (Grade 1 = 5 words, Grades 2-3 = 8 words; reasons and explanations 8 words)
 *   2 word-cap-source      string literals / template literals / JSX text in the learner frontend sources over the cap
 *   3 banned-wording       banned phrases, lane labels as visible text, two-direction lines
 *   4 small-target         button-like elements sized below 56 px by their class string (SVG hit areas cannot be seen statically)
 *   5 structure            Grade 1 play branch has no SunButton/Next/Done/ModePill; PlayShell close button is at least 56 px
 *   6 ai-generator-caps    story-sentence, quiz-stem, explanation and hint caps in the AI generators
 *
 * How to add an allowlist entry: edit backend/scripts/learner-rules-allowlist.json and add to "entries":
 *   { "rule": "word-cap-source", "where": "frontend/src/engine/tools/Foo.tsx", "contains": "part of the text", "reason": "why this is fine" }
 *   - "rule"     one of the rule names above
 *   - "where"    the file path (relative to the repo root, forward slashes) or "step:1W4" for generated content
 *   - "contains" optional: only violations whose text contains this string are allowed (leave out to allow the whole file/step for that rule)
 *   - "reason"   required: say why the exception is intended. Entries without a reason are ignored.
 * Line numbers are not used for matching so entries survive edits.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const BACKEND = path.resolve(HERE, '..');
const ROOT = path.resolve(BACKEND, '..');
const FE = path.join(ROOT, 'frontend', 'src');
const ALLOWLIST_FILE = path.join(HERE, 'learner-rules-allowlist.json');

export const MIN_TARGET_PX = 56;
export const CAP_GRADE_1 = 5;
export const CAP_GRADE_2_3 = 8;
export const CAP_REASON = 8;

// ---- pure helpers (tested in test/learner-rules.test.js) ---------------------------------------------------------------

export const wordCount = (s) => String(s ?? '').trim().split(/\s+/).filter(Boolean).length;

/** Word cap for a skill-map step: Grade 1 (ids starting with 1) is 5 words, Grades 2-3 are 8. */
export const capForStep = (step) => (String(step?.id ?? '')[0] === '1' ? CAP_GRADE_1 : CAP_GRADE_2_3);

/** Word cap for a frontend source file (path relative to frontend/src): 5 where Grade 1 can see it, else 8. */
export const sourceCapFor = (rel) => {
  const p = String(rel).replace(/\\/g, '/');
  if (/^engine\/packs\/maths\/(fractions|groups)\//.test(p)) return CAP_GRADE_2_3;
  if (/^engine\/(ways|templates|core|methods|components)\//.test(p)) return CAP_GRADE_1;
  if (/\/(numberSense|placeValue)\//.test(`/${p}`)) return CAP_GRADE_1;
  if (/^engine\/packs\/maths\/[^/]+$/.test(p)) return CAP_GRADE_1;
  return CAP_GRADE_2_3;
};

const TW_WORDS = new Set([
  'flex', 'grid', 'block', 'inline', 'hidden', 'relative', 'absolute', 'fixed', 'sticky', 'static', 'truncate', 'underline', 'italic',
  'uppercase', 'lowercase', 'capitalize', 'rounded', 'border', 'shadow', 'transition', 'transform', 'grow', 'shrink', 'visible',
  'invisible', 'outline', 'ring', 'blur', 'filter', 'table', 'contents', 'isolate', 'antialiased', 'resize', 'container', 'inset'
]);

/** True when a string looks like text a child (or the Kai bubble) shows: starts with a letter, 2+ real words, not code or classes. */
export const looksLikeChildText = (text) => {
  const s = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!/^[A-Za-z]/.test(s) || !s.includes(' ')) return false;
  if (/[{}<>;=\\]|:\/\/|\/|\$\{/.test(s)) return false;
  const toks = s.split(' ');
  let wordy = 0;
  let bad = 0;
  let tw = 0;
  for (const t of toks) {
    const core = t.replace(/^[("“'‘]+|[.,!?:;…"”')’]+$/g, '');
    if (core === '' || /^[\d+\-−×÷=<>?%.,§]+$/.test(core)) continue; // numerals, signs, placeholders
    if (/^[A-Za-z][A-Za-z'’]*$/.test(core)) {
      wordy++;
      if (TW_WORDS.has(core.toLowerCase())) tw++;
    } else bad++;
  }
  if (wordy < 2) return false;
  if (bad / toks.length >= 0.4) return false; // class names, identifiers, paths
  if (tw / toks.length >= 0.5) return false; // plain tailwind words
  return true;
};

export const BANNED_PHRASES = [
  ['Well done', /\bwell done\b/i],
  ['Your turn', /\byour turn\b/i],
  ['Now you try', /\bnow you try\b/i],
  ['Next one', /\bnext one\b/i],
  ['Do it on your own', /\bdo it on your own\b/i],
  ['Let us', /\blet us\b/i],
  ['Press Show me', /\bpress show me\b/i]
];
export const findBanned = (text) => BANNED_PHRASES.filter(([, re]) => re.test(String(text))).map(([name]) => name);
/** The two lane labels are banned when they are the whole visible text. */
export const isLaneLabel = (text) => /^(smallest to biggest|biggest to smallest)[.!?]?$/i.test(String(text).replace(/\s+/g, ' ').trim());
const DIRECTION_PAIRS = [['up', 'down'], ['left', 'right'], ['forward', 'backward'], ['more', 'less']];
/** A short line that names both directions of a pair and says "is"/"are" teaches two things at once. */
export const twoDirection = (text) => {
  const s = String(text);
  if (wordCount(s) >= 14 || !/\b(is|are)\b/i.test(s)) return null;
  const pair = DIRECTION_PAIRS.find(([a, b]) => new RegExp(`\\b${a}\\b`, 'i').test(s) && new RegExp(`\\b${b}\\b`, 'i').test(s));
  return pair ? pair.join(' and ') : null;
};

const px = (n) => n * 4; // tailwind spacing scale: 1 unit = 4 px
/** Effective { h, w } in px that a class string asks for (null when it names none, or only calc()/percent sizes). */
export const classSize = (classStr) => {
  const axes = { h: null, w: null };
  const bump = (axis, v) => { axes[axis] = axes[axis] === null ? v : Math.max(axes[axis], v); };
  for (const raw of String(classStr).split(/\s+/)) {
    const tok = raw.slice(raw.lastIndexOf(':') + 1);
    let m = /^(?:min-)?([hw])-(\d+(?:\.\d+)?)$/.exec(tok);
    if (m) { bump(m[1], px(Number(m[2]))); continue; }
    m = /^(?:min-)?([hw])-\[(\d+(?:\.\d+)?)px\]$/.exec(tok);
    if (m) { bump(m[1], Number(m[2])); continue; }
    m = /^size-(\d+(?:\.\d+)?)$/.exec(tok);
    if (m) { bump('h', px(Number(m[1]))); bump('w', px(Number(m[1]))); }
  }
  return axes;
};
/** Class tokens that make a clickable element smaller than 56 px (h/w/min-h/min-w 9 to 13, or an arbitrary px value under 56). */
export const smallTargetClasses = (classStr) => {
  const size = classSize(classStr);
  const out = [];
  for (const raw of String(classStr).split(/\s+/)) {
    const tok = raw.slice(raw.lastIndexOf(':') + 1);
    const m = /^(?:min-)?([hw])-(\d+(?:\.\d+)?)$/.exec(tok);
    const a = /^(?:min-)?([hw])-\[(\d+(?:\.\d+)?)px\]$/.exec(tok);
    let axis = null;
    if (m && Number(m[2]) >= 9 && Number(m[2]) <= 13) axis = m[1];
    else if (a && Number(a[2]) < MIN_TARGET_PX) axis = a[1];
    if (axis && size[axis] !== null && size[axis] < MIN_TARGET_PX) out.push(raw);
  }
  return out;
};

// ---- source scanner ---------------------------------------------------------------------------------------------------

const unesc = (ch) => (ch === 'n' || ch === 't' || ch === 'r' ? ' ' : ch ?? '');
const REGEX_PREV = '(,=:[!&|?{};';

/**
 * Walks TS/TSX source once. Returns { masked, strings, lineOf }: masked is the source with comments and string contents blanked
 * (same length, so indexes line up); strings are every string and template literal { text, start, line, kind, before }.
 */
export const scan = (source) => {
  const src = String(source).replace(/\r\n/g, '\n');
  const n = src.length;
  const m = src.split('');
  const strings = [];
  const starts = [0];
  for (let k = 0; k < n; k++) if (src[k] === '\n') starts.push(k + 1);
  const lineOf = (idx) => {
    let lo = 0;
    let hi = starts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (starts[mid] <= idx) lo = mid; else hi = mid - 1;
    }
    return lo + 1;
  };
  const blank = (a, b) => { for (let k = a; k < b; k++) if (m[k] !== '\n') m[k] = ' '; };
  const before = (pos) => m.slice(Math.max(0, pos - 90), pos).join('').replace(/\s+/g, ' ');
  let i = 0;
  let prevSig = '';

  function template(open) {
    const ctx = before(open);
    let out = '';
    let j = i;
    let staticStart = j;
    while (j < n && src[j] !== '`') {
      if (src[j] === '\\') { out += unesc(src[j + 1]); j += 2; continue; }
      if (src[j] === '$' && src[j + 1] === '{') {
        blank(staticStart, j);
        out += '§';
        i = j + 2;
        code(true);
        j = i + 1;
        staticStart = j;
        continue;
      }
      out += src[j++];
    }
    blank(staticStart, j);
    strings.push({ text: out, start: open, line: lineOf(open), kind: 'tpl', before: ctx });
    i = j + 1;
  }

  function code(stopAtBrace) {
    let depth = 0;
    while (i < n) {
      const c = src[i];
      const d = src[i + 1];
      if (c === '/' && d === '/') { const e = src.indexOf('\n', i); const end = e < 0 ? n : e; blank(i, end); i = end; continue; }
      if (c === '/' && d === '*') { const e = src.indexOf('*/', i + 2); const end = e < 0 ? n : e + 2; blank(i, end); i = end; continue; }
      if (c === '"' || c === "'") {
        if (c === "'" && /[A-Za-z0-9]/.test(src[i - 1] || '')) { i++; continue; } // an apostrophe inside JSX text
        let j = i + 1;
        let out = '';
        while (j < n && src[j] !== c && src[j] !== '\n') {
          if (src[j] === '\\') { out += unesc(src[j + 1]); j += 2; } else out += src[j++];
        }
        if (src[j] !== c) { i++; continue; } // not closed on this line: a stray quote
        strings.push({ text: out, start: i, line: lineOf(i), kind: 'str', before: before(i) });
        blank(i + 1, j);
        i = j + 1;
        prevSig = c;
        continue;
      }
      if (c === '`') { const open = i; i++; template(open); prevSig = '`'; continue; }
      if (c === '/' && (prevSig === '' || REGEX_PREV.includes(prevSig))) {
        let j = i + 1;
        let inClass = false;
        while (j < n && src[j] !== '\n') {
          if (src[j] === '\\') { j += 2; continue; }
          if (src[j] === '[') inClass = true;
          else if (src[j] === ']') inClass = false;
          else if (src[j] === '/' && !inClass) break;
          j++;
        }
        if (src[j] === '/') { blank(i, j + 1); i = j + 1; while (/[a-z]/.test(src[i] || '')) i++; prevSig = ')'; continue; }
      }
      if (c === '{') depth++;
      else if (c === '}') {
        if (stopAtBrace && depth === 0) return;
        depth--;
      }
      if (!/\s/.test(c)) prevSig = c;
      i++;
    }
  }

  code(false);
  return { masked: m.join(''), strings, lineOf, src };
};

const IGNORE_PROPS = new Set([
  'className', 'class', 'classNames', 'cls', 'id', 'key', 'href', 'src', 'to', 'path', 'd', 'viewBox', 'transform', 'fill', 'stroke', 'style',
  'type', 'role', 'htmlFor', 'name', 'testId', 'xmlns', 'points', 'clipPath', 'filter', 'mask', 'alt', 'tone', 'variant', 'size', 'kind',
  'color', 'bg', 'background', 'fontFamily', 'width', 'height', 'ariaLabel', 'gradientTransform', 'preserveAspectRatio'
]);
const IGNORE_CALL = /(?:console\.\w+|Error|import|require|cn|clsx|twMerge|cva|classNames|matchMedia|querySelector\w*|addEventListener|removeEventListener|getItem|setItem|removeItem|setAttribute|getAttribute|getElementById|fetch|RegExp|Symbol|dispatchEvent|CustomEvent|navigate|assert\w*|describe|test|it|expect|useQuery\w*)\s*\(\s*$/;

const isIgnoredContext = (before) => {
  const prop = /([A-Za-z_$][\w$-]*)\s*=\s*\{?\s*\(?\s*$/.exec(before) || /([A-Za-z_$][\w$]*)\s*:\s*$/.exec(before);
  if (prop && (IGNORE_PROPS.has(prop[1]) || /^(aria-|data-)/.test(prop[1]))) return true;
  if (IGNORE_CALL.test(before)) return true;
  if (/\bfrom\s*$/.test(before) || /\bimport\s*$/.test(before)) return true;
  return false;
};

const JSX_SKIP_CHARS = /[=;()[\]|&\\@#$^]/;
const JSX_SKIP_START = /^(return|const|let|var|function|import|export|if|else|case|type|interface|default|new|await|async|throw)\b/;

/** Child-text candidates in one TS/TSX source: string literals, template literals and JSX text. [{ text, line, kind }] */
export const extractTexts = (source) => {
  const { masked, strings, lineOf } = scan(source);
  const out = [];
  for (const s of strings) {
    if (isIgnoredContext(s.before)) continue;
    if (!looksLikeChildText(s.text)) continue;
    out.push({ text: s.text.replace(/\s+/g, ' ').trim(), line: s.line, kind: s.kind });
  }
  const re = /(?<=[A-Za-z0-9"'`})\]/])>([^<>{}]+)(?=[<{])/g;
  let mm;
  while ((mm = re.exec(masked))) {
    const raw = mm[1];
    const text = raw.replace(/\s+/g, ' ').trim();
    if (!text || JSX_SKIP_CHARS.test(text) || JSX_SKIP_START.test(text) || /^[^A-Za-z]/.test(text)) continue;
    if (!looksLikeChildText(text)) continue;
    const lead = raw.length - raw.trimStart().length;
    out.push({ text, line: lineOf(mm.index + 1 + lead), kind: 'jsx' });
  }
  return out;
};

/** [{ line, text(classes), tag, clickable }] for every class string that holds a small-target token. */
export const smallTargets = (source) => {
  const { masked, strings, lineOf, src } = scan(source);
  const out = [];
  for (const s of strings) {
    const bad = smallTargetClasses(s.text);
    if (!bad.length) continue;
    const lt = masked.lastIndexOf('<', s.start);
    let tag = null;
    if (lt >= 0 && /[A-Za-z]/.test(masked[lt + 1] || '')) {
      let depth = 0;
      let end = -1;
      for (let j = lt + 1; j < masked.length; j++) {
        const ch = masked[j];
        if (ch === '{') depth++;
        else if (ch === '}') depth--;
        else if (ch === '>' && depth <= 0 && masked[j - 1] !== '=') { end = j; break; }
      }
      if (end >= s.start) tag = { name: /^<\s*([A-Za-z][\w.]*)/.exec(masked.slice(lt, lt + 40))?.[1] || '', masked: masked.slice(lt, end + 1), raw: src.slice(lt, end + 1) };
    }
    let clickable = false;
    let label = '';
    if (tag) {
      clickable = /^(button|a|Link|NavLink|Button|summary)$/.test(tag.name) || /Button$/.test(tag.name)
        || /\bon(Click|PointerDown|MouseDown|TouchStart|KeyDown|Tap)\s*=/.test(tag.masked) || /role=["']button["']/.test(tag.raw);
      label = `<${tag.name}>`;
    } else {
      const nm = /([A-Za-z_$][\w$]*)\s*[:=]\s*\(?\s*$/.exec(s.before);
      clickable = !!nm && /btn|button|tap|chip|pill|key|cta|click/i.test(nm[1]);
      label = nm ? nm[1] : '';
    }
    if (clickable) out.push({ line: s.line || lineOf(s.start), text: bad.join(' '), tag: label });
  }
  return out;
};

/** Text of the first `{ ... }` block that follows the match of `startRe` (braces counted on the masked source). */
export const blockAfter = (source, startRe) => {
  const { masked, src } = scan(source);
  const m = startRe.exec(masked);
  if (!m) return null;
  let j = m.index + m[0].length - 1;
  if (masked[j] !== '{') j = masked.indexOf('{', j);
  if (j < 0) return null;
  let depth = 0;
  for (let k = j; k < masked.length; k++) {
    if (masked[k] === '{') depth++;
    else if (masked[k] === '}') { depth--; if (depth === 0) return src.slice(j, k + 1); }
  }
  return null;
};

/** Problems in the Grade 1 play branch of EngineLessonBlock: no SunButton, Next, Done or ModePill. */
export const playBranchProblems = (source) => {
  const block = blockAfter(source, /if\s*\(\s*focus\s*&&\s*\(\s*step\.ball\s*\|\|\s*autoAdvance\s*\)\s*\)\s*\{/);
  if (block === null) return ['Grade 1 play branch not found (expected `if (focus && (step.ball || autoAdvance)) {`)'];
  const out = [];
  if (/\bSunButton\b/.test(block)) out.push('SunButton in the Grade 1 play branch');
  if (/\bModePill\b/.test(block)) out.push('ModePill in the Grade 1 play branch');
  if (/['"`>]\s*(Next|Done)\s*['"`<]/.test(block)) out.push('Next/Done text in the Grade 1 play branch');
  return out;
};

/** Problems with the PlayShell close button in FocusShell: it must be 56 px or more in both directions. */
export const playShellCloseProblems = (source) => {
  const idx = source.search(/export const PlayShell\b/);
  if (idx < 0) return ['PlayShell not found'];
  const rest = source.slice(idx + 10);
  const next = rest.search(/\nexport const /);
  const body = next < 0 ? rest : rest.slice(0, next);
  const at = body.search(/aria-label=["']Close/i);
  if (at < 0) return ['PlayShell close button (aria-label="Close ...") not found'];
  const tagStart = body.lastIndexOf('<', at);
  const tagEnd = body.indexOf('>', at);
  const tag = body.slice(tagStart, tagEnd + 1);
  const cls = /className=(?:"([^"]*)"|\{`([^`]*)`\})/.exec(tag);
  if (!cls) return ['PlayShell close button has no className'];
  const size = classSize(cls[1] ?? cls[2]);
  const out = [];
  if (size.h === null || size.h < MIN_TARGET_PX) out.push(`PlayShell close button height is ${size.h === null ? 'unknown' : `${size.h}px`}, needs ${MIN_TARGET_PX}px`);
  if (size.w === null || size.w < MIN_TARGET_PX) out.push(`PlayShell close button width is ${size.w === null ? 'unknown' : `${size.w}px`}, needs ${MIN_TARGET_PX}px`);
  return out;
};

// ---- allowlist --------------------------------------------------------------------------------------------------------

const loadAllowlist = () => {
  try {
    const raw = JSON.parse(fs.readFileSync(ALLOWLIST_FILE, 'utf8'));
    const entries = Array.isArray(raw) ? raw : raw.entries || [];
    return entries.filter((e) => e && e.rule && e.where && e.reason);
  } catch {
    return [];
  }
};
export const isAllowed = (allow, v) => allow.some((e) => e.rule === v.rule && e.where === v.key && (!e.contains || String(v.text).includes(e.contains)));

// ---- checks -----------------------------------------------------------------------------------------------------------

const rel = (abs) => path.relative(ROOT, abs).replace(/\\/g, '/');
const feRel = (abs) => path.relative(FE, abs).replace(/\\/g, '/');
const SEEDS = [1, 2, 3];

async function checkGenerated() {
  const rule = 'word-cap-generated';
  const violations = [];
  let items = 0;
  let SKILL_STEPS;
  let buildActivity;
  try {
    ({ SKILL_STEPS } = await import('../engine/skillMap/index.js'));
    ({ buildActivity } = await import('../engine/rules/activity.js'));
  } catch (e) {
    return { rule, items: 0, violations: [{ rule, key: 'backend/engine', where: 'backend/engine', text: `could not load the engine: ${e.message}` }] };
  }
  const seen = new Set();
  for (const step of SKILL_STEPS) {
    const cap = capForStep(step);
    const flag = (label, text, limit) => {
      items++;
      const w = wordCount(text);
      if (w <= limit) return;
      const k = `${step.id}|${text}`;
      if (seen.has(k)) return;
      seen.add(k);
      violations.push({ rule, key: `step:${step.id}`, where: `step ${step.id} ${label}`, text: `(${w} words, cap ${limit}) ${text}` });
    };
    const fail = (label, e) => violations.push({ rule, key: `step:${step.id}`, where: `step ${step.id} ${label}`, text: `could not build: ${e.message}` });
    step.stages.forEach((_, stageIndex) => {
      for (const seed of SEEDS) {
        try {
          const act = buildActivity(step, { stageIndex, rounds: [] }, { grade: step.grade, showMe: true, seed });
          for (const it of act.items) {
            if (!it.narration) continue;
            if (it.narration.intro) flag(`show-me intro (stage ${stageIndex})`, it.narration.intro, cap);
            (it.narration.lines || []).forEach((l, k) => flag(`show-me line ${k + 1} (stage ${stageIndex})`, l, cap));
          }
        } catch (e) { fail(`show-me (stage ${stageIndex}, seed ${seed})`, e); break; }
      }
    });
    if (step.why) {
      let last = -1;
      step.stages.forEach((s, i) => { if (s.kind !== 'word') last = i; });
      if (last >= 0) {
        try {
          const act = buildActivity(step, { stageIndex: last, rounds: [{ stageIndex: last, correct: true, hinted: false }] }, { grade: step.grade, seed: 1 });
          const w = act.why;
          if (w) {
            if (w.childPrompt) flag('why prompt', w.childPrompt, cap);
            if (w.explanation) flag('why explanation', w.explanation, CAP_REASON);
            for (const [opt, text] of Object.entries(w.reasons || {})) flag(`why reason "${opt}"`, text, CAP_REASON);
          }
        } catch (e) { fail('why', e); }
      }
    }
  }
  return { rule, items, violations };
}

const walk = (dir, out = []) => {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(e.name) && !/\.(test|spec|stories)\.|\.d\.ts$/.test(e.name)) out.push(p);
  }
  return out;
};

const TEXT_DIRS = ['engine/packs', 'engine/tools', 'engine/templates', 'engine/ways', 'engine/core', 'engine/methods', 'engine/components', 'components/learner'];
const TEXT_FILES = ['pages/learner/LearnPath.tsx'];
const TARGET_DIRS = ['engine/tools', 'engine/templates', 'engine/ways', 'engine/components', 'components/learner'];

const sourceFiles = (dirs, files) => [...dirs.flatMap((d) => walk(path.join(FE, d))), ...files.map((f) => path.join(FE, f)).filter((f) => fs.existsSync(f))];
const readSrc = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');

function checkSources() {
  const capRule = 'word-cap-source';
  const banRule = 'banned-wording';
  const cap = { rule: capRule, items: 0, violations: [] };
  const ban = { rule: banRule, items: 0, violations: [] };
  const seen = new Set();
  for (const file of sourceFiles(TEXT_DIRS, TEXT_FILES)) {
    const fr = feRel(file);
    const key = rel(file);
    const limit = sourceCapFor(fr);
    for (const t of extractTexts(readSrc(file))) {
      const dup = `${key}:${t.line}:${t.text}`;
      if (seen.has(dup)) continue;
      seen.add(dup);
      cap.items++;
      ban.items++;
      const w = wordCount(t.text);
      if (w >= 3 && w > limit) cap.violations.push({ rule: capRule, key, where: `${key}:${t.line}`, text: `(${w} words, cap ${limit}) ${t.text}` });
      for (const name of findBanned(t.text)) ban.violations.push({ rule: banRule, key, where: `${key}:${t.line}`, text: `"${name}": ${t.text}` });
      if (isLaneLabel(t.text)) ban.violations.push({ rule: banRule, key, where: `${key}:${t.line}`, text: `lane label as visible text: ${t.text}` });
      const pair = twoDirection(t.text);
      if (pair) ban.violations.push({ rule: banRule, key, where: `${key}:${t.line}`, text: `two directions (${pair}) in one line: ${t.text}` });
    }
  }
  return [cap, ban];
}

function checkTargets() {
  const rule = 'small-target';
  const violations = [];
  let items = 0;
  for (const file of sourceFiles(TARGET_DIRS, TEXT_FILES)) {
    const key = rel(file);
    const hits = smallTargets(readSrc(file));
    items += hits.length;
    for (const h of hits) violations.push({ rule, key, where: `${key}:${h.line}`, text: `${h.tag} ${h.text} (under ${MIN_TARGET_PX}px)` });
  }
  return { rule, items, violations };
}

function checkStructure() {
  const rule = 'structure';
  const violations = [];
  const lessonFile = path.join(FE, 'engine/components/EngineLessonBlock.tsx');
  const shellFile = path.join(FE, 'components/learner/FocusShell.tsx');
  const push = (file, text) => violations.push({ rule, key: rel(file), where: rel(file), text });
  let items = 0;
  for (const [file, fn] of [[lessonFile, playBranchProblems], [shellFile, playShellCloseProblems]]) {
    items++;
    if (!fs.existsSync(file)) { push(file, 'file not found'); continue; }
    for (const p of fn(readSrc(file))) push(file, p);
  }
  return { rule, items, violations };
}

async function checkAiCaps() {
  const rule = 'ai-generator-caps';
  const violations = [];
  let items = 0;
  const push = (key, text) => violations.push({ rule, key, where: key, text });
  const gradeLimit = (g) => (g === 1 ? CAP_GRADE_1 : CAP_GRADE_2_3);
  // 6a: story sentence cap (stepContent.js): per grade when it has sentenceByGrade, else one constant that must fit Grade 1.
  const scKey = 'backend/engine/content/stepContent.js';
  try {
    const { LIMITS } = await import('../engine/content/stepContent.js');
    for (const g of [1, 2, 3]) {
      items++;
      const cap = LIMITS.sentenceByGrade ? LIMITS.sentenceByGrade[g] : LIMITS.sentence;
      if (!(cap <= gradeLimit(g))) push(scKey, `Grade ${g} story sentence cap is ${cap} words, needs ${gradeLimit(g)} or fewer`);
    }
    items++;
    if (!(LIMITS.storySentences <= 1)) push(scKey, `story sentences per story is ${LIMITS.storySentences}, needs 1`);
  } catch (e) { push(scKey, `could not load: ${e.message}`); }
  // 6b: quiz stem cap per grade (contentFormatter.js)
  const cfKey = 'backend/admin/services/lessonGeneration/contentFormatter.js';
  try {
    const { getComplexityBand } = await import('../admin/services/lessonGeneration/contentFormatter.js');
    for (const g of [1, 2, 3]) {
      items++;
      const band = getComplexityBand(g);
      if (!(band.maxWords <= gradeLimit(g))) push(cfKey, `Grade ${g} quiz stem cap is ${band.maxWords} words (band ${band.key}), needs ${gradeLimit(g)} or fewer`);
    }
  } catch (e) { push(cfKey, `could not load: ${e.message}`); }
  // 6c: shared caps for explanation, hint, wrong-answer note (utils/childWordCaps.js)
  const wcKey = 'backend/utils/childWordCaps.js';
  try {
    const { childWordCaps } = await import('../utils/childWordCaps.js');
    for (const g of [1, 2, 3]) {
      const caps = childWordCaps(g);
      for (const name of ['stem', 'story', 'explanation', 'hint', 'misconception']) {
        items++;
        if (!(caps[name] <= gradeLimit(g))) push(wcKey, `Grade ${g} ${name} cap is ${caps[name]} words, needs ${gradeLimit(g)} or fewer`);
      }
    }
  } catch (e) { push(wcKey, `could not load: ${e.message}`); }
  // 6d: the quiz prompt must take its caps from childWordCaps and must not hard-code a longer explanation/hint/misconception cap
  const pbKey = 'backend/admin/services/lessonGeneration/promptBuilder.js';
  try {
    const text = fs.readFileSync(path.join(BACKEND, 'admin/services/lessonGeneration/promptBuilder.js'), 'utf8');
    items++;
    if (!/childWordCaps\s*\(/.test(text)) push(pbKey, 'the quiz prompt does not use childWordCaps(grade) for its explanation and hint caps');
    const literal = /(explanation|misconception|hint)[^\n]{0,40}?(?:max|at most)\s+(\d+)\s+words|"(explanation|misconception|hint)"\)?\s*\((\d+)\s+words\)/gi;
    for (const m of text.matchAll(literal)) {
      items++;
      const n = Number(m[2] || m[4]);
      if (n > CAP_GRADE_2_3) push(pbKey, `${m[1] || m[3]} cap is hard-coded at ${n} words, needs ${CAP_GRADE_2_3} or fewer`);
    }
  } catch (e) { push(pbKey, `could not read: ${e.message}`); }
  return { rule, items, violations };
}

// ---- main -------------------------------------------------------------------------------------------------------------

const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export async function runAll() {
  const allow = loadAllowlist();
  const results = [await checkGenerated(), ...checkSources(), checkTargets(), checkStructure(), await checkAiCaps()];
  let allowed = 0;
  for (const r of results) {
    const kept = [];
    for (const v of r.violations) { if (isAllowed(allow, v)) allowed++; else kept.push(v); }
    r.violations = kept;
  }
  return { results, allowed };
}

async function main() {
  const { results, allowed } = await runAll();
  const rows = results.flatMap((r) => r.violations);
  if (rows.length) {
    const w1 = Math.max(4, ...rows.map((r) => r.rule.length));
    const w2 = Math.min(70, Math.max(5, ...rows.map((r) => r.where.length)));
    console.log(`${'RULE'.padEnd(w1)} | ${'WHERE'.padEnd(w2)} | OFFENDING TEXT`);
    console.log(`${'-'.repeat(w1)}-+-${'-'.repeat(w2)}-+-${'-'.repeat(40)}`);
    for (const r of rows) console.log(`${r.rule.padEnd(w1)} | ${r.where.padEnd(w2)} | ${clip(r.text, 110)}`);
    console.log('');
  }
  for (const r of results) {
    console.log(r.violations.length ? `FAIL ${String(r.violations.length).padStart(4)}  ${r.rule} (${r.items} items checked)` : `PASS ${String(r.items).padStart(4)} items  ${r.rule}`);
  }
  console.log(`learner-rules: ${rows.length} violation${rows.length === 1 ? '' : 's'}${allowed ? `, ${allowed} allowlisted` : ''}`);
  process.exitCode = rows.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => { console.error(e); process.exitCode = 2; });
}
