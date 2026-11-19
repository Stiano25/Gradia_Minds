import type { ReactNode } from 'react'
import { MODE_LABELS, type OfferedMode } from '../../core/modes'
import { DecisionCard } from '../../core/DecisionCard'
import { toolButtonMain, toolButtonQuiet, toolButtonSide, type ToolEvent } from '../events'
import { ShowSteps } from '../ShowSteps'
import type { NsRun } from './useNsRun'
import { ModeControls } from '../../core/SystemDriven'

export { ToolTitle } from '../placeValue/Shell'

/** What every number sense tool takes. Leave n, b and flip out and the engine chooses numbers that fit the grade. */
export type NsToolProps = {
  task?: string
  /** The main number (how many, the whole, the first set, the length of the line, the number a word says, the step). */
  n?: number
  /** The second set, or the position asked for. */
  b?: number
  /** Turn the line round (ordinals). */
  flip?: boolean
  /** Learner grade (1-3): the numbers fit it. */
  grade?: number
  seed?: number
  /** Ladder level of the tool (see the ladders in packs/maths/numberSense/items.ts). */
  toolLevel?: number
  modes?: OfferedMode[]
  allowNew?: boolean
  autoStart?: boolean
  /** "New": the page picks a new seed and numbers. Without it the tool makes its own new one. */
  onNew?: () => void
  onEvent?: (e: ToolEvent) => void
}

/** Show me, Let me try, On my own and New. */
export const NsModeButtons = ({ run, modes, allowNew, onNew }: { run: NsRun; modes: OfferedMode[]; allowNew: boolean; onNew: () => void }) => (
  <ModeControls className="flex flex-wrap gap-2">
    {modes.includes('show') && run.mode !== 'show' && (
      <button type="button" onClick={run.startShow} className={toolButtonMain}>
        {MODE_LABELS.show}
      </button>
    )}
    {modes.includes('try') && (
      <button type="button" onClick={() => run.startChild('try')} className={toolButtonSide}>
        {run.mode === 'try' ? 'Start again' : MODE_LABELS.try}
      </button>
    )}
    {modes.includes('alone') && (
      <button type="button" onClick={() => run.startChild('alone')} className={toolButtonSide}>
        {run.mode === 'alone' ? 'Start again' : MODE_LABELS.alone}
      </button>
    )}
    {allowNew && (
      <button type="button" onClick={onNew} className={toolButtonQuiet}>
        New
      </button>
    )}
  </ModeControls>
)

/** Under the picture: the question card, "Watch again", and the mode buttons. */
export const NsFooter = ({
  run,
  modes,
  allowNew,
  onNew,
  renderPicture,
  bigOptions = false,
  children,
}: {
  run: NsRun
  modes: OfferedMode[]
  allowNew: boolean
  onNew: () => void
  renderPicture?: (picture: string) => ReactNode
  bigOptions?: boolean
  children?: ReactNode
}) => (
  <>
    {children}
    {run.S.decision.active && (
      <DecisionCard active={run.S.decision.active} onPick={run.S.decision.pick} renderPicture={renderPicture} big={bigOptions} showRule={run.mode !== 'alone' || run.S.guide.missed} />
    )}
    {run.mode === 'show' && <ShowSteps walk={run.S.walk} onReplay={run.startShow} />}
    <NsModeButtons run={run} modes={modes} allowNew={allowNew} onNew={onNew} />
  </>
)
