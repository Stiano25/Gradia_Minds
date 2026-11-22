import type { ReactNode } from 'react'
import type { RoutineStepId } from '../core/types'
import { MATHS_ROUTINE } from '../packs/maths/routine'

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

/** One small drawing per routine step (in-repo SVG, no icon pack). */
const ICONS: Record<RoutineStepId, ReactNode> = {
  see: (
    <g {...stroke}>
      <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </g>
  ),
  find_numbers: (
    <g {...stroke}>
      <circle cx="10" cy="10" r="6" />
      <path d="M15 15l6 6" />
      <path d="M8 10h4M10 8v4" />
    </g>
  ),
  what_asked: (
    <g {...stroke}>
      <path d="M8.5 9a3.5 3.5 0 1 1 5.2 3c-1.1.7-1.7 1.3-1.7 2.5" />
      <path d="M12 18.5v.01" />
    </g>
  ),
  which_story: (
    <g {...stroke}>
      <rect x="3" y="4" width="8" height="8" rx="2" />
      <rect x="13" y="4" width="8" height="8" rx="2" />
      <path d="M3 17h18M3 21h12" />
    </g>
  ),
  build: (
    <g {...stroke}>
      <rect x="3" y="13" width="8" height="8" rx="1.5" />
      <rect x="13" y="13" width="8" height="8" rx="1.5" />
      <rect x="8" y="3" width="8" height="8" rx="1.5" />
    </g>
  ),
  check: (
    <g {...stroke}>
      <circle cx="12" cy="12" r="9" />
      <path d="M7.5 12.5l3 3 6-6.5" />
    </g>
  ),
}

/** The "digest the question" routine as a row of icons with short labels. */
export const RoutineRow = ({ steps, current, done }: { steps: RoutineStepId[]; current: number; done: number }) => (
  <ol className="flex flex-wrap items-start gap-x-3 gap-y-2" aria-label="Steps">
    {steps.map((id, i) => {
      const meta = MATHS_ROUTINE.find((r) => r.id === id)
      const isDone = i < done
      const isNow = i === current
      return (
        <li key={id} className="flex w-14 flex-col items-center gap-1" aria-current={isNow ? 'step' : undefined}>
          <span
            className={`flex h-11 w-11 items-center justify-center rounded-full border-2 transition-colors ${
              isDone ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : isNow ? 'border-[var(--gradia-green)] bg-[var(--gradia-green)] text-[var(--gradia-ink)]' : 'border-slate-300 bg-white text-slate-500'
            }`}
          >
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden>
              {ICONS[id]}
            </svg>
          </span>
          <span className={`text-xs font-bold leading-tight ${isNow ? 'text-[var(--gradia-ink)]' : 'text-slate-600'}`}>{meta?.short ?? id}</span>
          <span className="sr-only">{meta?.label}</span>
        </li>
      )
    })}
  </ol>
)
