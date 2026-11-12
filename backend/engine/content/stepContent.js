// Words for one skill-map step: the prompt we send to the AI, and the validator for what comes back. Pure: no clock, no database, no LLM.
// The AI writes words only. Numbers stay with the engine, so digits are refused everywhere except inside {a}, {b} and {answer}.
import '../skillMap/index.js'; // makes sure the maths pack is registered
import { registry } from '../core/registry.js';

export const PLACEHOLDERS = ['a', 'b', 'answer'];
const LIMITS = { intro: 25, line: 30, sentence: 40, childPrompt: 15, explanation: 40 };

export const hasWordStage = (step) => (step?.stages || []).some((s) => s.kind === 'word');

const wordCount = (s) => String(s).trim().split(/\s+/).filter(Boolean).length;
const isText = (v) => typeof v === 'string' && v.trim().length > 0;

const toolLabel = (cat, stage) => {
  if (stage.kind === 'word') {
    const t = cat.storyTypes.find((x) => x.id === stage.storyType);
    return `a word problem (${t?.label || stage.storyType})`;
  }
  const list = stage.kind === 'method' ? cat.methods : cat.tools;
  const found = list.find((x) => x.id === stage.tool);
  return found?.label || stage.tool;
};

const whyQuestion = (cat, step) => {
  if (!step.why) return null;
  if (step.why.decision) {
    const d = cat.decisions.find((x) => x.id === step.why.decision);
    if (d?.prompt) return d.prompt;
  }
  return step.why.text || null;
};

/** The prompt asking for strict JSON. `exemplars` is an optional block of style examples (text). */
export const buildStepContentPrompt = (step, { exemplars = '' } = {}) => {
  const cat = registry.catalog();
  const tools = step.stages.map((s, i) => `${i + 1}. ${toolLabel(cat, s)}`).join('\n');
  const word = hasWordStage(step);
  const question = whyQuestion(cat, step);
  const shape = [
    '"showMe": { "intro": string (at most 25 words, says what we will learn), "lines": [2 to 4 short spoken lines a teacher says while the engine demonstrates; you may use {a}, {b} and {answer} as placeholders, and no other numbers] }'
  ];
  if (word) {
    shape.push('"stories": [3 to 5 items, each { "setting": string, "names": [exactly 2 first names], "thing": string (a plural noun, an everyday Kenyan object), "sentence": string using {a} and {b} placeholders and no digits }]');
  }
  if (step.why) {
    shape.push('"why": { "childPrompt": string (at most 15 words), "explanation": string (at most 40 words, said after the child has answered) }');
  }
  return [
    'You write short child-friendly teaching words for one maths skill. The maths engine does all numbers and checks; you write words only.',
    '',
    `Skill: ${step.title}`,
    `Grade: ${step.grade}`,
    `Learning outcome: ${step.outcome || step.title}`,
    `Tools the child uses, in order:\n${tools}`,
    question ? `The "why" question the child is asked: ${question}` : 'There is no "why" question for this skill.',
    '',
    'Rules:',
    '- Use Kenyan everyday contexts (market, shamba, matatu, school, home).',
    '- Use simple English for children aged 6 to 9.',
    '- Write no digits anywhere. Numbers may only appear as the placeholders {a}, {b} and {answer}, and only where this brief allows them.',
    '- Do not change the maths and do not invent facts or numbers.',
    exemplars ? `\n${exemplars}\n` : '',
    'Reply with strict JSON only, no code fences, no commentary, in exactly this shape:',
    `{ ${shape.join(',\n  ')} }`
  ].filter((l) => l !== '').join('\n');
};

const parseJson = (raw) => {
  if (raw && typeof raw === 'object') return raw;
  let text = String(raw ?? '').trim();
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) text = fence[1].trim();
  try {
    return JSON.parse(text);
  } catch {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try { return JSON.parse(text.slice(start, end + 1)); } catch { /* fall through */ }
    }
    return null;
  }
};

