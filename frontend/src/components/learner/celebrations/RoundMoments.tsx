import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Fx } from '../lessonplayer/mathFraction'
import type { CSSProperties, ReactNode, ReactPortal } from 'react'
import { createPortal } from 'react-dom'
import { Avatar } from '@/components/avatars'
import { didPhraseForCheck as didPhrase } from '@/pages/learner/player/firstMissLead'
import { shownWrote } from '@/pages/learner/player/answerBoxes'
import { useAuthStore } from '@/store/useAuthStore'
import { GhostButton, MainButton } from '@/components/ui/MainButton'
import { LessonCard } from './CardMoments'
import { useMomentKeys } from './useMomentKeys'
import './celebrations.css'
import './finishing.css'
import { oneLine } from '@/pages/learner/player/oneLine'

/*
 * Round done, the approved finishing moments (handover handoff-finishing-moments-build-2026-12-19):
 *   1A the thread (a chat with the learner's own avatar), 1B the voice note, 1C the story.
 * Headings and sub lines come from round-done-lines-v1.md. Every line names the round's real work.
 * Only the voice note shows for now (Stiano, Dec 22); SHOWN below says which ones do. Wide screens: finishing.css.
 */

export type Mark = 'right' | 'wrong' | 'close'

/** One counted question of the round, as it really went. */
export interface RoundItem {
  /** Short name from the question's own words. Null when none can be read. */
  name: string | null
  answer: string
  /** What the learner typed first, when it was not right. */
  wrong: string | null
  /** The mistake it matched, in the lesson's words ("stopped at one part"). */
  did: string | null
  /** 1-based lesson step the wrong answer slipped at, when it matched a listed mistake. */
  stepNo: number | null
  band: 'easy' | 'standard' | 'exam'
  part: string | null
}

/** The card shown in pencil on the story's last frame. */
export interface RoundCardMeta {
  family?: string
  familyId?: string
  grade?: string
}

export interface RoundMomentData {
  /** Same order as `marks`. Empty when unknown (for example a round restored from before). */
  items?: RoundItem[]
  card?: RoundCardMeta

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
  /** False when a missed question could not be tied to a step: the per-step counts are then not shown. */
  stepCounts?: boolean
  /** 1-based number of the step that slipped most, when the round named one. */
  focusStepNo: number | null
  /** The "Show me" button, only when its breakdown exists. stepNo is set when the button names a step. */
  showMe?: { label: string; stepNo?: number }
  /** Set when the missed question's breakdown shows step names without numbers: that step's name there. */
  slipName?: string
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
  /** "Start round N": the next round's first question. */
  onStartNext: () => void
  /** "Show me ...": opens the breakdown. */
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

const plain = (t: string) => t.replace(/[.\s]+$/, '')
/** A step's label without its aside, for a chat line. */
const shortStep = (t: string) => plain(t.replace(/\s+\([^)]*\)/g, '').split(':')[0])
const lowerFirst = (t: string) => t.replace(/^[A-Z](?=[a-z\s])/, (ch) => ch.toLowerCase())
const upperFirst = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
/** "450 and 750 and 300" reads as "450, 750 and 300". */
const listed = (a: string) => {
  const p = a.split(/\s+and\s+/)
  return p.length > 2 ? `${p.slice(0, -1).join(', ')} and ${p[p.length - 1]}` : a
}
const itemName = (items: RoundItem[], i: number) => {
  const it = items[i]
  return it.name ?? `question ${i + 1}`
}

