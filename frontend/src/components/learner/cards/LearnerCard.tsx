import { FamilyArt, tintFor, type CardState } from './FamilyArt'

/** How much of the three-part bar is filled. `partial` marks the part the learner is in. */
export interface CardBar {
  done: number
  partial?: boolean
}

export interface LearnerCardProps {
  familyId?: string | null
  /** earned = colour, ink = started, sketch = pencil grey (not started). */
  state: CardState
  /** large: the lesson card on the home page (title, subject, bar). grid: the Cards tab. mini: the route strip. */
  size: 'large' | 'grid' | 'mini'
  title?: string
  meta?: string
  bar?: CardBar | null
}

/** One cream learner card with the family's drawing on top. */
export const LearnerCard = ({ familyId, state, size, title, meta, bar }: LearnerCardProps) => (
  <div className={`lc lc-${size} lc-${state}`}>
    <div className={`lc-pic lc-tint-${tintFor(familyId)}`}>
      <FamilyArt familyId={familyId} state={state} />
    </div>
    {size === 'large' ? (
      <>
        {title ? <h2 className="lc-t">{title}</h2> : null}
        {meta ? <p className="lc-m">{meta}</p> : null}
        {bar !== undefined ? (
          <div className="lc-seg" aria-hidden>
            {[0, 1, 2].map((i) => (
              <i key={i} className={i < (bar?.done ?? 0) ? 'on' : bar?.partial && i === (bar?.done ?? 0) ? 'half' : ''} />
            ))}
          </div>
        ) : null}
      </>
    ) : null}
  </div>
)
