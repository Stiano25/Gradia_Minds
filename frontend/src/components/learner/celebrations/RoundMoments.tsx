import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, ReactPortal } from 'react'
import { createPortal } from 'react-dom'
import { Avatar } from '@/components/avatars'
import { useAuthStore } from '@/store/useAuthStore'
import { LessonCard } from './CardMoments'
import './celebrations.css'
import './finishing.css'

/*
 * Round done, the approved finishing moments (handover handoff-finishing-moments-build-2026-12-19):
 *   1A the thread (a chat with the learner's own avatar), 1B the voice note, 1C the story.
 * Headings and sub lines come from round-done-lines-v1.md. Every line names the round's real work.
 * One variant per round, in turn (thread, voice note, story), so a lesson with many rounds does not repeat itself.
 */

export type Mark = 'right' | 'wrong' | 'close'

export interface RoundMomentData {
  lessonTitle: string
  /** Rounds finished on this lesson, counting this one. */
  round: number
  /** Rounds finished in this visit, counting this one. */
  visitRound: number
  score: number
  total: number
  marks: Mark[]
  /** Short names for the counted questions, in order. Empty when unknown. */
  questions: string[]
  /** The lesson's steps, with how many of the round's questions got each one right. */
  steps: { label: string; right: number }[]
  /** 1-based number of the step that slipped most, when the round named one. */
  focusStepNo: number | null
}

/** The step-back, folded in as one extra choice. */
export interface StepBackInfo {
  /** The earlier lesson's title when it can be opened. */
  earlierTitle?: string
  onOpenEarlier?: () => void
  /** The step that tripped the learner on the last miss, when it matched a listed mistake. */
  stepNo?: number | null
  stepLabel?: string | null
  onKeep: () => void
}

export interface RoundMomentProps {
  data: RoundMomentData
  askCheckin: boolean
  onRate: (rating: 'too_easy' | 'just_right' | 'too_hard') => void
  /** "Start round N": the next round's first question. */
  onStartNext: () => void
  /** "Show me": the lesson's Show me screens from the top (jumping to one step needs step ids on the screens: not built). */
  onShowMe: () => void
  onBack: () => void
  stepBack?: StepBackInfo
}

/* ---------------------------------------------------------------- lines */

type MomentId = 'perfect' | 'close' | 'finish' | 'strong' | 'keeps' | 'good' | 'ended' | 'tough'

const LINES: Record<MomentId, string[]> = {
  perfect: ['Perfect round!', 'Five for five!', 'Clean sweep!', 'Not a single slip!', 'Flawless!', 'Every single one!'],
  close: ['So close to perfect!', 'A whisker from five!', 'Almost a clean sweep!'],
  finish: ['Strong finish!', 'You found your rhythm!', 'Finished on fire!'],
  strong: ['Brilliant work!', "You're on a roll!", 'Sharp thinking!', 'Look at you go!', "That's the way!", 'Big round!'],
  keeps: ['Look at you sticking with it!', 'You keep showing up!'],
  good: ['Good going!', 'Solid work!', 'Getting stronger!', 'Keep that energy!', "You're building it!"],
  ended: ['Ended on a high!', 'That last one? Spot on!', "Now you're warming up!"],
  tough: ["We'll crack this together!", "Stick with it, you've got this!", "Let's go through it again together."],
}

function momentOf(d: RoundMomentData): MomentId {
  const right = d.marks.filter((m) => m === 'right').length
  const close = d.marks.filter((m) => m === 'close').length
  const n = d.total
  const last = d.marks[d.marks.length - 1]
  if (right === n && n > 0) return 'perfect'
  if (right === n - 1 && close === 1) return 'close'
  if (right === n - 1 && d.marks.slice(-3).every((m) => m === 'right')) return 'finish'
  if (right === n - 1) return 'strong'
  if (d.visitRound >= 3 && right <= 3) return 'keeps'
  if (right === 3) return 'good'
  if (last === 'right') return 'ended'
  return 'tough'
}

