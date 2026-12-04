import { useEffect, useRef, useState } from 'react'
import { useAutoFit } from '@/components/learner/lessonplayer/useAutoFit'
import type { ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BookOpen, CircleHelp, PenLine, Play, Shuffle, X } from 'lucide-react'
import { BigWinStage, LockedRow, PlanCard, RoundDoneStage, UnlockRow, type WinKind } from '@/components/learner/celebrations/Celebrations'
import { AnswerInput } from '@/components/learner/lessonplayer/AnswerInput'
import { GlossLine } from '@/components/learner/lessonplayer/ReadAid'
import { FeedbackBox, SummaryView } from '@/components/learner/lessonplayer/LessonPlayer'
import { IDoScreens, Rule } from '@/components/learner/lessonplayer/IDoScreens'
import { InlineYes, answerStatus } from '@/components/learner/lessonplayer/FeedbackSheet'
import { NoteLayer } from '@/components/learner/lessonplayer/Notes'
import type { NoteSpec } from '@/components/learner/lessonplayer/Notes'
import { QuestionPaper } from '@/components/learner/lessonplayer/QuestionPaper'
import { RouteLine } from '@/components/learner/lessonplayer/RouteLine'
import { StepBoxes } from '@/components/learner/lessonplayer/StepBoxes'
import { Eq } from '@/components/learner/lessonplayer/TileParts'
import { Hand } from '@/components/learner/lessonplayer/handwritten'
import { ModalityPromptSheet } from '@/components/learner/ModalityPreferencePrompt'
import { prettyPowers as pp } from '@/pages/learner/player/prettyPowers'
import type { Feedback } from '@/pages/learner/player/useLessonPlayer'
import type { IDoScreen, KeyName, PlayerStep, ScreenPart } from '@/pages/learner/player/types'
import type { LearnerModality } from '@/types'
import '@/components/learner/lessonplayer/tile.css'
import '@/components/learner/lessonplayer/player.css'

/**
 * Dev-only. Renders one lesson-player state with fake data, no store reads that need a login and no API calls,
 * so the screens that normally need an answer can be looked at. Use ?s=<state>&w=<width in px>.
 * Registered in App.tsx only when import.meta.env.DEV is true.
 */

const STATES = ['right', 'right3', 'streak5', 'streak10', 'close', 'close-round', 'close-whole', 'check-right', 'check-wrong', 'wrong-lead', 'wrong-plain', 'answer-typed', 'long', 'choices', 'round', 'summary', 'summary-ask', 'notes', 'show', 'intro', 'popup', 'round-strong', 'round-mixed', 'round-tough', 'round-ask', 'win-lesson', 'win-level', 'win-mastered', 'win-badge', 'win-nonext', 'lock-locked', 'lock-unlock', 'lock-plan'] as const

const noop = () => {}
const ALL_KEYS: KeyName[] = ['minus', 'plus', 'dot', 'fraction', 'caret', 'times10', 'recurring']

const STEPS: PlayerStep[] = [
  { id: 'a', label: 'Write the power as repeated times.', prereq: null },
  { id: 'b', label: 'Multiply the twos one at a time.', prereq: null },
  { id: 'c', label: 'Write the answer.', prereq: null },
]

const PROMPT = 'What is 2^3 ?'

