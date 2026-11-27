import type { ReactNode } from 'react'
import { DragTemplate, type DragItem, type DragMode, type DragRound, type DragTarget, type DragTemplateProps, type PlaceEvent } from './DragTemplate'
import { TapTemplate, type TapEvent, type TapMode, type TapRound } from './TapTemplate'
import type { RoundExtras, TemplateBase } from './shared'
import type { TurnCtx } from './ExerciseShell'

/** drag: move things to places in the scene (the fridge, the drawer, the plates). tap: tap the right things in the scene. */
export type StoryMode = 'drag' | 'tap'

export type StoryItem = DragItem & { /** Tap: tap these. */ correct?: boolean }
export type StoryRound = RoundExtras & {
  items: StoryItem[]
  /** Drag: where things go. Give each a `box` to put it on the scene (the fridge door); without one they sit in a row. */
  targets?: DragTarget[]
  /** Tap: the number to make, when the story asks for a count. */
  answer?: number
}

export type StoryTemplateProps = TemplateBase & {
  template: 'story'
  mode: StoryMode
  rounds: (turn: number) => StoryRound
  /** The real-life scene, drawn behind the objects on a 1000 x 600 board (an svg fragment). */
  scene: (o: { ctx: TurnCtx; round: StoryRound }) => ReactNode
  /** Drag: how things go to places (default sort: by group). Tap: count, pick or build (default pick). */
  dragMode?: DragMode
  tapMode?: TapMode
  /** Drag: is this drop right? (same as the DragTemplate's) */
  validate?: DragTemplateProps['validate']
  onPlace?: (e: PlaceEvent, ctx: TurnCtx) => void
  onTap?: (e: TapEvent, ctx: TurnCtx) => void
  doneSay?: (round: StoryRound) => string
  wrongSay?: string
}

/**
 * An exercise inside a real-life scene (a fridge, a drawer, plates). The scene is passed as a render prop and drawn behind
 * the objects on the 1000 x 600 board, so the same code can show a different story. Mode drag uses the DragTemplate board
 * (things go to places); mode tap uses the TapTemplate board (tap the right things). Both give the demo finger, the
 * centre question and the lesson's reactions.
 */
export const StoryTemplate = (props: StoryTemplateProps) => {
  const { template: _t, mode, rounds, scene, dragMode = 'sort', tapMode = 'pick', validate, onPlace, onTap, doneSay, wrongSay, ...shell } = props
  if (mode === 'drag') {
    return (
      <DragTemplate
        {...shell}
        template="story"
        mode={dragMode}
        rounds={(t): DragRound => {
          const r = rounds(t)
          return { ...r, targets: r.targets ?? [] }
        }}
        scene={({ ctx, round }) => scene({ ctx, round })}
        validate={validate}
        onPlace={onPlace}
        doneSay={doneSay ? (r) => doneSay(r) : undefined}
        wrongSay={wrongSay}
      />
    )
  }
  return (
    <TapTemplate
      {...shell}
      template="tap"
      mode={tapMode}
      rounds={(t): TapRound => rounds(t)}
      scene={({ ctx, round }) => scene({ ctx, round })}
      onTap={onTap}
      doneSay={doneSay ? (r) => doneSay(r) : undefined}
      wrongSay={wrongSay}
    />
  )
}
