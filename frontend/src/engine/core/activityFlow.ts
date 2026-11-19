// Mirror of backend/engine/rules/kinds.js needsDemoForKind (B4). Keep the two the same.
// Struggling kind: 2 wrong "you do" answers of one kind in a row bring that kind's demo / "we do" back; other kinds carry on.
export type FlowAnswer = { kind?: string; mode: 'show' | 'try' | 'alone'; correct?: boolean }

export const WRONG_YOU_DO_TO_RESTART_KIND = 2

export const needsDemoForKind = (answers: FlowAnswer[], kind?: string): boolean => {
  const key = kind || '_'
  let wrong = 0
  for (let i = answers.length - 1; i >= 0; i--) {
    const a = answers[i]
    if ((a.kind || '_') !== key) continue
    if (a.mode === 'show' || a.mode === 'try') break // a demo or "we do" of this kind resets the count
    if (a.correct) break
    wrong += 1
  }
  return wrong >= WRONG_YOU_DO_TO_RESTART_KIND
}
