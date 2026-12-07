import type { CSSProperties } from 'react'
import { Lock } from 'lucide-react'
import { SolidBadgeCheck } from '@/components/learner/home/icons'
import { Pulse, SlowNote } from './PageStates'
import '@/styles/learner-pages.css'

/** Big "X of Y earned" summary at the top of the badges page. */
export const BadgeSummary = ({ won, total, line }: { won: number; total: number; line: string }) => (
  <div className="lp-hero">
    <div className="lp-count">
      <span className="lp-big">
        {won}
        <span> of {total}</span>
      </span>
      <span className="lp-earned">earned</span>
    </div>
    <div className="lp-hl">
      <p>{line}</p>
      <div className="lp-hbar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={won} aria-label="Badges earned">
        <i style={{ width: `${total ? (won / total) * 100 : 0}%` }} />
      </div>
    </div>
  </div>
)

/** One badge: earned = full colour medal with glow and grain, locked = pale with a lock chip, now = the one being worked on. */
export const BadgeCard = ({
  id,
  title,
  sub,
  state,
  index,
  progress,
}: {
  id: string
  title: string
  sub?: string
  state: 'on' | 'off' | 'now'
  index: number
  progress?: { done: number; total: number }
}) => (
  <li data-badge={id} data-s={state} className={`lp-bd a${index % 3}`} style={{ '--i': Math.min(index, 11) } as CSSProperties}>
    <span className="lp-medal">
      <SolidBadgeCheck />
      {state !== 'on' ? (
        <span className="lp-lock">
          <Lock strokeWidth={2.4} aria-hidden />
        </span>
      ) : null}
    </span>
    <h2>{title}</h2>
    {state === 'on' && sub ? <p className="lp-bsub">{sub}</p> : null}
    {state === 'off' ? <p className="lp-bsub">{sub || 'Coming up'}</p> : null}
    {state === 'now' && progress ? (
      <div className="lp-bprog">
        <div className="lp-hbar" aria-hidden>
          <i style={{ width: `${progress.total ? (progress.done / progress.total) * 100 : 0}%` }} />
        </div>
        <small>
          <b>{progress.done}</b> of <b>{progress.total}</b> done
        </small>
      </div>
    ) : null}
  </li>
)

export const BadgesSkeleton = ({ label }: { label: string }) => (
  <div className="lp" role="status" aria-busy="true">
    <span className="lp-sr">{label}</span>
    <SlowNote label="Getting your badges ready…" />
    <Pulse style={{ height: 130, borderRadius: 26, marginBottom: 30 }} />
    <div className="lp-bgrid">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
        <Pulse key={n} className="lp-sk-bd" />
      ))}
    </div>
  </div>
)
