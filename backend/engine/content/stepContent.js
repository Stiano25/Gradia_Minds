// Words the AI writes for one skill-map step: story contexts for word problems only. Pure: no clock, no database, no LLM.
// The engine writes the Show me words and the why words itself (engineNarration.js), and it owns every number.
// The AI gets the engine-assigned names and writes a setting, a thing and one sentence per story, using {a} and {b} only.
// This file holds the prompt and the validator for what comes back.
import { SKILL_STEPS } from '../skillMap/index.js';
import '../packs/index.js'; // makes sure the maths pack is registered (the catalog is empty without it)

export const PLACEHOLDERS = ['a', 'b'];
/**
 * Word limits. Short on purpose: the child is 6 to 9 and is assumed to know nothing yet.
 * A story sentence has at most 5 words in Grade 1 and at most 8 words in Grades 2 and 3 (decision of 22 Nov 2026);
 * `sentence` is the longest of those (Grades 2-3). Use storySentenceLimit(step) for the cap that applies to a step.
 * Placeholders such as {a} count as one word each.
 */
export const LIMITS = { sentence: 8, sentenceByGrade: { 1: 5, 2: 8, 3: 8 }, storySentences: 1, minStories: 3, maxStories: 5 };
/** The most words a story sentence may have for this step's grade (a step with no known grade gets the Grades 2-3 cap). */
export const storySentenceLimit = (step) => LIMITS.sentenceByGrade[Number(step?.grade)] ?? LIMITS.sentence;
/** Filler and praise the validator refuses (case-insensitive). Any exclamation mark is refused too. */
/** The most characters the validator reads in a reply, and in any one text field. Longer is refused. */
export const MAX_REPLY_CHARS = 20000;
export const MAX_FIELD_CHARS = 200;
/** Text that talks to the AI instead of the child (prompt injection) is refused. */
const INJECTION = /ignore (all |any |the )?(previous|prior|above|earlier)|disregard|system prompt|instructions?\b|you are (now )?an? (ai|assistant|model)|as an ai\b/i;
const URL_LIKE = /https?:|www\.|:\/\/|\b[a-z0-9-]+\.(com|org|net|io|co|ke|info|xyz)\b/i;
export const BANNED_PHRASES = ['well done', 'great job', 'let us', "let's", 'today we will', 'your turn', 'now you try', 'next one', 'do it on your own'];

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

/** Everyday Kenyan countable things, as plural nouns. Each story is assigned one (expectedThingsFor). */
export const KENYAN_THINGS = [
  'mangoes', 'eggs', 'mandazi', 'sweets', 'pencils', 'books', 'cups', 'goats', 'chickens', 'oranges',
  'bananas', 'avocados', 'tomatoes', 'onions', 'maize cobs', 'bottle tops', 'marbles', 'balloons', 'stones', 'shoes',
  'chapatis', 'cabbages', 'sukuma bunches', 'buckets', 'fish', 'cows', 'beads', 'sticks', 'leaves', 'potatoes'
];

/**
 * The thing each story must use, one per story, decided by the engine from the step's place in the skill map.
 * A step's five things are consecutive in the list and each step moves on by 7, so things differ within a step, neighbouring
 * steps share none, and story 1 is a different thing in each of 30 steps in a row.
 */
export const expectedThingsFor = (step) => {
  const idx = Math.max(0, SKILL_STEPS.findIndex((s) => s.id === step?.id));
  const n = KENYAN_THINGS.length;
  return Array.from({ length: MAX_STORIES }, (_, k) => KENYAN_THINGS[(idx * 7 + k) % n]);
};

/** Spellings a thing may take (singular or plural, last word only), so "mango" matches "mangoes" and "leaf" matches "leaves". */
const thingForms = (thing) => {
  const words = String(thing).trim().toLowerCase().replace(/^(?:the|some|a|an)\s+/, '').split(/\s+/);
  const last = words.pop() || '';
  const forms = new Set([last]);
  if (last.endsWith('s')) forms.add(last.slice(0, -1));
  if (last.endsWith('es')) forms.add(last.slice(0, -2));
  if (last.endsWith('ies')) forms.add(`${last.slice(0, -3)}y`);
  if (last.endsWith('ves')) forms.add(`${last.slice(0, -3)}f`);
  return { head: words.join(' '), forms };
};
/** Is `got` the assigned thing (singular or plural)? */
export const sameThing = (got, want) => {
  const a = thingForms(got);
  const b = thingForms(want);
  return a.head === b.head && [...a.forms].some((f) => b.forms.has(f));
};

