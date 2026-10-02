export const ADDITION_LADDER = [
  {
    id: 'add-singles-easy-numeric',
    family: 'addition',
    rung: 'singles_to_10',
    outcomeMatch: /2-single digit|two single.?digit|putting objects together|'\+' and '='|addition sentences/i,
    difficulty: 'easy',
    interactionType: 'numeric_entry',
    skillFocus: 'Add two single-digit numbers up to 10',
    bloomLevel: 'apply',
    modality: 'practice',
    questionText: '{a} + {b}',
    answerFormula: 'a + b',
    constraints: { a: [1, 5], b: [1, 5], sumMax: 10, operation: 'addition' },
    seed: { a: 2, b: 3 }
  },
  {
    id: 'add-singles-mid-numeric',
    family: 'addition',
    rung: 'singles_to_10',
    outcomeMatch: /2-single digit|two single.?digit|putting objects together|'\+' and '='|addition sentences/i,
    difficulty: 'intermediate',
    interactionType: 'numeric_entry',
    skillFocus: 'Add two single-digit numbers up to 10',
    bloomLevel: 'apply',
    modality: 'practice',
    questionText: '{a} + {b}',
    answerFormula: 'a + b',
    constraints: { a: [1, 9], b: [1, 9], sumMax: 10, operation: 'addition' },
    seed: { a: 4, b: 6 }
  },
  {
    id: 'add-singles-easy-drag',
    family: 'addition',
    rung: 'singles_to_10',
    outcomeMatch: /2-single digit|two single.?digit|putting objects together|model addition/i,
    difficulty: 'easy',
    interactionType: 'drag_to_target',
    skillFocus: 'Model addition as putting objects together',
    bloomLevel: 'apply',
    modality: 'visual',
    questionText: 'How many is {a} plus {b}?',
    answerFormula: 'a + b',
    constraints: { a: [1, 5], b: [1, 5], sumMax: 10, operation: 'addition' },
    seed: { a: 2, b: 3 }
  },
  {
    id: 'add-twodigit-mid-numeric',
    family: 'addition',
    rung: 'two_digit_one_digit',
    outcomeMatch: /2-digit number to a 1-digit|two-digit.*one-digit|without regrouping/i,
    difficulty: 'intermediate',
    interactionType: 'numeric_entry',
    skillFocus: 'Add a 2-digit number and a 1-digit number without regrouping',
    bloomLevel: 'apply',
    modality: 'practice',
    questionText: '{a} + {b}',
    answerFormula: 'a + b',
    constraints: {
      a: [10, 99],
      b: [1, 9],
      sumMax: 100,
      noRegrouping: true,
      operation: 'addition'
    },
    seed: { a: 12, b: 4 }
  },
  {
    id: 'add-twodigit-mid-steps',
    family: 'addition',
    rung: 'two_digit_one_digit',
    outcomeMatch: /2-digit number to a 1-digit|two-digit.*one-digit|without regrouping/i,
    difficulty: 'intermediate',
    interactionType: 'numeric_entry',
    skillFocus: 'Add a 2-digit number and a 1-digit number without regrouping',
    bloomLevel: 'apply',
    modality: 'text_steps',
    questionText: '{a} + {b}',
    answerFormula: 'a + b',
    constraints: {
      a: [10, 99],
      b: [1, 9],
      sumMax: 100,
      noRegrouping: true,
      operation: 'addition'
    },
    seed: { a: 23, b: 4 }
  },
  {
    id: 'add-twodigit-adv-numeric',
    family: 'addition',
    rung: 'two_digit_one_digit',
    outcomeMatch: /2-digit number to a 1-digit|two-digit.*one-digit|without regrouping/i,
    difficulty: 'advanced',
    interactionType: 'numeric_entry',
    skillFocus: 'Add a 2-digit number and a 1-digit number without regrouping',
    bloomLevel: 'apply',
    modality: 'practice',
    questionText: '{a} + {b}',
    answerFormula: 'a + b',
    constraints: {
      a: [20, 99],
      b: [1, 9],
      sumMax: 100,
      noRegrouping: true,
      operation: 'addition'
    },
    seed: { a: 31, b: 5 }
  },
  {
    id: 'add-tens-mid-numeric',
    family: 'addition',
    rung: 'multiples_of_ten',
    outcomeMatch: /multiples of 10/i,
    difficulty: 'intermediate',
    interactionType: 'numeric_entry',
    skillFocus: 'Add multiples of 10 up to 100',
    bloomLevel: 'apply',
    modality: 'practice',
    questionText: '{a} + {b}',
    answerFormula: 'a + b',
    constraints: {
      a: [10, 90],
      b: [10, 90],
      aStep: 10,
      bStep: 10,
      sumMax: 100,
      operation: 'addition'
    },
    seed: { a: 20, b: 30 }
  }
];