/** The page the player draws on: same root, header, progress and dock as the real player. */
function Frame({ at = 5, active = null, failed = [], width, streak = 0, children }: { at?: number; active?: string | null; failed?: string[]; width?: number; streak?: number; children: (dockEl: HTMLDivElement | null) => ReactNode }) {
  const [dockEl, setDockEl] = useState<HTMLDivElement | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const topRef = useRef<HTMLDivElement>(null)
  useAutoFit(rootRef, topRef)
  return (
    <div ref={rootRef} className="tl-root fixed inset-0 z-[110] overflow-y-auto bg-white" style={{ boxShadow: 'inset 0 6px 0 #05BE55' }}>
      <div ref={topRef} className="mx-auto flex min-h-full w-full max-w-xl flex-col px-4 pt-5 font-sans text-[#14111F] md:min-h-0 md:pb-10" style={width ? { maxWidth: width } : undefined}>
        <div className="flex-1 pb-3">
          <div className="flex items-center justify-between gap-3">
            <Link to="/learner/player" className="tl-exit" aria-label="Exit lesson" title="Exit">
              <X size={30} strokeWidth={3.6} aria-hidden="true" />
            </Link>
            <span className="tl-nodeid">POW-9.04</span>
          </div>
          <RouteLine at={at} label="Lesson progress" streak={streak} />
          <div className="tl-stepswrap mb-4">
            <StepBoxes steps={STEPS} active={active} failed={failed} />
          </div>
          {children(dockEl)}
        </div>
        <div ref={setDockEl} className="tl-dockbar solid sticky bottom-0 -mx-4 flex flex-col gap-2 bg-white px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+12px)] empty:hidden md:static md:mx-0 md:mt-2 md:border-0 md:bg-transparent md:p-0" />
      </div>
    </div>
  )
}

function Round({ feedback, streak = 0, value = '8', prompt = PROMPT, slip, disabled = false, collapse = false, hideKeys = false, extra = false, nextLabel = 'Next', width }: {
  feedback: Feedback
  streak?: number
  value?: string
  prompt?: string
  slip?: { start: number; end: number }
  disabled?: boolean
  collapse?: boolean
  hideKeys?: boolean
  extra?: boolean
  nextLabel?: string
  width?: number
}) {
  return (
    <Frame at={9} active="b" failed={feedback.kind === 'correct' ? [] : ['b']} width={width} streak={streak}>
      {(dockEl) => (
        <section>
          <QuestionPaper icon={CircleHelp} tagText="Question 2 of 5" prompt={prompt} />
          <AnswerInput
            value={value}
            onChange={noop}
            onSubmit={noop}
            keys={ALL_KEYS}
            disabled={disabled}
            prompt={prompt}
            feedback={
              <FeedbackBox
                f={feedback}
                cta={{ label: nextLabel, onClick: noop, extra: extra ? { label: 'Practise this step', onClick: noop } : undefined }}
              />
            }
            collapse={collapse}
            hideKeys={hideKeys}
            onRetry={noop}
            dockEl={dockEl}
            status={answerStatus(feedback)}
            slip={slip}
          />
        </section>
      )}
    </Frame>
  )
}

const CHECK_SCREEN: IDoScreen = {
  id: 'preview-check',
  instruction: 'Which one is the power 2^3 ?',
  check: {
    question: 'Which one means 2 × 2 × 2 ?',
    choices: [
      { t: '2 + 2 + 2', why: 'That adds. A power multiplies.' },
      { t: '2^3', ok: true, why: '2^3 means three 2s multiplied: 2 × 2 × 2 = 8.' },
      { t: '3^2', why: 'That is two 3s. The base is 3.' },
      { t: '2 × 3', why: 'That is 6, not a power.' },
    ],
  },
}

/** The real quick check (I do check screen). `pick` is the choice tapped on load: 1 is right, 0 is wrong. */
function CheckState({ pick, width }: { pick: number; width?: number }) {
  useEffect(() => {
    const t = window.setTimeout(() => document.querySelectorAll<HTMLButtonElement>('.tl-chip')[pick]?.click(), 500)
    return () => window.clearTimeout(t)
  }, [pick])
  return (
    <Frame at={3} width={width}>
      {(dockEl) => <IDoScreens screen={CHECK_SCREEN} pos={3} total={5} dockEl={dockEl} onNext={noop} onBack={noop} />}
    </Frame>
  )
}

