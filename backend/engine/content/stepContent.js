// Words for one skill-map step: the prompt we send to the AI, and the validator for what comes back. Pure: no clock, no database, no LLM.
// The AI writes words only. Numbers stay with the engine, so digits are refused everywhere except inside the placeholders ({a}, {b}, {answer}, and per method {big}, {small}, {c}, {step}).
import { SKILL_STEPS } from '../skillMap/index.js';
import '../packs/index.js'; // makes sure the maths pack is registered (the catalog is empty without it)
import { registry } from '../core/registry.js';

export const PLACEHOLDERS = ['a', 'b', 'answer', 'big', 'small', 'c', 'step'];
/** Placeholders every Show me stage and story sentence may use; a method adds more through ROLE_HINTS[id].extra. */
const BASE_PLACEHOLDERS = ['a', 'b', 'answer'];
/** Word limits. Short on purpose: the child is 6 to 9 and is assumed to know nothing yet. */
export const LIMITS = {
  intro: 10, line: 12, sentence: 15, childPrompt: 10, explanation: 20,
  minLines: 2, maxLines: 3, storySentences: 1, explanationSentences: 2
};
/** Filler and praise the validator refuses (case-insensitive). Any exclamation mark is refused too. */
export const BANNED_PHRASES = ['well done', 'great job', 'let us', "let's", 'today we will'];

/** The only first names the AI may use in stories (checked by the validator, case-insensitive). */
export const KENYAN_FIRST_NAMES = [
  'Amina', 'Juma', 'Wanjiru', 'Otieno', 'Achieng', 'Kamau', 'Njeri', 'Kiprop', 'Chebet', 'Mwangi', 'Akinyi', 'Baraka',
  'Zawadi', 'Halima', 'Wafula', 'Nekesa', 'Mutua', 'Hassan', 'Atieno', 'Wekesa', 'Naserian', 'Mwende', 'Kioko', 'Nyambura',
  'Odhiambo', 'Lemayian'
];
const NAME_SET = new Set(KENYAN_FIRST_NAMES.map((n) => n.toLowerCase()));

/** Most stories a step may have; the engine hands out this many name pairs. */
export const MAX_STORIES = 5;

/**
 * Name pairs the AI must use, one per story, decided by the engine from the step's place in the skill map.
 * The list is walked in order (two names per pair), so neighbouring steps never share a name or a pair.
 */
export const expectedNamesFor = (step) => {
  const idx = Math.max(0, SKILL_STEPS.findIndex((s) => s.id === step?.id));
  const n = KENYAN_FIRST_NAMES.length;
  return Array.from({ length: MAX_STORIES }, (_, k) => {
    const g = (idx * MAX_STORIES + k) * 2;
    return [KENYAN_FIRST_NAMES[g % n], KENYAN_FIRST_NAMES[(g + 1) % n]];
  });
};

const STOPWORDS = new Set(['the', 'a', 'an', 'and', 'or', 'then', 'to', 'of', 'in', 'on', 'at', 'it', 'is', 'we', 'you', 'one', 'so', 'for', 'that', 'this', 'with', 'are', 'be', 'by', 'as', 'can', 'will', 'our', 'your', 'if', 'do', 'not']);

/**
 * What {a}, {b} and {answer} mean in a Show me stage, per method id (checked against engine/methods/index.js: which number
 * is the start, what the answer is). The prompt tells the AI these roles; the validator uses two flags:
 *  - aIsStart: {a} is where you start (or the whole), never a count of hops or jumps.
 *  - answerIsCount: {answer} really is a count of hops (only count_up_missing). Everywhere else {answer} is a place you land
 *    or a total, so it must not be used as "{answer} times", "hop {answer}" and so on.
 * Pack tools (kind "pack") get no placeholders in the prompt: the engine picks their numbers on screen.
 */
