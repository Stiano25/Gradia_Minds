/**
 * Content formatting, stem length counting, and title generation utilities
 * for lesson generation.
 */
import { childWordCaps } from '../../../utils/childWordCaps.js';

export const COMPLEXITY_BANDS = [
  {
    key: 'very_young',
    maxGradeNumber: 2,
    ageGroup: 'very young children (ages 5-7)',
    constrained: true,
    maxWords: 12,
    maxSentences: 1,
    rules: [
      'ONE sentence per question stem — never two.',
      'At most 12 words in the stem.',
      'No subordinate, temporal or comparative clauses. Never join ideas with "while", "after", "before", "since", "because", "although" or "whereas".',
      'One situation only: no multi-part scenarios, no two cases to compare, no chain of events.',
      'Prefer direct concrete phrasing — "How many ... ?", "Which one ... ?", "What is ... ?".',
      'The stem must still ASK something. End it with a question mark, or with a direct instruction such as "Find the sum." Never leave it as a bare statement of a situation: "A girl has 61 shillings, finds 7 more." asks nothing and is not acceptable.',
      'Short does not mean ungrammatical. No comma splices, no dropped verbs, no telegraphic phrasing.',
      'Keep the options short too: a number, a word, or a very short phrase.'
    ]
  },
  {
    key: 'young',
    maxGradeNumber: 5,
    ageGroup: 'young children (ages 8-10)',
    constrained: true,
    maxWords: 20,
    maxSentences: 2,
    rules: [
      'At most 2 short sentences per question stem.',
      'At most 20 words in the stem in total.',
      'At most ONE simple connector (and, but, then). No nested or stacked clauses.',
      'One scenario only — never two cases to compare, never a multi-step story.',
      'Prefer concrete, familiar situations over abstract framing.',
      'The stem must still ASK something, and must stay grammatical — no comma splices, no dropped verbs, no telegraphic phrasing.'
    ]
  },
  {
    key: 'pre_teen',
    maxGradeNumber: 8,
    ageGroup: 'pre-teens (ages 11-13)',
    constrained: false
  },
  {
    key: 'teen',
    maxGradeNumber: Infinity,
    ageGroup: 'teens (ages 14+)',
    constrained: false
  }
];

const TEEN_BAND = COMPLEXITY_BANDS[COMPLEXITY_BANDS.length - 1];

/**
 * The band for a grade. Grades 1 to 3 get a tighter stem cap than the band default (5 words in Grade 1, 8 in
 * Grades 2 and 3, the 22 Nov 2026 child-text rule); Grade 4 and up keep the band's own limit.
 */
export const getComplexityBand = (gradeNumber) => {
  const n = Number(gradeNumber);
  if (!Number.isFinite(n)) return TEEN_BAND;
  const band = COMPLEXITY_BANDS.find((b) => n <= b.maxGradeNumber) || TEEN_BAND;
  const cap = band.constrained && n >= 0 ? childWordCaps(n).stem : null;
  if (!cap) return band;
  return {
    ...band,
    maxWords: cap,
    rules: band.rules.map((rule) => rule.replace(/^At most \d+ words in the stem( in total)?\./, `At most ${cap} words in the stem${'$1'}.`))
  };
};

export const countStemWords = (stem = '') =>
  String(stem).trim().split(/\s+/).filter(Boolean).length;

export const countStemSentences = (stem = '') =>
  String(stem)
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean).length;

export const bandLimitsText = (band) =>
  band?.constrained ? `${band.maxSentences}-sentence / ${band.maxWords}-word` : '';

export const buildComplexityBlock = (grade, band, ageGroup) => {
  if (!band?.constrained) {
    return `READING LEVEL: write for ${ageGroup} (Grade ${grade}). Keep stems clear and free of padding.`;
  }
  return `GRADE COMPLEXITY CEILING — Grade ${grade}, ${ageGroup}. Applies to EVERY question in this part, at EVERY Bloom level:
${band.rules.map((rule) => `- ${rule}`).join('\n')}
This ceiling overrides any style guidance above that would make a stem longer. A stem that is too wordy for this grade is a defect, exactly like a factually wrong one.`;
};

export const fallbackShellTitle = (subStrandName, lessonOrder) =>
  `Practice: ${String(subStrandName || 'Lesson').trim()} - Part ${lessonOrder}`;