const SHOW_NOTES: NoteSpec[] = [
  { key: 'n1', text: 'this 3 says: three 2s', targets: ['pw'], side: 'above', tilt: -4, dist: 44 },
  { key: 'n2', text: 'the answer is 8', targets: ['ans'], side: 'above', tone: 'green', tilt: -3, dist: 44 },
]

/** A Show me stage built from the real parts: a power, a ring round the 2 and the 3, a marker on the 8, a handwritten rule with its underline, two notes with arrows. */
function NotesStage({ width }: { width?: number }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const rows: ScreenPart[][] = [
    [
      { t: '2', role: 'base', id: 'b2' },
      { t: '^3', role: 'index', id: 'pw' },
      { t: '=' },
      { t: '8', id: 'ans' },
    ],
  ]
  return (
    <Frame at={2} width={width}>
      {() => (
        <section>
          <div className="tl-instrrow tl-hd">
            <GlossLine text="Look at the power. The small number says how many twos." hideVerb />
          </div>
          <div ref={stageRef} className="tl-stage">
            <span className="tl-stage-tag" data-avoid>Screen 2</span>
            <Eq rows={rows} size="lg" hl={{ ans: 'y' }} rings={new Set(['b2', 'pw'])} />
            <Rule text={'3 twos: 2 × 2 × 2 = 8'} />
            <NoteLayer stageRef={stageRef} notes={SHOW_NOTES} />
          </div>
        </section>
      )}
    </Frame>
  )
}

const FAKE_SCREEN: IDoScreen = {
  id: 'preview',
  instruction: 'Tap the small number.',
  big: [
    [
      { t: '5', role: 'base', id: 'b' },
      { t: '^4', role: 'index', id: 'p' },
    ],
  ],
  highlights: [{ targets: ['p'] }],
  notes: [{ text: 'this small 4 means 4 fives: 5 × 5 × 5 × 5', targets: ['p'], side: 'above', tilt: -4, dist: 44 }],
  rule: { text: 'Power = how many times\nwe write the number' },
}

/** The real I do screen component (Show me) with an authored screen: notes, arrows, highlight and rule. */
function ShowState({ width }: { width?: number }) {
  return (
    <Frame at={2} width={width}>
      {(dockEl) => <IDoScreens screen={FAKE_SCREEN} pos={2} total={5} dockEl={dockEl} onNext={noop} onBack={noop} />}
    </Frame>
  )
}

function Choices({ width }: { width?: number }) {
  return (
    <Frame at={3} width={width}>
      {() => (
        <section>
          <div className="tl-stage tl-stage-plain" style={{ gap: 18 }}>
            <span className="tl-stage-tag" data-avoid>Screen 3</span>
            <div className="tl-qrow">
              <p className="tl-eq xs" style={{ textAlign: 'center' }}>{pp('Which one is 2^3 ?')}</p>
            </div>
            <p className="tl-line">All four tiles: normal, normal, right, wrong.</p>
            <div className="tl-chips" role="group" aria-label="Choices">
              <button type="button" className="tl-chip">{pp('6')}</button>
              <button type="button" className="tl-chip">{pp('9')}</button>
              <button type="button" className="tl-chip picked" disabled>{pp('8')}</button>
              <button type="button" className="tl-chip wrong">{pp('5')}</button>
            </div>
            <InlineYes praise="Nice thinking.">
              <Hand text={pp('2 × 2 × 2 = 8, three twos')} />
            </InlineYes>
            <div role="status" className="tl-note sun panel">
              {pp('That is 2 + 2 + 2 = 6. A power multiplies.')}
              <span className="tl-kind">A mistake shows us what to practise.</span>
            </div>
            <p className="tl-line">Longer tiles:</p>
            <div className="tl-chips" role="group" aria-label="Long choices">
              <button type="button" className="tl-chip small">2 × 2 × 2</button>
              <button type="button" className="tl-chip small picked" disabled>2 + 2 + 2</button>
              <button type="button" className="tl-chip small wrong">2 × 3 = 6</button>
              <button type="button" className="tl-chip small">3 × 3 = 9</button>
            </div>
          </div>
        </section>
      )}
    </Frame>
  )
}

