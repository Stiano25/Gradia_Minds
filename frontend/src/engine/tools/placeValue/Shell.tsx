import { MODE_LABELS, type OfferedMode, type ToolMode } from '../../core/modes'
import type { PlaceValueNumbers, PlaceValueTask } from '../../packs/maths/placeValue/items'
import { toolButtonMain, toolButtonQuiet, toolButtonSide, type ToolEvent, type ToolSay } from '../events'
import { ModeControls } from '../../core/SystemDriven'
import { VibeBubble } from '@/components/learner/player/VibeBubble'
import { useIsNonReader } from '../../core/childText'

/** What every place value tool takes. */
export type PlaceValueToolProps = {
  task?: PlaceValueTask
  numbers?: PlaceValueNumbers
  /** Learner grade (1-3): "New numbers" and the starting numbers fit it. */
  grade?: number
  seed?: number
  /** Tool ladder level (see the ladder in packs/maths/placeValue/items.ts). */
  toolLevel?: number
  modes?: OfferedMode[]
  allowNew?: boolean
  autoStart?: boolean
  onNumbersChange?: (n: PlaceValueNumbers) => void
  onEvent?: (e: ToolEvent) => void
}

/**
 * The title line and the sentence under it. Grade 1 children do not read titles: they get the picture and the short
 * bubble only. Grades 2-3 keep the title. The bubble itself caps its words for the grade (5 / 8) and hides when empty.
 */
export const ToolTitle = ({ title, say }: { title: React.ReactNode; say: ToolSay }) => {
  const nonReader = useIsNonReader()
  return (
    <>
      {!nonReader && (
        <div className="font-encode text-3xl font-bold text-[var(--gradia-ink)] sm:text-4xl" aria-live="polite">
          {title}
        </div>
      )}
      <VibeBubble text={say.text} tone={say.tone === 'good' ? 'praise' : say.tone === 'bad' ? 'soft' : 'ask'} />
    </>
  )
}

/** Show me, Let me try, On my own and New numbers. */
export const ModeButtons = ({
  modes,
  mode,
  onShow,
  onTry,
  onAlone,
  onNew,
  allowNew,
}: {
  modes: OfferedMode[]
  mode: ToolMode
  onShow: () => void
  onTry: () => void
  onAlone: () => void
  onNew: () => void
  allowNew: boolean
}) => (
  <ModeControls className="flex flex-wrap gap-2">
    {modes.includes('show') && mode !== 'show' && (
      <button type="button" onClick={onShow} className={toolButtonMain}>
        {MODE_LABELS.show}
      </button>
    )}
    {modes.includes('try') && (
      <button type="button" onClick={onTry} className={toolButtonSide}>
        {mode === 'try' ? 'Start again' : MODE_LABELS.try}
      </button>
    )}
    {modes.includes('alone') && (
      <button type="button" onClick={onAlone} className={toolButtonSide}>
        {mode === 'alone' ? 'Start again' : MODE_LABELS.alone}
      </button>
    )}
    {allowNew && (
      <button type="button" onClick={onNew} className={toolButtonQuiet}>
        New numbers
      </button>
    )}
  </ModeControls>
)

/** Words for the answer buttons: a number, with its words under it when asked. */
export const answerButtonClass =
  'min-h-14 min-w-16 rounded-full border-2 border-[var(--gradia-green)] bg-white px-4 font-encode text-2xl font-bold text-[var(--gradia-ink)] hover:bg-[var(--gradia-mint)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--gradia-deep)]/60 disabled:border-slate-200 disabled:text-slate-300 disabled:hover:bg-white'
