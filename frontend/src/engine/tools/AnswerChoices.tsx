import { toolButtonSide } from './events'

/** Big number buttons for the child to pick an answer from. Always includes the right one. */
export const answerChoices = (answer: number) => {
  const set = new Set<number>([answer])
  for (const d of [1, -1, 2, -2, 3]) {
    if (set.size >= 4) break
    if (answer + d >= 0) set.add(answer + d)
  }
  return [...set].sort((x, y) => x - y)
}

export const AnswerChoices = ({
  answer,
  wrong,
  onPick,
}: {
  answer: number
  wrong: number[]
  onPick: (v: number) => void
}) => (
  <div className="flex flex-wrap gap-2" role="group" aria-label="Pick the answer">
    {answerChoices(answer).map((v) => (
      <button
        key={v}
        type="button"
        disabled={wrong.includes(v)}
        onClick={() => onPick(v)}
        className={`${toolButtonSide} min-w-14 text-xl disabled:border-slate-200 disabled:text-slate-300 disabled:hover:bg-white`}
      >
        {v}
      </button>
    ))}
  </div>
)