function AnswerTyped({ width }: { width?: number }) {
  return (
    <Frame at={6} active="b" width={width}>
      {(dockEl) => (
        <section>
          <QuestionPaper icon={PenLine} instruction="Work it out. Type your answer." prompt={'A farmer plants 3 rows of 4 maize seeds. How many seeds is that? Write 12 as 2^2 x 3 too.'} />
          <AnswerInput value="12" onChange={noop} onSubmit={noop} keys={ALL_KEYS} prompt="3 rows of 4 seeds, x" onRetry={noop} dockEl={dockEl} />
        </section>
      )}
    </Frame>
  )
}

function LongTyped({ width }: { width?: number }) {
  return (
    <Frame at={6} active="b" width={width}>
      {(dockEl) => (
        <section>
          <QuestionPaper icon={PenLine} instruction="Work it out. Type your answer." prompt={'A farmer plants 3 rows of 4 maize seeds in the morning and 5 rows of 6 maize seeds in the afternoon, then shares all the seeds equally between 2 neighbours. How many seeds does each neighbour get, and can you write the total as a product of prime powers too?'} />
          <AnswerInput value="12" onChange={noop} onSubmit={noop} keys={ALL_KEYS} prompt="seeds" onRetry={noop} dockEl={dockEl} />
        </section>
      )}
    </Frame>
  )
}

function RoundState({ width }: { width?: number }) {
  return (
    <Frame at={8} active="c" failed={['a']} width={width}>
      {(dockEl) => (
        <section>
          <QuestionPaper icon={CircleHelp} tagText="Question 3 of 5" prompt={'Wanjiru buys 3 mangoes at KSh 25 each and pays with KSh 100. How much change does she get?'} />
          <AnswerInput value="" onChange={noop} onSubmit={noop} keys={ALL_KEYS} form="money" prompt="" onRetry={noop} dockEl={dockEl} />
        </section>
      )}
    </Frame>
  )
}

function SummaryState({ ask, width }: { ask: boolean; width?: number }) {
  return (
    <Frame at={12} width={width}>
      {() => (
        <SummaryView
          score={3}
          total={5}
          maxBand="standard"
          steps={STEPS}
          missCounts={{ b: 1 }}
          failedSteps={['b']}
          askCheckin={ask}
          onRate={noop}
          onAnother={noop}
        />
      )}
    </Frame>
  )
}


/** Round done (Score in a star) over the dimmed lesson. */
function RoundDoneState({ score, ask = false, width }: { score: number; ask?: boolean; width?: number }) {
  return (
    <Frame at={12} width={width}>
      {() => (
        <RoundDoneStage score={score} total={5} practiseStepNo={score === 3 ? 2 : null} askCheckin={ask} onRate={noop} onPrimary={noop} onShowAgain={noop} onBack={noop} />
      )}
    </Frame>
  )
}

/** A big win (Earned, then next) over the dimmed lesson. */
function WinState({ kind, detail, withNext = true, width }: { kind: WinKind; detail?: string; withNext?: boolean; width?: number }) {
  return (
    <Frame at={12} width={width}>
      {() => (
        <BigWinStage
          kind={kind}
          detail={detail}
          next={withNext ? { title: 'Powers of 10', meta: 'Grade 9 · 3 steps' } : null}
          onPrimary={noop}
          secondaryLabel={kind === 'badge' ? 'Keep going' : undefined}
          onSecondary={noop}
        />
      )}
    </Frame>
  )
}

