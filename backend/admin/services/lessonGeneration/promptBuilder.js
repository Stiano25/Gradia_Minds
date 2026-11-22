import { isGradeOneAdditionContext } from '../../../utils/additionTemplate.js';
import {
  CONCRETE_DIAGRAM_MAGNITUDE_LINE,
  prefersConcreteDiagrams
} from '../../../utils/magnitudeVisuals.js';
import {
  buildComplexityBlock,
  getComplexityBand,
  bandLimitsText,
  assignedOutcomeForLesson,
  fallbackShellTitle
} from './contentFormatter.js';
import { childWordCaps } from '../../../utils/childWordCaps.js';

export const CHUNK_SIZE = 10;

export const GENERATION_TOKEN_LIMITS = Object.freeze({
  lessonShell: 2500,
  quizChunk: 28000,
  coverageGap: 4000,
  quizQa: 4000
});

const VISUAL_FIT_RULE =
  'Use the visual modality ONLY where that outcome\'s content is genuinely visual, spatial or concrete — counting, quantities, shapes, position, parts of a thing, a comparison a learner could actually see drawn. Do NOT tag a question visual to satisfy a quota when the content is purely verbal or abstract.';

export const QUIZ_CHUNKS = [
  {
    label: 'foundation',
    bloomFocus: () =>
      'bloomLevel "recall" and "understand" ONLY. Foundation checks of the basic facts and meanings.',
    matrixRule: () =>
      `For EACH outcome include at least 1 text_steps question (with steps[]). ${VISUAL_FIT_RULE}`
  },
  {
    label: 'application',
    bloomFocus: () => 'bloomLevel "apply" ONLY. Learners use the skill on new values/situations.',
    matrixRule: () =>
      `For EACH outcome include at least 1 text_steps scaffold (steps[] showing the working). ${VISUAL_FIT_RULE}`
  },
  {
    label: 'reasoning',
    bloomFocus: (band) =>
      band?.constrained
        ? `bloomLevel "reason" ONLY. Real-life reasoning, predict-the-outcome and best-choice decisions.
The difficulty in this part must come from the IDEA being tested, never from the sentence. The ${bandLimitsText(band)} ceiling above applies to every stem here with no exception — the reasoning band is NOT an exemption from it.
At this grade "real-life reasoning" means ONE short, concrete, familiar situation. It does not mean a multi-clause scenario, two cases to compare, a chain of events, or a stem that sets up a story before asking the question.`
        : 'bloomLevel "reason" ONLY. Real-life reasoning, predict-the-outcome and best-choice decisions.',
    matrixRule: () =>
      `Mostly practice modality; include at least 1 text_steps scaffold per outcome for learners who need the reasoning broken down. ${VISUAL_FIT_RULE}`
  }
];

/** Extract questions[] from a parsed chunk payload (tolerates both shapes). */
export const chunkQuestions = (payload) => {
  if (Array.isArray(payload?.quiz?.questions)) return payload.quiz.questions;
  if (Array.isArray(payload?.questions)) return payload.questions;
  return [];
};


