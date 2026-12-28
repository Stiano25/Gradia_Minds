import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { Avatar } from '@/components/avatars'
import { FamilyArt, tintFor } from '@/components/learner/cards/FamilyArt'
import { Fx } from '@/components/learner/lessonplayer/mathFraction'
import { useAuthStore } from '@/store/useAuthStore'
import './celebrations.css'
import './finishing.css'
import { useMomentKeys } from './useMomentKeys'

/*
 * The earned card and the deck (handover handoff-finishing-moments-build-2026-12-19):
 *   LessonCard           the lesson's card: family and grade, its method as art, the name, the level row, a foil edge.
 *   LearnedCardStage     2A, the card inked in by a pen, "Add to my deck". Also used for Mastered (the level row reaches the top).
 *   DeckCompleteStage    3A, the whole deck fans out and goes gold.
 * With a familyId the art is that family's card drawing (cards/FamilyArt); without one it is the lesson's steps as rows.
 */

export const LEVELS = ['Learned', 'Remembering', 'Holding', 'Strong', 'Mastered'] as const

/** "Ratio, rates, proportion, percentages" -> "Ratio": the card and the deck use the short family name. */
const shortFamily = (f: string) => f.split(',')[0].trim()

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
  /** Catalog family id: draws the family's card art instead of the step rows. */
  familyId?: string
  grade?: string
  /** The lesson's steps, drawn as the card's art when there is no familyId. */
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
  /** Pixels, or any CSS length. */
  width?: number | string
  index?: number
  /** Deck fan: angle (deg) and offset (px) of this card. */
  fan?: { a: number; x: number; y: number }
}