/**
 * What each story type means, what {a} and {b} are in it (the order of the engine's known numbers, see
 * frontend/src/engine/packs/maths/storyTypes.ts), and the small list of words a sentence must contain at least one of,
 * so the sentence really shows the story (no "X has {a} and Y has {b}" with nothing happening).
 */
export const STORY_GUIDE = {
  joining: {
    meaning: 'Some things are there, then more come. The group gets bigger.',
    a: 'how many there are at the start', b: 'how many more come',
    show: 'Someone has {a} things, then {b} more come (arrive, join, are picked, are bought).',
    words: ['more', 'join', 'joins', 'come', 'comes', 'arrive', 'arrives', 'add', 'adds', 'buys', 'gets', 'finds', 'picks']
  },
  taking_away: {
    meaning: 'Some things are there, then some go. The group gets smaller.',
    a: 'how many there are at the start', b: 'how many go',
    show: 'One child has {a} things and eats, gives away, loses, sells or takes {b} of them.',
    words: ['eat', 'eats', 'ate', 'give', 'gives', 'away', 'lose', 'loses', 'lost', 'sell', 'sells', 'sold', 'take', 'takes', 'took', 'spend', 'spends', 'drop', 'drops', 'use', 'uses']
  },
  part_whole: {
    meaning: 'Two parts make one whole.',
    a: 'the first part', b: 'the second part',
    show: 'Two parts of one whole: {a} of one kind and {b} of another, all together.',
    words: ['altogether', 'together', 'in all', 'in total', 'both', 'whole', 'other', 'some']
  },
  comparing: {
    meaning: 'Two groups side by side. One group has more and one has fewer.',
    a: 'the bigger group', b: 'the smaller group',
    show: 'Two groups, one with {a} and a smaller one with {b}, so one has more than the other.',
    words: ['more than', 'fewer than', 'fewer', 'less than', 'how many more']
  },
  equal_groups: {
    meaning: 'Every group has the same number in it.',
    a: 'how many groups there are', b: 'how many are in each group',
    show: '{a} groups (bags, baskets, rows) with {b} in each one.',
    words: ['each', 'every', 'equal', 'same', 'groups of', 'rows of']
  },
  sharing: {
    meaning: 'Things are shared out equally, so everyone gets the same.',
    a: 'the total to share', b: 'how many share it',
    show: 'A total of {a} things is shared equally among {b} children (or plates).',
    words: ['share', 'shares', 'shared', 'sharing', 'equally', 'fairly', 'among', 'between', 'each']
  }
};

/** Verbs for "both children together are the subject" (awkward for joining and taking away: one child must do the action). */
const ONE_DOER_TYPES = ['joining', 'taking_away'];

export const hasWordStage = (step) => (step?.stages || []).some((s) => s.kind === 'word');
/** The story types of a step's word stages, each once. */
export const storyTypesOf = (step) => [...new Set((step?.stages || []).filter((s) => s.kind === 'word' && s.storyType).map((s) => s.storyType))];

const isText = (v) => typeof v === 'string' && v.trim().length > 0;
const wordCount = (s) => String(s).trim().split(/\s+/).filter(Boolean).length;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Names and settings used in stories of drafts (rows with content.stories), for the "do not reuse" prompt block. */
export const storyUsage = (contents) => {
  const names = new Set();
  const settings = new Set();
  for (const c of contents) {
    for (const s of c?.stories || []) {
      (s.names || []).forEach((n) => isText(n) && names.add(n.trim()));
      if (isText(s.setting)) settings.add(s.setting.trim().toLowerCase());
    }
  }
  return { names: [...names], settings: [...settings] };
};

const guideText = (type) => {
  const g = STORY_GUIDE[type];
  return [
    `Story type "${type}": ${g.meaning}`,
    `  {a} is ${g.a}; {b} is ${g.b}.`,
    `  The sentence must show it, for example: ${g.show}`,
    `  It must contain at least one of these words: ${g.words.join(', ')}.`
  ].join('\n');
};

/**
 * The prompt asking for strict JSON: only the stories. Returns '' for a step with no word stage (nothing to write).
 * `exemplars` is an optional block of style examples (text).
 */