/** The locked row, the unlock celebration and the plan card, on a plain page. */
function LockState({ which }: { which: 'locked' | 'unlock' | 'plan' }) {
  const lesson = (
    <div className="cel-row" style={{ marginTop: 14 }}>
      <i className="cel-ri"><BookOpen size={24} strokeWidth={2.2} aria-hidden="true" /></i>
      <div><b>Rounding whole numbers</b><small>Grade 9 · Step 2</small></div>
    </div>
  )
  const quick = { icon: <Shuffle size={22} strokeWidth={2.2} aria-hidden="true" />, round: true, title: 'Quick round', sub: 'Opens after 1 lesson' }
  return (
    <div className="fixed inset-0 overflow-y-auto bg-[#F2F1F6]">
      <div className="mx-auto w-full max-w-xl px-4 pt-8 font-sans text-[#14111F]">
        {which === 'plan' ? (
          <PlanCard icon={<BookOpen size={24} strokeWidth={2.2} aria-hidden="true" />} title="Rounding whole numbers" sub="Grade 9 · Step 2" onAsk={noop} />
        ) : (
          <>
            {lesson}
            {which === 'locked' ? (
              <LockedRow {...quick} progress="0/1" />
            ) : (
              <UnlockRow {...quick} unlockedTitle="Quick round is open!" unlockedSub="5 quick questions to keep it fresh." onTry={noop} />
            )}
          </>
        )}
      </div>
    </div>
  )
}

