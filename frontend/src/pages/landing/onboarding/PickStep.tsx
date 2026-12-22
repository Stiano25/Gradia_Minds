import { useEffect, useLayoutEffect, useRef, type KeyboardEvent } from 'react'
import { LearnerCard } from '@/components/learner/cards/LearnerCard'
import { cleanTitle } from '@/components/learner/cards/cardData'
import type { PlayerIndexEntry } from '@/pages/learner/player/types'
import '@/styles/learner-home.css'
import { ObError, OnbFrame } from './OnbFrame'

interface Props {
  progress: number
  onBack: () => void
  onNext: () => void
  grade: number
  lessons: PlayerIndexEntry[]
  selected: string
  onSelect: (nodeId: string) => void
  error: string
}

/** Swipe (or click, or arrow keys) through the real lessons of the grade. */
export function PickStep({ progress, onBack, onNext, grade, lessons, selected, onSelect, error }: Props) {
  const rail = useRef<HTMLDivElement>(null)
  const at = Math.max(0, lessons.findIndex((l) => l.nodeId === selected))
  const current = lessons[at]

  const centre = (i: number, behavior: ScrollBehavior) => {
    const el = rail.current
    const card = el?.children[i] as HTMLElement | undefined
    if (el && card) el.scrollTo({ left: card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2, behavior })
  }
  useLayoutEffect(() => centre(at, 'auto'), [lessons.length]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const onResize = () => centre(at, 'auto')
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  })

  // Whichever card is nearest the middle after a swipe is the chosen one.
  const timer = useRef(0)
  const onScroll = () => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      const el = rail.current
      if (!el) return
      const mid = el.scrollLeft + el.clientWidth / 2
      let best = 0
      let dist = Infinity
      Array.from(el.children).forEach((c, i) => {
        const card = c as HTMLElement
        const d = Math.abs(card.offsetLeft + card.offsetWidth / 2 - mid)
        if (d < dist) {
          dist = d
          best = i
        }
      })
      if (lessons[best]) onSelect(lessons[best].nodeId)
    }, 120)
  }
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const go = (i: number) => {
    const n = Math.max(0, Math.min(lessons.length - 1, i))
    if (!lessons[n]) return
    onSelect(lessons[n].nodeId)
    centre(n, 'smooth')
  }
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') go(at + 1)
    else if (e.key === 'ArrowLeft') go(at - 1)
    else if (e.key === 'Enter') e.currentTarget.closest('form')?.requestSubmit()
    else return
    e.preventDefault()
  }

  // Five dots at most: a window that follows the chosen card.
  const shown = Math.min(5, lessons.length)
  const first = Math.max(0, Math.min(at - 2, lessons.length - shown))

  return (
    <OnbFrame
      progress={progress}
      onBack={onBack}
      onSubmit={onNext}
      picAfter
      button={current ? `Try ${cleanTitle(current.title)}` : 'Try a lesson'}
      disabled={!current}
      pic={
        <>
          <div ref={rail} className="ob-rail" tabIndex={0} role="listbox" aria-label="Lessons" onScroll={onScroll} onKeyDown={onKey}>
            {lessons.map((l, i) => (
              <div key={l.nodeId} role="option" aria-selected={i === at} className={`ob-card${i === at ? ' on' : ''}`} onClick={() => go(i)}>
                <LearnerCard familyId={l.nodeId.split('-')[0]} state="earned" size="large" title={cleanTitle(l.title)} meta={`Grade ${grade} · Maths`} bar={{ done: 0 }} />
              </div>
            ))}
          </div>
          <div className="ob-dots" aria-hidden="true">
            {Array.from({ length: shown }, (_, k) => (
              <i key={first + k} className={first + k === at ? 'on' : ''} />
            ))}
          </div>
        </>
      }
    >
      <h1 className="ob-h">Pick a lesson to try</h1>
      <p className="ob-lead">
        Real Grade {grade} lessons. Swipe to see all {lessons.length}.
      </p>
      <ObError message={error} />
    </OnbFrame>
  )
}
