export const SUBTRACTION_LADDER = [
  {
    id: 'sub-singles-numeric',
    family: 'subtraction',
    rung: 'single_digit_minus_single_digit',
    outcomeMatch: /subtract single digit|single digit numbers|taking away|subtraction sentences/i,
    difficulty: 'easy',
    interactionType: 'numeric_entry',
    skillFocus: 'Subtract single-digit numbers',
    bloomLevel: 'apply',
    modality: 'practice',
    question: 'Subtract.',
    questionText: '{a} - {b}',
    answerFormula: 'a - b',
    params: { layout: 'vertical', operation: 'subtract' },
    constraints: {
      a: [2, 9],
      b: [1, 8],
      operation: 'subtraction',
      positiveDiff: true
    },
    seed: { a: 7, b: 3 },
    distractorFormulas: [
      { id: 'added', formula: 'a + b', misconception: 'added instead of subtract' },
      { id: 'off_high', formula: 'a - b + 1', misconception: 'counted one too many' },
      { id: 'off_low', formula: 'a - b - 1', misconception: 'counted one too few' }
    ]
  },
  {
    id: 'sub-tens-numeric',
    family: 'subtraction',
    rung: 'multiples_of_ten_minus_multiples_of_ten',
    outcomeMatch: /subtract multiples of 10|multiples of 10 up to 90/i,
    difficulty: 'intermediate',
    interactionType: 'numeric_entry',
    skillFocus: 'Subtract multiples of 10 up to 90',
    bloomLevel: 'apply',
    modality: 'practice',
    question: 'Subtract.',
    questionText: '{a} - {b}',
    answerFormula: 'a - b',
    params: { layout: 'vertical', operation: 'subtract' },
    constraints: {
      a: [20, 90],
      b: [10, 80],
      aStep: 10,
      bStep: 10,
      operation: 'subtraction',
      positiveDiff: true
    },
    seed: { a: 50, b: 20 },
    distractorFormulas: [
      { id: 'added', formula: 'a + b', misconception: 'added instead of subtract' },
      { id: 'neighbour_high', formula: 'a - b + 10', misconception: 'off by ten' },
      { id: 'neighbour_low', formula: 'a - b - 10', misconception: 'off by ten the other way' }
    ]
  },
  {
    id: 'sub-two-one-numeric',
    family: 'subtraction',
    rung: 'two_digit_minus_one_digit_no_borrow',
    outcomeMatch: /1-digit number from a 2-digit|subtract a 1-digit/i,
    difficulty: 'intermediate',
    interactionType: 'numeric_entry',
    skillFocus: 'Subtract a 1-digit number from a 2-digit number without borrowing',
    bloomLevel: 'apply',
    modality: 'practice',
    question: 'Subtract.',
    questionText: '{a} - {b}',
    answerFormula: 'a - b',
    params: { layout: 'vertical', operation: 'subtract' },
    constraints: {
      a: [21, 99],
      b: [1, 9],
      operation: 'subtraction',
      noBorrowing: true,
      positiveDiff: true
    },
    seed: { a: 45, b: 2 },
    distractorFormulas: [
      { id: 'added', formula: 'a + b', misconception: 'added instead of subtract' },
      { id: 'ones_slip', formula: 'a - b + 1', misconception: 'ones digit slip' },
      { id: 'neighbour', formula: 'a - b - 1', misconception: 'counted one too few' }
    ]
  }
];

/**
 * Grade 2 KICD 1.5: "subtract up to 2-digit numbers without regrouping".
 * Not registered on the Grade 1 ladder — Grade 1 has no 2-digit minus 2-digit outcome.
 */
export const GRADE2_TWO_DIGIT_MINUS_TWO_DIGIT = {
  id: 'sub-two-two-numeric',
  family: 'subtraction',
  rung: 'two_digit_minus_two_digit_no_borrow',
  outcomeMatch: /2-digit numbers without regrouping|subtract up to 2-digit/i,
  difficulty: 'advanced',
  interactionType: 'numeric_entry',
  skillFocus: 'Subtract two 2-digit numbers without borrowing',
  bloomLevel: 'apply',
  modality: 'practice',
  question: 'Subtract.',
  questionText: '{a} - {b}',
  answerFormula: 'a - b',
  params: { layout: 'vertical', operation: 'subtract' },
  constraints: {
    a: [21, 99],
    b: [10, 98],
    operation: 'subtraction',
    noBorrowing: true,
    positiveDiff: true
  },
  seed: { a: 45, b: 21 },
  distractorFormulas: [
    { id: 'added', formula: 'a + b', misconception: 'added instead of subtract' },
    { id: 'ones_slip', formula: 'a - b + 1', misconception: 'ones digit slip' },
    { id: 'tens_slip', formula: 'a - b + 10', misconception: 'tens digit slip' }
  ]
};