export function roundLines(d: RoundMomentData) {
  const id = momentOf(d)
  const list = LINES[id]
  const head = list[(Math.max(1, d.round) - 1) % list.length]
  const right = d.marks.filter((m) => m === 'right').length
  const items = d.items && d.items.length === d.marks.length ? d.items : []
  const rightIdx = d.marks.map((m, i) => (m === 'right' ? i : -1)).filter((i) => i >= 0)
  const wrongIdx = d.marks.map((m, i) => (m === 'right' ? -1 : i)).filter((i) => i >= 0)
  const one = items.length > 0 && wrongIdx.length === 1 ? items[wrongIdx[0]] : null
  // One slip: the line is about that question's own step. More: the step that slipped most.
  const step = one?.stepNo ?? d.focusStepNo
  const sub =
    id === 'perfect' ? `${right} of ${d.total} right on the first try.`
    : id === 'close' ? `${right} right, and one was so close.`
    : id === 'finish' ? 'Last 3 right in a row.'
    : id === 'strong' ? `${right} of ${d.total} right on the first try.`
    : id === 'keeps' ? `Round ${d.visitRound} today. That's real work.`
    : id === 'good' ? (step ? `Next round practises step ${step}.` : 'A few questions need one more go.')
    : id === 'ended' ? 'That last one was spot on.'
    : "Let's have another go."

  /* bubble 2: the real questions and amounts */
  const lastRight = rightIdx.length ? rightIdx[rightIdx.length - 1] : -1
  const weight = { easy: 0, standard: 1, exam: 2 }
  // The biggest right answer of the round, the latest one first.
  const best = items.length ? [...rightIdx].sort((a, b) => weight[items[b].band] - weight[items[a].band] || b - a) : []
  const hasNames = items.length > 0
  let b2: ReactNode
  let v2: string
  if (right === 0) {
    b2 = v2 = "This idea takes a few goes for most people. Let's slow it down."
  } else if (!hasNames) {
    const name = d.questions[lastRight]
    b2 = v2 = name ? `${right} right first try, including ${name}.` : `${right} of ${d.total} right first try.`
  } else if (id === 'perfect') {
    const a = best[0]
    const other = best.find((i) => i !== a && items[i].name !== items[a].name)
    b2 = (
      <>
        {upperFirst(itemName(items, a))} came to <span className="fm-gtx"><Fx text={listed(items[a].answer)} /></span>.
        {other !== undefined && ` Then ${itemName(items, other)}.`}
      </>
    )
    v2 = `You worked out ${itemName(items, a)}.`
  } else if (id === 'finish') {
    const [x, y] = rightIdx.slice(-2)
    b2 = `Last 3 right in a row, including ${itemName(items, x)}${itemName(items, y) !== itemName(items, x) ? ` and ${itemName(items, y)}` : ''}.`
    v2 = `Last 3 right in a row, up to ${itemName(items, y)}.`
  } else if (id === 'ended') {
    b2 = v2 = `Your last answer was right: ${itemName(items, lastRight)}.`
  } else if (right === 1) {
    b2 = v2 = `You got question ${lastRight + 1}, ${itemName(items, lastRight)}. This idea takes a few goes for most people.`
  } else {
    const [a, b] = best
    b2 = `${right} right first try, including ${itemName(items, a)}${b !== undefined && items[b].name !== items[a].name ? ` and ${itemName(items, b)}` : ''}.`
    v2 = `${right} right first try, including ${itemName(items, a)}.`
  }

  /* bubble 3: where it slipped, and what is next */
  const next = d.round + 1
  const stepName = step ? d.steps[step - 1]?.label : undefined
  const at = step && stepName ? `step ${step}, ${lowerFirst(shortStep(stepName))}` : ''
  const slipped = wrongIdx.filter((i) => items[i]?.stepNo === step)
  const why = one && one.wrong ? (
    <>
      {' '}You wrote <span className="fm-ytx"><Fx text={shownWrote(one.wrong)} /></span>
      {one.did ? `: ${oneLine(lowerFirst(plain(didPhrase(one.did))))}.` : '.'}
    </>
  ) : null
  let b3: ReactNode
  let v3: string
  if (id === 'perfect') {
    b3 = v3 = `Ready for round ${next}?`
  } else if (!at) {
    b3 = one ? <>Question {wrongIdx[0] + 1} was not yet.{why} Ready for round {next}?</> : right <= 1 ? `Ready for round ${next}?` : `Ready for round ${next}?`
    v3 = right <= 1 ? `Ready for round ${next}?` : `Ready for round ${next}?`
  } else if (one) {
    const where = d.slipName ? `the step “${plain(d.slipName)}”` : at
    b3 = (
      <>
        Question {wrongIdx[0] + 1} slipped at <Fx text={where} />.{why} Next round practises it.
      </>
    )
    v3 = `Question ${wrongIdx[0] + 1} slipped at ${d.slipName ? where : `step ${step}`}.`
  } else if (right >= 3) {
    b3 = `${slipped.length > 1 ? `Questions ${slipped.map((i) => i + 1).join(' and ')} slipped. ` : ''}Next round practises ${at}.`
    v3 = `Next round practises step ${step}.`
  } else if (right === 2) {
    b3 = `${upperFirst(at)}, is where ${slipped.length > 1 ? `${slipped.length} questions` : slipped.length ? `question ${slipped[0] + 1}` : 'it'} slipped. Next round practises it.`
    v3 = `Step ${step} is where it slipped.`
  } else if (right === 1) {
    b3 = `Next round practises ${at}.`
    v3 = `Next round practises step ${step}.`
  } else {
    b3 = `Next round practises ${at}.`
    v3 = `Next round practises step ${step}.`
  }

  // "Show me" comes with "Start round" only (the X closes). Without it there is always "Back to lessons".
  const chips: { label: string; kind: 'next' | 'show' | 'back' }[] = [{ label: `Start round ${next}`, kind: 'next' }]
  const show = id !== 'perfect' && d.showMe ? { label: d.showMe.label, kind: 'show' as const } : null
  if (show) chips.unshift(show)
  else chips.push({ label: 'Back to lessons', kind: 'back' })
  return { id, head, sub, b2, b3, v2, v3, step, chips, next }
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
  const act = (ch: (typeof c.chips)[number]) => (ch.kind === 'next' ? p.onStartNext : ch.kind === 'show' ? p.onShowMe : p.onBack)
  const usual = c.chips.map((ch) => ({ label: ch.label, run: act(ch), kind: ch.kind }))
  if (!sb) return usual
  // The same rule as without a step-back: "Back to lessons" only when there is no "Show me".
  const back = usual.findIndex((x) => x.kind === 'back')
  if (usual.some((x) => x.kind === 'show')) {
    if (back >= 0) usual.splice(back, 1)
  } else if (back < 0) usual.push({ label: 'Back to lessons', run: p.onBack, kind: 'back' })
  // The step-back is one extra choice: open the earlier lesson when it exists, else keep practising here.
  // "Keep practising here" is the next round, so it takes that chip's place. It leads unless there is a "Show me".
  const step = sb.onOpenEarlier
    ? { label: 'Open that lesson', run: sb.onOpenEarlier, kind: 'open' as const }
    : { label: 'Keep practising here', run: sb.onKeep, kind: 'open' as const }
  const rest = sb.onOpenEarlier ? usual : usual.filter((a) => a.kind !== 'next')
  return rest[0]?.kind === 'show' ? [rest[0], step, ...rest.slice(1)] : [step, ...rest]
}