export const buildStepContentPrompt = (step, { exemplars = '', avoid = null, expectedNames = null, expectedThings = null } = {}) => {
  if (!hasWordStage(step)) return '';
  const pairs = expectedNames || expectedNamesFor(step);
  const things = expectedThings || expectedThingsFor(step);
  const types = storyTypesOf(step);
  const maxWords = storySentenceLimit(step);
  return [
    'You write short child-friendly story settings for maths word problems. The maths engine does all numbers, checks and teaching words; you write the stories only.',
    '',
    `Skill: ${step.title}`,
    `Grade: ${step.grade}`,
    `Learning outcome: ${step.outcome || step.title}`,
    `What the story must show:\n${types.map(guideText).join('\n')}`,
    `Use exactly these names, one pair per story, in this order: ${pairs.map((p, k) => `story ${k + 1}: ${p[0]} and ${p[1]}`).join(', ')}. If you write fewer stories, use the first pairs. Use no other names.`,
    `Use exactly these things, one per story, in this order: ${things.map((t, k) => `story ${k + 1} thing: ${t}`).join(', ')}. If you write fewer stories, use the first things.`,
    avoid?.settings?.length ? `Do not reuse these settings (other steps already use them): ${avoid.settings.join(', ')}.` : '',
    '',
    'Rules:',
    `- Write ${LIMITS.minStories} to ${LIMITS.maxStories} stories. Each story uses its own thing (given above) and a different setting.`,
    '- Use Kenyan settings (market, shamba, matatu, school, home) and the thing given for that story.',
    `- The sentence is one sentence in the present tense, at most ${maxWords} words (each of {a} and {b} counts as one word), and uses {a} and {b} (no other placeholder, no {answer}). Do not write any digits.`,
    '- Use the story type above: the sentence must show what happens, not only say who has what.',
    '- One named child does the action (eats, gives away, loses, gets, picks, shares). The other named child may appear only in a different role, for example the child who receives or the friend who shares. Never write "X and Y have {a} things and take away {b}".',
    '- Use simple English for children aged 6 to 9. Stay calm: no praise, no "Well done", no "Your turn", no "Now you try", no "Next one", no exclamation marks.',
    '- Do not change the maths and do not invent numbers.',
    exemplars ? `\n${exemplars}\n` : '',
    'Reply with strict JSON only, no code fences, no commentary, in exactly this shape:',
    `{ "stories": [${LIMITS.minStories} to ${LIMITS.maxStories} items, each { "setting": string, "names": [exactly 2 first names, the pair given for that story], "thing": string (the thing given for that story, a plural noun), "sentence": string using {a} and {b}, at most ${maxWords} words }] }`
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

const sentenceCount = (s) => s.split(/[.!?]+(?:\s+|$)/).filter((x) => x.trim()).length;

/** Problems with one string: digits outside the allowed placeholders, and unknown placeholders. */
const textProblems = (label, value, { allowPlaceholders, maxWords, maxSentences }) => {
  const out = [];
  if (!isText(value)) return [`${label} must be a non-empty string`];
  const s = value.trim();
  if (s.length > MAX_FIELD_CHARS) out.push(`${label} is longer than ${MAX_FIELD_CHARS} characters`);
  if (/[<>]/.test(s)) out.push(`${label} has < or > (plain text only, no HTML)`);
  if (URL_LIKE.test(s)) out.push(`${label} has a web address (plain text only)`);
  if (INJECTION.test(s)) out.push(`${label} talks to the AI instead of telling a story`);
  if (maxWords && wordCount(s) > maxWords) out.push(`${label} has ${wordCount(s)} words (maximum ${maxWords})`);
  if (maxSentences && sentenceCount(s) > maxSentences) out.push(`${label} has ${sentenceCount(s)} sentences (maximum ${maxSentences})`);
  if (s.includes('!')) out.push(`${label} has an exclamation mark (keep it calm and plain)`);
  const lower = s.toLowerCase();
  for (const b of BANNED_PHRASES) if (lower.includes(b)) out.push(`${label} uses the filler phrase "${b}"`);
  const found = [...s.matchAll(/\{([^{}]*)\}/g)].map((m) => m[1]);
  for (const p of found) {
    if (!(allowPlaceholders ? PLACEHOLDERS : []).includes(p)) out.push(`${label} has a placeholder {${p}} that is not allowed`);
  }
  const bare = s.replace(/\{[^{}]*\}/g, ' ');
  if (/[{}]/.test(bare)) out.push(`${label} has a stray brace`);
  if (/\d/.test(bare)) out.push(`${label} contains a digit (numbers belong to the engine)`);
  return out;
};

/** Does the sentence show the story type (one of its words, as whole words)? Returns a problem string or null. */
const storyShapeProblem = (at, sentence, types, names) => {
  if (!types.length) return null;
  const bare = sentence.toLowerCase().replace(/\{[^{}]*\}/g, ' ');
  const shows = types.some((t) => STORY_GUIDE[t]?.words.some((w) => new RegExp(`\\b${esc(w)}\\b`).test(bare)));
  if (!shows) {
    const want = types.map((t) => `"${t}" (${STORY_GUIDE[t]?.show})`).join(' or ');
    return `${at}.sentence does not show the story: it must be ${want}. Use one of: ${[...new Set(types.flatMap((t) => STORY_GUIDE[t]?.words || []))].join(', ')}`;
  }
  if (types.every((t) => ONE_DOER_TYPES.includes(t)) && names.length === 2) {
    const [x, y] = names.map((n) => esc(n.trim()));
    if (new RegExp(`\\b(?:${x}\\s+and\\s+${y}|${y}\\s+and\\s+${x})\\b`, 'i').test(sentence)) {
      return `${at}.sentence makes both children the subject; one named child must do the action`;
    }
  }
  return null;
};

/**
 * Checks the AI reply for a step. Returns { ok, content, problems }. Content holds only { stories } (never extra keys).
 * Only stories are read: an old reply that also has showMe or why is accepted and those parts are ignored.
 * A step with no word stage needs nothing, so content is {}.
 */
export const validateStepContent = (step, raw, { expectedNames = null, expectedThings = null } = {}) => {
  const problems = [];
  if (hasWordStage(step) && typeof raw === 'string' && raw.length > MAX_REPLY_CHARS) {
    return { ok: false, content: null, problems: [`The reply is too long (${raw.length} characters, maximum ${MAX_REPLY_CHARS})`] };
  }
  const data = parseJson(raw);
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    if (!hasWordStage(step)) return { ok: true, content: {}, problems: [] };
    return { ok: false, content: null, problems: ['The reply is not a JSON object'] };
  }
  const content = {};
  if (hasWordStage(step)) {
    const types = storyTypesOf(step);
    const st = data.stories;
    if (!Array.isArray(st) || st.length < LIMITS.minStories || st.length > LIMITS.maxStories) problems.push(`stories must have ${LIMITS.minStories} to ${LIMITS.maxStories} items`);
    else {
      st.forEach((s, i) => {
        const at = `stories[${i}]`;
        if (!s || typeof s !== 'object') { problems.push(`${at} must be an object`); return; }
        problems.push(...textProblems(`${at}.setting`, s.setting, { allowPlaceholders: false }));
        problems.push(...textProblems(`${at}.thing`, s.thing, { allowPlaceholders: false }));
        if (expectedThings?.[i] && isText(s.thing) && !sameThing(s.thing, expectedThings[i])) problems.push(`${at}.thing must be ${expectedThings[i]}`);
        const namesOk = Array.isArray(s.names) && s.names.length === 2 && s.names.every(isText);
        if (!namesOk) problems.push(`${at}.names must be 2 non-empty names`);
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
        problems.push(...textProblems(`${at}.sentence`, s.sentence, { allowPlaceholders: true, maxWords: storySentenceLimit(step), maxSentences: LIMITS.storySentences }));
        if (isText(s.sentence)) {
          if (!s.sentence.includes('{a}') || !s.sentence.includes('{b}')) problems.push(`${at}.sentence must contain {a} and {b}`);
          if (s.sentence.includes('{answer}')) problems.push(`${at}.sentence must not contain {answer}`);
          const shape = storyShapeProblem(at, s.sentence, types, namesOk ? s.names : []);
          if (shape) problems.push(shape);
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
      if (!problems.length) {
        content.stories = st.map((s) => ({
          setting: s.setting.trim(), names: s.names.map((n) => n.trim()), thing: s.thing.trim(), sentence: s.sentence.trim()
        }));
      }
    }
  }
  return problems.length ? { ok: false, content: null, problems } : { ok: true, content, problems: [] };
};