export function roundLines(d: RoundMomentData) {
  const id = momentOf(d)
  const list = LINES[id]
  const head = list[(Math.max(1, d.round) - 1) % list.length]
  const step = d.focusStepNo
  const right = d.marks.filter((m) => m === 'right').length
  const sub =
    id === 'perfect' ? `${right} of ${d.total} right on the first try.`
    : id === 'close' ? `${right} right, and one was so close.`
    : id === 'finish' ? 'Last 3 right in a row.'
    : id === 'strong' ? `${right} of ${d.total} right on the first try.`
    : id === 'keeps' ? `Round ${d.visitRound} today. That's real work.`
    : id === 'good' ? (step ? `Next round practises step ${step}.` : 'A few questions need one more go.')
    : id === 'ended' ? 'That last one was spot on.'
    : "Here's the idea once more."
  const rightIdx = d.marks.map((m, i) => (m === 'right' ? i : -1)).filter((i) => i >= 0)
  const lastRight = rightIdx.length ? rightIdx[rightIdx.length - 1] : -1
  const name = lastRight >= 0 ? d.questions[lastRight] : undefined
  const stepName = step ? d.steps[step - 1]?.label : undefined
  const b2 =
    right === 0
      ? "This idea takes a few goes for most people. Let's slow it down."
      : name
        ? `${right} right first try, including ${name}.`
        : `${right} of ${d.total} right first try.`
  const next = d.round + 1
  const b3 =
    id === 'perfect' ? `Ready for round ${next}?`
    : step && stepName ? `Step ${step}, ${stepName.replace(/[.\s]+$/, '').replace(/^[A-Z](?=[a-z\s])/, (ch) => ch.toLowerCase())}, is where it slipped. Next round practises it.`
    : right <= 1 ? `I'll show you the idea once more, slowly.`
    : `Ready for round ${next}?`
  const showMe = right <= 1 || !step ? 'Show me again' : `Show me step ${step}`
  const chips: { label: string; kind: 'next' | 'show' | 'back' }[] =
    id === 'perfect'
      ? [{ label: `Start round ${next}`, kind: 'next' }, { label: 'Back to lessons', kind: 'back' }]
      : right <= 1
        ? [{ label: showMe, kind: 'show' }, { label: 'Back to lessons', kind: 'back' }]
        : !step
          ? [{ label: `Start round ${next}`, kind: 'next' }, { label: 'Back to lessons', kind: 'back' }]
          : [{ label: showMe, kind: 'show' }, { label: `Start round ${next}`, kind: 'next' }]
  return { id, head, sub, b2, b3, chips, next }
}

/* ---------------------------------------------------------------- shared pieces */

function MarkBeads({ marks }: { marks: Mark[] }) {
  return (
    <span className="fm-mk" role="img" aria-label={`${marks.filter((m) => m === 'right').length} of ${marks.length} right first try`}>
      {marks.map((m, i) => (
        <i key={i} className={m === 'right' ? '' : m === 'close' ? 'c' : 'w'} style={{ animation: 'fm-in .38s both', animationDelay: `${0.5 + i * 0.11}s` }} />
      ))}
    </span>
  )
}

function RateRow({ onRate }: { onRate: RoundMomentProps['onRate'] }) {
  return (
    <div className="fm-ask">
      <p>How was this round?</p>
      <div className="fm-rate">
        {(['too_easy', 'just_right', 'too_hard'] as const).map((r) => (
          <button key={r} type="button" onClick={() => onRate(r)}>
            {r === 'too_easy' ? 'Too easy' : r === 'just_right' ? 'Just right' : 'Too hard'}
          </button>
        ))}
      </div>
    </div>
  )
}

function useMe() {
  const user = useAuthStore((s) => s.user)
  return { id: user?.avatar, name: user?.name, label: (user?.name ?? '').trim().split(/\s+/)[0] || 'You' }
}

function stepBackText(sb: StepBackInfo) {
  return sb.stepNo && sb.stepLabel ? `The step that tripped you up: step ${sb.stepNo}, ${sb.stepLabel.replace(/[.\s]+$/, '')}.` : null
}

