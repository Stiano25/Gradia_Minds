import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import { useAutoFit } from './useAutoFit'
import { useKeyboard } from './useKeyboard'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { createPortal } from 'react-dom'
import { CircleAlert, CircleHelp, ListOrdered, Pencil, PenLine, Play, Star, X } from 'lucide-react'
import { RoundMomentStage } from '@/components/learner/celebrations/RoundMoments'
import type { RoundCardMeta, RoundItem, RoundMomentData, StepBackInfo } from '@/components/learner/celebrations/RoundMoments'
import { distinctNames } from '@/components/learner/celebrations/questionName'
import type { RoundLogEntry } from '@/pages/learner/player/useLessonPlayer'
import { AnswerInput } from './AnswerInput'
import { ShowMeBreakdown } from './ShowMeBreakdown'
import { useShowMe, wantedShowMe } from './breakdowns'
import type { ShowMe } from './breakdowns'
import { CloseSheet, CorrectSheet, SheetNext, answerStatus } from './FeedbackSheet'
import { QuestionPaper } from './QuestionPaper'
import { splitDigits } from './handwritten'
import { StepBoxes } from './StepBoxes'
import { Dock } from './Dock'
import { Fx } from './mathFraction'
import { MathText } from './MathText'
import { SignedMath } from './signedMath'
import { IDoScreens } from './IDoScreens'
import { RouteLine } from './RouteLine'
import { RoundStopStage } from './RoundStopStage'
import { GlossLine } from './ReadAid'
import './tile.css'
import './player.css'
import { prettyPowers as pp } from '@/pages/learner/player/prettyPowers'
import { useLessonPlayer } from '@/pages/learner/player/useLessonPlayer'
import { powerParts } from '@/pages/learner/player/mathRuns'
import { composePrompt } from '@/pages/learner/player/parts'
import type { Feedback, Fix } from '@/pages/learner/player/useLessonPlayer'
import { isHelping, setHelping, startSession } from '@/pages/learner/player/readLog'
import type { PlayerIndexEntry, PlayerNode, PlayerStep } from '@/pages/learner/player/types'
import { peekResume } from '@/pages/learner/player/resumeStore'
import { startAnswerQueue } from '@/pages/learner/player/answerQueue'
import { useLearnedMoment } from '@/pages/learner/player/useLearnedMoment'
import { startCheckinQueue } from '@/pages/learner/player/checkinQueue'
import { LeaveSheet, PlayerStrip, useAnswerSaving, usePlayerStrip } from '@/components/learner/states/States'
import { useAuthStore } from '@/store/useAuthStore'
import { isGrade7to9 } from '@/lib/complexityBands'

interface Props {
  node: PlayerNode
  index: PlayerIndexEntry[]
  /** How long the lesson file took to load (ms). Slow loads make the review log ignore timings. */
  loadMs?: number | null
  /** A parent trying a few screens during sign-up: no server calls, nothing saved; opens on the first screen and calls onFinish after the last. */
  sample?: { onFinish: () => void; onExit: () => void; chip: ReactNode; lastLabel: string }
}

// Same place as the Learn tab in the learner bar.
const learnTabPath = () => (isGrade7to9(useAuthStore.getState().user?.grade) ? '/learner/lessons' : '/learner/learn')

const primary = 'tl-btn'
const secondary = 'tl-btn alt'

const BAND_LABEL = { easy: 'Easy', standard: 'Standard', exam: 'Exam-style' } as const

/** What the right-answer sheet shows as its buttons. */
interface Cta {
  label: string
  onClick: () => void
  extra?: { label: string; onClick: () => void }
}

/** Wider than a phone (the same bounds as the tablet and laptop rules in player.css). */
const WIDE = '(min-width: 700px) and (min-height: 500px)'
const onWideChange = (cb: () => void) => {
  const mq = window.matchMedia(WIDE)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}
const useWide = () => useSyncExternalStore(onWideChange, () => window.matchMedia(WIDE).matches)

/** Put the cursor back in the answer box. */
function reopenAnswer() {
  const el = document.querySelector<HTMLInputElement>('.tl-answer')
  if (!el) return
  el.focus()
  el.setSelectionRange(el.value.length, el.value.length)
}

/**
 * Feedback under the answer box. The verdict itself (disc, label tab, tinted box) is drawn on the answer box by AnswerInput.
 * Right: the green bottom sheet (Teacher's mark) with the Next button inside it. Close: the yellow "So close!" sheet.
 * Wrong: the teacher's note, plain on the page with no sheet.
 */
