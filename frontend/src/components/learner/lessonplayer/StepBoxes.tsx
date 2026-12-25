import { Fx } from './mathFraction'
import { prettyPowers } from '@/pages/learner/player/prettyPowers'
import type { PlayerStep } from '@/pages/learner/player/types'

interface Props {
  steps: PlayerStep[]
  active?: string | null
  failed?: string[]
}

export function StepBoxes({ steps, active = null, failed = [] }: Props) {
  const shown = steps
    .map((st, i) => ({ st, n: i + 1 }))
    .filter(({ st }) => failed.includes(st.id) || active === st.id)
  return (
    <div>
      <ol className="flex flex-wrap gap-2" aria-label="Steps">
        {steps.map((st, i) => {
          const isFailed = failed.includes(st.id)
          const isActive = active === st.id
          const tone = isFailed
            ? 'border-[#14111F] bg-[#FFC81E] text-[#14111F]'
            : isActive
              ? 'border-[#14111F] bg-[#05BE55] text-white'
              : 'border-[#E2E0EC] bg-white text-[#14111F]'
          return (
            <li
              key={st.id}
              aria-label={`Step ${i + 1}: ${prettyPowers(st.label)}`}
              aria-current={isActive ? 'step' : undefined}
              className={`flex h-9 min-w-[36px] items-center justify-center rounded-md border-2 px-3 font-sans text-sm font-semibold transition-colors ${tone}`}
            >
              {i + 1}
            </li>
          )
        })}
      </ol>
      {shown.length > 0 && (
        <p className="mt-2 text-sm text-[#14111F]">
          {shown.map(({ st, n }, k) => <span key={st.id}>{k > 0 && ' · '}Step {n}: <Fx text={prettyPowers(st.label)} /></span>)}
        </p>
      )}
    </div>
  )
}