/** Actions under the thread, voice note and story. The lead one is green. */
function useActions(p: RoundMomentProps, c: ReturnType<typeof roundLines>) {
  const sb = p.stepBack
  const act = (k: 'next' | 'show' | 'back') => (k === 'next' ? p.onStartNext : k === 'show' ? p.onShowMe : p.onBack)
  if (sb) {
    // The step-back is one extra choice, and the lead one: open the earlier lesson when it exists, else keep practising here.
    const rest = c.chips.filter((ch) => ch.kind === 'show' || (sb.onOpenEarlier && ch.kind === 'next') || ch.kind === 'back')
    const out: { label: string; run: () => void }[] = [sb.onOpenEarlier ? { label: 'Open that lesson', run: sb.onOpenEarlier } : { label: 'Keep practising here', run: sb.onKeep }]
    for (const ch of rest) out.push({ label: ch.label, run: act(ch.kind) })
    if (!sb.onOpenEarlier && !rest.some((ch) => ch.kind === 'back')) out.push({ label: 'Back to lessons', run: p.onBack })
    return out
  }
  return c.chips.map((ch) => ({ label: ch.label, run: act(ch.kind) }))
}

/* ---------------------------------------------------------------- 1A thread */

function Thread(p: RoundMomentProps) {
  const me = useMe()
  const c = useMemo(() => roundLines(p.data), [p.data])
  const acts = useActions(p, c)
  const sb = p.stepBack
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 2300)
    return () => window.clearTimeout(t)
  }, [])
  // Like any chat, stay on the newest message: the rating row would otherwise sit cut off below the fold.
  const msgs = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = msgs.current
    if (ready && el) el.scrollTop = el.scrollHeight
  }, [ready])
  const yellow = c.id === 'tough' || c.id === 'good' || !!sb
  const stepLine = sb ? stepBackText(sb) : null
  return (
    <div className="fm-ph fm-chat">
      <div className="fm-head">
        <Avatar id={me.id} name={me.name} size={42} />
        <div>
          <b>{me.label}</b>
          <span className="fm-mute">your avatar</span>
        </div>
      </div>
      <div ref={msgs} className="fm-msgs">
        <div className="fm-hero">
          <span className="fm-avs"><Avatar id={me.id} name={me.name} size={112} /></span>
          <b>{me.label}</b>
          <span className="fm-mute">Your avatar</span>
        </div>
        <div className="fm-sys">{p.data.lessonTitle} · round {p.data.round} done</div>
        <div className="fm-b big" style={{ animationDelay: '.55s' }}>
          <span className="h">{c.head}</span>
          <MarkBeads marks={p.data.marks} />
        </div>
        <div className="fm-b" style={{ animationDelay: '1.3s' }}>{c.b2}</div>
        <div className={`fm-b${yellow ? ' yl' : ''}`} style={{ animationDelay: '1.9s' }}>
          {sb ? (
            <>
              {sb.earlierTitle ? (
                <>This one builds on <b>{sb.earlierTitle}</b>. A quick look there will help.</>
              ) : (
                c.b3
              )}
              {stepLine && <><br />{stepLine}</>}
            </>
          ) : (
            c.b3
          )}
        </div>
        {ready && p.askCheckin && <RateRow onRate={p.onRate} />}
      </div>
      {ready && (
        <div className="fm-chips" role="group" aria-label="What next">
          {acts.map((a, i) => (
            <button key={a.label} type="button" className={`fm-chip${i === 0 ? ' pri' : ''}`} style={{ animationDelay: `${i * 0.09}s` }} onClick={a.run}>
              {a.label}
            </button>
          ))}
        </div>
      )}
      {!ready && (
        <div className="fm-chips" aria-hidden="true">
          <span className="fm-typ"><i /><i /><i /></span>
        </div>
      )}
    </div>
  )
}

/* ---------------------------------------------------------------- 1B voice note */

const TIP: Record<Mark, string> = { right: 'Right first try', close: 'So close', wrong: 'Not yet' }

