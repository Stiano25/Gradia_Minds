import { useEffect, useMemo, useRef, useState } from 'react'
import { ALONE_LINE, MODE_LABELS, ALL_MODES, isChildTurn, type OfferedMode } from '../core/modes'
import { usePulse, useGuide } from '../core/guide'
import { DecisionCard, type ActiveDecision } from '../core/DecisionCard'
import { newDecisionState, pickDecision, showSentence, missSentence, type DecisionState } from '../core/decision'
import { askedReason, storyDecision } from '../packs/maths/decisions'
import { useWalkthrough, type WalkStep } from '../core/useWalkthrough'
import type { LadderLevel, Representation, RoutineStepId, StepErrorKind, StepOutcome } from '../core/types'
import { makeStory, type Story, type StoryToken } from '../packs/maths/storyMaker'
import { STORY_TYPE_BY_ID } from '../packs/maths/storyTypes'
import { WORD_BANK_BY_ID, type WordBankEntry } from '../packs/maths/wordBank'
import { thingName } from '../things/catalog'
import { AnswerChoices, type AnswerSum } from './AnswerChoices'
import { RoutineRow } from './RoutineIcons'
import { CueIcon, ModelIcon, WordPicture } from './WordPicture'
import { ShowSteps } from './ShowSteps'
import { toolButtonMain, toolButtonQuiet, toolButtonSide, type ToolEvent, type ToolSay } from './events'
import {
  NO_HOT,
  buildFrames,
  hotForWord,
  joinNumbers,
  knownRoles,
  numberChips,
  roleOfUnknown,
  stepsForLevel,
  type Hot,
} from './wordProblemFlow'
import { ModeControls } from '../core/SystemDriven'

/** The add or take-away behind a story's answer (so a regrouping one gets wrong choices from named mistakes), or undefined. */
const answerSum = (story: Story): AnswerSum | undefined => {
  if (story.operation !== '+' && story.operation !== '-') return undefined
  const known = Object.entries(story.numbers).filter(([k]) => k !== story.unknown).map(([, v]) => v)
  if (known.length !== 2) return undefined
  const [x, y] = known
  if (x + y === story.answer) return { op: 'add', a: x, b: y }
  if (Math.max(x, y) - Math.min(x, y) === story.answer) return { op: 'subtract', a: Math.max(x, y), b: Math.min(x, y) }
  return undefined
}

export type WordProblemItem = {
  storyType: string
  ladderLevel: number
  seed: number
  grade: number
  /** A thing id to use in the story (optional). */
  thing?: string
  representation?: Representation
}

/** Approved words for a story: the sentence still holds {a} and {b}, filled here from the story's own two known numbers. */
export type StoryContext = { setting: string; names: string[]; thing: string; sentence: string }

type Props = {
  item: WordProblemItem
  modes?: OfferedMode[]
  representation?: Representation
  allowNew?: boolean
  autoStart?: boolean
  onNewStory?: () => void
  onEvent?: (e: ToolEvent) => void
  /** Optional approved story words. When given (levels 2 to 5, two known numbers) they replace the default story text. */
  storyContext?: StoryContext
}

type Prog = { read: boolean; found: string[]; asked: boolean; story: boolean; built: string[]; sign: boolean; answered: boolean; blanks: string[] }
const FRESH: Prog = { read: false, found: [], asked: false, story: false, built: [], sign: false, answered: false, blanks: [] }
const MISS_NOTES: Record<StepErrorKind, string> = {
  numbers: 'Look again. Which numbers tell how many?',
  word_meaning: 'Look again. Find the words that ask the question.',
  story_type: 'Not quite. Does it get bigger, get smaller, or are there parts?',
  decision: 'Not quite. Think about what happens in the story.',
  operation: 'Not quite. Do the groups join, do some go away, or is it the same number in every group?',
  calculation: 'Not quite. Count again with the picture.',
}
const SHOW_PAUSE = 1000

