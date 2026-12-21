import { EarnedCardStage } from './CardMoments'

/*
 * The big win for the database lesson player: the lesson's earned card ("Add to my deck"), or Mastered.
 * The old round-done star, sunburst, level, badge and lock screens are gone; round done is RoundMoments.tsx.
 */

export type WinKind = 'lesson' | 'mastered'

export interface BigWinProps {
  kind: WinKind
  /** The lesson or skill name, used when there is no card. */
  detail?: string
  primaryLabel?: string
  onPrimary: () => void
  secondaryLabel?: string
  onSecondary?: () => void
  /**
   * The lesson's card (the card inked in by a pen, "Add to my deck"); for 'mastered' the card's level row reaches the top.
   * `onPrimary` runs after the card has gone into the deck.
   */
  card?: { title: string; family?: string; grade?: string; steps?: string[]; context?: string }
}

export function BigWinStage({ kind, detail, primaryLabel, onPrimary, secondaryLabel, onSecondary, card }: BigWinProps) {
  return (
    <EarnedCardStage
      kind={kind === 'mastered' ? 'mastered' : 'learned'}
      title={card?.title ?? detail ?? 'This lesson'}
      family={card?.family}
      grade={card?.grade}
      steps={card?.steps}
      context={card?.context}
      onAdd={onPrimary}
      addLabel={primaryLabel}
      secondaryLabel={secondaryLabel}
      onSecondary={onSecondary}
    />
  )
}
