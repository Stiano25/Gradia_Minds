import assert from 'node:assert/strict';
import {
  expectedScalarForQuestion,
  inferQuestionOperation
} from '../utils/expectedScalar.js';
import {
  resolveColumnOperation,
  renderHorizontalSubtractionStem,
  HORIZONTAL_SUBTRACTION_PATTERN
} from '../utils/additionLayout.js';
import {
  makeNumericEntryQuestion,
  twistNumericEntryQuestion
} from '../utils/numericEntry.js';
import { computePracticeScore } from '../utils/practiceScore.js';

console.log('--- 1. Testing Subtraction Grading Fix ---');

// Case 1: The exact bug from implement.md:
// "08-94=4. The app said: 'The answer is 192.' When a question has no formula and no operation set, the checker falls back to adding the two numbers."
const g1SubItem = {
  id: 'test-sub-1',
  question: '98 - 94 =',
  params: { a: 98, b: 94 }
  // Notice: no answerFormula, no params.operation!
};
assert.equal(inferQuestionOperation(g1SubItem), 'subtract', 'Infers subtract from stem');
assert.equal(expectedScalarForQuestion(g1SubItem), 4, '98 - 94 must equal 4, NOT 192');

// Case 2: Vertical instruction "Subtract."
const verticalSub = {
  id: 'test-sub-2',
  question: 'Subtract.',
  params: { a: 8, b: 6, layout: 'vertical' }
};
assert.equal(inferQuestionOperation(verticalSub), 'subtract');
assert.equal(expectedScalarForQuestion(verticalSub), 2);

// Case 3: questionText has {a} - {b}
const formulaTextSub = {
  id: 'test-sub-3',
  questionText: '{a} - {b}',
  params: { a: 45, b: 21 }
};
assert.equal(inferQuestionOperation(formulaTextSub), 'subtract');
assert.equal(expectedScalarForQuestion(formulaTextSub), 24);

// Case 4: skillFocus indicates subtraction
const skillFocusSub = {
  id: 'test-sub-4',
  skillFocus: 'Subtraction without borrowing',
  params: { a: 50, b: 20 }
};
assert.equal(inferQuestionOperation(skillFocusSub), 'subtract');
assert.equal(expectedScalarForQuestion(skillFocusSub), 30);

// Case 5: Normal addition still works perfectly
const normalAdd = {
  id: 'test-add-1',
  question: 'Add.',
  skillFocus: 'Addition',
  params: { a: 32, b: 6, layout: 'vertical' }
};
assert.equal(inferQuestionOperation(normalAdd), 'add');
assert.equal(expectedScalarForQuestion(normalAdd), 38);

// Case 6: Indeterminate question does NOT guess addition
const unknownItem = {
  id: 'test-unknown-1',
  question: 'Calculate',
  params: { a: 10, b: 5 }
};
assert.equal(inferQuestionOperation(unknownItem), null);
assert.equal(expectedScalarForQuestion(unknownItem), null, 'Does NOT assume addition when operation is unknown');

console.log('✓ Subtraction grading fixed: right answers are marked right, 98 - 94 = 4 (not 192)');

console.log('\n--- 2. Testing Subtraction Twin Generator ---');
const subQuestion = makeNumericEntryQuestion({
  a: 9,
  b: 4,
  operation: 'subtract',
  layout: 'vertical'
});
assert.equal(subQuestion.params.operation, 'subtract');
const twistedSub = twistNumericEntryQuestion(subQuestion);
assert.equal(twistedSub.ok, true);
assert.equal(twistedSub.question.params.operation, 'subtract');
assert.equal(twistedSub.question.answerFormula, 'a - b');
assert.equal(expectedScalarForQuestion(twistedSub.question), 5, 'Twisted subtraction grades correctly');
console.log('✓ Subtraction numeric entry twins preserve subtract operation and formula');

console.log('\n--- 3. Testing Twin Question Half-Marks Scoring ---');
// Scenario A: 4 main questions, 1 twin question.
// Main: 3 correct, 1 wrong (earned 3.0 / 4.0)
// Twin: 1 correct (earned 0.5 / 0.5)
// Total earned: 3.5 out of 4.5
// Expected percentage: Math.round((3.5 / 4.5) * 100) = 78%
const mockSessionA = {
  answered: [
    { questionId: 'q1', phase: 'main', correct: true },
    { questionId: 'q2', phase: 'main', correct: false },
    { questionId: 'q3', phase: 'main', correct: true },
    { questionId: 'q4', phase: 'main', correct: true },
    { questionId: 'q2-twin', phase: 'twin', correct: true, isTwin: true }
  ],
  mainScoreTotal: 4,
  mainScoreCorrect: 3,
  twinScoreTotal: 0.5,
  twinScoreCorrect: 0.5
};

const practiceScoreA = computePracticeScore(mockSessionA, {});
assert.equal(practiceScoreA.total, 4.5, 'Total marks includes 0.5 for twin');
assert.equal(practiceScoreA.creditSum, 3.5, 'Earned credit includes 0.5 for twin');
assert.equal(practiceScoreA.percentage, 78, '3.5 / 4.5 = 78%');

// Scenario B: Twin question was answered WRONG
// Main: 3.0 / 4.0
// Twin: 0.0 / 0.5
// Total earned: 3.0 out of 4.5 -> 67%
const mockSessionB = {
  answered: [
    { questionId: 'q1', phase: 'main', correct: true },
    { questionId: 'q2', phase: 'main', correct: false },
    { questionId: 'q3', phase: 'main', correct: true },
    { questionId: 'q4', phase: 'main', correct: true },
    { questionId: 'q2-twin', phase: 'twin', correct: false, isTwin: true }
  ],
  mainScoreTotal: 4,
  mainScoreCorrect: 3,
  twinScoreTotal: 0.5,
  twinScoreCorrect: 0.0
};
const practiceScoreB = computePracticeScore(mockSessionB, {});
assert.equal(practiceScoreB.total, 4.5);
assert.equal(practiceScoreB.creditSum, 3.0);
assert.equal(practiceScoreB.percentage, 67, '3.0 / 4.5 = 67%');

console.log('✓ Twin questions correctly award half marks (0.5 weight) in percentage progress');

console.log('\n=== ALL PHASE 1 VERIFICATION TESTS PASSED ===');