export const buildLessonShellPrompt = (ctx, lessonOrder, totalLessons, { existingTitles = [] } = {}) => {
  const { ageGroup, grade, subject, strand, subStrand, outcomesBlock, exemplarsBlock, profile } = ctx;
  const diagramTypeList = profile.allowedDiagramTypes.join('|');
  const outcomes = ctx.sourceOutcomes || [];
  const assigned = assignedOutcomeForLesson(outcomes, lessonOrder);
  const gradeOne = String(ctx.grade) === '1' || Number(ctx.gradeNumber) === 1;
  const teachingStyle = gradeOne
    ? `TEACHING STYLE (Grade 1 — show, do not explain):
- Do NOT write Mini Notes, Worked Example headings, Practice Prompts, or any labeled explanation notes.
- One or two very short sentences a child can hear out loud.
- Diagrams do the teaching. Text only names what is on the diagram.
- End with one short try-it line — not a heading, not an explanation.`
    : profile.teachingStyle;
  const existingBlock = existingTitles.length
    ? `Never reuse a title. Existing titles (do not copy):\n${existingTitles
        .map((t) => `- ${String(t).slice(0, 120)}`)
        .join('\n')}`
    : 'Never reuse a title.';
  const outcomeInstruction = assigned
    ? `You are generating the title and description for Lesson ${lessonOrder} of ${totalLessons}. Select the outcome at index ${lessonOrder} from the list. Never reuse a title. Ensure the title is uniquely descriptive of this specific lesson's outcome.
learningObjectives must be exactly this one outcome (verbatim): "${assigned}"`
    : `You are generating the title and description for Lesson ${lessonOrder} of ${totalLessons}. Lesson ${lessonOrder} is beyond the ${outcomes.length} listed outcomes. Set title to exactly "${fallbackShellTitle(subStrand?.name, lessonOrder)}". Write a short practice shell for ${subStrand?.name}. Do not invent a new outcome.`;

  return `You are a Kenyan CBC tutor. Write ONE short lesson SHELL (lesson ${lessonOrder} of ${totalLessons}) for ${ageGroup} (Grade ${grade}).

Do NOT include quiz questions yet. Quiz comes in a later step.

RULES:
- ${outcomeInstruction}
- ${existingBlock}
- No markdown headings/bullets, no emojis.
- INLINE EMPHASIS: mark key vocabulary and examples inline using {{term:word}} for
  important vocabulary and {{example:word}} for specific examples. Use sparingly —
  only genuinely important terms/examples, not every noun. Example:
  "A {{term:pronoun}} is a word that replaces a noun. For example, {{example:he}}
  and {{example:she}} are pronouns."
  This is separate from the "no markdown headings/bullets/emojis" rule —
  this inline syntax is allowed and expected where relevant.
- Keep teaching SHORT: 2–3 short text blocks + diagrams between them.
- ${profile.mathRule}

${teachingStyle}

Context: ${subject.name} · ${strand.name}${strand.theme ? ` · ${strand.theme}` : ''} · ${subStrand.name}
Outcomes:
${outcomesBlock}
Inquiry: ${(subStrand.keyInquiryQuestions || []).slice(0, 3).join(' | ') || 'N/A'}
${exemplarsBlock ? `\n${exemplarsBlock}\n` : ''}

TEACHING VISUALS: exactly 2 briefs vb-1, vb-2. diagramType ONLY: ${diagramTypeList}.
Pick the right type for the topic:
${profile.diagramGuidance}
Params content MUST match the teaching text (same numbers, words, steps).
Params MUST use each type's canonical fields from the guidance above (never invent alternate keys like boxes/detail for labeled_boxes).
Example labeled_boxes params: {"title":"Parts of a Plant","items":[{"label":"Roots","text":"Absorb water and hold the plant"},{"label":"Stem","text":"Carries water and holds the plant upright"}]}

Return ONLY one JSON object (no quiz questions):
{
  "title": "...",
  "description": "one short sentence",
  "contentType": "interactive",
  "difficulty": "beginner",
  "content": "plain text join of text blocks",
  "learningObjectives": ["exact outcome"],
  "tags": ["practice"],
  "duration": 10,
  "visualBriefs": [{"id":"vb-1","skillFocus":"...","diagramType":"labeled_boxes","params":{"title":"...","items":[{"label":"...","text":"..."}]},"brief":"..."}],
  "contentBlocks": [
    {"type":"text","text":"2–4 sentences with {{term:...}} / {{example:...}} where useful"},
    {"type":"diagram","briefId":"vb-1"},
    {"type":"text","text":"Short example or activity"}
  ]
}`;
};