export const ROLE_HINTS = {
  count_all: { a: 'the first group of things', b: 'the second group of things', answer: 'how many there are altogether', aIsStart: false },
  // count_on: engine/methods/index.js random() gives a = the bigger number, but isValid accepts a and b either way round, so a is NOT guaranteed to be the start. {big} and {small} are filled per item.
  count_on: {
    a: 'one of the two numbers (it can be the bigger or the smaller one, so never call it bigger or smaller)',
    b: 'the other of the two numbers (it can be the bigger or the smaller one, so never call it bigger or smaller)',
    answer: 'the number where you land', aIsStart: false, abUnordered: true, bigIsStart: true,
    extra: { big: 'the bigger of the two numbers: the number you start on', small: 'the smaller of the two numbers: how many hops (counts) you make on' }
  },
  count_back: { a: 'the number you start on', b: 'how many hops you make back', answer: 'the number where you land', aIsStart: true },
  take_away: { a: 'how many there are at the start', b: 'how many you take away', answer: 'how many are left', aIsStart: true },
  make_ten: { a: 'the first number (the one you fill up to ten)', b: 'the second number (you break it to make the ten)', answer: 'the total of both', aIsStart: false },
  add_three: {
    a: 'the first number', b: 'the second number', answer: 'the total of all three', aIsStart: false,
    extra: { c: 'the third number' }, needs: ['a', 'b', 'c']
  },
  jump_forward_to_ten: { a: 'the number you start on', b: 'how many you add (hop to the next ten first, then the rest)', answer: 'the number where you land', aIsStart: true },
  jump_back_to_ten: { a: 'the number you start on', b: 'how many you take back (hop back to the ten first, then the rest)', answer: 'the number where you land', aIsStart: true },
  count_up_missing: { a: 'the smaller number you start on', b: 'the bigger number you want to reach', answer: 'the missing number: how many hops it takes to get from {a} up to {b}', aIsStart: true, answerIsCount: true },
  // skip_count: a = start, b = jump size, count = number of jumps (engine/methods/index.js). {step} is filled from b; the AI is told not to use {b} so the jump size always reads as {step}.
  skip_count: {
    a: 'the number you start on', b: 'not used here: never write {b} in this stage', answer: 'the number where you land after the last jump', aIsStart: true, noB: true,
    extra: { step: 'the jump size, how far each jump goes (the number of jumps has no placeholder)' }
  },
  add_tens_ones: { a: 'the number you start on', b: 'the two-digit number you add (add its tens first, then its ones)', answer: 'the total', aIsStart: true },
  sub_tens_ones: { a: 'the number you start on', b: 'the two-digit number you take away (take its tens first, then its ones)', answer: 'what is left', aIsStart: true }
};

/** Placeholders a Show me stage may use. Method stages: the base three plus the method's extras. Anything else: the base three. */
export const allowedPlaceholders = (stage) => {
  const r = stage?.kind === 'method' ? ROLE_HINTS[stage.tool] : null;
  return [...BASE_PLACEHOLDERS, ...Object.keys(r?.extra || {})];
};

/** The placeholder sentence for one Show me stage, put into the prompt. */
export const placeholderHint = (stage) => {
  const r = stage.kind === 'method' ? ROLE_HINTS[stage.tool] : null;
  if (!r) return 'Placeholders for this stage: none. Do not use {a}, {b} or {answer}; the engine picks the numbers on screen, so only say what to look at or do.';
  const extra = Object.entries(r.extra || {}).map(([k, v]) => `; {${k}} is ${v}`).join('');
  const out = [`Placeholders for this stage: {a} is ${r.a}; {b} is ${r.b}; {answer} is ${r.answer}${extra}.`];
  if (!r.answerIsCount) out.push('Never use {answer} as a number of hops, jumps or times.');
  if (r.extra?.big) out.push('Whenever you say bigger or smaller, use {big} and {small}. Never say bigger, biggest, smaller or smallest next to {a} or {b}.');
  if (r.needs) out.push(`The lines together must use ${r.needs.map((k) => `{${k}}`).join(', ')}, so the child sees every number.`);
  if (r.noB) out.push('Never use {b} in this stage. Never write "{b} each time" or "jumps of {b}"; say the jump size with {step}.');
  return out.join(' ');
};

/**
 * Small rule list for wording that gets the maths wrong. Each rule: where it applies, a pattern, and the message.
 * Applied to Show me text of a method stage (stage.tool is a key of ROLE_HINTS).
 */