export const GRADE3_ADDITION_LADDER = [
  {
    id: 'add-g3-3plus2-no-regroup',
    family: 'addition',
    rung: 'three_plus_two_no_regroup',
    outcomeMatch: /3-digit number to up to a 2-digit number without regrouping/i,
    difficulty: 'easy',
    interactionType: 'numeric_entry',
    skillFocus: 'Add a 3-digit number to a 2-digit number without regrouping',
    bloomLevel: 'apply',
    modality: 'practice',
    question: 'Add.',
    questionText: '{a} + {b}',
    answerFormula: 'a + b',
    params: { layout: 'vertical', operation: 'add' },
    constraints: {
      a: [100, 999],
      b: [10, 99],
      sumMax: 1000,
      noRegrouping: true,
      operation: 'addition'
    },
    seed: { a: 123, b: 45 },
    distractorFormulas: [
      { id: 'wrong_op', formula: 'a - b', misconception: 'subtracted instead of add' },
      { id: 'off_by_ten', formula: 'a + b + 10', misconception: 'off by ten' },
      { id: 'digit_slip', formula: 'a + b + 1', misconception: 'ones digit slip' }
    ]
  },
  {
    id: 'add-g3-3plus2-single-regroup',
    family: 'addition',
    rung: 'three_plus_two_single_regroup',
    outcomeMatch: /3-digit number to up to a 2-digit number with single regrouping/i,
    difficulty: 'intermediate',
    interactionType: 'numeric_entry',
    skillFocus: 'Add a 3-digit number to a 2-digit number with single regrouping',
    bloomLevel: 'apply',
    modality: 'practice',
    question: 'Add.',
    questionText: '{a} + {b}',
    answerFormula: 'a + b',
    params: { layout: 'vertical', operation: 'add' },
    constraints: {
      a: [100, 999],
      b: [10, 99],
      sumMax: 1000,
      singleRegrouping: true,
      operation: 'addition'
    },
    seed: { a: 125, b: 17 },
    distractorFormulas: [
      { id: 'wrong_op', formula: 'a - b', misconception: 'subtracted instead of add' },
      { id: 'off_by_ten', formula: 'a + b + 10', misconception: 'off by ten' },
      { id: 'digit_slip', formula: 'a + b + 1', misconception: 'ones digit slip' }
    ]
  },
  {
    id: 'add-g3-3plus3-no-regroup',
    family: 'addition',
    rung: 'three_plus_three_no_regroup',
    difficulty: 'intermediate',
    interactionType: 'numeric_entry',
    outcomeMatch: /two 3-digit numbers without regrouping/i,
    skillFocus: 'Add two 3-digit numbers without regrouping',
    bloomLevel: 'apply',
    modality: 'practice',
    question: 'Add.',
    questionText: '{a} + {b}',
    answerFormula: 'a + b',
    params: { layout: 'vertical', operation: 'add' },
    constraints: {
      a: [100, 999],
      b: [100, 999],
      sumMax: 1000,
      noRegrouping: true,
      operation: 'addition'
    },
    seed: { a: 214, b: 321 },
    distractorFormulas: [
      { id: 'wrong_op', formula: 'a', misconception: 'forgot to add the second number' },
      { id: 'off_by_ten', formula: 'a + b + 10', misconception: 'off by ten' },
      { id: 'digit_slip', formula: 'a + b + 1', misconception: 'ones digit slip' }
    ]
  },
  {
    id: 'add-g3-3plus3-single-regroup',
    family: 'addition',
    rung: 'three_plus_three_single_regroup',
    outcomeMatch: /two 3-digit numbers with single regrouping/i,
    difficulty: 'advanced',
    interactionType: 'numeric_entry',
    skillFocus: 'Add two 3-digit numbers with single regrouping',
    bloomLevel: 'apply',
    modality: 'practice',
    question: 'Add.',
    questionText: '{a} + {b}',
    answerFormula: 'a + b',
    params: { layout: 'vertical', operation: 'add' },
    constraints: {
      a: [100, 999],
      b: [100, 999],
      sumMax: 1000,
      singleRegrouping: true,
      operation: 'addition'
    },
    seed: { a: 218, b: 327 },
    distractorFormulas: [
      { id: 'wrong_op', formula: 'a', misconception: 'forgot to add the second number' },
      { id: 'off_by_ten', formula: 'a + b + 10', misconception: 'off by ten' },
      { id: 'digit_slip', formula: 'a + b + 1', misconception: 'ones digit slip' }
    ]
  }
];
