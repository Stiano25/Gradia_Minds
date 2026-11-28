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

/** One piece of a big expression. A part with a role can be tapped when a screen asks for that role. */
export interface ScreenPart {
  t: string
  role?: string
}

export interface ScreenChoice {
  t: string
  ok?: boolean
  /** Why this choice is right or wrong. Shown after the learner picks it. */
  why: string
}

/** One "understand first" I do screen: one idea, one instruction line, Next to move on. */
export interface IDoScreen {
  /** The single plain instruction line, always shown first. */
  instruction: string
  /** Optional short explanation lines. */
  lines?: string[]
  /** Big expressions, one row each. */
  big?: ScreenPart[][]
  /** Tap-to-mark: every part with this role must be tapped before Next works. */
  tap?: { role: string; done: string }
  /** Reveal steps. Each button press adds rows and lines. All must be pressed before Next works. */
  reveal?: { button: string; rows?: ScreenPart[][]; lines?: string[] }[]
  /** A check: must be answered correctly before Next works. A wrong choice shows why, then retry. */
  check?: { question: string; choices: ScreenChoice[] }
  /** A crossed-out mistake with its one-line note. */
  mistake?: { wrong: string; note: string }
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
  instruction?: string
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
  /** Understand-first I do. When present it replaces the watch-only iDo lines. */
  iDoScreens?: IDoScreen[]
  youDoCheck: { instruction?: string; prompt: string; answer: string; accepted: string[]; form: string; distractors?: Distractor[] }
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