export function LessonCard({ title, family, familyId, grade, steps = [], context, level = 1, sketch, rising, play, mini, gold, fly, width = 270, index, fan }: LessonCardProps) {
  const rows = steps.slice(0, 3)
  const cls = ['fm-card', sketch ? 'sk' : '', play ? 'play' : '', mini ? 'mini' : '', familyId ? 'pic' : '', gold ? 'gold' : '', fly ? 'fly' : ''].filter(Boolean).join(' ')
  const ink = (n: number): CSSProperties => (play ? ({ '--d': `${0.5 + n * 0.45}s` } as CSSProperties) : {})
  return (
    <div className={cls} style={{ '--w': typeof width === 'number' ? `${width}px` : width, ...(index !== undefined ? { '--i': index } : {}), ...(fan ? { '--a': `${fan.a}deg`, '--x': `${fan.x}px`, '--y': `${fan.y}px`, zIndex: index } : {}) } as CSSProperties} role="img" aria-label={`${title}, ${sketch ? 'in pencil' : LEVELS[level - 1]}`}>
      <div className="fm-card-in">
        <div className="fm-card-top">
          <span className="fm-card-fam"><i />{shortFamily(family ?? 'Maths')}</span>
          <span className="fm-card-gr">{grade ? `Grade ${grade}` : ''}</span>
        </div>
        {familyId ? (
          <div className={`fm-card-art tint-${tintFor(familyId)}`}>
            {play && <div className="fm-art grey"><FamilyArt familyId={familyId} state="earned" /></div>}
            <div className="fm-art col"><FamilyArt familyId={familyId} state={sketch ? 'sketch' : 'earned'} /></div>
            {play && <span className="fm-pen" aria-hidden="true" />}
          </div>
        ) : (
        <div className="fm-card-art">
          {play && rows.length > 0 && <span className="fm-pen" aria-hidden="true" />}
          {rows.map((s, i) => (
            <div key={i} className="row" style={play ? ({ '--d': `${0.7 + i * 0.42}s` } as CSSProperties) : undefined}>
              <i>{i + 1}</i>
              <span><Fx text={s.replace(/[.\s]+$/, '')} /></span>
            </div>
          ))}
        </div>
        )}
        <div className="fm-card-t" style={ink(3)}><Fx text={title} /></div>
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

const Arrow = () => (
  <span className="ar" aria-hidden="true">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h15M13 5.5 19.5 12 13 18.5" /></svg>
  </span>
)

export interface EarnedCardProps {
  kind: 'learned' | 'mastered'
  title: string
  family?: string
  familyId?: string
  grade?: string
  steps?: string[]
  context?: string
  /** This family's deck: lessons learned before this card, and lessons in all. */
  deck?: { n: number; total: number }
  /** The card is already in that count (Mastered after Learned). */
  counted?: boolean
  /** Mastered: the line under the heading. */
  detail?: string
  /** After the card flies into the deck. */
  onAdd: () => void
  addLabel?: string
  /** A second choice under the main button, for example the next lesson. */
  secondaryLabel?: string
  onSecondary?: () => void
  /** Esc: leave without the flight. */
  onClose?: () => void
}

export function EarnedCardStage({ kind, title, family, familyId, grade, steps, context, deck, counted, detail, onAdd, addLabel = 'Add to my deck', secondaryLabel, onSecondary, onClose }: EarnedCardProps) {
  const [flying, setFlying] = useState(false)
  const [landed, setLanded] = useState(false)
  const timer = useRef<number>(0)
  const landTimer = useRef<number>(0)
  useEffect(() => () => { window.clearTimeout(timer.current); window.clearTimeout(landTimer.current) }, [])
  const mastered = kind === 'mastered'
  const head = mastered ? 'Mastered!' : 'You earned this one!'
  const sub = mastered ? detail ?? "You got it right on different days, so it's yours now." : `${title} is now in your deck.`
  const add = () => {
    if (flying) return
    setFlying(true)
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    landTimer.current = window.setTimeout(() => setLanded(true), reduce ? 0 : 450)
    timer.current = window.setTimeout(onAdd, reduce ? 0 : 650)
  }
  const root = useRef<HTMLDivElement>(null)
  useMomentKeys(root, add, onClose ?? onAdd)
  return createPortal(
    <div ref={root} className="fm" role="dialog" aria-modal="true" aria-label={head}>
      <div className="fm-ph fm-earn">
        <div className="fm-body">
          <h2>{head}</h2>
          {(mastered || !familyId) && <p className="sub"><Fx text={sub} /></p>}
          <LessonCard title={title} family={family} familyId={familyId} grade={grade} steps={steps} context={context} level={mastered ? 5 : 1} rising={mastered} play fly={flying} width="min(290px, 100vw - 80px, (100dvh - 340px) / 1.34)" />
          {deck && (
            <div className="fm-stk">
              <span aria-hidden="true"><i /><i /><i /></span>
              <p>{shortFamily(family ?? 'Maths')} deck <b>{deck.n + (landed && !counted ? 1 : 0)} of {deck.total}</b></p>
            </div>
          )}
        </div>
        <div className="fm-btns">
          <button type="button" className="fm-go arrow" onClick={add} disabled={flying}>{addLabel}<Arrow /></button>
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
  lessons: { title: string; familyId?: string }[]
  onDone: () => void
  doneLabel?: string
  onClose?: () => void
}

export function DeckCompleteStage({ family, grade, lessons, onDone, doneLabel = 'See my deck', onClose }: DeckCompleteProps) {
  const root = useRef<HTMLDivElement>(null)
  useMomentKeys(root, onDone, onClose ?? onDone)
  const user = useAuthStore((s) => s.user)
  const n = lessons.length
  const fam = shortFamily(family)
  const say = `All ${n}. That's the whole ${fam} deck${grade ? ` for Grade ${grade}` : ''}.`
  return createPortal(
    <div ref={root} className="fm" role="dialog" aria-modal="true" aria-label="Whole deck done">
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
        <p className="sub">All {n} {fam} lessons learned.</p>
        <div className="fm-fan">
          {lessons.map((l, i) => {
            const spread = n <= 3 ? 12 : Math.min(12, 48 / Math.max(n - 1, 1))
            const rr = n <= 3 ? 380 : 190
            const a = (i - (n - 1) / 2) * spread
            const rad = (a * Math.PI) / 180
            return (
              <LessonCard
                key={i}
                title={l.title}
                family={fam}
                familyId={l.familyId}
                grade={grade}
                level={1}
                mini
                gold
                index={i}
                width={n <= 3 ? 128 : 116}
                fan={{ a, x: Math.sin(rad) * rr, y: (1 - Math.cos(rad)) * rr }}
              />
            )
          })}
        </div>
        <div className="fm-dav">
          <span className="a"><Avatar id={user?.avatar} name={user?.name} size={64} /></span>
          <p>{say}</p>
        </div>
        <div className="fm-btns" style={{ animationDelay: '2.4s' }}>
          <button type="button" className="fm-go arrow" onClick={onDone}>{doneLabel}<Arrow /></button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
