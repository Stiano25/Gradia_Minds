import test from 'node:test';
import assert from 'node:assert/strict';
import { childWordCaps, CALM_FALLBACKS, textWithinWords, calmFeedback, countWords } from '../utils/childWordCaps.js';
import { cleanHint } from '../utils/questionHint.js';
import { getComplexityBand, countStemWords } from '../admin/services/lessonGeneration/contentFormatter.js';
import { normalizeQuiz } from '../admin/services/lessonGenerationService.js';

test('word caps by grade: 5 in Grade 1, 8 in Grades 2-3, older limits from Grade 4', () => {
  assert.deepEqual([childWordCaps(1).stem, childWordCaps('1').hint, childWordCaps(0).explanation], [5, 5, 5]);
  assert.deepEqual([childWordCaps(2).stem, childWordCaps(3).hint, childWordCaps(3).misconception, childWordCaps(3).story], [8, 8, 8, 8]);
  assert.deepEqual([childWordCaps(4).stem, childWordCaps(4).explanation, childWordCaps(5).hint, childWordCaps(5).misconception], [null, 16, 12, 8]);
  assert.equal(childWordCaps(null).enforced, false);
});

test('stem ceiling: Grade 1 five words, Grades 2 and 3 eight words, Grade 4 and 5 keep twenty', () => {
  assert.equal(getComplexityBand(1).maxWords, 5);
  assert.equal(getComplexityBand(2).maxWords, 8);
  assert.equal(getComplexityBand(3).maxWords, 8);
  assert.equal(getComplexityBand(4).maxWords, 20);
  assert.equal(getComplexityBand(7).constrained, false);
  assert.ok(getComplexityBand(1).rules.some((r) => r === 'At most 5 words in the stem.'));
  assert.ok(getComplexityBand(3).rules.some((r) => r === 'At most 8 words in the stem in total.'));
  assert.equal(countStemWords('How many mangoes are here?'), 5);
});

test('hints: word cap per grade on top of the character cap', () => {
  const q = { options: ['5', '7'], correctAnswerIndex: 1 };
  assert.equal(cleanHint('Look at the tens.', q, 1), 'Look at the tens.');
  assert.equal(cleanHint('Count on from the bigger one.', q, 1), null);
  assert.equal(cleanHint('Count on from the bigger one.', q, 2), 'Count on from the bigger one.');
  assert.equal(cleanHint('Try to count on from the bigger one, then check.', q, 3), null);
  assert.equal(cleanHint('Try to count on from the bigger one, then check.', q, 4), 'Try to count on from the bigger one, then check.');
  assert.equal(cleanHint('one two three four five six seven eight nine ten eleven twelve thirteen', q, 5), null);
});

test('fallbacks are calm and short; praise and exclamations are refused', () => {
  for (const text of Object.values(CALM_FALLBACKS)) {
    assert.ok(countWords(text) <= 5, text);
    assert.equal(calmFeedback(text), text);
  }
  assert.equal(calmFeedback('Well done!'), '');
  assert.equal(calmFeedback('Now you try.'), '');
  assert.equal(textWithinWords('a b c d e f', 5), '');
  assert.equal(textWithinWords(' a  b c ', 5), 'a b c');
});

const raw = (extra = {}) => ({
  questions: [{
    question: 'Which is more?',
    options: ['5', '7', '6'],
    correctAnswerIndex: 1,
    explanation: 'Seven is more than five because it comes later.',
    distractors: [
      { optionIndex: 0, misconception: 'Picked the smaller number by mistake here' },
      { optionIndex: 2, misconception: 'Counted wrong.' }
    ],
    learningOutcomeIndex: 1,
    bloomLevel: 'understand',
    modality: 'practice',
    difficulty: 'easy',
    ...extra
  }]
});
const norm = (extra, gradeNumber) => normalizeQuiz(raw(extra), ['Compare numbers'], { modalityCycle: ['practice'] }, { gradeNumber }).questions[0];

test('normalizeQuiz drops learner text over the grade cap and uses calm short fallbacks', () => {
  const g1 = norm({}, 1);
  assert.equal(g1.explanation, '');
  assert.equal(g1.optionExplanations[1], CALM_FALLBACKS.explanation);
  assert.equal(g1.optionExplanations[0], CALM_FALLBACKS.misconception);
  assert.equal(g1.optionExplanations[2], 'Counted wrong.');
  assert.equal(g1.feedbackCorrect, CALM_FALLBACKS.feedbackCorrect);
  assert.equal(g1.feedbackIncorrect, CALM_FALLBACKS.feedbackIncorrect);
  const g3 = norm({ explanation: 'Seven is more than five.' }, 3);
  assert.equal(g3.explanation, 'Seven is more than five.');
  assert.equal(norm({}, 3).explanation, '');
  // Grade 4 keeps the old 16-word explanation limit; with no grade nothing is dropped
  assert.equal(norm({}, 4).explanation, 'Seven is more than five because it comes later.');
  assert.equal(norm({}, null).explanation, 'Seven is more than five because it comes later.');
});

test('normalizeQuiz: supplied praise in feedback is replaced; long hints are dropped by grade', () => {
  const q = norm({ feedbackCorrect: 'Well done!', feedbackIncorrect: 'Review this skill and try again with care today please.', hint: 'Compare the tens first.' }, 2);
  assert.equal(q.feedbackCorrect, 'Yes.');
  assert.equal(q.feedbackIncorrect, 'Try again.');
  assert.equal(q.hint, 'Compare the tens first.');
  assert.equal(norm({ hint: 'Look at both numbers and think about which comes later.' }, 2).hint, undefined);
  for (const bad of [q.feedbackCorrect, q.feedbackIncorrect]) assert.ok(!/well done|!/i.test(bad));
});
