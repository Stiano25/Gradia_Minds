import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { LearnerPage } from '@/components/layout/LearnerPage'
import { LearnerCard } from '@/components/learner/cards/LearnerCard'
import { groupCards, type CardInfo } from '@/components/learner/cards/cardData'
import { useCatalogStore, useNodeCatalog } from '@/components/learner/cards/catalogStore'
import { useAuthStore } from '@/store/useAuthStore'
import { api } from '@/lib/api'
import { isGrade7to9 } from '@/lib/complexityBands'

type Legacy = { status: 'loading' | 'ready' | 'error'; earned: CardInfo[]; progress: CardInfo[] }

const Tile = ({ card, muted }: { card: CardInfo; muted?: boolean }) => {
  const inner = (
    <>
      {muted ? <span className="lc lc-grid lc-ph" aria-hidden /> : <LearnerCard familyId={card.familyId} state={card.state} size="grid" />}
      <span className={`lh-tlabel${muted ? ' lh-tlabel-muted' : ''}`}>
        {card.title}
        <span className="sr-only">{muted ? ', coming up' : card.state === 'ink' ? ', in progress' : ', coloured in'}</span>
      </span>
    </>
  )
  return card.href ? (
    <Link to={card.href} className="lh-tile">
      {inner}
    </Link>
  ) : (
    <div className="lh-tile">{inner}</div>
  )
}

const Blank = () => (
  <div className="lh-tile" aria-hidden>
    <span className="lc lc-grid lc-ph" />
    <span className="lh-tlabel">&nbsp;</span>
  </div>
)

const SkeletonTile = () => (
  <div className="lh-tile" aria-hidden>
    <span className="lc lc-grid lc-ghost">
      <span className="lh-skel lh-skel-pic" />
    </span>
    <span className="lh-skel lh-skel-label" />
  </div>
)

/** The Cards tab: every lesson learned is a coloured card, lessons being learned are pencil drawn, the next ones are dashed. */
export const LearnerCards = () => {
  const user = useAuthStore((s) => s.user)
  const nodeGrade = isGrade7to9(user?.grade)
  const { catalog, status } = useNodeCatalog()
  const [legacy, setLegacy] = useState<Legacy>({ status: 'loading', earned: [], progress: [] })

  const load = useCallback(() => {
    if (nodeGrade) {
      useCatalogStore.getState().load(true).catch(() => {})
      return
    }
    setLegacy((l) => ({ ...l, status: 'loading' }))
    api.learner
      .getProgressReport()
      .then((report) => {
        const recent = report.recentLessons ?? []
        const toCard = (l: (typeof recent)[number], state: CardInfo['state']): CardInfo => ({
          key: l.lessonId,
          href: `/learner/lessons/${l.lessonId}`,
          title: l.title,
          familyId: null,
          state,
        })
        setLegacy({
          status: 'ready',
          earned: recent.filter((l) => l.completed).map((l) => toCard(l, 'earned')),
          progress: recent.filter((l) => !l.completed && l.progress > 0).map((l) => toCard(l, 'ink')),
        })
      })
      .catch(() => setLegacy({ status: 'error', earned: [], progress: [] }))
  }, [nodeGrade])

  useEffect(() => {
    load()
  }, [load])

  const groups = nodeGrade && catalog ? groupCards(catalog) : null
  const earned = groups ? groups.earned : legacy.earned
  const progress = groups ? groups.progress : legacy.progress
  const next = groups ? groups.next : []
  const failed = nodeGrade ? !catalog && status === 'error' : legacy.status === 'error'
  const loading = nodeGrade ? !catalog && !failed : legacy.status === 'loading'
  const empty = earned.length + progress.length === 0

  return (
    <LearnerPage home>
      <div className="lh-cardspage lh-dark">
        <h1 className="lh-h lh-h-page">Your cards</h1>
        {failed ? (
          <>
            <div className="lh-cardwrap">
              <div className="lc lc-large lc-ghost lc-ghost-msg" role="alert">
                <div>
                  <h2 className="lh-errh">Your cards didn't load</h2>
                  <p className="lh-errp">It's not you. Let's try again.</p>
                </div>
              </div>
            </div>
            <div className="lh-act lh-act-low">
              <button type="button" className="lh-go" onClick={load}>
                Try again
              </button>
            </div>
          </>
        ) : loading ? (
          <div aria-busy="true" aria-label="Loading your cards">
            <p className="lh-sub">
              <span className="lh-skel lh-skel-sub" />
            </p>
            <div className="lh-grid">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <SkeletonTile key={i} />
              ))}
            </div>
          </div>
        ) : (
          <>
            <p className="lh-sub">{empty ? 'No cards yet. Finish a lesson to colour one in.' : `${earned.length} coloured in · ${progress.length} in progress`}</p>
            <div className="lh-grid">
              {earned.map((c) => (
                <Tile key={c.key} card={c} />
              ))}
              {progress.map((c) => (
                <Tile key={c.key} card={c} />
              ))}
              {next.length > 0 ? next.map((c) => <Tile key={c.key} card={c} muted />) : empty ? [0, 1, 2].map((i) => <Blank key={i} />) : null}
            </div>
          </>
        )}
      </div>
    </LearnerPage>
  )
}
