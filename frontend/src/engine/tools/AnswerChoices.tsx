import { regroups, wrongAnswers, type MistakeKind, type MistakeOp } from '../core/mistakes'
import { toolButtonSide } from './events'

export type AnswerSum = { op: MistakeOp; a: number; b: number }

/** The choices with the mistake behind each wrong one (mistake is undefined for the right answer and for plain near misses). */
export const answerChoiceList = (answer: number, sum?: AnswerSum): { value: number; mistake?: string; kind?: MistakeKind }[] => {
  // A sum that regroups gets wrong answers from named mistakes (core/mistakes.ts).
  if (sum && regroups(sum.op, sum.a, sum.b) && (sum.op === 'add' ? sum.a + sum.b : sum.a - sum.b) === answer) {
    const wrong = wrongAnswers(sum.op, sum.a, sum.b, 3)
    if (wrong.length === 3) return [{ value: answer }, ...wrong].sort((x, y) => x.value - y.value)
  }
  const set = new Set<number>([answer])
  for (const d of [1, -1, 2, -2, 3]) {
    if (set.size >= 4) break
    if (answer + d >= 0) set.add(answer + d)
  }
  return [...set].sort((x, y) => x - y).map((value) => ({ value }))
}

/** Big number buttons for the child to pick an answer from. Always includes the right one. */
export const answerChoices = (answer: number, sum?: AnswerSum) => answerChoiceList(answer, sum).map((c) => c.value)

export const AnswerChoices = ({
  answer,
  wrong,
  onPick,
  refFor,
  sum,
}: {
  answer: number
  /** The sum behind the answer, when known: a regrouping sum gets wrong choices from named mistakes. */
  sum?: AnswerSum
  wrong: number[]
  /** `kind` is the named mistake behind this choice (undefined for the right answer and plain near misses). */
  onPick: (v: number, kind?: MistakeKind) => void
  /** Lets a tool point at one choice (see core/guide usePulse). */
  refFor?: (v: number) => (el: HTMLButtonElement | null) => void
}) => (
  <div className="flex flex-wrap gap-2" role="group" aria-label="Pick the answer">
    {answerChoiceList(answer, sum).map(({ value: v, mistake, kind }) => (
      <button
        key={v}
        data-mistake={mistake}
        ref={refFor?.(v)}
        type="button"
        disabled={wrong.includes(v)}
        onClick={() => onPick(v, kind)}
        className={`${toolButtonSide} min-w-14 text-xl disabled:border-slate-200 disabled:text-slate-300 disabled:hover:bg-white`}
      >
        {v}
      </button>
    ))}
  </div>
)