export function FeedbackBox({ f, cta, answer, onRetry }: { f: Feedback | null; cta: Cta | null; answer?: string; onRetry?: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [fixed, setFixed] = useState<Feedback | null>(null)
  useEffect(() => {
    if (f) ref.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  }, [f])
  if (!f) return null
  if (f.kind === 'correct') {
    return (
      <div ref={ref}>
        <CorrectSheet answer={f.answer ?? answer} why={f.why} flag={f.unitNote}>
          {cta && <SheetNext label={cta.label} onClick={cta.onClick} />}
          {cta?.extra && (
            <button type="button" className="tl-yes-ghost" onClick={cta.extra.onClick}>
              {cta.extra.label}
            </button>
          )}
        </CorrectSheet>
      </div>
    )
  }
  if (f.kind === 'close') {
    if (fixed === f) return null
    return (
      <div ref={ref}>
        <CloseSheet
          hint={f.hint ?? f.text}
          line={f.line}
          onFix={() => {
            setFixed(f)
            onRetry?.()
            reopenAnswer()
          }}
        />
      </div>
    )
  }
  if (f.kind === 'wrong' && f.lead) {
    const L = f.lead
    return (
      <div ref={ref} role="status" style={{ scrollMarginBottom: 'calc(var(--dock-h, 0px) + 12px)' }} className="tl-wnote">
        <svg width="46" height="36" viewBox="0 0 46 36" aria-hidden="true" className="mx-auto block">
          <g className="tl-annog">
            <path pathLength={1} d="M23 34 C 23 26, 23 16, 23 6" />
            <path pathLength={1} d="M14 14 L23 5 L32 14" />
          </g>
        </svg>
        {f.wrote?.trim() && !(L.saw ?? '').includes(f.wrote.trim()) && (
          <p className="tl-note tl-w-lead">You wrote <MathText text={f.wrote.trim().replace(/\.+$/, '')} />.</p>
        )}
        {L.saw && (
          <p className="tl-note tl-w-lead">
            <MathText text={L.saw} />
          </p>
        )}
        {L.stepNo !== null && (
          <div className="my-1 flex justify-center">
            <span className="tl-step-pill">
              <ListOrdered size={18} strokeWidth={2.6} aria-hidden />
              Step {L.stepNo}
            </span>
          </div>
        )}
        <p className="tl-w-line"><MathText text={L.nudge} /></p>
        <button
          type="button"
          className="tl-btn tl-another"
          onClick={() => {
            onRetry?.()
            reopenAnswer()
          }}
        >
          <Pencil size={22} strokeWidth={2.6} aria-hidden />
          Try again
        </button>
      </div>
    )
  }
  return (
    <div ref={ref} role="status" style={{ scrollMarginBottom: 'calc(var(--dock-h, 0px) + 12px)' }}
      className="tl-wnote plain tl-bodytext">
      {f.wrote?.trim() && (
        <p className="text-sm">You wrote <MathText text={f.wrote.trim().replace(/\.+$/, '')} />.</p>
      )}
      {f.did && (
        <p className="text-sm font-semibold">
          The slip: <MathText text={f.did.trim().replace(/^./, (c) => c.toUpperCase()).replace(/\.+$/, '')} />.
        </p>
      )}
      <p><MathText text={f.text} /></p>
    </div>
  )
}

/** Everything a learner may need to type for a question, used to choose the letter keys. */
const answerForms = (q: { answer: string | null; accepted?: string[]; distractors?: { value: string }[] }): string[] =>
  [q.answer ?? '', ...(q.accepted ?? []), ...(q.distractors ?? []).map((d) => d.value)]

/** "Let's fix it": the lesson steps one at a time in handwriting, the slipped step highlighted, the answer only on the last screen. */
function FixWalk({ fix, lessonSteps }: { fix: Fix; lessonSteps: PlayerStep[] }) {
  const total = fix.steps.length
  const shown = Math.min(fix.idx, total)
  const done = fix.idx > total
  const endRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  }, [fix.idx])
  return (
    <div className="mt-2 tl-fixwalk">
      <GlossLine text="Let's fix it step by step" />
      {fix.compare && (
        <p className="tl-note mt-2">
          Compare each line with yours.
        </p>
      )}
      <ol className="mt-3 space-y-3">
        {fix.steps.slice(0, shown).map((st, i) => {
          const slip = i === fix.slipIdx
          return (
            <li
              key={st.id}
              className={`tl-fixstep ${slip ? 'slip' : ''}`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="tl-step-pill">
                  <ListOrdered size={18} strokeWidth={2.6} aria-hidden />
                  Step {Math.max(lessonSteps.findIndex((x) => x.id === st.id), -1) + 1 || i + 1}
                </span>
                <p className="tl-note min-w-0" style={{ textAlign: 'left', transform: 'none' }}>
                  <MathText text={st.label} />
                </p>
              </div>
              {st.lines?.map((ln, k) => (
                <p key={k} className="tl-note mt-1" style={{ textAlign: 'left', transform: 'none' }}>
                  <MathText text={ln} />
                </p>
              ))}
              {slip && (
                <div className="mt-2 flex items-start gap-2">
                  <CircleAlert size={26} strokeWidth={2.4} aria-hidden className="mt-1 shrink-0 text-[#14111F]" />
                  <div className="min-w-0">
                    <p className="tl-note" style={{ textAlign: 'left', transform: 'none' }}>
                      This is where it slipped.
                    </p>
                    {fix.did && (
                      <p className="tl-note" style={{ textAlign: 'left', transform: 'none' }}>
                        <MathText text={fix.did.trim().replace(/^./, (c) => c.toUpperCase()).replace(/\.+$/, '')} />.
                      </p>
                    )}
                    {fix.text && (
                      <p className="tl-note" style={{ textAlign: 'left', transform: 'none' }}>
                        <MathText text={fix.text} />
                      </p>
                    )}
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ol>
      {done && (
        <div role="status" className="tl-fixans mt-4 text-center">
          <p className="tl-label">The answer</p>
          <p className="tl-big mt-1"><MathText text={fix.answer} /></p>
        </div>
      )}
      <div ref={endRef} style={{ scrollMarginBottom: 'calc(var(--dock-h, 0px) + 12px)' }} />
    </div>
  )
}

/** The lesson title on the opening band: up to two lines, shrinking until it fits. Powers are raised. */
function FitTitle({ text }: { text: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => {
      el.style.fontSize = ''
      let size = parseFloat(getComputedStyle(el).fontSize)
      const tooTall = () => el.scrollHeight > parseFloat(getComputedStyle(el).lineHeight) * 2 + 2
      while ((el.scrollWidth > el.clientWidth || tooTall()) && size > 16) {
        size -= 1
        el.style.fontSize = `${size}px`
      }
    }
    fit()
    window.addEventListener('resize', fit)
    void document.fonts?.ready?.then(fit)
    return () => window.removeEventListener('resize', fit)
  }, [text])
  return (
    <h1 ref={ref} className="tl-band-title">
      {powerParts(text).map((p, i) => (p.sup ? <sup key={i}>{p.text}</sup> : <span key={i}>{splitDigits(p.text, 'tl-pn')}</span>))}
    </h1>
  )
}

/** The end-of-round screen: the approved round-done finishing moment (the voice note) on the dark stage. */
export function SummaryView({
  score,
  total,
  steps,
  missCounts,
  failedSteps,
  marks,
  askCheckin,
  onRate,
  onAnother,
  lessonTitle = 'This lesson',
  round = 1,
  visitRound = 1,
  asked = [],
  gate,
  log,
  card,
  showMe,
  onShowMe,
}: {
  score: number
  total: number
  maxBand: keyof typeof BAND_LABEL | null
  steps: PlayerStep[]
  missCounts: Record<string, number>
  marks?: ('right' | 'wrong' | 'close')[]
  failedSteps: string[]
  /** Show the "How was this round?" question instead of the primary button. */
  askCheckin: boolean
  onRate: (rating: 'too_easy' | 'just_right' | 'too_hard') => void
  onAnother: () => void
  lessonTitle?: string
  /** Rounds finished on this lesson, counting this one. */
  round?: number
  /** Rounds finished in this visit, counting this one. */
  visitRound?: number
  /** The prompts asked this round, in order. */
  asked?: string[]
  /** Wraps the exit actions so the Learned moment can come first. */
  gate?: (run: () => void) => () => void
  log?: RoundLogEntry[]
  card?: RoundCardMeta
  showMe?: RoundMomentData['showMe']
  onShowMe?: () => void
}) {
  const navigate = useNavigate()
  const g = gate ?? ((run: () => void) => run)
  const data = roundMomentData({ score, total, steps, missCounts, failedSteps, marks, lessonTitle, round, visitRound, asked, log, card, showMe })
  return (
    <RoundMomentStage
      data={data}
      askCheckin={askCheckin}
      onRate={onRate}
      onStartNext={g(onAnother)}
      onShowMe={onShowMe ?? (() => {})}
      onBack={g(() => navigate(learnTabPath()))}
    />
  )
}

/** What the round-done moments need, built from the round's real marks, questions and missed steps. */
export function roundMomentData({
  score,
  total,
  steps,
  missCounts,
  failedSteps,
  marks,
  lessonTitle,
  round,
  visitRound,
  asked,
  log,
  card,
  showMe,
}: {
  score: number
  total: number
  steps: PlayerStep[]
  missCounts: Record<string, number>
  failedSteps: string[]
  marks?: ('right' | 'wrong' | 'close')[]
  lessonTitle: string
  round: number
  visitRound: number
  asked: string[]
  log?: RoundLogEntry[]
  card?: RoundCardMeta
  showMe?: RoundMomentData['showMe']
}) {
  const wrong = Math.max(0, total - score)
  const m: ('right' | 'wrong' | 'close')[] = marks && marks.length === total ? marks : [...Array(Math.min(score, total)).fill('right'), ...Array(wrong).fill('wrong')]
  const short = (t: string) => {
    // The typing instruction is not part of the question's short name.
    const line = pp((t.split('\n')[0] ?? '').replace(/\s*Type (the|your)\b.*$/i, '').trim().replace(/\.$/, ''))
    return line.length > 38 ? `${line.slice(0, 36).replace(/\s+\S*$/, '')}…` : line
  }
  const questions = asked.length === m.length ? asked.map(short) : []
  const rows = steps.map((st) => ({ label: st.label, right: Math.max(0, total - (missCounts[st.id] ?? 0)) }))
  let focus = -1
  let most = 0
  steps.forEach((st, i) => {
    const n = missCounts[st.id] ?? 0
    if (n > most) {
      most = n
      focus = i
    }
  })
  if (focus < 0) focus = failedSteps.map((id) => steps.findIndex((x) => x.id === id)).find((i) => i >= 0) ?? -1
  // Only first tries are counted by step, so fewer counted misses than missed questions means one had no known step.
  const stepCounts = Object.values(missCounts).reduce((t, n) => t + n, 0) >= m.filter((x) => x !== 'right').length
  const logged = log?.length === m.length ? log : []
  const names = distinctNames(logged)
  const items: RoundItem[] = logged.map((e, i) => {
    const stepNo = steps.findIndex((x) => x.id === e.stepId) + 1
    const name = names[i]
    return { name: name ? pp(name) : null, answer: pp(e.answer), wrong: e.wrong ? pp(e.wrong) : null, did: e.did, stepNo: stepNo || null, band: e.band, part: e.part ? 'abcde'[e.part - 1] : null }
  })
  return { lessonTitle, round, visitRound, score, total, marks: m, questions, items, card, steps: rows, stepCounts, focusStepNo: focus >= 0 ? focus + 1 : null, showMe }
}

export function LessonPlayer({ node, index, loadMs = null, sample }: Props) {
  const p = useLessonPlayer(node, index, !!sample)
  const lm = useLearnedMoment({ nodeId: node.nodeId, title: pp(node.title), steps: node.steps.map((x) => pp(x.label)), roundDone: p.phase === 'summary', off: !!sample })
  const topRef = useRef<HTMLDivElement>(null)
  // Reading-first pilot: lessons with lure screens show the helper note and log per screen (browser only).
  const pilot = !!node.iDoScreens?.some((sc) => sc.lure || sc.twinOf)
  const [helping, setHelpingState] = useState(isHelping)
  const sessionStarted = useRef(false)
  useEffect(() => {
    if (sessionStarted.current || sample) return
    sessionStarted.current = true
    startSession(node.nodeId, loadMs)
  }, [node.nodeId, loadMs])
  useEffect(() => {
    if (sample) return
    const stopAnswers = startAnswerQueue()
    const stopCheckins = startCheckinQueue()
    return () => {
      stopAnswers()
      stopCheckins()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const [dockEl, setDockEl] = useState<HTMLDivElement | null>(null)
  // "Show me" from round done. Held here only, so opening it changes no progress.
  const [showing, setShowing] = useState<ShowMe | null>(null)
  const breakdown = p.phase === 'summary' ? showing : null
  // The breakdown file is only asked for when a finished round has a miss.
  const offer = useShowMe(!sample && p.phase === 'summary' && p.round ? wantedShowMe(p.round, node.nodeId, node.steps.map((x) => x.id)) : null)
  const showMe = offer ? { label: offer.label, stepNo: offer.mode === 'step' && offer.step !== null ? offer.step + 1 : undefined } : undefined
  const openShowMe = () => setShowing(offer)
  const [leaving, setLeaving] = useState(false)
  const queueStrip = usePlayerStrip()
  const strip = sample ? null : queueStrip
  const queueSaving = useAnswerSaving()
  const savingAnswer = !sample && queueSaving
  const navigateOut = useNavigate()
  // Started on another phone: the server knows, but the exact place is saved only on that phone.
  const startedElsewhere = new URLSearchParams(useLocation().search).get('other') === '1' && !sample && !peekResume(node.nodeId)
  const rootRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!dockEl || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => rootRef.current?.style.setProperty('--dock-h', `${dockEl.offsetHeight}px`))
    ro.observe(dockEl)
    return () => ro.disconnect()
  }, [dockEl])
  useAutoFit(rootRef, topRef)
  // In the sign-up sample nothing is saved, so Esc does what its X does.
  const askLeave = breakdown ? () => setShowing(null) : sample ? sample.onExit : p.phase === 'intro' || p.phase === 'summary' || leaving ? null : () => setLeaving(true)
  useKeyboard(rootRef, askLeave)
  const wide = useWide()
  useEffect(() => {
    topRef.current?.scrollIntoView?.({ block: 'start' })
  }, [p.phase, p.round?.idx])

  const prereqEntry = (id: string | null) => (id ? index.find((e) => e.nodeId === id) : undefined)
  const failedSteps = p.round?.failedSteps ?? []
  // A walk through worked steps numbers its own steps, so the lesson's step line above it would disagree.
  const walk = p.weFix ?? (p.phase === 'round' && p.round?.status === 'revealed' ? p.fix : null)
  const showSteps = p.phase !== 'intro' && p.phase !== 'iDo' && !walk?.steps[0]?.id.startsWith('w')

  const weItem = p.phase === 'practice' ? p.practice?.[p.practiceIdx] : node.weDo[p.weIdx]
  const weTotal = p.phase === 'practice' ? (p.practice?.length ?? 0) : node.weDo.length
  const slot = p.round?.plan?.[p.round.idx]
  const isExtra = !!slot && slot.kind !== 'node'
  const qNode = isExtra && slot ? p.extraNodes[slot.nodeId] : node
  const curQ = p.round?.current
  const curKeys = qNode ? qNode.keys : node.keys
  const friendly = (t: string | null | undefined, id: string | null | undefined) =>
    t && !/^ROOT/i.test(t) ? t : id && !/^ROOT/i.test(id) && prereqEntry(id)?.title ? prereqEntry(id)?.title : 'an earlier skill'
  const fixing = p.phase === 'round' && p.round?.status === 'revealed' && !!p.fix
  const fixDone = !!p.fix && p.fix.idx > p.fix.steps.length
  const collapseKeys = p.feedback?.kind === 'wrong' || p.feedback?.kind === 'reveal' || p.feedback?.kind === 'correct'
  const nScreens = node.iDoScreens?.length ?? 0
  // Review-only step jump: dev builds, I do screens only. Learners never get clickable stops.
  const canJump = import.meta.env.DEV && p.phase === 'iDo' && nScreens > 0
  const jumped = useRef(false)
  useEffect(() => {
    if (canJump && !jumped.current && typeof location !== 'undefined' && location.hash === '#end') {
      jumped.current = true
      p.jumpIDo(nScreens)
    }
  }, [canJump, nScreens, p])

  // Lesson progress: 12 segments, 4 each for Show me (the I do screens), Try it (you do and we do) and On my own (the rounds).
  const grp = (g: number, t: number) => g * 4 + Math.max(0, Math.min(3, Math.floor(t * 4)))
  const segAt =
    p.phase === 'summary' ? 12
    : p.phase === 'intro' ? 0
    : p.phase === 'iDo' ? grp(0, (p.iDoShown - 1) / Math.max(1, nScreens))
    : p.phase === 'hardestLine' || p.phase === 'youDo' ? grp(1, 0)
    : p.phase === 'confirm' ? grp(1, 0.99)
    : p.phase === 'weDo' ? grp(1, 0.3 + 0.65 * (weTotal ? p.weIdx / weTotal : 0))
    : p.phase === 'practice' ? grp(1, 0.6)
    : grp(2, p.round ? p.round.idx / Math.max(1, p.roundSize) : 0)

  // Right answers in a row, for the "3 in a row" badge. A miss, or a walk through the fix, starts the count again.
  const [streak, setStreak] = useState(0)
  const lastFb = useRef<Feedback | null>(null)
  useLayoutEffect(() => {
    const f = p.feedback
    if (f === lastFb.current) return
    lastFb.current = f
    if (f?.kind === 'correct') setStreak((n) => n + 1)
    else if (f && (f.kind === 'wrong' || f.kind === 'reveal')) setStreak(0)
  }, [p.feedback])
  const slipped = !!(p.fix || p.weFix)
  useLayoutEffect(() => {
    if (slipped) setStreak(0)
  }, [slipped])
  const sheetUp = p.locked && p.feedback?.kind === 'correct'
  const weNextLabel =
    p.phase === 'practice'
      ? p.practiceIdx + 1 >= weTotal
        ? 'Back to the question'
        : 'Next'
      : p.weIdx + 1 >= weTotal
        ? 'Start practice'
        : 'Next'
  const roundNextLabel = p.round && p.round.idx + 1 >= p.roundSize ? 'See results' : 'Next'

  // The step-back: the earlier lesson (only when it can be opened) and the step that tripped the learner on the last miss.
  // lastMissStep is only set when the wrong answer matched a listed mistake; otherwise there is no step to name.
  const earlierTitle = p.prereqId
    ? friendly(prereqEntry(p.prereqId)?.title ?? (p.prereqId === node.prereqNodeId ? node.prereqTitle : null), null) ?? ''
    : ''
  const earlierOpen = !!(p.prereqId && prereqEntry(p.prereqId))
  const missStepIdx = p.round?.lastMissStep ? node.steps.findIndex((x) => x.id === p.round?.lastMissStep) : -1
  const missStepNo = missStepIdx >= 0 ? missStepIdx + 1 : null
  const missStepLabel = missStepIdx >= 0 ? pp(node.steps[missStepIdx].label) : null
  const stepBackInfo: StepBackInfo = {
    earlierTitle: earlierOpen ? pp(earlierTitle) : undefined,
    onOpenEarlier: earlierOpen ? () => navigateOut(`/learner/player/${p.prereqId}`) : undefined,
    stepNo: missStepNo,
    stepLabel: missStepLabel,
    onKeep: p.another,
  }

  // Counter lessons work with signed numbers, so their corrections set those in the maths pill too.
  const signedMath = !!node.iDoScreens?.some((sc) => sc.counters)

  const intro = p.phase === 'intro'
  const routeLine = (
    <RouteLine
      at={segAt}
      labels={intro}
      label="Lesson progress"
      streak={intro ? 0 : streak}
      onJump={canJump ? (seg) => p.jumpIDo(Math.min(Math.floor((seg * nScreens) / 4) + 1, nScreens)) : undefined}
    />
  )

  // Drawn on the page body, outside the learner frame, so the frame's own button styles and its phone menu never reach the player.
  return createPortal(
    <SignedMath.Provider value={signedMath}>
    <div
      ref={rootRef}
      className="tl-root tl-dark fixed inset-0 z-[110] overflow-y-auto"
    >
    <div ref={topRef} className={`tl-col mx-auto flex min-h-full w-full flex-col font-sans ${p.phase === 'summary' && !breakdown ? 'max-w-xl px-4 pt-3 md:pb-10' : `tl-play max-w-[480px]${p.phase === 'intro' ? ' tl-at-intro' : ''}`}`}>
    {strip && <PlayerStrip kind={strip} flush={intro} />}
    <div className="tl-main flex flex-1 flex-col">
      <header className="tl-hdr">
        {sample ? (
          <button type="button" className="tl-exit" aria-label="Back" title="Back" onClick={sample.onExit}>
            <X size={22} strokeWidth={2.6} aria-hidden="true" />
          </button>
        ) : breakdown ? (
          <button type="button" className="tl-exit" aria-label="Close" title="Close" onClick={() => setShowing(null)}>
            <X size={22} strokeWidth={2.6} aria-hidden="true" />
          </button>
        ) : intro ? (
          <Link to={learnTabPath()} className="tl-exit" aria-label="Exit lesson" title="Exit">
            <X size={22} strokeWidth={2.6} aria-hidden="true" />
          </Link>
        ) : (
          <button type="button" className="tl-exit" aria-label="Exit lesson" title="Exit" onClick={() => setLeaving(true)}>
            <X size={22} strokeWidth={2.6} aria-hidden="true" />
          </button>
        )}
        {sample && sample.chip}
        {!sample && !intro && (
          <p className="tl-hdr-title">
            {powerParts(pp(node.title)).map((q, i) => (q.sup ? <sup key={i}>{q.text}</sup> : <span key={i}>{splitDigits(q.text, 'tl-pn')}</span>))}
          </p>
        )}
        <span className="tl-hdr-sp" aria-hidden="true" />
      </header>
      {sample ? (
        <div className="tl-prog tl-sprog" role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={nScreens} aria-valuenow={p.iDoShown}>
          <i style={{ width: `${(p.iDoShown / Math.max(1, nScreens)) * 100}%` }} />
        </div>
      ) : (
        !intro && !breakdown && routeLine
      )}

      {showSteps && !breakdown && (
        <div className="tl-stepswrap">
          <StepBoxes steps={node.steps} active={p.activeStep} failed={failedSteps} />
        </div>
      )}

      {intro && (
        <section className="tl-intro">
          {routeLine}
          <div className="tl-open">
            <FitTitle text={pp(node.title)} />
            <h2 className="tl-open-h">In this lesson</h2>
            {startedElsewhere && (
              <p className="mb-3 text-sm font-semibold" role="note">
                You started this on another phone. Start this lesson.
              </p>
            )}
            <ol className="tl-path" aria-label="Steps">
              {node.steps.map((st, i) => (
                <li key={st.id} aria-label={`Step ${i + 1}: ${pp(st.label)}`}>
                  <span className={`tl-pc c${i % 3}`} aria-hidden="true">{i + 1}</span>
                  <span className="tl-path-t">
                    <MathText text={st.label.replace(/[.\s]+$/, '')} />
                  </span>
                </li>
              ))}
            </ol>
            {pilot && !sample && (
              <div className="tl-helper">
                <b>For a parent or helper</b>
                <p>Before your child answers, ask what the top line wants them to do.</p>
                <p>Wait, and do not give the answer.</p>
                <label className="tl-switch">
                  <input
                    type="checkbox"
                    checked={helping}
                    onChange={(e) => {
                      setHelping(e.target.checked)
                      setHelpingState(e.target.checked)
                    }}
                  />
                  I'm helping today
                </label>
              </div>
            )}
          </div>
          <Dock el={dockEl}>
            <button type="button" className="tl-start" onClick={p.begin}>
              <Play size={22} strokeWidth={2.6} fill="currentColor" aria-hidden="true" />
              Start
            </button>
            {p.checked && (
              <button type="button" className={secondary} onClick={p.skipToRounds}>
                Skip to practice
              </button>
            )}
          </Dock>
        </section>
      )}

      {p.phase === 'iDo' && node.iDoScreens && node.iDoScreens[p.iDoShown - 1] && (
        <IDoScreens
          key={p.iDoShown}
          screen={node.iDoScreens[p.iDoShown - 1]}
          pos={p.iDoShown}
          total={node.iDoScreens.length}
          lastLabel={sample?.lastLabel}
          plain={!!sample}
          dockEl={dockEl}
          onNext={sample && p.iDoShown >= nScreens ? sample.onFinish : p.nextIDo}
          onBack={p.prevIDo}
          onAnswer={p.recordIDoAnswer}
        />
      )}

      {p.phase === 'hardestLine' && (
        <section className="tl-sec-plain tl-ask">
          <h2 className="font-heading text-2xl font-bold leading-snug">Tap the step that was hardest to follow.</h2>
          {wide ? (
            <Dock el={dockEl}>
              <div className="tl-opts tl-askopts" role="group" aria-label="Choices">
                {node.steps.map((st, i) => (
                  <button key={st.id} type="button" className="tl-chip" onClick={() => p.tapHardestLine(st.id)}>
                    Step {i + 1}: <Fx text={pp(st.label)} />
                  </button>
                ))}
                <button type="button" className="tl-chip" onClick={() => p.tapHardestLine(null)}>
                  All clear
                </button>
              </div>
            </Dock>
          ) : (
            <ol className="mt-4 space-y-3">
              {node.steps.map((st, i) => (
                <li key={st.id}>
                  <button type="button" className="tl-opt w-full" onClick={() => p.tapHardestLine(st.id)}>
                    Step {i + 1}: <Fx text={pp(st.label)} />
                  </button>
                </li>
              ))}
              <li>
                <button type="button" className="tl-opt w-full" onClick={() => p.tapHardestLine(null)}>
                  All clear
                </button>
              </li>
            </ol>
          )}
        </section>
      )}

      {p.phase === 'youDo' && !p.confidencePending && (
        <section>
          <QuestionPaper
            icon={PenLine}
            meta="You do"
            instruction={node.youDoCheck.instruction ?? 'Work it out and type your answer.'}
            prompt={node.youDoCheck.prompt}
          />
          <AnswerInput
            saving={savingAnswer}
            value={p.input}
            onChange={p.setInput}
            onSubmit={p.submit}
            keys={node.keys}
            form={node.youDoCheck.form}
            disabled={p.locked}
            prompt={node.youDoCheck.prompt}
            needs={answerForms(node.youDoCheck)}
            wrote={p.feedback?.wrote}
            feedback={<FeedbackBox f={p.feedback} cta={null} answer={p.input} onRetry={p.retry} />}
            collapse={collapseKeys}
            onRetry={p.retry}
            dockEl={dockEl}
            status={answerStatus(p.feedback)}
            slip={p.feedback?.slip}
            unit={node.youDoCheck.unit}
            unitPick={p.unitPick}
            onUnitPick={p.setUnitPick}
          />
          {p.locked && (
            <Dock el={dockEl}>
              <button type="button" className={primary} onClick={p.next}>
                Work through it together
              </button>
            </Dock>
          )}
        </section>
      )}

      {p.phase === 'youDo' && p.confidencePending && (
        <section className="tl-sec-plain tl-ask">
          <h2 className="font-heading text-2xl font-bold leading-snug">How sure are you?</h2>
          {(() => {
            const choices = ([['Not sure', 1], ['Quite sure', 2], ['Very sure', 3]] as const).map(([text, n]) => (
              <button key={n} type="button" className={wide ? 'tl-chip' : 'tl-opt'} onClick={() => p.submitConfidence(n)}>
                <span className="inline-flex gap-0.5" aria-hidden="true">
                  {Array.from({ length: n }, (_, k) => (
                    <Star key={k} size={20} strokeWidth={2.4} fill="#FFC81E" />
                  ))}
                </span>
                {text}
              </button>
            ))
            return wide ? (
              <Dock el={dockEl}>
                <div className="tl-opts tl-askopts" role="group" aria-label="Choices">{choices}</div>
              </Dock>
            ) : (
              <div className="mt-4 flex flex-col gap-3">{choices}</div>
            )
          })()}
        </section>
      )}

      {p.phase === 'confirm' && (
        <section className="tl-sec-plain">
          <h2 className="font-heading text-2xl font-bold leading-snug">
            {p.confirmVia === 'weDo' ? 'Good work. Now try some on your own.' : 'Correct. Straight to the rounds.'}
          </h2>
          {p.confirmVia === 'weDo' ? (
            <Dock el={dockEl}>
              <button type="button" className={primary} onClick={p.continueFromConfirm}>
                Continue
              </button>
            </Dock>
          ) : (
            <Dock el={dockEl}>
              <CorrectSheet why={p.confirmWhy} flag={p.confirmUnit ?? undefined}>
                <SheetNext label="Continue" onClick={p.continueFromConfirm} />
              </CorrectSheet>
            </Dock>
          )}
        </section>
      )}

      {(p.phase === 'weDo' || p.phase === 'practice') && weItem && (
        <section>
          <QuestionPaper
            icon={PenLine}
            meta={`${p.phase === 'practice' ? 'Practise' : 'We do'} · ${(p.phase === 'practice' ? p.practiceIdx : p.weIdx) + 1} of ${weTotal}`}
            instruction={('instruction' in weItem && weItem.instruction) || 'Work it out. Type your answer.'}
            prompt={weItem.prompt}
          />
          {weItem.answer === null ? (
            <Dock el={dockEl}>
              <button type="button" className={primary} onClick={p.next}>
                Next
              </button>
            </Dock>
          ) : (
            <>
              {p.weFix ? (
                <FixWalk fix={p.weFix} lessonSteps={node.steps} />
              ) : (
              <AnswerInput
                saving={savingAnswer}
                value={p.input}
                onChange={p.setInput}
                onSubmit={p.submit}
                keys={node.keys}
                disabled={p.locked}
                prompt={weItem.prompt}
                needs={answerForms(weItem)}
                wrote={p.feedback?.wrote}
                feedback={<FeedbackBox f={p.feedback} answer={p.input} cta={{ label: weNextLabel, onClick: p.next }} onRetry={p.retry} />}
                collapse={collapseKeys}
                hideKeys={sheetUp}
                onRetry={p.retry}
                dockEl={dockEl}
                status={answerStatus(p.feedback)}
                slip={p.feedback?.slip}
                unit={weItem.unit}
                unitPick={p.unitPick}
                onUnitPick={p.setUnitPick}
              />
              )}
              {p.locked && p.weFix && p.weFix.idx <= p.weFix.steps.length && (
                <Dock el={dockEl}>
                  <button type="button" className={primary} onClick={p.fixNext}>
                    Next
                  </button>
                </Dock>
              )}
              {p.locked && !sheetUp && !(p.weFix && p.weFix.idx <= p.weFix.steps.length) && (
                <Dock el={dockEl}>
                  <button type="button" className={primary} onClick={p.next}>
                    {weNextLabel}
                  </button>
                </Dock>
              )}
            </>
          )}
        </section>
      )}

      {p.phase === 'round' && p.round && curQ && qNode && (
        <section>
          <QuestionPaper icon={CircleHelp} tagText={`Question ${p.round.idx + 1} of ${p.roundSize}`} prompt={composePrompt(curQ, p.round.given)} />
          {fixing ? (
            <FixWalk fix={p.fix as Fix} lessonSteps={node.steps} />
          ) : (
            <AnswerInput
              saving={savingAnswer}
              key={curQ.id}
              value={p.input}
              onChange={p.setInput}
              onSubmit={p.submit}
              keys={curKeys}
              form={curQ.form}
              disabled={p.locked}
              prompt={composePrompt(curQ)}
              needs={answerForms(curQ)}
              wrote={p.feedback?.wrote}
              feedback={<FeedbackBox f={p.feedback} answer={p.input} onRetry={p.retry} cta={{ label: roundNextLabel, onClick: p.next, extra: p.practiceAvailable ? { label: 'Practise this step', onClick: p.startPractice } : undefined }} />}
              collapse={collapseKeys}
              hideKeys={sheetUp}
              onRetry={p.retry}
              dockEl={dockEl}
              status={answerStatus(p.feedback)}
              slip={p.feedback?.slip}
              unit={curQ.unit}
              unitPick={p.unitPick}
              onUnitPick={p.setUnitPick}
            />
          )}
          {p.locked && fixing && !fixDone && (
            <Dock el={dockEl}>
              <button type="button" className={primary} onClick={p.fixNext}>
                Next
              </button>
            </Dock>
          )}
          {p.locked && !sheetUp && !(fixing && !fixDone) && (
            <Dock el={dockEl}>
              <button type="button" className={primary} onClick={p.next}>
                {roundNextLabel}
              </button>
              {p.practiceAvailable && (
                <button type="button" className={secondary} onClick={p.startPractice}>
                  Practise this step
                </button>
              )}
            </Dock>
          )}
        </section>
      )}

      {p.phase === 'stepDown' && (
        <section className="tl-sec-plain border-t-4 border-[#14111F] bg-[#FFF4CF] p-4">
          <h2 className="font-heading text-2xl font-bold leading-snug">{earlierOpen ? 'Let us go back a step' : 'Let us keep practising this one'}</h2>
          {earlierOpen && (
            <p className="mt-2">
              This one builds on <strong><Fx text={pp(earlierTitle)} /></strong>. A quick look there will help.
            </p>
          )}
          {missStepNo && missStepLabel && (
            <p className="mt-2">
              The step that tripped you up: step {missStepNo}, <MathText text={missStepLabel.replace(/[.\s]+$/, '')} />.
            </p>
          )}
          <Dock el={dockEl}>
            {earlierOpen ? (
              <>
                <Link to={`/learner/player/${p.prereqId}`} className={primary + ' flex items-center justify-center'}>
                  Open that lesson
                </Link>
                <button type="button" className={secondary} onClick={p.continueAfterStepDown}>
                  Keep practising here
                </button>
              </>
            ) : (
              <button type="button" className={primary} onClick={p.continueAfterStepDown}>
                Keep practising here
              </button>
            )}
          </Dock>
        </section>
      )}

      {breakdown && (
        <ShowMeBreakdown
          show={breakdown}
          nextRound={p.roundCount + 1}
          dockEl={dockEl}
          onStartNext={lm.gate(() => {
            setShowing(null)
            p.another()
          })}
        />
      )}

      {!sample && !breakdown && p.phase === 'summary' && p.round?.stepBackAtEnd && (
        <RoundStopStage
          data={roundMomentData({
            score: p.round.score,
            total: p.round.total,
            steps: node.steps,
            missCounts: p.round.missCounts,
            failedSteps,
            marks: p.round.marks,
            lessonTitle: pp(node.title),
            round: p.roundCount,
            visitRound: p.visitRoundCount,
            asked: p.round.asked,
            log: p.round.log,
            card: lm.card,
            showMe,
          })}
          stepBack={stepBackInfo}
          askCheckin={p.visitRoundCount === 1 && !p.roundCheckinAsked}
          onRate={p.submitRoundCheckin}
          onStartNext={lm.gate(p.another)}
          onShowMe={openShowMe}
          onBack={lm.gate(() => navigateOut(learnTabPath()))}
        />
      )}

      {!sample && !breakdown && p.phase === 'summary' && !p.round?.stepBackAtEnd && (
        <SummaryView
          score={p.round ? p.round.score : 0}
          total={p.round ? p.round.total : p.roundSize}
          maxBand={p.round ? p.round.maxBand : null}
          steps={node.steps}
          missCounts={p.round?.missCounts ?? {}}
          marks={p.round?.marks}
          failedSteps={failedSteps}
          askCheckin={p.visitRoundCount === 1 && !p.roundCheckinAsked}
          onRate={p.submitRoundCheckin}
          onAnother={p.another}
          gate={lm.gate}
          lessonTitle={pp(node.title)}
          round={p.roundCount}
          visitRound={p.visitRoundCount}
          asked={p.round?.asked ?? []}
          log={p.round?.log}
          card={lm.card}
          showMe={showMe}
          onShowMe={openShowMe}
        />
      )}
    </div>
    <div
      ref={setDockEl}
      className="tl-dockbar tl-sheet5 empty:hidden"
    />
    </div>
    </div>
    {leaving && (
      <LeaveSheet
        done={Math.max(0, node.steps.findIndex((x) => x.id === p.activeStep))}
        total={node.steps.length}
        onKeep={() => setLeaving(false)}
        onLeave={() => navigateOut(learnTabPath())}
      />
    )}
      {lm.stage}
    </SignedMath.Provider>,
    document.body,
  )
}