const COUNT_WORDS = '(?:times|hops|jumps)';
export const MATHS_WORDING_RULES = [
  { when: (r) => !r.answerIsCount, test: new RegExp(`\\{answer\\}\\s+${COUNT_WORDS}`, 'i'), say: '{answer} is where you land (or a total), not how many hops or times' },
  { when: (r) => !r.answerIsCount, test: /\b(?:hop|hops|jump|jumps)\s+(?:back\s+|on\s+|forward\s+)?\{answer\}/i, say: '{answer} is where you land (or a total), so do not hop or jump {answer}' },
  { when: (r) => r.aIsStart, test: new RegExp(`\\{a\\}\\s+${COUNT_WORDS}`, 'i'), say: '{a} is where you start, not a number of hops or jumps' },
  { when: (r) => r.aIsStart, test: /\b(?:hop|hops|jump|jumps)\s+(?:back\s+|on\s+|forward\s+)?\{a\}/i, say: '{a} is where you start, so do not hop or jump {a}' },
  { when: (r) => r.abUnordered, test: new RegExp(`\\{[ab]\\}\\s+${COUNT_WORDS}`, 'i'), say: '{a} and {b} can be either way round: use {big} (where you start) and {small} (the hops)' },
  { when: (r) => r.abUnordered, test: /\b(?:hop|hops|jump|jumps)\s+(?:back\s+|on\s+|forward\s+)?\{[ab]\}/i, say: '{a} and {b} can be either way round: use {big} (where you start) and {small} (the hops)' },
  { when: (r) => r.bigIsStart, test: new RegExp(`\\{big\\}\\s+${COUNT_WORDS}`, 'i'), say: '{big} is where you start, not a number of hops or jumps' },
  { when: (r) => r.bigIsStart, test: /\b(?:hop|hops|jump|jumps)\s+(?:back\s+|on\s+|forward\s+)?\{big\}/i, say: '{big} is where you start, so do not hop or jump {big}' },
  { when: (r) => r.extra?.big, test: /\b(?:bigger|biggest|smaller|smallest)\b(?:\W+\w+){0,2}?\W+\{[ab]\}|\{[ab]\}(?:\W+\w+){0,2}?\W+(?:bigger|biggest|smaller|smallest)\b/i, say: 'do not say bigger or smaller next to {a} or {b}: use {big} and {small}' },
  { when: (r) => r.noB, test: /\{b\}\s+each\s+time|\bjumps?\s+of\s+\{b\}/i, say: '{b} is not the jump size here: use {step}' }
];

const mathsWordingProblems = (label, text, stage) => {
  const r = stage?.kind === 'method' ? ROLE_HINTS[stage.tool] : null;
  if (!r || typeof text !== 'string') return [];
  return MATHS_WORDING_RULES.filter((rule) => rule.when(r) && rule.test.test(text)).map((rule) => `${label} has wrong maths wording: ${rule.say}`);
};

/** Names, things and settings used in stories of drafts (rows with content.stories), for the "do not reuse" prompt block. */
export const storyUsage = (contents) => {
  const names = new Set();
  const things = new Set();
  const settings = new Set();
  for (const c of contents) {
    for (const s of c?.stories || []) {
      (s.names || []).forEach((n) => isText(n) && names.add(n.trim()));
      if (isText(s.thing)) things.add(s.thing.trim().toLowerCase());
      if (isText(s.setting)) settings.add(s.setting.trim().toLowerCase());
    }
  }
  return { names: [...names], things: [...things], settings: [...settings] };
};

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

/** Stage indexes that need Show me words: every non-word stage (a word-only step uses stage 0). */
export const showMeStageIndexes = (step) => {
  const idx = (step?.stages || []).map((s, i) => (s.kind === 'word' ? -1 : i)).filter((i) => i >= 0);
  return idx.length || !(step?.stages || []).length ? idx : [0];
};

const describeOf = (x) => {
  if (!x) return '';
  const steps = Array.isArray(x.showSteps) ? x.showSteps.join(' ') : '';
  return String(x.description || x.short || steps || '').trim();
};