function Voice(p: RoundMomentProps) {
  const me = useMe()
  const c = useMemo(() => roundLines(p.data), [p.data])
  const acts = useActions(p, c)
  const { marks } = p.data
  const [prog, setProg] = useState(0)
  const [done, setDone] = useState(false)
  const [tip, setTip] = useState<number | null>(null)
  const raf = useRef(0)
  const play = () => {
    cancelAnimationFrame(raf.current)
    const t0 = performance.now()
    const D = 5200
    const tick = (now: number) => {
      const q = Math.min(1, (now - t0) / D)
      setProg(q)
      if (q < 1) raf.current = requestAnimationFrame(tick)
      else setDone(true)
    }
    setDone(false)
    raf.current = requestAnimationFrame(tick)
  }
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setProg(1)
      setDone(true)
    } else {
      const t = window.setTimeout(play, 600)
      return () => {
        window.clearTimeout(t)
        cancelAnimationFrame(raf.current)
      }
    }
    return undefined
  }, [])
  const lines = [c.head, c.b2, c.b3].map((l) => l.split(' '))
  const totalWords = lines.reduce((n, l) => n + l.length, 0)
  const lit = Math.floor(prog * totalWords * 1.08)
  const bars = marks.map((m, i) => Array.from({ length: 5 }, (_, j) => (m === 'right' ? 12 + ((i * 7 + j * 11) % 22) : 5 + ((i * 3 + j * 5) % 7))))
  const nb = marks.length * 5
  let wordAt = 0
  const sb = p.stepBack
  const stepLine = sb ? stepBackText(sb) : null
  return (
    <div className={`fm-ph fm-voice${!done ? ' fm-talk' : ''}`}>
      <div className="fm-vtop">
        <div className="fm-vring" />
        <div className="fm-vring r2" />
        <div className="fm-vav"><Avatar id={me.id} name={me.name} size={128} /></div>
        <div className="fm-vname">{me.label}</div>
      </div>
      <div className="fm-vn">
        <button type="button" className="fm-play" onClick={play} aria-label="Play again">
          <svg width="18" height="20" viewBox="0 0 18 20" aria-hidden="true"><path d="M2 2l14 8-14 8z" fill="#14111F" /></svg>
        </button>
        <div className="fm-wave">
          {bars.map((hs, i) => (
            <button key={i} type="button" className={`fm-cl ${marks[i] === 'right' ? 'r' : marks[i] === 'close' ? 'c' : 'w'}`} onClick={() => setTip(i)} aria-label={`Question ${i + 1}: ${TIP[marks[i]]}`}>
              {hs.map((h, j) => (
                <i key={j} className={(i * 5 + j) / nb < prog ? 'on' : ''} style={{ height: h }} />
              ))}
            </button>
          ))}
        </div>
        <span className="fm-vt">0:0{Math.min(6, Math.floor(prog * 6.99))}</span>
      </div>
      {tip !== null && (
        <div className="fm-tip" role="status">
          <b className={marks[tip] === 'right' ? 'r' : 'w'}>Question {tip + 1}</b>
          {p.data.questions[tip] ? ` · ${p.data.questions[tip]}` : ''}
          <br />
          {TIP[marks[tip]]}
        </div>
      )}
      <div className="fm-cap" aria-live="polite">
        {lines.map((ws, k) => {
          const start = wordAt
          wordAt += ws.length
          return (
            <span key={k} className={`ln l${k}${lit >= start ? ' show' : ''}`}>
              {ws.map((w, i) => (
                <span key={i}>
                  <i className={start + i < lit ? 'on' : ''}>{w}</i>{' '}
                </span>
              ))}
            </span>
          )
        })}
        {sb && done && (
          <span className="ln l2 show">
            {sb.earlierTitle ? `This one builds on ${sb.earlierTitle}. A quick look there will help.` : ''}
            {stepLine ? ` ${stepLine}` : ''}
          </span>
        )}
        {done && p.askCheckin && <div style={{ marginTop: 16 }}><RateRow onRate={p.onRate} /></div>}
      </div>
      {done && (
        <div className="fm-chips st" role="group" aria-label="What next">
          {acts.map((a, i) => (
            <button key={a.label} type="button" className={`fm-chip${i === 0 ? ' pri' : ''}`} style={{ animationDelay: `${i * 0.09}s` }} onClick={a.run}>
              {a.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/* ---------------------------------------------------------------- 1C story */

const FRAME_MS = [3000, 3400, 4000]

function Story(p: RoundMomentProps) {
  const me = useMe()
  const c = useMemo(() => roundLines(p.data), [p.data])
  const acts = useActions(p, c)
  const d = p.data
  const [f, setF] = useState(0)
  const [stopped, setStopped] = useState(false)
  useEffect(() => {
    if (f >= 2 || stopped) return undefined
    const t = window.setTimeout(() => setF((x) => Math.min(2, x + 1)), FRAME_MS[f])
    return () => window.clearTimeout(t)
  }, [f, stopped])
  const go = (n: number) => {
    setStopped(false)
    setF(Math.max(0, Math.min(2, n)))
  }
  const low = momentOf(d) === 'tough' || momentOf(d) === 'ended'
  const lead = acts[0]
  const rest = acts.slice(1)
  const sb = p.stepBack
  return (
    <div className={`fm-ph fm-story${(f === 0 && !low) || f === 2 ? ' fm-light' : ''}`}>
      <div className="fm-sbars" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <i key={`${i}-${f}`}>
            <b className={i < f ? 'done' : i === f ? 'run' : ''} style={{ '--d': `${FRAME_MS[i]}ms` } as CSSProperties} />
          </i>
        ))}
      </div>
      <div className="fm-shd">
        <span className="fm-sav"><Avatar id={me.id} name={me.name} size={34} /></span>
        <b>{me.label}</b>
        <span className="t">{d.lessonTitle}</span>
      </div>
      {f === 0 && (
        <div className={`fm-sf fm-f1${low ? ' low' : ''}`}>
          <div className="h">{c.head}</div>
          <div className="dr" role="img" aria-label={`${d.score} of ${d.total} right`}>
            {d.marks.map((m, i) => (
              <i key={i} className={m === 'right' ? '' : m === 'close' ? 'c' : 'w'} style={{ animationDelay: `${0.3 + i * 0.13}s` }} />
            ))}
          </div>
          <div className="ssub">{c.sub}</div>
          <div className="stk"><Avatar id={me.id} name={me.name} size={230} /></div>
        </div>
      )}
      {f === 1 && (
        <div className="fm-sf fm-f2">
          <div className="fm-lab">Round {d.round} · {d.total} questions</div>
          {d.questions.length === d.marks.length && (
            <div className="fm-f2q">
              {d.questions.map((q, i) => (
                <span key={i} className={d.marks[i] === 'right' ? 'r' : 'w'}>{q}</span>
              ))}
            </div>
          )}
          <div className="fm-srs">
            {d.steps.map((s, i) => {
              const slip = s.right < d.total
              return (
                <div key={i} className={`fm-sr ${slip ? 'no' : 'ok'}`} style={{ '--d': `${0.35 + i * 0.48}s` } as CSSProperties}>
                  <i />
                  <span>
                    {s.label.replace(/[.\s]+$/, '')}
                    {d.focusStepNo === i + 1 && <em>next round practises this</em>}
                  </span>
                  <b>{s.right} of {d.total}</b>
                </div>
              )
            })}
          </div>
        </div>
      )}
      {f === 2 && (
        <div className="fm-sf fm-f3">
          <LessonCard title={d.lessonTitle} steps={d.steps.map((s) => s.label)} level={1} sketch width={220} />
          <div className="h">{lead ? (acts[0].label.startsWith('Start round') ? `Round ${c.next} is ready` : sb ? 'Pick your next move' : 'Step first, then a new round') : ''}</div>
          {sb && stepBackText(sb) && <div className="ssub2">{stepBackText(sb)}</div>}
          {lead && <button type="button" className="fm-go" onClick={lead.run}>{lead.label}</button>}
          {rest.map((a) => (
            <button key={a.label} type="button" className="fm-link" onClick={a.run}>{a.label}</button>
          ))}
          {p.askCheckin && <RateRow onRate={p.onRate} />}
        </div>
      )}
      <button type="button" className="fm-tapL" aria-label="Previous" onClick={() => go(f - 1)} />
      {f < 2 && <button type="button" className="fm-tapR" aria-label="Next" onClick={() => go(f + 1)} />}
    </div>
  )
}

/* ---------------------------------------------------------------- the stage */

export function RoundMomentStage(p: RoundMomentProps): ReactPortal {
  // The step-back and the first-round question are always on the thread, where there is room for the choices.
  const variant = p.stepBack ? 0 : (Math.max(1, p.data.visitRound) - 1) % 3
  const label = 'Round done'
  return createPortal(
    <div className="fm" role="dialog" aria-modal="true" aria-label={label}>
      {variant === 0 ? <Thread {...p} /> : variant === 1 ? <Voice {...p} /> : <Story {...p} />}
    </div>,
    document.body,
  )
}