const reduced = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** "Start round N": the moment lifts away, then the next round's first question rises. */
function useLift(run: () => void) {
  const [lift, setLift] = useState(false)
  const t = useRef(0)
  useEffect(() => () => window.clearTimeout(t.current), [])
  const go = () => {
    if (lift) return
    if (reduced()) return run()
    setLift(true)
    t.current = window.setTimeout(() => {
      setLift(false)
      run()
    }, 340)
  }
  return { lift, go }
}

function Close({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="fm-x" aria-label="Close" onClick={onClick}>
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2.5 2.5l13 13M15.5 2.5l-13 13" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
    </button>
  )
}

/** The avatar, large, beside the chat on wide screens. Hidden on phones. */
function Side({ me }: { me: ReturnType<typeof useMe> }) {
  return (
    <div className="fm-side" aria-hidden="true">
      <span className="fm-bigav"><Avatar id={me.id} name={me.name} size={240} /></span>
      <b>{me.label}</b>
      <span className="fm-mute">Your avatar</span>
    </div>
  )
}

/* ---------------------------------------------------------------- 1A thread */

/** When each part of the chat arrives (ms): the lesson chip, typing, bubble 1, typing, bubble 2, typing, bubble 3, the choices. */
const CHAT_MS = [300, 650, 1200, 2100, 2800, 3250, 3850, 4050]

