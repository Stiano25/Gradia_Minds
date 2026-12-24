import type { RoundSpec } from './marking'

export type KeyName = 'minus' | 'caret' | 'dot' | 'recurring' | 'times10' | 'fraction' | 'plus'
export type Band = 'easy' | 'standard' | 'exam'
export const BANDS: Band[] = ['easy', 'standard', 'exam']

/** Unit chips for a typed answer: the right unit and 2-3 wrong ones to pick from. */
export interface QuestionUnit {
  want: string
  choices: string[]
}

export interface PlayerStep {
  id: string
  label: string
  prereq: string | null
  /** One line shown on a right answer: what the learner did. May hold {answer} and {n1}..{n4}. */
  why?: string | null
}

export interface IDoLine {
  kind: 'say' | 'work' | 'result'
  text: string
}

/** One piece of a big expression. A part with a role can be tapped when a screen asks for that role. */
export interface ScreenPart {
  t: string
  role?: string
  /** Part id: lets notes, highlights and build counters point at this part. */
  id?: string
  /** Colour the glyph: green for "this works", red for "this does not". */
  tone?: 'green' | 'red'
  /** Result screens only: the raised number rolls from t to this value. */
  rollTo?: string
}

export interface ScreenChoice {
  t: string
  ok?: boolean
  /** Why this choice is right or wrong. Shown after the learner picks it. */
  why: string
  /** Reading-first pilot: a wrong answer only someone who did not read the instruction would pick. Lure screens only. */
  lure?: boolean
}

export type TileColor = 'green' | 'yellow' | 'plum'
export type NoteTone = 'plum' | 'green' | 'red'
export type CounterSign = 'pos' | 'neg'

/** A handwritten note with one arrow per target part. */
export interface ScreenNote {
  text: string
  /** Part ids (from `big`). Reserved: "tiles" = every tile on the screen. */
  targets: string[]
  side?: 'above' | 'below' | 'right' | 'left'
  tone?: NoteTone
  tilt?: number
  dist?: number
}

/** A marker swipe over parts. */
export interface ScreenHighlight {
  targets: string[]
  tone?: 'yellow' | 'red'
}

/** A note whose targets are the tiles themselves (join screens). */
export interface TileNote {
  text: string
  side?: 'above' | 'below' | 'right' | 'left'
  tone?: NoteTone
  tilt?: number
  dist?: number
}

/** A cut-out of the printed table of squares or square roots (written by the player export). */
export interface TablePiece {
  kind: 'square' | 'root'
  title: string
  /** Column heads (third digit). Where they skip, a break is drawn. */
  cols: number[]
  /** Squares have one part; roots have "1 to 10" and "10 to 100". `hit`: the row with the question's digits. */
  sections: { label?: string; hit: number; rows: { r: string; cells: string[] }[] }[]
  /** The cell the question needs: part, row and column positions. */
  target: { s: number; r: number; c: number }
}

