export type KeyName = 'minus' | 'caret' | 'dot' | 'recurring' | 'times10' | 'fraction' | 'plus'
export type Band = 'easy' | 'standard' | 'exam'
export const BANDS: Band[] = ['easy', 'standard', 'exam']

export interface PlayerStep {
  id: string
  label: string
  prereq: string | null
}

export interface IDoLine {
  kind: 'say' | 'work' | 'result'
  text: string
}

export interface PlayerMistake {
  id: string
  did: string
  stepId: string
  prereqNodeId: string | null
  feedback: string
}

export interface Distractor {
  value: string
  mistakeId: string
  failingStep: string
  reveals?: string[] | string | null
}

export interface PQ {
  id: string
  prompt: string
  context: string | null
  answer: string
  accepted: string[]
  form: string
  templateId?: string | null
  numbers?: string[]
  distractors: Distractor[]
}

export interface WeDoItem {
  prompt: string
  stepId: string | null
  answer: string | null
  accepted: string[]
}

export interface PlayerNode {
  nodeId: string
  title: string
  why: string
  prereqNodeId: string | null
  prereqTitle: string | null
  nextNodeId?: string | null
  nextNodeTitle?: string | null
  steps: PlayerStep[]
  iDo: {
    heading: string
    lines: IDoLine[]
    mistake: { wrong: string; note: string } | null
  }
  youDoCheck: { prompt: string; answer: string; accepted: string[]; form: string; distractors?: Distractor[] }
  weDo: WeDoItem[]
  mistakes: PlayerMistake[]
  nudges: { match: string; text: string }[]
  bands: Record<Band, PQ[]>
  keys: KeyName[]
}

export interface PlayerIndexEntry {
  nodeId: string
  title: string
  prereqNodeId: string | null
}
