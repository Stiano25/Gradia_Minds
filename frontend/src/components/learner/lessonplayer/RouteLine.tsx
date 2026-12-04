import { Link as LinkIcon, MonitorPlay, MousePointerClick, UserRoundCheck } from 'lucide-react'
import './player.css'

/** Three groups of four segments: Show me (yellow), Try it (green), On my own (ink). */
export const SEGMENTS = 12
const PER_GROUP = 4

const GROUPS = [
  { key: 'show', label: 'Show me', Icon: MonitorPlay },
  { key: 'try', label: 'Try it', Icon: MousePointerClick },
  { key: 'own', label: 'On my own', Icon: UserRoundCheck },
] as const

interface Props {
  /** 0-based segment the learner is on. SEGMENTS (or more) means every segment is done. */
  at: number
  label: string
  /** Review-only: segments in the Show me group become buttons. Never pass this for learners. */
  onJump?: (segment: number) => void
  /** Show the group names (Show me, Try it, On my own) under the bar. Used on the lesson opening. */
  labels?: boolean
  /** Right answers in a row. From 1 a yellow counter chip sits at the right end of the row; at 3, 5 and 10 it widens to "5 in a row!" for 2 s. */
  streak?: number
}

/** The streak counter. Springs on each right answer (the key restarts it); at 3, 5 and 10 it widens to the words for 2 s, then shrinks back. */
function StreakChip({ n }: { n: number }) {
  const big = n === 3 || n === 5 || n === 10
  return (
    <span key={n} className={`tl-schip ${big ? 'big' : ''}`} style={{ ['--w' as string]: `${n >= 10 ? 124 : 112}px` }} role="status" aria-label={`${n} in a row`}>
      <span className="cn">
        <LinkIcon size={15} strokeWidth={2.6} aria-hidden="true" />
        {n}
      </span>
      {big && <span className="cl">{n} in a row!</span>}
    </span>
  )
}

/**
 * The lesson progress bar: 12 segments in three coloured groups, each group headed by its step icon in a coloured square.
 * Done segments are solid, the current one is outlined, later ones are pale.
 */
export function RouteLine({ at, label, onJump, labels = false, streak = 0 }: Props) {
  const done = Math.min(SEGMENTS, Math.max(0, at))
  const bar = (
    <div className="tl-prog" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={SEGMENTS} aria-valuenow={done}>
      {GROUPS.map(({ key, label: gl, Icon }, g) => (
        <div key={key} className={`tl-pg ${key}`}>
          <span className="tl-pg-ico" title={gl} aria-hidden="true">
            <Icon size={17} strokeWidth={2.4} />
          </span>
          <div className="tl-pg-segs">
            {Array.from({ length: PER_GROUP }, (_, i) => {
              const n = g * PER_GROUP + i
              const cls = `tl-seg ${n < at ? 'done' : n === at ? 'cur' : ''}`
              return onJump && g === 0 ? (
                <button key={n} type="button" className={cls} title={`Jump to part ${n + 1}`} aria-label={`Jump to part ${n + 1}`} onClick={() => onJump(n)} />
              ) : (
                <span key={n} className={cls} />
              )
            })}
          </div>
        </div>
      ))}
      {streak >= 1 && <StreakChip n={streak} />}
    </div>
  )
  if (!labels) return bar
  return (
    <div className="tl-progwrap">
      {bar}
      <div className="tl-prog-lbls" aria-hidden="true">
        {GROUPS.map(({ key, label: gl }) => (
          <span key={key}>{gl}</span>
        ))}
      </div>
    </div>
  )
}