/** One "understand first" I do screen: one idea, one instruction line, Next to move on. */
export interface IDoScreen {
  /** Optional screen id. Needed on lure screens and their twins; shown in the review log. */
  id?: string
  /** Reading-first pilot: this screen has a lure choice (see `check.choices[].lure`). It is logged, never scored. */
  lure?: boolean
  /** Reading-first pilot: this is the plain twin (same kind of task, no lure) of the lure screen with this id. */
  twinOf?: string
  /** The lesson steps ("s1", "s2") this screen teaches. */
  steps?: string[]
  /** Steps a worked example shows on its own button; used when no screen is the step's own. */
  stepsInExample?: string[]
  /** The single plain instruction line, always shown first. */
  instruction: string
  /** Optional short explanation lines. */
  lines?: string[]
  /** Big expressions, one row each. */
  big?: ScreenPart[][]
  /** Force the size of the big rows. Default: small on build, join and recap screens. */
  size?: 'sm' | 'lg'
  /**
   * Tap-to-mark: every part with this role must be tapped before Next works.
   * `notes[i]`: handwritten note after the (i+1)th tap, pointing at every part tapped so far.
   * `say`: replaces the instruction once all are tapped. `wrong`: hint when another part is tapped.
   */
  tap?: { role: string; done: string; notes?: string[]; say?: string; wrong?: string }
  /** Reveal steps. Each button press adds rows and lines. All must be pressed before Next works. */
  reveal?: { button: string; rows?: ScreenPart[][]; lines?: string[]; /** Marks the table: its row, column or meeting cell, in part `part` (default: the target's). */ mark?: 'row' | 'col' | 'cell'; part?: number }[]
  /** The piece of the printed table this screen reads. */
  table?: TablePiece
  /** A check: must be answered correctly before Next works. A wrong choice shows why, then retry. */
  check?: { question?: string; choices: ScreenChoice[]; /** Instruction shown once the check is answered right. */ say?: string }
  /** After a correct check: the big row is replaced by these parts; a part with `rollTo` rolls to it. */
  result?: ScreenPart[]
  /** A crossed-out mistake with its one-line note. */
  mistake?: { wrong: string; note: string }
  /** Build with tiles: tap the big source tile and copies fly into the tray. */
  build?: {
    base: string
    count: number
    /** true: empty slots show where tiles land. false: free tray with a Done button (check mode). */
    slots: boolean
    /** true: the first raised number in `big` rolls up 1, 2, 3 as tiles land. */
    counter: boolean
    color?: TileColor
    /** Instruction shown when the build is right. */
    done: string
    /** Note shown when the build is right (slots mode). */
    note?: ScreenNote
    /** Hint when the tray is full. */
    full?: string
  }
  /** Join groups: predict, then drag the second group onto the first. */
  join?: {
    groups: { base: string; n: number; color?: TileColor }[]
    /** Predict choices; the learner locks one in before the drag. */
    predict?: number[]
    locked?: string
    /** Instruction when the guess matches the count. */
    right?: string
    /** Instruction for a wrong guess. {g} is the guess, {total} the count. */
    wrong?: string
    /** Instruction when different bases bounce apart. */
    bounce?: string
    /** Note after joining (same base) or bouncing (different bases). */
    note?: TileNote
  }
  /** Plus and minus counters in groups. "tiles" as a note target means the counter tray. */
  counters?: {
    /** build: fill empty group boxes. check: pick plus or minus groups, then Done. flip: swipe each group over. */
    mode: 'build' | 'check' | 'flip'
    groups: number
    size: number
    /** Sign of the groups as made (before any flip). */
    sign: CounterSign
    /** Flip mode: the learner lays the groups before flipping them. */
    make?: boolean
    /** Guesses to lock in first; one of them is the total. */
    predict?: string[]
    locked?: string
    /** Flip mode with make: instruction once all groups are laid. */
    flip?: string
    /** Instruction when finished and the guess matched (or there was none). */
    done: string
    /** Instruction for a wrong guess. {g} is the guess, {total} the total. */
    wrong?: string
    note?: TileNote
    /** Hint when no more groups fit. */
    full?: string
  }
  /** Notes shown once the layout has settled. */
  notes?: ScreenNote[]
  highlights?: ScreenHighlight[]
  /** The handwritten rule, shown after the check on this screen is right (or at once if there is no check). */
  rule?: { text: string; say?: string }
  /** Last screen: each checkpoint is written as a note on the maths, with its parts highlighted. `show` fades in that row of `big` first. */
  recap?: { text: string; targets: string[]; highlight?: string[]; tone?: NoteTone; side?: 'above' | 'below'; tilt?: number; show?: number }[]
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
  /** Rounding questions: how it rounds and the exact value before rounding, so a rounding slip can be spotted. */
  round?: { places?: number; nearest?: number } | null
  exact?: string | null
  /** Written by the player export: wrong answers that are a small slip, and part-way results. */
  nearOk?: string[]
  partials?: string[]
  /** Unit chips: the unit the answer is in and the wrong chips to pick from. */
  unit?: QuestionUnit
  /** Questions that need a lookup: the piece of the printed table. */
  /** What a right answer is told, when the lesson writes it: every step to the answer. */
  whyRight?: string
  table?: TablePiece
  /** Why-lines written for this exact question, by step id (numbers already filled in). */
  whys?: Record<string, string> | null
  distractors: Distractor[]
  /** Multi-part questions only: the question this is a part of, this part's number (from 1) and how many there are. */
  group?: string
  part?: number
  parts?: number
  /** Shared context above the parts, also the start of `prompt`. */
  stem?: string
  /** Later parts only: the earlier parts, shown once they are settled. */
  earlier?: { prompt: string; answer: string }[]
}

export interface WeDoItem {
  instruction?: string
  prompt: string
  stepId: string | null
  answer: string | null
  accepted: string[]
  /** Rounding questions only: how it rounds and the value before rounding (lets the marker spot a rounding slip). */
  round?: RoundSpec | null
  exact?: string | null
  /** Unit chips: the unit the answer is in and the wrong chips to pick from. */
  unit?: QuestionUnit
  table?: TablePiece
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
  youDoCheck: { instruction?: string; prompt: string; answer: string; accepted: string[]; form: string; distractors?: Distractor[]; unit?: QuestionUnit; table?: TablePiece }
  weDo: WeDoItem[]
  mistakes: PlayerMistake[]
  nudges: { match: string; text: string }[]
  bands: Record<Band, PQ[]>
  /** Parts left out of a band that another part in that band needs. */
  partners?: Partial<Record<Band, PQ[]>>
  keys: KeyName[]
}

export interface PlayerIndexEntry {
  nodeId: string
  title: string
  prereqNodeId: string | null
}
