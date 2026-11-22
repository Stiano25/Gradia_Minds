/** The parts of a lesson, shown as a row of dots so a child sees how far along they are. */
export type LessonStage = 'hook' | 'show' | 'practice' | 'finish'

const LABELS: Record<LessonStage, string> = {
  hook: 'Start',
  show: 'Show',
  practice: 'On your own',
  finish: 'Finish',
}

interface LessonStepsProps {
  stages: LessonStage[]
  current: LessonStage
}

export const LessonSteps = ({ stages, current }: LessonStepsProps) => {
  const at = stages.indexOf(current)
  return (
    <ol className="mb-6 flex items-center gap-2" aria-label="Lesson parts">
      {stages.map((stage, i) => {
        const done = i < at
        const active = i === at
        return (
          <li key={stage} className="flex flex-1 flex-col items-center gap-1">
            <span
              className={`h-3 w-full rounded-full ${
                done ? 'bg-[var(--gradia-green)]' : active ? 'bg-[var(--gradia-yellow)]' : 'bg-ev-line'
              }`}
              aria-current={active ? 'step' : undefined}
            />
            <span className={`text-xs font-bold ${active ? 'text-[var(--gradia-ink)]' : 'text-ev-muted'}`}>
              {LABELS[stage]}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