/** The lesson opening (band, progress, step list, Start and Skip), same markup as the real intro. */
function IntroState() {
  const labels = ['Write the power as repeated times.', 'Multiply the twos one at a time, carefully.', 'Write the answer and check it.', 'Try one on your own.']
  return (
    <div className="tl-root fixed inset-0 z-[110] overflow-y-auto bg-white">
      <div className="mx-auto flex min-h-full w-full flex-col font-sans text-[#14111F]">
        <div className="flex flex-1 flex-col">
          <section className="tl-intro">
            <header className="tl-band">
              <span className="tl-sheet-bg tl-band-bg" aria-hidden="true">
                <span className="tl-sheet-glow" />
                <span className="tl-sheet-grain" />
              </span>
              <div className="tl-band-in">
                <Link to="/learner/player" className="tl-exit on-band" aria-label="Exit lesson" title="Exit">
                  <X size={30} strokeWidth={3.6} aria-hidden="true" />
                </Link>
                <div className="tl-band-text">
                  <span className="tl-band-kicker">POW-9.04</span>
                  <h1 className="tl-band-title">{pp('Powers: 2^3 and more')}</h1>
                </div>
              </div>
            </header>
            <div className="tl-open-wrap">
              <div className="tl-open">
                <RouteLine at={0} labels label="Lesson progress" />
                <h2 className="tl-open-h">In this lesson</h2>
                <ol className="tl-path" aria-label="Steps">
                  {labels.map((l, i) => (
                    <li key={l}>
                      <span className={`tl-pc c${i % 3}`} aria-hidden="true">{i + 1}</span>
                      <span className="tl-path-t">{pp(l.replace(/[.\s]+$/, ''))}</span>
                    </li>
                  ))}
                </ol>
                <div className="tl-open-actions">
                  <button type="button" className="tl-start" onClick={noop}>
                    <Play size={22} strokeWidth={2.6} fill="currentColor" aria-hidden="true" />
                    Start
                  </button>
                  <button type="button" className="tl-btn alt" onClick={noop}>Skip to practice</button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

function PopupState() {
  const [selected, setSelected] = useState<LearnerModality>('visual')
  return <ModalityPromptSheet selected={selected} saving={false} onSelect={setSelected} onContinue={noop} />
}

export function PlayerPreview() {
  const [params] = useSearchParams()
  const s = params.get('s') ?? ''
  const wNum = Number(params.get('w'))
  const width = wNum > 0 ? wNum : undefined

  const wrongLead: Feedback = {
    kind: 'wrong',
    text: '',
    wrote: '6',
    lead: { kind: 'mistake', saw: 'You added 2 + 2 + 2', stepNo: 2, nudge: 'A power multiplies. What is 2 × 2 × 2?' },
  }
  const wrongPlain: Feedback = {
    kind: 'wrong',
    text: 'Remember: 2^3 means 2 × 2 × 2, not 2 × 3.',
    wrote: '6',
    did: 'multiplied the base by the power',
  }
  const correct: Feedback = { kind: 'correct', text: '', answer: '8', why: "you multiplied 2 × 2 × 2, you didn't add" }

  switch (s) {
    case 'right':
      return <Round feedback={correct} streak={1} disabled hideKeys extra nextLabel="Next" width={width} />
    case 'right3':
      return <Round feedback={correct} streak={3} disabled hideKeys nextLabel="See results" width={width} />
    case 'streak5':
      return <Round feedback={correct} streak={5} disabled hideKeys width={width} />
    case 'streak10':
      return <Round feedback={correct} streak={10} disabled hideKeys width={width} />
    case 'close':
      return <Round feedback={{ kind: 'close', text: '', hint: 'Your number is right. Check the sign.', picture: 'sign', slip: { start: 0, end: 0 } }} prompt="What is (−2)^3 ?" value="8" slip={{ start: 0, end: 0 }} collapse width={width} />
    case 'close-round':
      return <Round feedback={{ kind: 'close', text: '', hint: 'Look at the next digit. Does it round up?', picture: 'rounding', slip: { start: 2, end: 3 } }} prompt="Round 3.46 to 1 decimal place" value="3.4" slip={{ start: 2, end: 3 }} collapse width={width} />
    case 'close-whole':
      return <Round feedback={{ kind: 'close', text: 'Your number is right. Check the sign.' }} prompt="What is (−2)^3 ?" value="8" collapse width={width} />
    case 'check-right':
      return <CheckState pick={1} width={width} />
    case 'check-wrong':
      return <CheckState pick={0} width={width} />
    case 'wrong-lead':
      return <Round feedback={wrongLead} value="6" collapse width={width} />
    case 'wrong-plain':
      return <Round feedback={wrongPlain} value="6" collapse width={width} />
    case 'long':
      return <LongTyped width={width} />
    case 'answer-typed':
      return <AnswerTyped width={width} />
    case 'choices':
      return <Choices width={width} />
    case 'round':
      return <RoundState width={width} />
    case 'summary':
      return <SummaryState ask={false} width={width} />
    case 'summary-ask':
      return <SummaryState ask width={width} />
    case 'notes':
      return <NotesStage width={width} />
    case 'show':
      return <ShowState width={width} />
    case 'intro':
      return <IntroState />
    case 'popup':
      return <PopupState />
    case 'round-strong':
      return <RoundDoneState score={5} width={width} />
    case 'round-mixed':
      return <RoundDoneState score={3} width={width} />
    case 'round-tough':
      return <RoundDoneState score={1} width={width} />
    case 'round-ask':
      return <RoundDoneState score={3} ask width={width} />
    case 'win-lesson':
      return <WinState kind="lesson" detail="multiply powers of the same number" width={width} />
    case 'win-level':
      return <WinState kind="level" detail="You're ready for harder questions on powers." width={width} />
    case 'win-mastered':
      return <WinState kind="mastered" detail="Powers of numbers" width={width} />
    case 'win-badge':
      return <WinState kind="badge" detail="Steady climber: 5 lessons finished." width={width} />
    case 'win-nonext':
      return <WinState kind="lesson" withNext={false} width={width} />
    case 'lock-locked':
      return <LockState which="locked" />
    case 'lock-unlock':
      return <LockState which="unlock" />
    case 'lock-plan':
      return <LockState which="plan" />
    default:
      return (
        <div style={{ padding: 24, fontFamily: 'sans-serif' }}>
          <h1>Player preview</h1>
          <p>Pick a state: ?s=&lt;state&gt;&amp;w=&lt;width&gt;</p>
          <ul>
            {STATES.map((n) => (
              <li key={n}>
                <a href={`?s=${n}`}>{n}</a>
              </li>
            ))}
          </ul>
        </div>
      )
  }
}