/** Problems with one string: digits outside the allowed placeholders, and unknown placeholders. */
const textProblems = (label, value, { allowPlaceholders, maxWords }) => {
  const out = [];
  if (!isText(value)) return [`${label} must be a non-empty string`];
  const s = value.trim();
  if (maxWords && wordCount(s) > maxWords) out.push(`${label} has ${wordCount(s)} words (maximum ${maxWords})`);
  const found = [...s.matchAll(/\{([^{}]*)\}/g)].map((m) => m[1]);
  for (const p of found) {
    if (!allowPlaceholders || !PLACEHOLDERS.includes(p)) out.push(`${label} has a placeholder {${p}} that is not allowed`);
  }
  const bare = s.replace(/\{[^{}]*\}/g, ' ');
  if (/[{}]/.test(bare)) out.push(`${label} has a stray brace`);
  if (/\d/.test(bare)) out.push(`${label} contains a digit (numbers belong to the engine)`);
  return out;
};

/** Checks the AI reply for a step. Returns { ok, content, problems }. Content holds only the fields we know, never extra keys. */
export const validateStepContent = (step, raw) => {
  const problems = [];
  const data = parseJson(raw);
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { ok: false, content: null, problems: ['The reply is not a JSON object'] };
  }
  const content = {};

  const sm = data.showMe;
  if (!sm || typeof sm !== 'object') problems.push('showMe is missing');
  else {
    const before = problems.length;
    problems.push(...textProblems('showMe.intro', sm.intro, { allowPlaceholders: true, maxWords: LIMITS.intro }));
    if (!Array.isArray(sm.lines) || sm.lines.length < 2 || sm.lines.length > 4) problems.push('showMe.lines must have 2 to 4 lines');
    else sm.lines.forEach((l, i) => problems.push(...textProblems(`showMe.lines[${i}]`, l, { allowPlaceholders: true, maxWords: LIMITS.line })));
    if (problems.length === before) content.showMe = { intro: sm.intro.trim(), lines: sm.lines.map((l) => l.trim()) };
  }

  if (hasWordStage(step)) {
    const before = problems.length;
    const st = data.stories;
    if (!Array.isArray(st) || st.length < 3 || st.length > 5) problems.push('stories must have 3 to 5 items');
    else {
      st.forEach((s, i) => {
        const at = `stories[${i}]`;
        if (!s || typeof s !== 'object') { problems.push(`${at} must be an object`); return; }
        problems.push(...textProblems(`${at}.setting`, s.setting, { allowPlaceholders: false }));
        problems.push(...textProblems(`${at}.thing`, s.thing, { allowPlaceholders: false }));
        if (!Array.isArray(s.names) || s.names.length !== 2 || !s.names.every(isText)) problems.push(`${at}.names must be 2 non-empty names`);
        else s.names.forEach((n, k) => problems.push(...textProblems(`${at}.names[${k}]`, n, { allowPlaceholders: false })));
        problems.push(...textProblems(`${at}.sentence`, s.sentence, { allowPlaceholders: true, maxWords: LIMITS.sentence }));
        if (isText(s.sentence)) {
          if (!s.sentence.includes('{a}') || !s.sentence.includes('{b}')) problems.push(`${at}.sentence must contain {a} and {b}`);
          if (s.sentence.includes('{answer}')) problems.push(`${at}.sentence must not contain {answer}`);
        }
      });
      if (problems.length === before) {
        content.stories = st.map((s) => ({
          setting: s.setting.trim(), names: s.names.map((n) => n.trim()), thing: s.thing.trim(), sentence: s.sentence.trim()
        }));
      }
    }
  }

  if (step.why) {
    const before = problems.length;
    const w = data.why;
    if (!w || typeof w !== 'object') problems.push('why is missing');
    else {
      problems.push(...textProblems('why.childPrompt', w.childPrompt, { allowPlaceholders: false, maxWords: LIMITS.childPrompt }));
      problems.push(...textProblems('why.explanation', w.explanation, { allowPlaceholders: false, maxWords: LIMITS.explanation }));
      if (problems.length === before) content.why = { childPrompt: w.childPrompt.trim(), explanation: w.explanation.trim() };
    }
  }

  return problems.length ? { ok: false, content: null, problems } : { ok: true, content, problems: [] };
};

/** Fills {a}, {b}, {answer} from `values`. Returns null if any placeholder has no number. */
export const fillPlaceholders = (text, values) => {
  let missing = false;
  const out = String(text).replace(/\{(a|b|answer)\}/g, (_, k) => {
    const v = values?.[k];
    if (!Number.isFinite(v)) { missing = true; return ''; }
    return String(v);
  });
  return missing ? null : out;
};
