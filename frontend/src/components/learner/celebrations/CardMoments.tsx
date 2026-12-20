import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { Avatar } from '@/components/avatars'
import { useAuthStore } from '@/store/useAuthStore'
import './celebrations.css'
import './finishing.css'

/*
 * The earned card and the deck (handover handoff-finishing-moments-build-2026-12-19):
 *   LessonCard           the lesson's card: family and grade, its method as art, the name, the level row, a foil edge.
 *   LearnedCardStage     2A, the card inked in by a pen, "Add to my deck". Also used for Mastered (the level row reaches the top).
 *   DeckCompleteStage    3A, the whole deck fans out and goes gold.
 * The lesson-specific drawn art is not built yet: the art is the lesson's own steps as drawn rows (see the report).
 */

export const LEVELS = ['Learned', 'Remembering', 'Holding', 'Strong', 'Mastered'] as const

function Pips({ level, rising }: { level: number; rising?: boolean }) {
  return (
    <span className="fm-pips" aria-hidden="true">
      {LEVELS.map((_, i) => (
        <i key={i} className={i < level ? (rising && i === level - 1 ? 'on new' : 'on') : ''} />
      ))}
    </span>
  )
}

export interface LessonCardProps {
  title: string
  family?: string
  grade?: string
  /** The lesson's steps, drawn as the card's art. */
  steps?: string[]
  /** One line that sums up the rounds played. */
  context?: string
  /** 1 (Learned) to 5 (Mastered). */
  level?: number
  /** Pencil sketch, not yet earned. */
  sketch?: boolean
  /** The level just went up to this one: the last pip fills in. */
  rising?: boolean
  /** Play the pen reveal and the sheen. */
  play?: boolean
  mini?: boolean
  gold?: boolean
  /** The card flies into the deck. */
  fly?: boolean
  width?: number
  index?: number
}

export function LessonCard({ title, family, grade, steps = [], context, level = 1, sketch, rising, play, mini, gold, fly, width = 270, index }: LessonCardProps) {
  const rows = steps.slice(0, 4)
  const cls = ['fm-card', sketch ? 'sk' : '', play ? 'play' : '', mini ? 'mini' : '', gold ? 'gold' : '', fly ? 'fly' : ''].filter(Boolean).join(' ')
  const ink = (n: number): CSSProperties => (play ? ({ '--d': `${0.5 + n * 0.45}s` } as CSSProperties) : {})
  return (
    <div className={cls} style={{ '--w': `${width}px`, ...(index !== undefined ? { '--i': index } : {}) } as CSSProperties} role="img" aria-label={`${title}, ${sketch ? 'in pencil' : LEVELS[level - 1]}`}>
      <div className="fm-card-in">
        <div className="fm-card-top">
          <span className="fm-card-fam"><i />{family ?? 'Maths'}</span>
          <span className="fm-card-gr">{grade ? `Grade ${grade}` : ''}</span>
        </div>
        <div className="fm-card-art">
          {rows.map((s, i) => (
            <div key={i} className="row" style={play ? ({ '--d': `${0.7 + i * 0.42}s` } as CSSProperties) : undefined}>
              <i>{i + 1}</i>
              <span>{s.replace(/[.\s]+$/, '')}</span>
            </div>
          ))}
        </div>
        <div className="fm-card-t" style={ink(3)}>{title}</div>
        {context && <div className="fm-card-c" style={ink(4)}>{context}</div>}
        <div className="fm-card-l">
          <span>{sketch ? 'In pencil' : LEVELS[level - 1]}</span>
          <Pips level={sketch ? 0 : level} rising={rising} />
        </div>
      </div>
      <div className="fm-card-foil" />
      <div className="fm-card-sheen" />
    </div>
  )
}

/* ---------------------------------------------------------------- 2A learned, and Mastered */

const LEARNED_HEADS = ["It's yours!", 'Card earned!', 'You earned this one!', "Look what you've built!"]

export interface EarnedCardProps {
  kind: 'learned' | 'mastered'
  title: string
  family?: string
  grade?: string
  steps?: string[]
  context?: string
  /** Mastered: the line under the heading. */
  detail?: string
  /** After the card flies into the deck. */
  onAdd: () => void
  addLabel?: string
  /** A second choice under the main button, for example the next lesson. */
  secondaryLabel?: string
  onSecondary?: () => void
}

export function EarnedCardStage({ kind, title, family, grade, steps, context, detail, onAdd, addLabel = 'Add to my deck', secondaryLabel, onSecondary }: EarnedCardProps) {
  const [flying, setFlying] = useState(false)
  const timer = useRef<number>(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const mastered = kind === 'mastered'
  const head = mastered ? 'Mastered!' : LEARNED_HEADS[Math.abs(title.length) % LEARNED_HEADS.length]
  const sub = mastered ? detail ?? "You got it right on different days, so it's yours now." : `${title} is now in your deck.`
  const add = () => {
    if (flying) return
    setFlying(true)
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    timer.current = window.setTimeout(onAdd, reduce ? 0 : 650)
  }
  return createPortal(
    <div className="fm" role="dialog" aria-modal="true" aria-label={head}>
      <div className="fm-ph fm-earn">
        <div className="fm-body">
          <h2>{head}</h2>
          <p className="sub">{sub}</p>
          <LessonCard title={title} family={family} grade={grade} steps={steps} context={context} level={mastered ? 5 : 1} rising={mastered} play fly={flying} width={260} />
        </div>
        <div className="fm-btns">
          <button type="button" className="fm-go" onClick={add} disabled={flying}>{addLabel}</button>
          {secondaryLabel && onSecondary && (
            <button type="button" className="fm-link" onClick={onSecondary}>{secondaryLabel}</button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}

/* ---------------------------------------------------------------- 3A deck complete */

export interface DeckCompleteProps {
  family: string
  grade?: string
  lessons: { title: string }[]
  onDone: () => void
  doneLabel?: string
}

export function DeckCompleteStage({ family, grade, lessons, onDone, doneLabel = 'See my deck' }: DeckCompleteProps) {
  const user = useAuthStore((s) => s.user)
  const n = lessons.length
  const say = `All ${n}. That's the whole ${family} deck${grade ? ` for Grade ${grade}` : ''}.`
  return createPortal(
    <div className="fm" role="dialog" aria-modal="true" aria-label="Whole deck done">
      <div className="fm-ph fm-deck">
        <div className="fm-conf" aria-hidden="true">
          {Array.from({ length: 30 }, (_, i) => (
            <i
              key={i}
              style={{ '--l': `${(i * 37 + 5) % 100}%`, '--s': `${10 + ((i * 5) % 12)}px`, '--c': i % 2 ? '#FFC81E' : '#05BE55', '--d': `${2.2 + (i % 9) * 0.15}s`, '--t': `${1.6 + (i % 5) * 0.3}s`, '--r': `${(i % 2 ? 1 : -1) * (180 + i * 20)}deg` } as CSSProperties}
            />
          ))}
        </div>
        <h2>Whole deck done!</h2>
        <p className="sub">All {n} {family} lessons learned.</p>
        <div className="fm-fan">
          {lessons.map((l, i) => (
            <LessonCard key={i} title={l.title} level={1} mini gold index={i} width={n <= 3 ? 110 : 96} />
          ))}
        </div>
        <div className="fm-dav">
          <span className="a"><Avatar id={user?.avatar} name={user?.name} size={56} /></span>
          <p>{say}</p>
        </div>
        <div className="fm-btns" style={{ animationDelay: '2.4s' }}>
          <button type="button" className="fm-go" onClick={onDone}>{doneLabel}</button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
