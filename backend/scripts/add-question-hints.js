/**
 * Backfill learner hints (help ladder step 1) on existing fixed-pool quiz questions.
 *
 * Usage:
 *   node scripts/add-question-hints.js            # dry run: prints hints, writes nothing
 *   node scripts/add-question-hints.js --write    # saves hints into lesson.quiz.questions
 *   node scripts/add-question-hints.js --limit=3  # first 3 lessons only
 *
 * Skips template-backed quizzes (numbers change per child, so one fixed hint would
 * be wrong) and any question that already has a hint. Hints that give away the
 * answer are dropped by cleanHint. Calls the configured AI provider; review a dry
 * run before using --write.
 */
import 'dotenv/config';
import { Lesson } from '../models/Lesson.js';
import { generateContent } from '../providers/contentProvider.js';
import { extractJsonText } from '../admin/services/lessonGeneration/contentFormatter.js';
import { isTemplateBackedQuiz } from '../utils/quizSessionSize.js';
import { cleanHint } from '../utils/questionHint.js';
import { childWordCaps } from '../utils/childWordCaps.js';

const write = process.argv.includes('--write');
const limitArg = process.argv.find((a) => a.startsWith('--limit='));
const limit = limitArg ? Number(limitArg.split('=')[1]) : Infinity;
const BATCH = 15;

const eligible = (q) =>
  q &&
  !q.hint &&
  q.template !== true &&
  !q.params &&
  ['multiple_choice', 'odd_one_out', undefined].includes(q.interactionType) &&
  Array.isArray(q.options) &&
  q.options.length >= 2 &&
  q.options.every((o) => typeof o === 'string');

const buildPrompt = (grade, batch) => `Write one hint per question for Kenyan Grade ${grade} children.
A hint is a nudge toward the METHOD, at most ${childWordCaps(grade).hint} words, in simple words a child that age can read.
Say what to notice or try, not the full method. Never state or imply the answer.
Never use a number or word that is one of the options. Never reword the question as the hint.
Return ONLY a JSON array: [{"id":"<question id>","hint":"..."}] with one item per question.

${batch
  .map((q) => `id: ${q.id}\nquestion: ${q.question}\noptions: ${q.options.join(' | ')}`)
  .join('\n\n')}`;

const lessons = (await Lesson.findByStatus('approved')).filter(
  (l) => l.quiz?.questions?.length && !isTemplateBackedQuiz(l.quiz)
);

let done = 0;
let added = 0;
let dropped = 0;
for (const lesson of lessons) {
  if (done >= limit) break;
  const questions = lesson.quiz.questions;
  const todo = questions.filter(eligible);
  if (!todo.length) continue;
  done += 1;
  console.log(`\n${lesson.title} (Grade ${lesson.grade}): ${todo.length} question(s)`);
  for (let i = 0; i < todo.length; i += BATCH) {
    const batch = todo.slice(i, i + BATCH);
    const { text } = await generateContent({
      prompt: buildPrompt(lesson.grade, batch),
      maxTokens: 2000,
      label: `hints ${lesson.title}`
    });
    let items = [];
    try {
      items = JSON.parse(extractJsonText(text));
    } catch {
      console.warn('  unparseable AI reply, skipping this batch');
      continue;
    }
    const byId = new Map(batch.map((q) => [q.id, q]));
    for (const item of items) {
      const q = byId.get(item?.id);
      if (!q) continue;
      const hint = cleanHint(item.hint, q, lesson.grade);
      if (!hint) {
        dropped += 1;
        continue;
      }
      q.hint = hint;
      added += 1;
      console.log(`  ${q.question}\n    hint: ${hint}`);
    }
  }
  if (write) await Lesson.update(lesson.id, { quiz: lesson.quiz });
}

console.log(`\n${added} hint(s) ${write ? 'saved' : 'drafted (dry run, nothing saved)'}; ${dropped} dropped.`);
