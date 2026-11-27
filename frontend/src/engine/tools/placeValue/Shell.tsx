import { MODE_LABELS, type OfferedMode, type ToolMode } from '../../core/modes'
import type { PlaceValueNumbers, PlaceValueTask } from '../../packs/maths/placeValue/items'
import { toolButtonMain, toolButtonQuiet, toolButtonSide, type ToolEvent, type ToolSay } from '../events'
import { ModeControls } from '../../core/SystemDriven'
import { FeedbackBubble } from '@/components/learner/player/FeedbackBubble'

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

/** The title line and the sentence under it. */
export const ToolTitle = ({ title, say }: { title: React.ReactNode; say: ToolSay }) => (
  <>
    <div className="font-heading text-3xl font-bold text-gradia-ink sm:text-4xl" aria-live="polite">
      {title}
    </div>
    <FeedbackBubble text={say.text} tone={say.tone === 'good' ? 'praise' : say.tone === 'bad' ? 'soft' : 'ask'} />
  </>
)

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
  'min-h-12 min-w-16 rounded-full border-2 border-gradia-deep bg-white px-4 font-heading text-2xl font-bold text-gradia-deep hover:bg-gradia-mint focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gradia-yellow/60 disabled:border-slate-200 disabled:text-slate-300 disabled:hover:bg-white'