function Thread(p: RoundMomentProps) {
  const me = useMe()
  const c = useMemo(() => roundLines(p.data), [p.data])
  const acts = useActions(p, c)
  const sb = p.stepBack
  const [at, setAt] = useState(() => (reduced() ? CHAT_MS.length : 0))
  useEffect(() => {
    if (reduced()) return undefined
    const ts = CHAT_MS.map((ms, i) => window.setTimeout(() => setAt(i + 1), ms))
    return () => ts.forEach((t) => window.clearTimeout(t))
  }, [])
  const ready = at >= CHAT_MS.length
  const root = useRef<HTMLDivElement>(null)
  const msgs = useRef<HTMLDivElement>(null)
  // The big avatar gives way as the chat grows, so it is never left half hidden. Then stay on the newest message.
  useLayoutEffect(() => {
    const fit = () => {
      const el = msgs.current
      if (!el) return
      el.classList.remove('sm', 'xs', 'none')
      for (const step of ['sm', 'xs', 'none']) {
        if (el.scrollHeight <= el.clientHeight + 1) break
        el.classList.remove('sm', 'xs')
        el.classList.add(step)
      }
      el.scrollTop = el.scrollHeight
    }
    fit()
    window.addEventListener('resize', fit)
    void document.fonts?.ready?.then(fit)
    return () => window.removeEventListener('resize', fit)
  }, [at])
  const start = useLift(p.onStartNext)
  const run = (a: (typeof acts)[number]) => (a.kind === 'next' || a.label === 'Keep practising here' ? start.go : a.run)
  useMomentKeys(root, () => { if (ready) run(acts[0])() }, p.onBack)
  const yellow = c.id === 'tough' || c.id === 'good' || !!sb
  const stepLine = sb ? stepBackText(sb) : null
  const typing = <div className="fm-typ" aria-hidden="true"><i /><i /><i /></div>
  return (
    <div ref={root} className={`fm-in-root fm-ph fm-chat${start.lift ? ' fm-lift' : ''}`}>
      <div className="fm-head">
        <Close onClick={p.onBack} />
        <Avatar id={me.id} name={me.name} size={42} />
        <div>
          <b>{me.label}</b>
          <span className="fm-mute">your avatar</span>
        </div>
      </div>
      <Side me={me} />
      <div ref={msgs} className="fm-msgs" aria-live="polite">
        <div className="fm-hero">
          <span className="fm-avs"><Avatar id={me.id} name={me.name} size={132} /></span>
          <b>{me.label}</b>
          <span className="fm-mute">Your avatar</span>
        </div>
        {at >= 1 && <div className="fm-sys"><Fx text={p.data.lessonTitle} /> · round {p.data.round} done</div>}
        {at === 2 && typing}
        {at >= 3 && (
          <div className="fm-b big">
            <span className="h">{c.head}</span>
            <MarkBeads marks={p.data.marks} />
          </div>
        )}
        {at === 4 && typing}
        {at >= 5 && <div className="fm-b">{typeof c.b2 === 'string' ? <Fx text={c.b2} /> : c.b2}</div>}
        {at === 6 && typing}
        {at >= 7 && (
          <div className={`fm-b${yellow ? ' yl' : ''}`}>
            {sb ? (
              <>
                {sb.earlierTitle ? (
                  <>This one builds on <b><Fx text={sb.earlierTitle} /></b>. A quick look there will help.</>
                ) : (
                  "Let's keep practising this one."
                )}
                {stepLine && <><br /><Fx text={stepLine} /></>}
              </>
            ) : (
              typeof c.b3 === 'string' ? <Fx text={c.b3} /> : c.b3
            )}
          </div>
        )}
      </div>
      <div className={`fm-chips${sb ? ' sb' : ''}`} role="group" aria-label="What next">
        {ready &&
          acts.map((a, i) => (
            <button key={a.label} type="button" className={`fm-chip${i === 0 ? ' pri' : ''}`} style={{ animationDelay: `${i * 0.09}s` }} onClick={run(a)}>
              {a.label}
            </button>
          ))}
      </div>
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
  // Once the choices are up they stay up: "Play again" only replays the note.
  const [ready, setReady] = useState(false)
  const [tip, setTip] = useState<number | null>(null)
  const raf = useRef(0)
  const root = useRef<HTMLDivElement>(null)
  const start = useLift(p.onStartNext)
  const run = (a: (typeof acts)[number]) => (a.kind === 'next' || a.label === 'Keep practising here' ? start.go : a.run)
  useMomentKeys(root, () => { if (ready) run(acts[0])() }, p.onBack)
  const items = p.data.items && p.data.items.length === marks.length ? p.data.items : []
  const play = () => {
    cancelAnimationFrame(raf.current)
    const t0 = performance.now()
    const D = 5200
    const tick = (now: number) => {
      const q = Math.min(1, (now - t0) / D)
      setProg(q)
      if (q < 1) raf.current = requestAnimationFrame(tick)
      else {
        setDone(true)
        setReady(true)
      }
    }
    setDone(false)
    raf.current = requestAnimationFrame(tick)
  }
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setProg(1)
      setDone(true)
      setReady(true)
    } else {
      const t = window.setTimeout(play, 600)
      return () => {
        window.clearTimeout(t)
        cancelAnimationFrame(raf.current)
      }
    }
    return undefined
  }, [])
  const sb = p.stepBack
  // "Show me", when offered, is the one big button and the others stay quiet.
  const showFirst = acts[0]?.kind === 'show'
  // A step-back takes the third line: one short sentence on what to do next. "Show me" has the missed step.
  const earlier = sb?.earlierTitle && (showFirst ? `It also helps to look at ${sb.earlierTitle}.` : `Take a quick look at ${sb.earlierTitle} first.`)
  const third = sb ? earlier || "Let's keep practising this one." : c.v3
  // A short question name ("180 kg in 2 : 1") counts as one word, so it never breaks over two lines.
  const v2 = items.reduce((t, it) => (it.name && it.name.length <= 24 ? t.replace(it.name, it.name.replace(/ /g, '\u00a0')) : t), c.v2)
  const lines = [c.head, v2, third].map((l) => l.split(' '))
  const totalWords = lines.reduce((n, l) => n + l.length, 0)
  const lit = Math.floor(prog * totalWords * 1.08)
  // One cluster per question: bigger for a harder one, split for a part of a multi-part question.
  const size = { easy: [4, 0.62], standard: [5, 0.8], exam: [7, 1] } as const
  const bars = marks.map((m, i) => {
    const [n, amp] = size[items[i]?.band ?? 'standard']
    return Array.from({ length: n }, (_, j) => (m === 'right' ? (14 + ((i * 7 + j * 11) % 27)) * amp + 6 : 5 + ((i * 3 + j * 5) % 7)))
  })
  const nb = bars.reduce((t, x) => t + x.length, 0)
  let barAt = 0
  let wordAt = 0
  return (
    <div ref={root} className={`fm-in-root fm-ph fm-voice${!done ? ' fm-talk' : ''}${start.lift ? ' fm-lift' : ''}`}>
      <div className="fm-lh">
        <Close onClick={p.onBack} />
        <span><Fx text={p.data.lessonTitle} /></span>
      </div>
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
          {bars.map((hs, i) => {
            const from = barAt
            barAt += hs.length
            return (
              <button key={i} type="button" className={`fm-cl ${marks[i] === 'right' ? 'r' : marks[i] === 'close' ? 'c' : 'w'}`} onClick={() => setTip(tip === i ? null : i)} aria-label={`Question ${i + 1}: ${TIP[marks[i]]}`}>
                {hs.map((h, j) => (
                  <i key={j} className={`${(from + j) / nb < prog ? 'on' : ''}${items[i]?.part && j === Math.floor(hs.length / 2) ? ' gap' : ''}`} style={{ height: h }} />
                ))}
              </button>
            )
          })}
          <b className="fm-head-line" style={{ left: `${prog * 100}%` }} />
        </div>
        <span className="fm-vt">0:0{Math.min(6, Math.floor(prog * 6.99))}</span>
        {tip !== null && (
          <div className="fm-tip" role="status">
            <b className={marks[tip] === 'right' ? 'r' : 'w'}>Question {tip + 1}</b>
            {items[tip]?.name ? ` · ${items[tip].name}` : !items.length && p.data.questions[tip] ? ` · ${p.data.questions[tip]}` : ''}
            <br />
            {marks[tip] !== 'right' && items[tip]?.wrong
              ? `${TIP[marks[tip]]}: ${items[tip].wrong}.${items[tip].stepNo ? ` Slipped at step ${items[tip].stepNo}.` : ''}`
              : TIP[marks[tip]]}
          </div>
        )}
      </div>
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
      </div>
      <div className={`fm-chips st${sb ? ' sb' : ''}${showFirst ? ' sm' : ''}${ready ? '' : ' fm-wait'}`} role="group" aria-label="What next">
        {acts.map((a, i) => {
          // The lead is the shared button. Under "Show me" the others are its words-only choice.
          if (i > 0 && showFirst) return <GhostButton key={a.label} onClick={run(a)}>{a.label}</GhostButton>
          return (
            <MainButton key={a.label} tone={i ? 'outline' : undefined} arrow={i === 0 && a.kind !== 'back'} onClick={run(a)}>
              {a.label}
            </MainButton>
          )
        })}
      </div>
      <Side me={me} />
    </div>
  )
}

