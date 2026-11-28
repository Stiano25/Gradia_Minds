import type { PlayerStep } from '@/pages/learner/player/types'

interface Props {
  steps: PlayerStep[]
  active?: string | null
  failed?: string[]
}

export function StepBoxes({ steps, active = null, failed = [] }: Props) {
  return (
    <ol className="flex flex-wrap gap-2" aria-label="Steps">
      {steps.map((st, i) => {
        const isFailed = failed.includes(st.id)
        const isActive = active === st.id
        const tone = isFailed
          ? 'border-[#FFC81E] bg-[#FFF8E1] text-[#14111F] ring-2 ring-[#FFC81E]'
          : isActive
            ? 'border-[#05BE55] bg-[#E7F9EE] text-[#14111F] ring-2 ring-[#05BE55]'
            : 'border-gray-200 bg-white text-[#14111F]'
        return (
          <li
            key={st.id}
            className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-3 py-2 text-sm transition-colors ${tone}`}
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#038A43] text-xs font-semibold text-white">
              {i + 1}
            </span>
            <span>{st.label}</span>
          </li>
        )
      })}
    </ol>
  )
}
