// Parent report (Grades 7-9): every tuning number lives in this one file
// (starting values to tune from pilot data). No parent-report number appears
// anywhere else in the code.

export const parentReportMasteryConfig = Object.freeze({
  onTrackMinLevel: 1, // a lesson worked on this week counts as on track from this level up
  lowScorePercent: 60, // a lesson whose score is below this is never called on track
  gapMaxListed: 3 // most gap lessons named per family
});

export default parentReportMasteryConfig;