/* ---------------------------------------------------------------- 1C story */

/** One right or none: the story's last frame leads with the step, not the next round. */

const Arrow = () => (
  <span className="ar" aria-hidden="true">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h15M13 5.5 19.5 12 13 18.5" /></svg>
  </span>
)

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
  // With three or more right the story's last frame leads with the next round.
  const lead = (d.marks.filter((m) => m === 'right').length >= 3 ? acts.find((a) => a.kind === 'next') : undefined) ?? acts[0]
  const rest = acts.filter((a) => a !== lead)
  const root = useRef<HTMLDivElement>(null)
  const start = useLift(p.onStartNext)
  const run = (a: (typeof acts)[number]) => (a.kind === 'next' ? start.go : a.run)
  useMomentKeys(root, () => (f < 2 ? go(f + 1) : run(lead)()), p.onBack)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setF((x) => Math.min(2, x + 1))
      else if (e.key === 'ArrowLeft') setF((x) => Math.max(0, x - 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  const items = d.items && d.items.length === d.marks.length ? d.items : []
  const names = items.length ? items.map((_, i) => upperFirst(itemName(items, i))) : d.questions.length === d.marks.length ? d.questions : []
  const note = c.step ? (c.id === 'perfect' ? 'Five new questions.' : `It practises step ${c.step}.`) : 'Five new questions.'
  return (
    <div ref={root} className={`fm-in-root fm-ph fm-story${(f === 0 && !low) || f === 2 ? ' fm-light' : ''}${start.lift ? ' fm-lift' : ''}`}>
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
        <span className="t"><Fx text={d.lessonTitle} /></span>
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
          <div className="stk"><Avatar id={me.id} name={me.name} size={250} /></div>
        </div>
      )}
      {f === 1 && (
        <div className="fm-sf fm-f2">
          <div className="fm-lab">Round {d.round} · {d.total} questions</div>
          {names.length > 0 && (
            <div className="fm-f2q">
              {names.map((q, i) => (
                <span key={i} className={d.marks[i] === 'right' ? 'r' : 'w'}>{q}</span>
              ))}
            </div>
          )}
          <div className="fm-srs">
            {d.steps.map((s, i) => {
              const counted = d.stepCounts !== false
              const slip = s.right < d.total
              return (
                <div key={i} className={`fm-sr ${slip ? 'no' : counted ? 'ok' : 'na'}`} style={{ '--d': `${0.35 + i * 0.48}s` } as CSSProperties}>
                  <i />
                  <span>
                    <Fx text={shortStep(s.label)} />
                    {d.focusStepNo === i + 1 && (
                      <em>
                        <svg width="16" height="20" viewBox="0 0 22 26" aria-hidden="true"><path d="M14 24C9 18 7 12 8 3M3 8l5-6 5 6" stroke="currentColor" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        next round practises this
                      </em>
                    )}
                  </span>
                  {counted && <b>{s.right} of {d.total}</b>}
                </div>
              )
            })}
          </div>
        </div>
      )}
      {f === 2 && (
        <div className="fm-sf fm-f3">
          <LessonCard title={d.lessonTitle} family={d.card?.family} familyId={d.card?.familyId} grade={d.card?.grade} steps={d.steps.map((s) => s.label)} level={1} sketch width="min(200px, (100dvh - 390px) / 1.34)" />
          <p className="fm-inked">
            <svg width="20" height="24" viewBox="0 0 22 26" aria-hidden="true"><path d="M14 24C9 18 7 12 8 3M3 8l5-6 5 6" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Inked in when the lesson is learned
          </p>
          <div className="h">{`Round ${c.next} is ready`}</div>
          <div className="ssub2">{note}</div>
          <button type="button" className="fm-go arrow" onClick={run(lead)}>{lead.label}<Arrow /></button>
          <div className="fm-links">
            {rest.map((a) => (
              <button key={a.label} type="button" className="fm-link" onClick={run(a)}>{a.label}</button>
            ))}
            {!rest.some((a) => a.kind === 'back') && <button type="button" className="fm-link" onClick={p.onBack}>Back to lessons</button>}
          </div>
        </div>
      )}
      <button type="button" className="fm-tapL" aria-label="Previous" onClick={() => go(f - 1)} />
      {f < 2 && <button type="button" className="fm-tapR" aria-label="Next" onClick={() => go(f + 1)} />}
    </div>
  )
}