/** Word problems: read a story, find what matters, pick the picture, build the sum, answer, check. */
export const WordProblem = ({ item, modes = ALL_MODES, representation, allowNew = false, autoStart = false, onNewStory, onEvent, storyContext }: Props) => {
  const rep: Representation = representation ?? item.representation ?? 'pictorial'
  const story = useMemo(
    () => makeStory({ storyType: item.storyType, grade: item.grade, ladderLevel: item.ladderLevel, seed: item.seed, thingId: item.thing }),
    [item.storyType, item.grade, item.ladderLevel, item.seed, item.thing]
  )
  const type = STORY_TYPE_BY_ID.get(story.storyType)
  const order = type?.equation.order ?? ['start', 'change', 'result']
  const sign = type?.equation.sign ?? '+'
  const level = story.ladderLevel
  const steps = useMemo(() => stepsForLevel(level), [level])
  const unknownRole = roleOfUnknown(story)
  const known = knownRoles(story, order)
  const knownValues = known.map((r) => story.numbers[r])
  const shownSentences = useMemo(() => {
    if (!storyContext || level < 2 || level > 5 || known.length !== 2) return story.sentences
    const tokens: StoryToken[] = storyContext.sentence
      .split(/(\{a\}|\{b\})/)
      .filter((t) => t !== '')
      .map((t) => (t === '{a}' || t === '{b}' ? { text: String(story.numbers[known[t === '{a}' ? 0 : 1]]), role: 'number' as const, ref: known[t === '{a}' ? 0 : 1] } : { text: t, role: 'other' as const }))
    const own = { text: storyContext.sentence, tokens }
    const asked = story.sentences.find((x) => x.text === story.question)
    if (level < 3 || !asked) return [own]
    return story.sentences.indexOf(asked) === 0 ? [asked, own] : [own, asked]
  }, [storyContext, story, level, known])
  const qIdx = level >= 3 && level <= 5 ? shownSentences.findIndex((s) => s.text === story.question) : -1
  const chips = useMemo(() => numberChips(story, level >= 6 ? order.map((r) => story.numbers[r]) : knownValues), [story, level, order, knownValues])
  const thingWord = thingName(story.thingId, 2)
  /** The Story step is a decision: which kind of story is it? */
  const sd = useMemo(() => storyDecision(story.storyType, item.grade), [story.storyType, item.grade])

  const [mode, setModeState] = useState<'idle' | OfferedMode>('idle')
  const modeRef = useRef<'idle' | OfferedMode>('idle')
  const [stepIdx, setStepState] = useState(0)
  const stepRef = useRef(0)
  const [prog, setProgState] = useState<Prog>(FRESH)
  const progRef = useRef<Prog>(FRESH)
  const [say, setSay] = useState<ToolSay>({ text: '' })
  const [hot, setHot] = useState<Hot>(NO_HOT)
  const [glowQ, setGlowQ] = useState(false)
  const [card, setCard] = useState<WordBankEntry | null>(null)
  const [wrong, setWrong] = useState<number[]>([])
  const [sState, setSState] = useState<DecisionState>(newDecisionState())
  const [showCard, setShowCard] = useState(false)
  const [finished, setFinished] = useState(false)
  const misses = useRef<Record<string, number>>({})
  const startAt = useRef(Date.now())
  const timers = useRef<number[]>([])
  const hotTimer = useRef(0)
  const refs = useRef<Record<string, HTMLElement | null>>({})
  const onEventRef = useRef(onEvent)
  onEventRef.current = onEvent

  const guide = useGuide(mode === 'idle' ? 'idle' : mode)
  const walk = useWalkthrough(() => onEventRef.current?.({ type: 'finished', mode: 'show' }))

  const setProg = (p: Prog) => {
    progRef.current = p
    setProgState(p)
  }
  const patch = (p: Partial<Prog>) => setProg({ ...progRef.current, ...p })
  const setStep = (i: number) => {
    stepRef.current = i
    setStepState(i)
    startAt.current = Date.now()
    setWrong([])
  }
  const setMode = (m: 'idle' | OfferedMode) => {
    modeRef.current = m
    setModeState(m)
  }
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }
  const flash = (h: Hot) => {
    window.clearTimeout(hotTimer.current)
    setHot(h)
    hotTimer.current = window.setTimeout(() => setHot(NO_HOT), 2200)
  }
  const reg = (key: string) => (el: HTMLElement | null) => {
    refs.current[key] = el
  }

  const reset = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
    window.clearTimeout(hotTimer.current)
    walk.stop()
    setProg(FRESH)
    setStep(0)
    misses.current = {}
    setFinished(false)
    setHot(NO_HOT)
    setGlowQ(false)
    setCard(null)
    setSState(newDecisionState())
    setShowCard(false)
    guide.clear()
  }
  useEffect(
    () => () => {
      timers.current.forEach((t) => window.clearTimeout(t))
      window.clearTimeout(hotTimer.current)
    },
    []
  )

  const equation = story.equationFull
  const instruction = (step: RoutineStepId): string => {
    if (step === 'see') return level <= 1 ? 'Look at the numbers and the sign.' : 'Read the story. Look at the words.'
    if (step === 'find_numbers') return 'Tap the numbers you need.'
    if (step === 'what_asked') return 'Tap the words that ask the question.'
    if (step === 'which_story') return 'Which picture fits the story?'
    if (step === 'build') return level >= 6 ? 'Tap a number to fill the story.' : level <= 1 ? 'Tap the numbers in the sum, one by one.' : 'Tap the numbers to build the sum.'
    return 'Pick the answer.'
  }
  const helpNote = (step: RoutineStepId): string => {
    if (step === 'find_numbers') return `The numbers are ${joinNumbers(knownValues)}.`
    if (step === 'what_asked') return askedReason(story.storyType, story.unknown)
    if (step === 'which_story') return showSentence(sd)
    if (step === 'build') return level >= 6 ? 'Each number goes in its own line.' : `The sum is ${story.equation}.`
    return `${equation}.`
  }

  const emitResult = (step: RoutineStepId, outcome: StepOutcome, errorKind: StepErrorKind | null, decisionId?: string, mistake?: string) => {
    const m = modeRef.current
    if (m === 'idle' || m === 'show') return
    onEventRef.current?.({
      type: 'step_result',
      result: {
        itemId: story.id,
        seed: story.seed,
        mode: m,
        representation: rep,
        ladderLevel: level as LadderLevel,
        storyType: story.storyType,
        routineStep: step,
        outcome,
        errorKind,
        ...(decisionId ? { decisionId } : {}),
        ...(mistake ? { mistake } : {}),
        hintsUsed: misses.current[step] ?? 0,
        ms: Date.now() - startAt.current,
      },
    })
  }

  const finishStep = (step: RoutineStepId, helped: boolean) => {
    emitResult(step, helped ? 'helped' : 'correct', null, step === 'which_story' ? sd.id : undefined)
    guide.clear()
    setGlowQ(false)
    const i = stepRef.current
    if (i >= steps.length - 1) {
      setFinished(true)
      setSay({ text: `Well done! ${equation}.`, tone: 'good' })
      onEventRef.current?.({ type: 'finished', mode: modeRef.current === 'idle' ? 'try' : modeRef.current })
      return
    }
    setStep(i + 1)
    // Why the answer was right (the story type, what the question asks), then the next move.
    const why = helped ? helpNote(step) : step === 'which_story' ? sd.reasons[sd.correct] : step === 'what_asked' ? askedReason(story.storyType, story.unknown) : ''
    setSay({ text: [why, instruction(steps[i + 1])].filter(Boolean).join(' ') })
  }

  const doItForChild = (step: RoutineStepId) => {
    if (step === 'find_numbers') patch({ found: [...known] })
    else if (step === 'what_asked') patch({ asked: true })
    else if (step === 'which_story') patch({ story: true })
    else if (step === 'build') patch(level >= 6 ? { blanks: [...order] } : { built: [...known], sign: true })
    else patch({ answered: true })
    setSay({ text: helpNote(step) })
    finishStep(step, true)
  }

  const miss = (kind: StepErrorKind, opts?: { say?: string; decisionId?: string; mistake?: string }) => {
    const step = steps[stepRef.current]
    misses.current[step] = (misses.current[step] ?? 0) + 1
    guide.miss()
    emitResult(step, 'wrong', kind, opts?.decisionId, opts?.mistake)
    if (misses.current[step] >= 2) doItForChild(step)
    else setSay({ text: opts?.say ?? MISS_NOTES[kind], tone: 'bad' })
  }

  const childStep = isChildTurn(mode) && !finished ? steps[stepIdx] : undefined

  // ---- the child's moves ----
  const onRead = () => {
    patch({ read: true })
    finishStep('see', false)
  }
  const onNumberTap = (tok: StoryToken) => {
    const ref = tok.ref ?? ''
    if (ref !== 'distractor') flash({ roles: [ref], sign: false })
    if (childStep !== 'find_numbers') return
    if (!known.includes(ref)) return miss('numbers')
    if (progRef.current.found.includes(ref)) return
    const found = [...progRef.current.found, ref]
    patch({ found })
    if (known.every((r) => found.includes(r))) finishStep('find_numbers', false)
    else setSay({ text: 'Good. Find the next number.', tone: 'good' })
  }
  const onWordTap = (tok: StoryToken) => {
    const entry = tok.ref ? WORD_BANK_BY_ID.get(tok.ref) : undefined
    if (entry) {
      setCard(entry)
      flash(hotForWord(story.storyType, entry.id, unknownRole))
    }
  }
  const onAskTap = (si: number, tok: StoryToken) => {
    if (si === qIdx && (tok.role === 'question' || tok.role === 'keyword')) {
      patch({ asked: true })
      finishStep('what_asked', false)
    } else miss('word_meaning')
  }
  /** The Story step: the child picks from the options; a wrong pick says why and the rule, then asks again. */
  const onPickStory = (id: string) => {
    if (sState.resolved) return
    const result = pickDecision(sd, sState, id)
    setSState(result.state)
    if (id === sd.correct) {
      patch({ story: true })
      finishStep('which_story', false)
    } else miss('decision', { say: missSentence(sd, id), decisionId: sd.id })
  }
  const afterBuild = (p: Prog) => {
    if (p.built.length === known.length && (level <= 1 || p.sign)) finishStep('build', false)
    else if (p.built.length === known.length) setSay({ text: 'Now tap the sign.', tone: 'good' })
    else setSay({ text: 'Good. Next number.', tone: 'good' })
  }
  const onChip = (v: number) => {
    if (level >= 6) {
      const role = order[progRef.current.blanks.length]
      if (v !== story.numbers[role]) return miss('numbers')
      const blanks = [...progRef.current.blanks, role]
      patch({ blanks })
      if (blanks.length === order.length) finishStep('build', false)
      else setSay({ text: 'Good. Next line.', tone: 'good' })
      return
    }
    const role = known[progRef.current.built.length]
    if (role === undefined) return
    if (v !== story.numbers[role]) return miss('numbers')
    const p = { ...progRef.current, built: [...progRef.current.built, role] }
    patch({ built: p.built })
    afterBuild(p)
  }
  const onSumSlot = (role: string) => {
    flash({ roles: [role], sign: false })
    if (childStep !== 'build' || level > 1) return
    const next = known[progRef.current.built.length]
    if (role !== next) return miss('numbers')
    const p = { ...progRef.current, built: [...progRef.current.built, role] }
    patch({ built: p.built })
    afterBuild(p)
  }
  const onSign = (s: '+' | '-' | '×' | '÷') => {
    if (progRef.current.built.length < known.length) return setSay({ text: 'Tap the numbers first.' })
    if (s !== sign) return miss('operation')
    const p = { ...progRef.current, sign: true }
    patch({ sign: true })
    afterBuild(p)
  }
  const onAnswer = (v: number, mistake?: string) => {
    if (v === story.answer) {
      patch({ answered: true })
      finishStep('check', false)
    } else {
      setWrong((w) => [...w, v])
      miss('calculation', { mistake })
    }
  }

  // ---- Show me: the tool does each routine step in turn ----
  const buildShow = (): WalkStep[] =>
    steps.map((id, i): WalkStep => {
      const hint = (h: string) => story.routineHints.find((x) => x.step === h)?.text ?? ''
      const begin = () => {
        setStep(i)
        setHot(NO_HOT)
        setGlowQ(false)
      }
      if (id === 'see')
        return { say: instruction('see'), pause: SHOW_PAUSE, run: (done) => { begin(); patch({ read: true }); later(done, 1800) } }
      if (id === 'find_numbers')
        return {
          say: `Find the numbers: ${joinNumbers(knownValues)}.`,
          pause: SHOW_PAUSE,
          run: (done) => {
            begin()
            known.forEach((r, k) => later(() => { setHot({ roles: [r], sign: false }); patch({ found: known.slice(0, k + 1) }) }, 300 + k * 1100))
            later(done, 300 + known.length * 1100)
          },
        }
      if (id === 'what_asked')
        return { say: askedReason(story.storyType, story.unknown), pause: SHOW_PAUSE, run: (done) => { begin(); setGlowQ(true); setHot({ roles: [unknownRole], sign: false }); patch({ asked: true }); later(done, 2400) } }
      if (id === 'which_story')
        return {
          say: showSentence(sd),
          pause: SHOW_PAUSE,
          run: (done) => {
            begin()
            setShowCard(true)
            patch({ story: true })
            later(() => setHot({ roles: known, sign: true }), 400)
            later(() => {
              setShowCard(false)
              done()
            }, 3200)
          },
        }
      if (id === 'build') {
        const parts = level >= 6 ? order : known
        return {
          say: level >= 6 ? 'Put each number in its line.' : hint('build'),
          pause: SHOW_PAUSE,
          run: (done) => {
            begin()
            parts.forEach((r, k) =>
              later(() => {
                setHot({ roles: [r], sign: false })
                patch(level >= 6 ? { blanks: parts.slice(0, k + 1) } : { built: parts.slice(0, k + 1) })
              }, 300 + k * 1000)
            )
            if (level >= 2 && level < 6) later(() => { setHot({ roles: [], sign: true }); patch({ sign: true }) }, 300 + parts.length * 1000)
            later(done, 300 + (parts.length + 1) * 1000)
          },
        }
      }
      return { say: `Check: ${equation}.`, tone: 'good', pause: SHOW_PAUSE, run: (done) => { begin(); setHot({ roles: [unknownRole], sign: false }); patch({ answered: true }); later(done, 2400) } }
    })

  const start = (m: OfferedMode) => {
    reset()
    setMode(m)
    if (m === 'show') {
      setSay({ text: '' })
      walk.start(buildShow())
    } else setSay({ text: instruction(steps[0]) })
  }
  const onShowMe = () => start('show')
  const onTry = () => start('try')
  const onAlone = () => start('alone')

  useEffect(() => {
    if (!autoStart) return
    if (modes.length === 1 && modes[0] === 'try') onTry()
    else if (modes.length === 1 && modes[0] === 'alone') onAlone()
    else if (modes.length === 1 && modes[0] === 'show') onShowMe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart, story.id])

  // ---- what to point at next ----
  const targetKey = (() => {
    if (!childStep) return ''
    if (childStep === 'see') return 'read'
    if (childStep === 'find_numbers') return `num:${known.find((r) => !prog.found.includes(r)) ?? ''}`
    if (childStep === 'what_asked') return 'ask'
    if (childStep === 'which_story') return `pic:${story.pictureModel}`
    if (childStep === 'build') {
      if (level >= 6) return `chip:${story.numbers[order[prog.blanks.length]]}`
      if (level <= 1) return `sum:${known[prog.built.length]}`
      return prog.built.length < known.length ? `chip:${story.numbers[known[prog.built.length]]}` : `sign:${sign}`
    }
    return `ans:${story.answer}`
  })()
  usePulse(() => refs.current[targetKey], guide.on && !!childStep, `${targetKey}-${stepIdx}`)

  // ---- drawing ----
  const rawSay: ToolSay = mode === 'show' ? { text: walk.say, tone: walk.current?.tone } : say
  const sayNow: ToolSay = mode === 'alone' && !guide.missed && !rawSay.tone ? { text: ALONE_LINE } : rawSay
  const pictureOn = mode === 'idle' || !steps.includes('which_story') || prog.story
  const showSum = level >= 2 && level <= 5 ? prog : null
  const revealed = prog.answered || finished

  /** A token followed by a full stop, comma or question mark sits right against it (no gap before the punctuation). */
  const tightBefore = (next?: StoryToken) => /^[.,?!;:]/.test(next?.text ?? '')

  const numberTok = (tok: StoryToken, key: string, tight = false) => {
    const ref = tok.ref ?? ''
    const isHot = hot.roles.includes(ref)
    const found = prog.found.includes(ref) && steps.includes('find_numbers') && mode !== 'idle'
    return (
      <button
        key={key}
        type="button"
        ref={reg(`num:${ref}`)}
        onClick={() => onNumberTap(tok)}
        className={`${tight ? 'ml-0.5 pl-1.5' : 'mx-0.5 px-1.5'} inline-block rounded-lg font-brand font-bold underline decoration-dotted underline-offset-4 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-sun/60 ${
          isHot ? 'bg-brand-sun text-brand-ink' : found ? 'bg-brand-purple-soft text-brand-purple ring-2 ring-brand-purple' : 'text-brand-purple'
        }`}
      >
        {tok.text}
      </button>
    )
  }

  const sentenceView = (si: number) => {
    const s = shownSentences[si]
    let firstAsk = true
    return (
      <p
        key={si}
        className={`font-brand-body text-xl font-semibold leading-relaxed text-brand-ink sm:text-2xl ${glowQ && si === qIdx ? 'rounded-xl bg-brand-sun-soft px-2 ring-4 ring-brand-sun/60' : ''}`}
      >
        {s.tokens.map((tok, ti) => {
          const key = `${si}.${ti}`
          if (level >= 6) return <span key={key}>{tok.text}</span>
          const tight = tightBefore(s.tokens[ti + 1])
          if (tok.role === 'number') return numberTok(tok, key, tight)
          const askable = childStep === 'what_asked' && si === qIdx && (tok.role === 'question' || tok.role === 'keyword') && firstAsk
          if (askable) firstAsk = false
          if (tok.role === 'keyword')
            return (
              <button
                key={key}
                type="button"
                ref={askable ? reg('ask') : undefined}
                onClick={() => (childStep === 'what_asked' ? (onWordTap(tok), onAskTap(si, tok)) : onWordTap(tok))}
                className={`${tight ? 'ml-0.5 pl-1' : 'mx-0.5 px-1'} inline-block rounded-lg font-bold text-brand-purple underline decoration-brand-sun decoration-4 underline-offset-4 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-sun/60`}
              >
                {tok.text}
              </button>
            )
          if (childStep === 'what_asked')
            return (
              <button
                key={key}
                type="button"
                ref={askable ? reg('ask') : undefined}
                onClick={() => onAskTap(si, tok)}
                className="inline rounded-md hover:bg-brand-purple-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-sun/60"
              >
                {tok.text}
              </button>
            )
          return <span key={key}>{tok.text}</span>
        })}
      </p>
    )
  }

  const storyActive: ActiveDecision = { point: sd, state: sState, highlight: mode === 'show' ? sd.correct : sState.resolved ? sd.correct : null, interactive: mode !== 'show' }
  const signChar = sign === '+' ? '+' : sign === '×' ? '×' : sign === '÷' ? '÷' : '−'
  const slotView = (role: string) => {
    const isUnknown = role === unknownRole
    const shown = isUnknown ? revealed : level <= 1 || level >= 6 || (showSum ? prog.built.includes(role) || revealed : false)
    const value = shown ? String(story.numbers[role]) : '?'
    const canTap = childStep === 'build' && level <= 1 && !isUnknown
    const cls = `inline-flex min-h-14 min-w-14 items-center justify-center rounded-xl border-2 px-2 font-brand text-3xl font-bold ${
      hot.roles.includes(role) ? 'border-brand-sun bg-brand-sun ring-4 ring-brand-sun/60 text-brand-ink' : isUnknown && shown ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : shown ? 'border-brand-purple/40 bg-white text-brand-ink' : 'border-dashed border-slate-300 bg-white text-slate-400'
    } ${level <= 1 && !isUnknown && prog.built.includes(role) ? 'ring-4 ring-brand-purple/40' : ''}`
    return canTap ? (
      <button key={role} type="button" ref={reg(`sum:${role}`)} onClick={() => onSumSlot(role)} className={`${cls} focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-sun/60`}>
        {value}
      </button>
    ) : (
      <span key={role} className={cls} onClick={() => !isUnknown && level <= 1 && onSumSlot(role)}>
        {value}
      </span>
    )
  }
  const signShown = level <= 1 || level >= 6 || prog.sign || revealed
  const chip1 = level === 1 ? story.wordChips[0] : undefined

  const frames = level >= 6 ? buildFrames(story, thingWord, order) : []
  const showChips = childStep === 'build' && level >= 2
  const wordCard = card ? (
    <div className="flex items-center gap-3 rounded-2xl border-2 border-brand-purple bg-white p-3" role="status">
      <CueIcon cue={card.pictureCue} />
      <div className="min-w-0 flex-1">
        <p className="font-brand text-xl font-bold text-brand-ink">{card.word}</p>
        <p className="text-base text-slate-700">{card.meaning}</p>
        {card.caution ? <p className="text-sm text-slate-500">{card.caution}</p> : null}
      </div>
      <button type="button" onClick={() => setCard(null)} className={toolButtonQuiet} aria-label="Close the word card">
        Close
      </button>
    </div>
  ) : null

  return (
    <div className="space-y-3">
      <RoutineRow steps={steps} current={mode === 'idle' || finished ? -1 : stepIdx} done={finished || (mode === 'show' && walk.finished) ? steps.length : mode === 'idle' ? 0 : stepIdx} />
      <p className={`min-h-8 font-brand-body text-xl font-bold sm:text-2xl ${sayNow.tone === 'good' ? 'text-emerald-600' : sayNow.tone === 'bad' ? 'rounded-xl bg-brand-sun-10 px-3 py-1 text-brand-ink' : 'text-brand-ink'}`} aria-live="polite">
        {sayNow.text}
      </p>

      {level >= 2 && (
        <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
          {shownSentences !== story.sentences && storyContext?.setting ? (
            <p className="text-sm font-extrabold uppercase tracking-wider text-slate-500">{storyContext.setting}</p>
          ) : null}
          {shownSentences.map((_, si) => sentenceView(si))}
          {level === 2 && <p className="font-brand-body text-xl font-semibold text-brand-ink sm:text-2xl">{story.question}</p>}
          {level >= 2 && level <= 5 && story.wordChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1" aria-label="Words to know">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Words</span>
              {story.wordChips.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setCard(WORD_BANK_BY_ID.get(c.id) ?? null)
                    flash(hotForWord(story.storyType, c.id, unknownRole))
                  }}
                  className="min-h-9 rounded-full border-2 border-brand-sun bg-brand-sun-soft px-3 text-base font-bold text-brand-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-sun/60"
                >
                  {c.word}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      {wordCard}

      <div className="flex flex-wrap items-start justify-center gap-2 rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-100 p-3" aria-label="The sum">
        {slotView(order[0])}
        <span className="flex min-w-12 flex-col items-center gap-1">
          <span className={`flex h-14 items-center font-brand text-3xl font-bold ${hot.sign ? 'rounded-xl bg-brand-sun px-2 ring-4 ring-brand-sun/60' : 'text-brand-purple'}`}>{signShown ? signChar : '?'}</span>
          {chip1 ? (
            <button
              type="button"
              onClick={() => {
                setCard(WORD_BANK_BY_ID.get(chip1.id) ?? null)
                flash(hotForWord(story.storyType, chip1.id, unknownRole))
              }}
              className="min-h-9 rounded-full border-2 border-brand-sun bg-brand-sun-soft px-3 text-base font-bold text-brand-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-sun/60"
            >
              {chip1.word}
            </button>
          ) : null}
        </span>
        {slotView(order[1])}
        <span className="flex h-14 items-center font-brand text-3xl font-bold text-brand-purple">=</span>
        {slotView(order[2])}
      </div>

      {rep !== 'abstract' && pictureOn && (
        <div className="rounded-2xl border border-slate-200 bg-white p-3">
          <WordPicture story={story} order={order} representation={rep} hot={hot} revealed={revealed} />
        </div>
      )}

      {level >= 6 && (
        <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-3 sm:p-4" aria-label="Your story">
          {frames.map((f) => {
            const filled = prog.blanks.includes(f.role)
            return (
              <p key={f.role} className="font-brand-body text-xl font-semibold text-brand-ink sm:text-2xl">
                {f.before}
                <span className={`${/^[.,?!;:]/.test(f.after) ? 'ml-1' : 'mx-1'} inline-block min-w-12 rounded-lg border-2 px-2 text-center font-brand font-bold ${filled ? 'border-brand-purple bg-brand-purple-soft text-brand-purple' : 'border-dashed border-slate-300 text-slate-300'}`}>
                  {filled ? story.numbers[f.role] : '__'}
                </span>
                {f.after}
              </p>
            )
          })}
        </div>
      )}

      {childStep === 'see' && (
        <button type="button" ref={reg('read')} onClick={onRead} className={toolButtonMain}>
          I have read it
        </button>
      )}
      {(childStep === 'which_story' || (mode === 'show' && showCard)) && (
        <DecisionCard
          active={storyActive}
          onPick={onPickStory}
          showRule={mode !== 'alone' || guide.missed}
          refFor={(id) => reg(`pic:${sd.options.find((o) => o.id === id)?.picture}`)}
          renderPicture={(p) => <ModelIcon model={p} />}
        />
      )}
      {showChips && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Numbers">
            {chips.map((v) => (
              <button key={v} type="button" ref={reg(`chip:${v}`)} onClick={() => onChip(v)} className={`${toolButtonSide} min-w-14 text-xl`}>
                {v}
              </button>
            ))}
          </div>
          {level < 6 && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Sign">
              {(sign === '×' ? (['+', '-', '×'] as const) : sign === '÷' ? (['+', '-', '÷'] as const) : (['+', '-'] as const)).map((s) => (
                <button key={s} type="button" ref={reg(`sign:${s}`)} onClick={() => onSign(s)} className={`${toolButtonSide} min-w-14 text-2xl`} aria-label={s === '+' ? 'Plus' : s === '×' ? 'Times' : s === '÷' ? 'Divided by' : 'Minus'}>
                  {s === '+' ? '+' : s === '×' ? '×' : s === '÷' ? '÷' : '−'}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      {childStep === 'check' && (
        <AnswerChoices
          answer={story.answer}
          sum={answerSum(story)}
          wrong={wrong}
          onPick={onAnswer}
          refFor={(v) => reg(`ans:${v}`)}
        />
      )}
      {mode === 'show' && <ShowSteps walk={walk} onReplay={onShowMe} />}

      <ModeControls className="flex flex-wrap gap-2">
        {modes.includes('show') && mode !== 'show' && (
          <button type="button" onClick={onShowMe} className={toolButtonMain}>
            {MODE_LABELS.show}
          </button>
        )}
        {modes.includes('try') && (
          <button type="button" onClick={onTry} className={toolButtonSide}>
            {mode === 'try' ? 'Start again' : MODE_LABELS.try}
          </button>
        )}
        {modes.includes('alone') && (
          <button type="button" onClick={onAlone} className={toolButtonSide}>
            {mode === 'alone' ? 'Start again' : MODE_LABELS.alone}
          </button>
        )}
        {allowNew && (
          <button type="button" onClick={onNewStory} className={toolButtonQuiet}>
            New story
          </button>
        )}
      </ModeControls>
    </div>
  )
}
