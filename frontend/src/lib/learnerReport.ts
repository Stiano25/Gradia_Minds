export type StepState = 'Building' | 'Struggling' | 'Almost' | 'Mastered' | 'Secure' | 'Stuck'

export type LearnerReportStep = {
  stepId: string
  name: string
  strandKey: string
  strand: string
  state: StepState | null
  accuracyPercent: number | null
  answers: number
  correct: number
  lastSeen: string | null
  note: string | null
}

export type LearnerReportStrand = {
  key: string
  title: string
  stepsFinished: number
  stepsTotal: number
  stepsStarted: number
  correct: number
  answers: number
  accuracyPercent: number | null
  states: Partial<Record<StepState, number>>
  whyRight: number
}

export type PhaseTally = { answers: number; correct: number; percentRight: number | null; enough: boolean }

export type LearnerReportParentHelp = {
  stepId: string
  label: string
  strand: string
  flaggedAt: number
  openedAt: number | null
  phases: {
    A: PhaseTally
    B: PhaseTally
    C: PhaseTally & { retests: PhaseTally }
  }
}

export type LearnerReport = {
  learner: { id: string; name?: string | null; email?: string | null; grade?: string | null }
  generatedAt: string
  summary: {
    stepsFinished: number
    stepsTotal: number
    stepsStarted: number
    strengthsCount: number
    weaknessesCount: number
    attemptCount: number
    accuracyPercent: number | null
  }
  strengths: LearnerReportStep[]
  weaknesses: LearnerReportStep[]
  steady: LearnerReportStep[]
  strandBreakdown: LearnerReportStrand[]
  recentActivities: Array<{ stepId: string; name: string; strand: string; at: string; correct: number; total: number }>
  knowsWhy: {
    rightCount: number
    stepsAsked: number
    steps: Array<{ stepId: string; name: string; strand: string; rightCount: number }>
  }
  parentHelp: LearnerReportParentHelp[]
}

type TallyRow = { stepId: string; name: string; strand: string; learnerCount: number; learnerNames: string[] }

export type ClassInsights = {
  learnerCount: number
  commonWeaknesses: TallyRow[]
  commonStrengths: TallyRow[]
  needsAttention: Array<{
    id: string
    name: string
    grade?: string | null
    weaknessesCount: number
    strengthsCount: number
    accuracyPercent: number | null
  }>
}

export const STATE_LABEL: Record<StepState, string> = {
  Secure: 'Secure',
  Mastered: 'Mastered',
  Almost: 'Almost there',
  Building: 'Still learning',
  Struggling: 'Finding it hard',
  Stuck: 'Stuck',
}

export const STATE_CLASS: Record<StepState, string> = {
  Secure: 'bg-emerald-100 text-emerald-800',
  Mastered: 'bg-emerald-100 text-emerald-800',
  Almost: 'bg-sky-100 text-sky-800',
  Building: 'bg-slate-100 text-slate-700',
  Struggling: 'bg-amber-100 text-amber-800',
  Stuck: 'bg-rose-100 text-rose-800',
}
