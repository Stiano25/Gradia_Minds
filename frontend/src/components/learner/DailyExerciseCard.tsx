import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, Lock, Shuffle } from 'lucide-react'
import type { PracticeQuestion } from '@/components/learner/home/homeData'

/**
 * The learner home's practice card ("Quick round", sunny note) and, on phones,
 * the slim yellow strip that opens it in a sheet.
 *
 * PLACEHOLDER: there is no quick-round endpoint yet. The question comes from
 * makePracticeQuestion (device only), and any answer opens the next lesson
 * (or the lesson list when there is none).
 */

const Curl = () => (
  <svg viewBox="0 0 26 22" aria-hidden>
    <path d="M22 18 Q6 18 6 4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M2 8 L6 3 L10 8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const PracticeCard = ({ question, lockText, href }: { question: PracticeQuestion; lockText: string | null; href: string }) => {
  const navigate = useNavigate()
  const [picked, setPicked] = useState<number | null>(null)
  const timer = useRef<number | null>(null)
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  const pick = (i: number) => {
    if (picked !== null) return
    setPicked(i)
    timer.current = window.setTimeout(() => navigate(href), 950)
  }
  const right = picked === question.correct

  return (
    <div className="lh-pc" data-practice>
      <i className="lh-grain" />
      <div className="lh-pah">
        <span className="lh-pai">
          <Shuffle strokeWidth={2.2} aria-hidden />
        </span>
        <h3>Quick round</h3>
        {lockText ? null : <span className="lh-pan">5 questions</span>}
      </div>
      {lockText ? (
        <div className="lh-pam lk">
          <span className="lh-lkb">
            <Lock strokeWidth={2.2} aria-hidden />
          </span>
          <p>{lockText}</p>
        </div>
      ) : (
        <div className="lh-pam">
          <p className="lh-pq">{question.text}</p>
          <div className="lh-qch">
            {question.choices.map((c, i) => (
              <button
                key={i}
                type="button"
                disabled={picked !== null}
                className={picked === null ? '' : i === picked ? (right ? 'ok' : 'no') : ''}
                onClick={() => pick(i)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className={`lh-qn ${picked !== null && !right ? 'bad' : ''}`}>
            <Curl />
            {picked === null ? 'tap an answer to start' : right ? 'yes! on to the next one' : "not quite, we'll look at it together"}
          </div>
        </div>
      )}
    </div>
  )
}

export const DailyExerciseCard = ({
  loading,
  question,
  lockText,
  offline,
  href,
}: {
  loading: boolean
  question: PracticeQuestion
  /** Why practice is closed, or null when it is open. */
  lockText: string | null
  offline: boolean
  href: string
}) => {
  const [sheet, setSheet] = useState(false)

  useEffect(() => {
    if (!sheet) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSheet(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sheet])

  if (loading) {
    return (
      <>
        <div className="lh-prac-card" aria-busy="true">
          <div className="lh-pc" style={{ background: '#fff', boxShadow: '0 30px 60px rgba(20,17,31,.18), 0 0 0 1px rgba(20,17,31,.04)' }}>
            <div className="lh-shim" style={{ width: '50%', height: 30 }} />
            <div className="lh-shim" style={{ width: '90%', height: 24, marginTop: 24 }} />
            <div className="lh-shim" style={{ flex: 1, marginTop: 16, borderRadius: 20 }} />
          </div>
        </div>
        <div className="lh-prac-strip">
          <div className="lh-shim" style={{ height: 62, borderRadius: 20 }} />
        </div>
      </>
    )
  }

  const note = lockText ? (offline ? 'Needs the internet' : 'Opens after your first lesson') : '5 questions'
  return (
    <>
      <div className="lh-prac-card">
        <PracticeCard question={question} lockText={lockText} href={href} />
      </div>
      <div className="lh-prac-strip">
        <button type="button" className={`lh-stp3 ${offline ? 'off' : ''}`} disabled={offline} onClick={() => setSheet(true)}>
          <span className="lh-pai">
            <Shuffle strokeWidth={2.2} aria-hidden />
          </span>
          <span className="st">
            <b>Quick round</b>
            <small>{note}</small>
          </span>
          {lockText ? <Lock strokeWidth={2.2} aria-hidden /> : <ChevronRight strokeWidth={2.5} aria-hidden />}
        </button>
      </div>
      {sheet
        ? createPortal(
            <div className="lh-sheet-root">
              <div className="lh-shb" onClick={() => setSheet(false)} />
              <div className="lh-shp" role="dialog" aria-label="Quick round">
                <span className="lh-shg" />
                <PracticeCard question={question} lockText={lockText} href={href} />
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}
