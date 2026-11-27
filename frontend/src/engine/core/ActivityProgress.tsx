import { createContext, useContext } from 'react'

/** Where a game sits inside one 10-question activity: how many counted questions came before it, the total, and where the lesson celebrates. */
export type ActivityProgressValue = { before: number; total: number; marks: number[]; final: boolean }
export const ActivityProgressContext = createContext<ActivityProgressValue | null>(null)
export const useActivityProgress = () => useContext(ActivityProgressContext)

/**
 * The progress bar: one segment per question, filled as each is answered (right or wrong, it never says which).
 * A small gap with a star after question 4 and 8 marks where the lesson celebrates.
 */
export const ActivityBar = ({ answered, total, marks = [] }: { answered: number; total: number; marks?: number[] }) => (
  <div
    className="flex items-center"
    role="progressbar"
    aria-valuemin={0}
    aria-valuemax={total}
    aria-valuenow={Math.min(answered, total)}
    aria-label={`Question ${Math.min(answered + 1, total)} of ${total}`}
  >
    {Array.from({ length: total }, (_, i) => (
      <span key={i} className="flex items-center">
        <span aria-hidden="true" className={`h-2.5 w-4 rounded-full transition-colors duration-300 sm:w-6 ${i < answered ? 'bg-[#038A43]' : 'bg-[#E2E0EC]'}`} />
        {marks.includes(i + 1) && i + 1 < total ? (
          <span aria-hidden="true" className={`mx-1 text-xs leading-none ${i + 1 <= answered ? 'text-[#FFC81E]' : 'text-[#E2E0EC]'}`}>
            ★
          </span>
        ) : i + 1 < total ? (
          <span className="w-1" />
        ) : null}
      </span>
    ))}
  </div>
)