/* ---------------------------------------------------------------- the stage */

const oneLineOrNull = (t: string | null) => (t === null ? null : oneLine(t))

/** For display only: the same words, with ratios held together. */
function forDisplay(d: RoundMomentData): RoundMomentData {
  return {
    ...d,
    lessonTitle: oneLine(d.lessonTitle),
    questions: d.questions.map(oneLine),
    steps: d.steps.map((s) => ({ ...s, label: oneLine(s.label) })),
    items: d.items?.map((it) => ({ ...it, name: oneLineOrNull(it.name), answer: oneLine(it.answer), wrong: oneLineOrNull(it.wrong) })),
  }
}

const MOMENTS = { thread: Thread, voice: Voice, story: Story }
/** The variants in use, taken in turn by round number. Add 'thread' or 'story' to bring one back. */
const SHOWN: (keyof typeof MOMENTS)[] = ['voice']

export function RoundMomentStage(props: RoundMomentProps): ReactPortal {
  const data = useMemo(() => forDisplay(props.data), [props.data])
  const sb = props.stepBack
  const p: RoundMomentProps = {
    ...props,
    data,
    stepBack: sb && { ...sb, earlierTitle: sb.earlierTitle && oneLine(sb.earlierTitle), stepLabel: sb.stepLabel && oneLine(sb.stepLabel) },
  }
  const Moment = MOMENTS[SHOWN[(Math.max(1, p.data.round) - 1) % SHOWN.length]]
  const label = 'Round done'
  return createPortal(
    <div className="fm" role="dialog" aria-modal="true" aria-label={label}>
      <Moment {...p} />
    </div>,
    document.body,
  )
}