export const buildQuizChunkPrompt = (
  ctx,
  shell,
  lessonIndex,
  totalLessons,
  chunk,
  avoidStems = [],
  quizExemplarsBlock = '',
  targetCount = CHUNK_SIZE
) => {
  const title = shell?.title || `Lesson ${lessonIndex}`;
  const objectives = (shell?.learningObjectives || ctx.sourceOutcomes.slice(0, 2))
    .map((o, i) => `${i + 1}. ${o}`)
    .join('\n');
  const { profile } = ctx;
  const band = ctx.complexityBand || getComplexityBand(ctx.gradeNumber);
  const caps = childWordCaps(ctx.gradeNumber ?? ctx.grade);
  const ageGroup = ctx.ageGroup || band.ageGroup;
  const diagramTypeList = profile.allowedDiagramTypes.join('|');
  const avoidBlock =
    avoidStems.length > 0
      ? `\nDo NOT repeat or lightly reword any of these existing questions (use different values, situations and wording):\n${avoidStems
          .slice(0, 30)
          .map((s) => `- ${s.slice(0, 80)}`)
          .join('\n')}\n`
      : '';
  const concreteDiagramLine = prefersConcreteDiagrams(ctx.gradeNumber)
    ? `\nAt this grade prefer concrete figure types a child can literally count or point at — object_quantity (repeated icons of the named object), counting_circles (only when no object is named), number_line, fraction_bars, rectangle, cube. Do NOT use labeled_boxes for counting or "N of [object]" — that draws text in a rectangle, not the object.\n${CONCRETE_DIAGRAM_MAGNITUDE_LINE}`
    : '';
  const countIntoBoxFit =
    prefersConcreteDiagrams(ctx.gradeNumber) &&
    /mathematics/i.test(String(ctx.subject?.name || '')) &&
    /number|count|add|subtract|whole/i.test(
      `${ctx.strand?.name || ''} ${ctx.subStrand?.name || ''}`
    );
  const interactionTypeBlock = `INTERACTION TYPES — set interactionType on every question (this field is real and is graded):
- "numeric_entry": the learner types the answer on a keypad. No options. Set params:{a,b,layout:"vertical"}, answerFormula:"a + b", question:"Add." The figure is a vertical column (stacked digits, a line, answer underneath) — never a shopkeeper story. Use this for bare computation.
- "drag_to_target": the learner drags objects into a box until the count is right. Set activity:"count_into_box", params:{a,b,target,objectPool,objectKind}, answerFormula:"a + b". options may be []. Use this for "show this many" / "how many altogether" with objects to place.
- "multiple_choice": 3-4 options and correctAnswerIndex. Use for comparisons, sequencing, word choice, shape identification. Options may be plain strings OR {diagramType,params} picture options when the choice is itself a quantity or shape.
${
  countIntoBoxFit || isGradeOneAdditionContext(ctx)
    ? `At Grade ${ctx.grade} for counting/addition: include at least 2 numeric_entry items (vertical column, question "Add."), at least 2 drag_to_target items (place objects), and at least 1 multiple_choice item whose options are picture options (object_quantity icons or shapes) — not Unicode dots. Remaining items stay multiple_choice text when the work is abstract (which number is bigger). Do not write word-problem stems for numeric_entry.`
    : 'Use drag_to_target only when the task is literally counting objects into a set. Use numeric_entry for simple one-step computation. Do not replace MCQ elsewhere.'
}`;
  const additionTemplateBlock = isGradeOneAdditionContext(ctx)
    ? `
GRADE 1 ADDITION TEMPLATE SLICE:
- The GRADE COMPLEXITY CEILING above applies in full to every template question: the rendered
  "question" and the "questionText" pattern must both fit inside it.
  numeric_entry items are NOT a sentence — question is "Add." and the digits live in the column.
  Word-problem stems are not used for numeric_entry.
- For every TWO-OPERAND addition question, set template:true and include:
  questionText with both {a} and {b} (admin/debug pattern); params:{a,b,layout:"vertical"}; constraints; answerFormula:"a + b".
- Derive constraints from the exact outcome:
  * two single digits: a:[1,9], b:[1,9], sumMax:10
  * two-digit + one-digit without regrouping: a:[10,99], b:[1,9], sumMax:100, noRegrouping:true
  * multiples of ten: a:[10,90], b:[10,90], aStep:10, bStep:10, sumMax:100
- Always include operation:"addition". Never exceed the outcome's sum limit.
- Formula results must be non-negative integers and never duplicate the correct answer or each other
  for ANY valid pair in the constraint range. Safe examples are a+b-1, a+b+1 and a+b+2.
- Three-addend and missing-pattern questions are not supported by this Phase 1 template engine:
  set template:false and omit all template-only fields for those questions.
- Include at least 4 valid template:true questions in this chunk when the selected outcomes permit it.
- At least 2 of those MUST be interactionType:"numeric_entry" with params:{a,b,layout:"vertical"} and answerFormula:"a + b". question MUST be "Add." — stacked digits, not a sentence. options must be [].
- At least 2 MUST be interactionType:"drag_to_target" with activity:"count_into_box" so the learner places objects into a box. params must include target (a+b), objectPool (> target), and objectKind (ball, banana, apple, bead, block, …).
- Include at least 1 multiple_choice item with picture options: each option is {diagramType:"object_quantity", params:{objectKind,count}} rather than a number string or Unicode dots.
`
    : '';
  return `Create PART "${chunk.label}" of the adaptive QUIZ BANK for Kenyan CBC lesson "${title}" (lesson ${lessonIndex} of ${totalLessons}, Grade ${ctx.grade}, for ${ageGroup}).

Outcomes:
${objectives}
Topic: ${ctx.subject.name} · ${ctx.strand.name} · ${ctx.subStrand.name}
Teaching summary: ${String(shell?.content || '').slice(0, 400)}

${profile.quizStyle}

${buildComplexityBlock(ctx.grade, band, ageGroup)}

${interactionTypeBlock}

THIS PART: ${chunk.bloomFocus(band)}
${chunk.matrixRule(band)}
MODALITY MIX for ${ctx.subject.name}: ${profile.modalityMixText} Treat that as the intended overall balance for the whole bank, not a target to exceed.
${avoidBlock}${quizExemplarsBlock ? `\n${quizExemplarsBlock}\n` : ''}
Return ONLY one JSON object:
{
  "quiz": {
    "questions": [ /* EXACTLY ${targetCount} items */ ]
  }
}

COMPACT QUESTION SHAPE — include ONLY:
- question, interactionType (multiple_choice, numeric_entry, or drag_to_target)
- for multiple_choice: options (3-4 strings OR {diagramType,params} picture options), correctAnswerIndex
- for numeric_entry: params {a,b,layout:"vertical"}, answerFormula, question "Add."; options must be []
- for drag_to_target: activity "count_into_box", params {a,b,target,objectPool,objectKind}, answerFormula; options may be []
- explanation (max ${caps.explanation} words)
- distractors:[{"optionIndex":number,"misconception":"max ${caps.misconception} words"}] for wrong MCQ options
- reviewRationale:[{"optionIndex":number,"text":"..."}] for EVERY MCQ option, correct and wrong
- learningOutcomeIndex, bloomLevel, modality, difficulty
Do NOT include id, type, points, skillFocus, optionExplanations, feedbackCorrect or feedbackIncorrect; the server adds them.

reviewRationale is ADMIN-REVIEW-ONLY and is never shown to a learner, so write it for an adult
reviewer: 1-2 full sentences, 20-30 words per option. For the correct option say precisely why it
is right; for each wrong option say exactly which wrong step, rule or misunderstanding produces it.
"explanation" (${caps.explanation} words) and each "misconception" (${caps.misconception} words) are the learner-facing strings and MUST
stay that short (the server drops any that are longer) — put the longer reasoning in reviewRationale only, never in them.
Write them calm and plain: no "Well done", no "Great job", no exclamation marks.

Visual questions MUST include "diagram": { "diagramType": one of ${diagramTypeList}, "params":{...}, "brief":"..." }.
- "params" must hold real, specific values for THIS question — never {} and never generic placeholders.
- "brief" must describe the actual figure to draw, in your own words. Never restate the question as the brief.
- If you cannot design a genuine figure for a question, do NOT tag it visual — use practice or text_steps.${concreteDiagramLine}
text_steps questions MUST include steps[] (max 3 short steps), except numeric_entry vertical columns — the server fills those from {a,b} (align, add ones, carry, total). Do not author steps for those.
NEVER reuse vb-1/vb-2 for quiz diagrams.
Match diagram type to topic. Diagram content must match the question exactly (same numbers, words, steps).
${additionTemplateBlock}
${profile.mathRule}
Keep every learner-facing string concise. Return complete valid JSON only — do not truncate. No markdown fences.`;
};