/** One stage in plain words: its label plus the catalog description or show steps when there is one. */
const stageWords = (cat, stage, grade) => {
  const label = toolLabel(cat, stage);
  if (stage.kind === 'word') return label;
  const list = stage.kind === 'method' ? cat.methods : cat.tools;
  const found = list.find((x) => x.id === stage.tool);
  const onTool = stage.kind === 'method' && found?.tool ? ` (done with the ${cat.tools.find((t) => t.id === found.tool)?.label || found.tool})` : '';
  const extra = describeOf(found);
  return `${label}${onTool}${extra ? `: ${extra}` : ''}${stage.kind === 'pack' ? packTaskWords(found, stage, grade) : ''}`;
};

/** For a pack stage: the tool's tasks (the stage's own, or those for the grade) with their catalog description or show steps. */
const packTaskWords = (tool, stage, grade) => {
  const ids = stage.tasks?.length ? stage.tasks : stage.task ? [stage.task] : [];
  const tasks = (tool?.tasks || []).filter((t) => (ids.length ? ids.includes(t.id) : !grade || !t.grades || t.grades.includes(Number(grade))));
  const parts = tasks.map((t) => `${t.label}${describeOf(t) ? ` (${describeOf(t)})` : ''}`);
  const only = stage.only === 'tens' ? ' Only the tens column changes: both numbers are multiples of 10.' : '';
  return `${parts.length ? `\n  Task${parts.length > 1 ? 's the child may get' : ' the child gets'}: ${parts.join('; ')}.` : ''}${only}`;
};

const decisionOf = (cat, step) => (step.why?.decision ? cat.decisions.find((x) => x.id === step.why.decision) || null : null);

const whyQuestion = (cat, step) => {
  if (!step.why) return null;
  const d = decisionOf(cat, step);
  if (d?.prompt) return d.prompt;
  return step.why.text || null;
};

// Word stems for the rule check: lower case, letters only, no stopwords, a trailing "s" dropped.
const stems = (text) => new Set(
  (String(text).toLowerCase().match(/[a-z]+/g) || []).filter((w) => !STOPWORDS.has(w) && w.length > 1).map((w) => (w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w))
);

/** The option the engine teaches: decision.correct if the catalog has it, else (two options only) the option whose label shares most words with the rule. */
const correctOption = (d) => {
  const options = d.options || [];
  if (d.correct) return options.find((o) => o.id === d.correct) || null;
  if (options.length !== 2) return null; // with more options the rule describes all of them: no single right one to guess
  const rule = stems(d.rule);
  let best = null;
  let bestScore = 0;
  for (const o of options) {
    const score = [...stems(o.label)].filter((w) => rule.has(w)).length;
    if (score > bestScore) { best = o; bestScore = score; }
  }
  return best;
};

/**
 * Does the explanation say what the engine's rule says? Simple word check, not a meaning check:
 *  - it must contain at least 2 non-stopword words of the rule (or all of them if the rule has fewer), and
 *  - if the correct option has words that no other option has (for example "bigger"), at least one must appear.
 * Returns a problem string or null.
 */
const ruleProblem = (d, explanation) => {
  if (!d?.rule) return null;
  const said = stems(explanation);
  const rule = [...stems(d.rule)];
  const need = Math.min(2, rule.length);
  if (rule.filter((w) => said.has(w)).length < need) {
    return `why.explanation must say the same as the rule "${d.rule}" (use its key words)`;
  }
  const right = correctOption(d);
  if (right) {
    const others = new Set((d.options || []).filter((o) => o !== right).flatMap((o) => [...stems(o.label)]));
    const distinct = [...stems(right.label)].filter((w) => !others.has(w));
    if (distinct.length && !distinct.some((w) => said.has(w))) {
      return `why.explanation must name the right choice "${right.label}" (use the word ${distinct.map((w) => `"${w}"`).join(' or ')})`;
    }
  }
  return null;
};

