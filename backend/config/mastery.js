// Mastery levels: every tuning number lives in this one file (starting values
// to tune from pilot data). No mastery number appears anywhere else in the code.

export const masteryConfig = Object.freeze({
  bkt: {
    pInit: 0.2, // chance the learner already knows a node before any answer
    pLearn: 0.15, // chance of learning it after each counted answer
    pSlip: 0.1, // knows it but answers wrong
    pGuess: 0.05 // does not know it but answers right (typed answers, so low)
  },
  hintedCorrectWeight: 0.5, // a right answer after a hint counts as half evidence
  weDoCorrectWeight: 0.5, // a right We do answer is guided, so it counts half; a wrong one counts fully
  learned: {
    minEstimate: 0.95, // estimate needed to count as Learned
    minPracticeAnswers: 5, // practice answers needed in one sitting to count as Learned
    minHarderBandRight: 1 // of those, how many must be right first tries at band standard or exam
  },
  levels: {
    1: { checksToRise: 1, gapDays: 2 }, // Learned -> Remembering
    2: { checksToRise: 2, gapDays: 7 }, // Remembering -> Holding
    3: { checksToRise: 2, gapDays: 17 }, // Holding -> Strong
    4: { checksToRise: 1, gapDays: 30 }, // Strong -> Mastered
    5: { checksToRise: 0, gapDays: 60, gapGrowth: 1.5, maxGapDays: 120 } // Mastered (top); gap grows x1.5 per right due check, at most 120
  },
  wrongCheckRetryDays: 2, // next check after a wrong check
  wrongChecksForRefresh: 2, // wrong checks in a row that give "Needs refresh"
  stuck: {
    maxNodeAnswers: 12, // counted node answers without reaching Learned
    missesInARow: 3 // wrong node answers in a row
  },
  fade: {
    afterDays: 21, // not practised for this long
    amount: 0.05 // estimate drop per afterDays period without practice, never below pInit
  },
  recentMistakesLimit: 10, // keep this many wrong first tries for the recentMistakes summary
  reviewPicksMax: 6 // most lessons the weakest-first review list returns
});

// Human-facing name for each mastery level, keyed by level number. Reports and,
// later, screens read these names (1 = Learned, 5 = Mastered). "Needs refresh"
// is a state, not a level.
export const levelNames = Object.freeze({
  1: 'Learned',
  2: 'Remembering',
  3: 'Holding',
  4: 'Strong',
  5: 'Mastered'
});

export default masteryConfig;
