import { Fragment, type CSSProperties } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LearnerCard } from '@/components/learner/cards/LearnerCard'
import type { CardInfo } from '@/components/learner/cards/cardData'
import type { HomeLesson, HomeView } from '@/components/learner/home/homeData'
import { useAuthStore } from '@/store/useAuthStore'
import { isGrade7to9 } from '@/lib/complexityBands'
import { clearResume } from '@/pages/learner/player/resumeStore'

export type { NextTaskPayload, NextTaskResponse, NextNodeTask } from '@/components/learner/home/homeData'

/**
 * The learner home: "Up next for you". The next lesson as a cream card with its drawing, a handwritten
 * note that says why it is next, one big green button and a small route of the lessons around it.
 * Also the "every lesson done", loading and "didn't load" looks.
 */

/** The curled arrow under the card, pointing up at it. */
const Curl = () => (
  <svg className="lh-curl" width="26" height="30" viewBox="0 0 26 30" fill="none" aria-hidden>
    <path d="M20 27C9 26 5 18 7 4" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M2.5 9L7 3l4.5 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ArrowChip = () => (
  <span className="lh-chip" aria-hidden>
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path d="M4 10h11M10.5 5l5 5-5 5" stroke="#05BE55" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </span>
)

const Note = ({ tone, children }: { tone: 'yellow' | 'green'; children: string }) => (
  <p className="lh-note" data-tone={tone}>
    <Curl />
    {children}
  </p>
)

const RouteStrip = ({ lesson }: { lesson: HomeLesson }) => (
  <ol className="lh-route" aria-label="Your route">
    {lesson.route.map((stop, i) => (
      <Fragment key={stop.key}>
        {i > 0 ? (
          <li className="lh-rarrow" aria-hidden>
            <svg width="18" height="10" viewBox="0 0 18 10">
              <path d="M1 5h14M11 1l4 4-4 4" stroke="#5a5669" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </li>
        ) : null}
        <li className="lh-rstop" style={{ opacity: stop.opacity }} aria-current={stop.current ? 'step' : undefined}>
          <LearnerCard familyId={stop.familyId} state={stop.state} size="mini" />
          <span className="lh-rlabel">{stop.title}</span>
        </li>
      </Fragment>
    ))}
  </ol>
)

const LessonBody = ({ lesson }: { lesson: HomeLesson }) => {
  const navigate = useNavigate()
  const startAgain = () => {
    if (lesson.restartId) clearResume(lesson.restartId)
    navigate(lesson.href)
  }
  return (
    <>
      <h1 className="lh-h">Up next for you</h1>
      <div className="lh-cardwrap">
        <LearnerCard familyId={lesson.familyId} state={lesson.state} size="large" title={lesson.title} meta={lesson.meta} bar={lesson.bar} />
      </div>
      <Note tone={lesson.noteTone}>{lesson.note}</Note>
      <div className="lh-act">
        <Link to={lesson.href} className="lh-go lh-go-fw">
          <span>{lesson.button}</span>
          <ArrowChip />
        </Link>
        {lesson.restartId ? (
          <button type="button" className="lh-ghostbtn" onClick={startAgain}>
            Start again
          </button>
        ) : null}
      </div>
      {lesson.route.length > 1 ? <RouteStrip lesson={lesson} /> : null}
    </>
  )
}

const fanStyle = (i: number, n: number): CSSProperties => {
  const t = n === 1 ? 0.5 : i / (n - 1)
  const rot = -14 + 30 * t
  const x = -36 + 80 * t
  return { transform: `translateX(-50%) rotate(${rot}deg) translateX(${x}px)`, zIndex: i }
}

const NoneBody = ({ cards, count }: { cards: CardInfo[]; count: number | null }) => {
  const grade = useAuthStore((s) => s.user?.grade)
  const fan = cards.slice(-4)
  return (
    <>
      <h1 className="lh-h">You've done every lesson for now</h1>
      {fan.length > 0 ? (
        <div className="lh-fan" aria-hidden>
          {fan.map((c, i) => (
            <div key={c.key} className="lh-fan-card" style={fanStyle(i, fan.length)}>
              <LearnerCard familyId={c.familyId} state={c.state} size="grid" />
            </div>
          ))}
        </div>
      ) : null}
      <Note tone="yellow">{count !== null && count > 0 ? `${count} ${count === 1 ? 'card' : 'cards'} so far. New lessons are on the way.` : 'New lessons are on the way.'}</Note>
      <div className="lh-act">
        <Link to={isGrade7to9(grade) ? '/learner/lessons' : '/learner/learn'} className="lh-go lh-go-fw">
          <span>See your lessons</span>
          <ArrowChip />
        </Link>
      </div>
    </>
  )
}

const LoadingBody = () => (
  <>
    <h1 className="lh-h">Up next for you</h1>
    <div className="lh-cardwrap" aria-busy="true" aria-label="Loading your lesson">
      <div className="lc lc-large lc-ghost">
        <div className="lh-skel lh-skel-pic" />
        <div className="lh-skel lh-skel-t" />
        <div className="lh-skel lh-skel-m" />
      </div>
    </div>
    <div className="lh-act lh-act-low">
      <button type="button" className="lh-go lh-go-off" disabled>
        Start lesson
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
          <path d="M4 10h11M10.5 5l5 5-5 5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  </>
)

const ErrorBody = ({ onRetry }: { onRetry: () => void }) => (
  <>
    <h1 className="lh-h">Up next for you</h1>
    <div className="lh-cardwrap">
      <div className="lc lc-large lc-ghost lc-ghost-msg" role="alert">
        <div>
          <h2 className="lh-errh">Your lesson didn't load</h2>
          <p className="lh-errp">It's not you. Let's try again.</p>
        </div>
      </div>
    </div>
    <div className="lh-act lh-act-low">
      <button type="button" className="lh-go" onClick={onRetry}>
        Try again
      </button>
    </div>
  </>
)

export const QuestNextCard = ({ view, onRetry }: { view: HomeView; onRetry: () => void }) => {
  if (view.kind === 'load') return <LoadingBody />
  if (view.kind === 'err') return <ErrorBody onRetry={onRetry} />
  if (view.kind === 'none') return <NoneBody cards={view.cards} count={view.count} />
  return <LessonBody key={view.lesson.href} lesson={view.lesson} />
}