/** The prompt asking for strict JSON. `exemplars` is an optional block of style examples (text). */
export const buildStepContentPrompt = (step, { exemplars = '', avoid = null, expectedNames = null } = {}) => {
  const cat = registry.catalog();
  const tools = step.stages.map((s, i) => `${i + 1}. ${toolLabel(cat, s)}`).join('\n');
  const word = hasWordStage(step);
  const pairs = word ? expectedNames || expectedNamesFor(step) : [];
  const question = whyQuestion(cat, step);
  const decision = decisionOf(cat, step);
  const showIdx = showMeStageIndexes(step);
  const packHint = ' This is a tool on screen, so each line must be a concrete action the child can do, for example "Put your finger on the number 1." or "Move one square right." Never write vague lines like "count on by the pattern shown".';
  const showLines = showIdx.map((i) => `- stageIndex ${i}: ${stageWords(cat, step.stages[i], step.grade)}\n  ${placeholderHint(step.stages[i])}${step.stages[i].kind === 'pack' ? packHint : ''}`).join('\n');
  const shape = [
    `"showMe": { "stages": [exactly ${showIdx.length} ${showIdx.length === 1 ? 'entry' : 'entries'}, one per stageIndex in ${JSON.stringify(showIdx)}, each { "stageIndex": number, "intro": string (at most ${LIMITS.intro} words, tells the child what to look at or do first), "lines": [${LIMITS.minLines} to ${LIMITS.maxLines} lines, each at most ${LIMITS.line} words and one idea only, telling the child what to look at or do, for example "Look at the {a} dots."; use only the placeholders given for that stage, exactly as described there, and no other numbers] }] }`
  ];
  if (word) {
    shape.push(`"stories": [3 to 5 items, each { "setting": string, "names": [exactly 2 first names, the pair given for that story below], "thing": string (a plural noun, an everyday Kenyan object), "sentence": string using {a} and {b} placeholders and no digits, one sentence in the present tense, at most ${LIMITS.sentence} words }]`);
  }
  if (step.why) {
    shape.push(`"why": { "childPrompt": string (at most ${LIMITS.childPrompt} words), "explanation": string (at most ${LIMITS.explanation} words and at most ${LIMITS.explanationSentences} short sentences, said after the child has answered) }`);
  }
  return [
    'You write short child-friendly teaching words for one maths skill. The maths engine does all numbers and checks; you write words only.',
    '',
    `Skill: ${step.title}`,
    `Grade: ${step.grade}`,
    `Learning outcome: ${step.outcome || step.title}`,
    `Tools the child uses, in order:\n${tools}`,
    `Show me stages. Each is taught on its own, so write one entry per stage and describe only that stage's own way (its tool or method):\n${showLines}`,
    question ? `The "why" question the child is asked: ${question}` : 'There is no "why" question for this skill.',
    decision?.rule
      ? `What the engine teaches for that question:${correctOption(decision) ? `\nCorrect answer: ${correctOption(decision).label}` : ''}\nRule: ${decision.rule}\nThe why explanation must say the same thing as this rule, in simple child words. Use the rule's key words. Do not say anything that disagrees with it.`
      : '',
    word ? `Use exactly these names, one pair per story, in this order: ${pairs.map((p, k) => `story ${k + 1}: ${p[0]} and ${p[1]}`).join(', ')}. If you write fewer stories, use the first pairs. Use no other names.` : '',
    word && avoid?.things?.length ? `Do not reuse these things (other steps already use them): ${avoid.things.join(', ')}.` : '',
    word && avoid?.settings?.length ? `Do not reuse these settings (other steps already use them): ${avoid.settings.join(', ')}.` : '',
    '',
    'Rules:',
    '- In each Show me stage, only describe that stage\'s way. Never mention another way or another stage.',
    '- Use Kenyan everyday contexts (market, shamba, matatu, school, home).',
    '- In every Show me stage, line 1 tells the child what to look at and starts with "Look" or "See". The later lines say what to do.',
    word ? '- Each story in this step must use a different thing and a different setting (the names are given above).' : '',
    '- Use each placeholder only for what the stage says it is. Never use a number of hops, jumps or times that is not given by a placeholder.',
    '- Use simple English for children aged 6 to 9. Use words a 6-year-old knows.',
    '- Assume the child knows nothing yet. Start from scratch, even in words.',
    '- The first time you use a maths word (add, count on, ten, ones), say what it means, for example "count on: say the next numbers".',
    '- Tell the child what to look at or do. Never summarise and never praise: no "Well done", "Great job", "Let us", "Today we will", and no exclamation marks.',
    '- Write no digits anywhere. Numbers may only appear as the placeholders each stage names, and only where this brief allows them.',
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
const sentenceCount = (s) => s.split(/[.!?]+(?:\s+|$)/).filter((x) => x.trim()).length;

const textProblems = (label, value, { allowPlaceholders, maxWords, maxSentences }) => {
  const out = [];
  if (!isText(value)) return [`${label} must be a non-empty string`];
  const s = value.trim();
  if (maxWords && wordCount(s) > maxWords) out.push(`${label} has ${wordCount(s)} words (maximum ${maxWords})`);
  if (maxSentences && sentenceCount(s) > maxSentences) out.push(`${label} has ${sentenceCount(s)} sentences (maximum ${maxSentences})`);
  if (s.includes('!')) out.push(`${label} has an exclamation mark (keep it calm and plain)`);
  const lower = s.toLowerCase();
  for (const b of BANNED_PHRASES) if (lower.includes(b)) out.push(`${label} uses the filler phrase "${b}"`);
  const found = [...s.matchAll(/\{([^{}]*)\}/g)].map((m) => m[1]);
  for (const p of found) {
    const allowed = Array.isArray(allowPlaceholders) ? allowPlaceholders : allowPlaceholders ? BASE_PLACEHOLDERS : [];
    if (!allowed.includes(p)) out.push(`${label} has a placeholder {${p}} that is not allowed`);
  }
  const bare = s.replace(/\{[^{}]*\}/g, ' ');
  if (/[{}]/.test(bare)) out.push(`${label} has a stray brace`);
  if (/\d/.test(bare)) out.push(`${label} contains a digit (numbers belong to the engine)`);
  return out;
};

/** Checks the AI reply for a step. Returns { ok, content, problems }. Content holds only the fields we know, never extra keys. */
export const validateStepContent = (step, raw, { expectedNames = null } = {}) => {
  const problems = [];
  const data = parseJson(raw);
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { ok: false, content: null, problems: ['The reply is not a JSON object'] };
  }
  const content = {};

  // showMe: one entry per Show me stage. The old shape { intro, lines } (saved before per-stage words) counts as stage 0 only.
  const sm = data.showMe;
  const wanted = showMeStageIndexes(step);
  if (!sm || typeof sm !== 'object') {
    if (wanted.length) problems.push('showMe is missing');
  } else {
    const before = problems.length;
    const legacy = !Array.isArray(sm.stages) && ('intro' in sm || 'lines' in sm);
    const entries = legacy ? [{ stageIndex: 0, intro: sm.intro, lines: sm.lines }] : sm.stages;
    if (!Array.isArray(entries)) problems.push('showMe.stages must be a list');
    else {
      const seen = new Set();
      entries.forEach((e, k) => {
        const at = `showMe.stages[${k}]`;
        if (!e || typeof e !== 'object') { problems.push(`${at} must be an object`); return; }
        if (!legacy && !wanted.includes(e.stageIndex)) problems.push(`${at}.stageIndex ${e.stageIndex} is not a Show me stage of this step`);
        else if (seen.has(e.stageIndex)) problems.push(`${at}.stageIndex ${e.stageIndex} is repeated`);
        seen.add(e.stageIndex);
        const stage = step.stages?.[e.stageIndex];
        const allowed = allowedPlaceholders(stage);
        problems.push(...textProblems(`${at}.intro`, e.intro, { allowPlaceholders: allowed, maxWords: LIMITS.intro }));
        problems.push(...mathsWordingProblems(`${at}.intro`, e.intro, stage));
        if (!Array.isArray(e.lines) || e.lines.length < LIMITS.minLines || e.lines.length > LIMITS.maxLines) problems.push(`${at}.lines must have ${LIMITS.minLines} to ${LIMITS.maxLines} lines`);
        else {
          e.lines.forEach((l, i) => {
            problems.push(...textProblems(`${at}.lines[${i}]`, l, { allowPlaceholders: allowed, maxWords: LIMITS.line }));
            problems.push(...mathsWordingProblems(`${at}.lines[${i}]`, l, stage));
          });
          if (isText(e.lines[0]) && !/^\s*(?:look|see)\b/i.test(e.lines[0])) problems.push(`${at}.lines[0] must start with "Look" or "See" (line 1 tells the child what to look at)`);
          const needs = stage?.kind === 'method' ? ROLE_HINTS[stage.tool]?.needs : null;
          if (needs) {
            const all = e.lines.filter(isText).join(' ');
            for (const k of needs) if (!all.includes(`{${k}}`)) problems.push(`${at}.lines must use {${k}} so the child sees every number`);
          }
        }
      });
      if (!legacy) for (const i of wanted) if (!seen.has(i)) problems.push(`showMe.stages has no entry for stageIndex ${i}`);
      if (problems.length === before) {
        content.showMe = { stages: entries.map((e) => ({ stageIndex: e.stageIndex, intro: e.intro.trim(), lines: e.lines.map((l) => l.trim()) })) };
      }
    }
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
        else {
          s.names.forEach((n, k) => {
            problems.push(...textProblems(`${at}.names[${k}]`, n, { allowPlaceholders: false }));
            if (isText(n) && !NAME_SET.has(n.trim().toLowerCase())) problems.push(`${at}.names[${k}] "${n.trim()}" is not on the allowed Kenyan name list`);
          });
          const want = expectedNames?.[i];
          if (want) {
            const got = s.names.filter(isText).map((n) => n.trim().toLowerCase()).sort().join('|');
            if (got !== want.map((n) => n.toLowerCase()).sort().join('|')) problems.push(`${at}.names must be exactly ${want[0]} and ${want[1]}`);
          }
        }
        problems.push(...textProblems(`${at}.sentence`, s.sentence, { allowPlaceholders: true, maxWords: LIMITS.sentence, maxSentences: LIMITS.storySentences }));
        if (isText(s.sentence)) {
          if (!s.sentence.includes('{a}') || !s.sentence.includes('{b}')) problems.push(`${at}.sentence must contain {a} and {b}`);
          if (s.sentence.includes('{answer}')) problems.push(`${at}.sentence must not contain {answer}`);
        }
      });
      const pairs = new Set();
      const things = new Set();
      st.forEach((s, i) => {
        if (!s || typeof s !== 'object') return;
        if (Array.isArray(s.names) && s.names.length === 2 && s.names.every(isText)) {
          const key = s.names.map((n) => n.trim().toLowerCase()).sort().join('|');
          if (pairs.has(key)) problems.push(`stories[${i}].names repeats the name pair of an earlier story (use different names in each story)`);
          pairs.add(key);
        }
        if (isText(s.thing)) {
          const t = s.thing.trim().toLowerCase();
          if (things.has(t)) problems.push(`stories[${i}].thing "${s.thing.trim()}" repeats an earlier story (use a different thing in each story)`);
          things.add(t);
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
      problems.push(...textProblems('why.explanation', w.explanation, { allowPlaceholders: false, maxWords: LIMITS.explanation, maxSentences: LIMITS.explanationSentences }));
      if (isText(w.explanation)) {
        const rp = ruleProblem(decisionOf(registry.catalog(), step), w.explanation);
        if (rp) problems.push(rp);
      }
      if (problems.length === before) content.why = { childPrompt: w.childPrompt.trim(), explanation: w.explanation.trim() };
    }
  }

  return problems.length ? { ok: false, content: null, problems } : { ok: true, content, problems: [] };
};

/** Fills {a}, {b}, {answer}, {big}, {small}, {c}, {step} from `values`. Returns null if any placeholder has no number. */
export const fillPlaceholders = (text, values) => {
  let missing = false;
  const out = String(text).replace(/\{(a|b|answer|big|small|c|step)\}/g, (_, k) => {
    const v = values?.[k];
    if (!Number.isFinite(v)) { missing = true; return ''; }
    return String(v);
  });
  return missing ? null : out;
};