export const titleFromOutcome = (outcome) => {
  let t = String(outcome || '').trim();
  if (!t) return '';
  t = t.replace(/, horizontally and vertically.*$/i, '');
  t = t.replace(/ with sum not exceeding \d+/i, '');
  t = t.charAt(0).toUpperCase() + t.slice(1);
  if (t.length > 72) t = `${t.slice(0, 69).trim()}…`;
  return t;
};

export const uniqueTitleAmong = (candidates = [], existingTitles = []) => {
  const taken = new Set(
    (existingTitles || []).map((t) => String(t || '').trim().toLowerCase()).filter(Boolean)
  );
  for (const candidate of candidates) {
    const title = String(candidate || '').trim();
    if (title && !taken.has(title.toLowerCase())) return title;
  }
  const nonempty = (candidates || []).map((c) => String(c || '').trim()).filter(Boolean);
  const base = nonempty[nonempty.length - 1] || 'Practice: Lesson';
  let n = 2;
  let next = `${base} (${n})`;
  while (taken.has(next.toLowerCase())) {
    n += 1;
    next = `${base} (${n})`;
  }
  return next;
};

export const assignedOutcomeForLesson = (outcomes = [], lessonOrder) => {
  const idx = Number(lessonOrder) - 1;
  if (!Number.isInteger(idx) || idx < 0 || idx >= outcomes.length) return null;
  return outcomes[idx];
};

export const applyAssignedShellOutcome = (shell, ctx, lessonOrder, existingTitles = []) => {
  const outcomes = ctx.sourceOutcomes || [];
  const assigned = assignedOutcomeForLesson(outcomes, lessonOrder);
  const next = { ...(shell || {}) };
  const fallback = fallbackShellTitle(ctx.subStrand?.name, lessonOrder);
  if (assigned) {
    next.learningObjectives = [assigned];
    next.title = uniqueTitleAmong(
      [next.title, titleFromOutcome(assigned), fallback],
      existingTitles
    );
  } else {
    next.title = uniqueTitleAmong([fallback], existingTitles);
  }
  return next;
};

export const sanitizeContent = (content = '') => {
  const markers = [];
  const protectedText = String(content || '').replace(
    /\{\{(term|example):([^}]*)\}\}/g,
    (match) => {
      markers.push(match);
      return `\u0000EMPH${markers.length - 1}\u0000`;
    }
  );
  let cleaned = protectedText
    .replace(/[#*_`]+/g, '')
    .replace(/[📐🗣🔬🌍✝️🎨🎵🔥⭐✅❌]/g, '')
    .trim();
  cleaned = cleaned.replace(/\u0000EMPH(\d+)\u0000/g, (_, i) => markers[Number(i)] || '');
  return cleaned;
};

export const extractJsonText = (text = '') => {
  const raw = String(text || '').trim();
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  let candidate = (fenced ? fenced[1] : raw).trim();
  const startObj = candidate.indexOf('{');
  const startArr = candidate.indexOf('[');
  let start = -1;
  if (startObj >= 0 && startArr >= 0) start = Math.min(startObj, startArr);
  else start = Math.max(startObj, startArr);
  if (start > 0) candidate = candidate.slice(start);
  if (start < 0) return candidate;

  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = 0; i < candidate.length; i++) {
    const ch = candidate[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') {
      inStr = true;
      continue;
    }
    if (ch === '{' || ch === '[') depth++;
    else if (ch === '}' || ch === ']') {
      depth--;
      if (depth === 0) {
        return candidate.slice(0, i + 1);
      }
    }
  }
  return candidate;
};

export const parseOneLessonJson = (text, ctx, index) => {
  try {
    const jsonText = extractJsonText(text);
    let data = JSON.parse(jsonText);
    if (Array.isArray(data)) data = data[0] || {};
    return { data, parseFailed: false };
  } catch (parseError) {
    console.error('Failed to parse AI lesson JSON:', parseError?.message || parseError);
    return {
      data: {
        title: `Lesson ${index + 1}: ${ctx.subStrand.name}`,
        description: `A lesson about ${ctx.subStrand.name}`,
        contentType: 'reading',
        difficulty: 'beginner',
        content: `${ctx.subStrand.name} - Content here...`,
        learningObjectives: ctx.sourceOutcomes.slice(0, 2),
        tags: [],
        duration: 10,
        visualBriefs: [],
        quiz: { questions: [], passingScore: 70, timeLimit: 12 }
      },
      parseFailed: true
    };
  }
};
