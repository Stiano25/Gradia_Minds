import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ListNumbers, PencilSimple, WarningCircle } from '@phosphor-icons/react'
import { AnswerInput } from './AnswerInput'
import { StepBoxes } from './StepBoxes'
import { Dock } from './Dock'
import { MathText } from './MathText'
import { SignedMath } from './signedMath'
import { IDoScreens } from './IDoScreens'
import { RouteLine } from './RouteLine'
import { GlossLine, HearButton, plainInstruction } from './ReadAid'
import './tile.css'
import { prettyPowers as pp } from '@/pages/learner/player/prettyPowers'
import { useLessonPlayer } from '@/pages/learner/player/useLessonPlayer'
import type { Feedback, Fix } from '@/pages/learner/player/useLessonPlayer'
import { isHelping, setHelping, startSession } from '@/pages/learner/player/readLog'
import type { PlayerIndexEntry, PlayerNode } from '@/pages/learner/player/types'
import { startAnswerQueue } from '@/pages/learner/player/answerQueue'
import { startCheckinQueue } from '@/pages/learner/player/checkinQueue'

interface Props {
  node: PlayerNode
  index: PlayerIndexEntry[]
  /** How long the lesson file took to load (ms). Slow loads make the review log ignore timings. */
  loadMs?: number | null
}

const primary =
  'h-12 w-full rounded-xl bg-[#05BE55] px-4 font-heading text-base font-bold text-white shadow-[0_4px_0_#038A43] active:translate-y-[3px] active:shadow-[0_1px_0_#038A43]'
const secondary =
  'h-12 w-full rounded-xl border-2 border-[#05BE55] bg-white px-4 font-heading text-base font-bold text-[#038A43] flex items-center justify-center'

const BAND_LABEL = { easy: 'Easy', standard: 'Standard', exam: 'Exam-style' } as const

function FeedbackBox({ f }: { f: Feedback | null }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (f) ref.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  }, [f])
  if (!f) return null
  if (f.kind === 'wrong' && f.lead) {
    const L = f.lead
    const ink = { textAlign: 'center' as const, transform: 'none', color: '#14111F' }
    return (
      <div ref={ref} role="status" style={{ scrollMarginBottom: 'calc(var(--dock-h, 0px) + 12px)' }} className="mt-1 text-center">
        <svg width="46" height="36" viewBox="0 0 46 36" aria-hidden="true" className="mx-auto block">
          <g className="tl-annog">
            <path d="M23 34 C 23 26, 23 16, 23 6" />
            <path d="M14 14 L23 5 L32 14" />
          </g>
        </svg>
        {L.saw && (
          <p className="tl-note" style={{ ...ink, fontSize: '1.7rem', transform: 'rotate(-0.8deg)' }}>
            <MathText text={L.saw} />
          </p>
        )}
        {L.stepNo !== null && (
          <div className="my-1 flex justify-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#14111F] bg-[#FFC81E] px-3 py-1 font-heading text-sm font-extrabold text-[#14111F]">
              <ListNumbers size={18} weight="bold" aria-hidden />
              Step {L.stepNo}
            </span>
          </div>
        )}
        <p className="tl-note" style={{ ...ink, fontSize: '1.7rem' }}><MathText text={L.nudge} /></p>
        <p className="tl-note mt-1 flex items-center justify-center gap-1.5" style={{ ...ink, fontSize: '1.7rem' }}>
          <PencilSimple size={24} weight="bold" aria-hidden />
          Have another go
        </p>
      </div>
    )
  }
  const tone =
    f.kind === 'correct'
      ? 'bg-[#E7F9EE] border-[#05BE55]'
      : f.kind === 'nudge'
        ? 'bg-[#FFF8E1] border-[#FFC81E]'
        : 'bg-[#FFF8E1] border-[#FFC81E]'
  return (
    <div ref={ref} role="status" style={{ scrollMarginBottom: 'calc(var(--dock-h, 0px) + 12px)' }}
      className={`tl-bodytext mt-3 rounded-xl border-l-4 p-3 text-[#14111F] ${f.kind === 'correct' ? '' : 'tl-onyellow'} ${tone}`}>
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

/** "Let's fix it": the lesson steps one at a time in handwriting, the slipped step highlighted, the answer only on the last screen. */
function FixWalk({ fix }: { fix: Fix }) {
  const total = fix.steps.length
  const shown = Math.min(fix.idx, total)
  const done = fix.idx > total
  const endRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  }, [fix.idx])
  return (
    <div className="mt-2">
      <GlossLine text="Let's fix it step by step" />
      <ol className="mt-3 space-y-3">
        {fix.steps.slice(0, shown).map((st, i) => {
          const slip = i === fix.slipIdx
          return (
            <li
              key={st.id}
              className={`rounded-xl p-3 ${slip ? 'tl-onyellow border-2 border-[#FFC81E] bg-[#FFF4CF] ring-2 ring-[#FFC81E]' : 'border border-gray-200 bg-white'}`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#14111F] bg-[#FFC81E] px-3 py-1 font-heading text-sm font-extrabold text-[#14111F]">
                  <ListNumbers size={18} weight="bold" aria-hidden />
                  Step {i + 1}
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
                  <WarningCircle size={26} weight="fill" aria-hidden className="mt-1 shrink-0 text-[#14111F]" />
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
        <div role="status" className="mt-4 rounded-xl border-l-4 border-[#05BE55] bg-[#E7F9EE] p-4 text-center">
          <p className="tl-label">The answer</p>
          <p className="mt-1 font-accent text-4xl font-extrabold text-[#14111F]"><MathText text={fix.answer} /></p>
        </div>
      )}
      <div ref={endRef} style={{ scrollMarginBottom: 'calc(var(--dock-h, 0px) + 12px)' }} />
    </div>
  )
}

export function LessonPlayer({ node, index, loadMs = null }: Props) {
  const p = useLessonPlayer(node, index)
  const topRef = useRef<HTMLDivElement>(null)
  // Reading-first pilot: lessons with lure screens show the helper note and log per screen (browser only).
  const pilot = !!node.iDoScreens?.some((sc) => sc.lure || sc.twinOf)
  const [helping, setHelpingState] = useState(isHelping)
  const sessionStarted = useRef(false)
  useEffect(() => {
    if (sessionStarted.current) return
    sessionStarted.current = true
    startSession(node.nodeId, loadMs)
  }, [node.nodeId, loadMs])
  useEffect(() => {
    const stopAnswers = startAnswerQueue()
    const stopCheckins = startCheckinQueue()
    return () => {
      stopAnswers()
      stopCheckins()
    }
  }, [])
  const [dockEl, setDockEl] = useState<HTMLDivElement | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!dockEl || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => rootRef.current?.style.setProperty('--dock-h', `${dockEl.offsetHeight}px`))
    ro.observe(dockEl)
    return () => ro.disconnect()
  }, [dockEl])
  useEffect(() => {
    topRef.current?.scrollIntoView?.({ block: 'start' })
  }, [p.phase, p.round?.idx])

  const prereqEntry = (id: string | null) => (id ? index.find((e) => e.nodeId === id) : undefined)
  const failedSteps = p.round?.failedSteps ?? []
  const showSteps = p.phase !== 'intro' && !(p.phase === 'iDo' && node.iDoScreens)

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
  const idoLines = node.iDo.lines.slice(0, p.iDoShown)
  // Route line: one stop per I do screen, then You do, We do and the rounds.
  const nScreens = node.iDoScreens?.length ?? 0
  const routeStops = nScreens ? nScreens + 3 : 6
  const routeAt = nScreens
    ? p.phase === 'intro' ? 0
      : p.phase === 'iDo' ? p.iDoShown - 1
      : p.phase === 'hardestLine' || p.phase === 'youDo' ? nScreens
      : p.phase === 'confirm' || p.phase === 'weDo' || p.phase === 'practice' ? nScreens + 1
      : nScreens + 2
    : Math.round((p.progress / 100) * (routeStops - 1))
  // Review-only step jump: dev builds, I do screens only. Learners never get clickable stops.
  const canJump = import.meta.env.DEV && p.phase === 'iDo' && nScreens > 0
  const jumped = useRef(false)
  useEffect(() => {
    if (canJump && !jumped.current && typeof location !== 'undefined' && location.hash === '#end') {
      jumped.current = true
      p.jumpIDo(nScreens)
    }
  }, [canJump, nScreens, p])
  const mistakeVisible = node.iDo.mistake && p.iDoShown > node.iDo.lines.length

  // Counter lessons work with signed numbers, so their corrections set those in the maths pill too.
  const signedMath = !!node.iDoScreens?.some((sc) => sc.counters)

  return (
    <SignedMath.Provider value={signedMath}>
    <div
      ref={rootRef}
      className="tl-root fixed inset-0 z-[110] overflow-y-auto bg-[#F2F1F6]"
      style={{ backgroundImage: 'radial-gradient(circle at 0% 0%, #E7F9EE 0, transparent 40%), radial-gradient(circle at 100% 100%, #FFF4CF 0, transparent 38%)', backgroundAttachment: 'fixed' }}
    >
    <div ref={topRef} className="mx-auto flex min-h-full w-full max-w-xl flex-col px-4 pt-4 font-sans text-[#14111F] md:min-h-0 md:pb-10">
    <div className="flex-1 pb-3">
      <div className="flex items-center justify-between gap-3">
        <Link to="/learner/player" className="flex min-h-[44px] items-center text-sm text-[#14111F]">
          {'\u2715'} Exit
        </Link>
        <span className="text-xs text-gray-500">{node.nodeId}</span>
      </div>
      <RouteLine
        stops={routeStops}
        at={Math.min(routeAt, routeStops - 1)}
        label="Lesson progress"
        onJump={canJump ? (k) => p.jumpIDo(Math.min(k + 1, nScreens)) : undefined}
      />

      {showSteps && (
        <div className="mb-4">
          <StepBoxes steps={node.steps} active={p.activeStep} failed={failedSteps} />
        </div>
      )}

      {p.phase === 'intro' && (
        <section>
          <h1 className="text-2xl font-semibold">{pp(node.title)}</h1>
          <p className="mt-3 text-base">
            In this lesson: {pp(node.steps.map((st) => st.label.replace(/[.\s]+$/, '').replace(/^./, (c) => c.toLowerCase())).join(', then '))}.
          </p>
          <h2 className="mb-2 mt-5 text-sm font-semibold uppercase tracking-wide text-[#038A43]">The steps</h2>
          <StepBoxes steps={node.steps} />
          {pilot && (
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
          <Dock el={dockEl}>
            <button type="button" className={primary} onClick={p.begin}>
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
          dockEl={dockEl}
          onNext={p.nextIDo}
          onBack={p.prevIDo}
          onAnswer={p.recordIDoAnswer}
        />
      )}

      {p.phase === 'iDo' && !node.iDoScreens && (
        <section
          onClick={(e) => {
            if (p.auto && p.iDoShown < p.iDoTotal && !(e.target as HTMLElement).closest('button')) p.showAllIDo()
          }}
        >
          <h2 className="text-xl font-semibold">{pp(node.iDo.heading)}</h2>
          <ul className="mt-3 space-y-2">
            {idoLines.map((l, i) => (
              <li
                key={i}
                className={
                  l.kind === 'say'
                    ? 'text-base'
                    : l.kind === 'work'
                      ? 'rounded-lg bg-gray-100 p-2 font-mono text-base'
                      : 'rounded-lg bg-[#E7F9EE] p-2 text-lg font-semibold text-[#038A43]'
                }
              >
                {pp(l.text)}
              </li>
            ))}
          </ul>
          {mistakeVisible && node.iDo.mistake && (
            <div className="mt-4 rounded-xl border-l-4 border-[#FFC81E] bg-[#FFF8E1] p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#14111F]">A common mistake</p>
              <p className="mt-1 text-lg line-through decoration-2">{pp(node.iDo.mistake.wrong)}</p>
              <p className="mt-1 text-sm">{pp(node.iDo.mistake.note)}</p>
            </div>
          )}
          <Dock el={dockEl}>
            <button type="button" className={primary} onClick={p.nextIDo}>
              {p.iDoShown >= p.iDoTotal ? 'Your turn' : 'Next'}
            </button>
            {p.iDoShown < p.iDoTotal && (
              <button
                type="button"
                className="flex h-11 w-full items-center justify-center text-sm text-[#038A43] underline"
                onClick={p.showAllIDo}
              >
                {p.auto ? 'Skip' : 'Show all'}
              </button>
            )}
            {p.iDoShown >= p.iDoTotal && (
              <button
                type="button"
                className="flex h-11 w-full items-center justify-center text-sm text-[#038A43] underline"
                onClick={p.replayIDo}
              >
                Replay
              </button>
            )}
          </Dock>
        </section>
      )}

      {p.phase === 'hardestLine' && (
        <section>
          <h2 className="text-xl font-semibold">Tap the step that was hardest to follow.</h2>
          <ol className="mt-3 space-y-2">
            {node.steps.map((st, i) => (
              <li key={st.id}>
                <button
                  type="button"
                  className="flex min-h-[44px] w-full items-center rounded-xl border border-gray-200 bg-white px-4 py-3 text-left text-base font-semibold text-[#14111F] active:bg-[#E7F9EE]"
                  onClick={() => p.tapHardestLine(st.id)}
                >
                  Step {i + 1}: {pp(st.label)}
                </button>
              </li>
            ))}
            <li>
              <button
                type="button"
                className="flex min-h-[44px] w-full items-center rounded-xl border border-gray-200 bg-white px-4 py-3 text-left text-base font-semibold text-[#14111F] active:bg-[#E7F9EE]"
                onClick={() => p.tapHardestLine(null)}
              >
                All clear
              </button>
            </li>
          </ol>
        </section>
      )}

      {p.phase === 'youDo' && !p.confidencePending && (
        <section>
          <div className="tl-instrrow">
            <GlossLine text={node.youDoCheck.instruction ?? 'Work it out and type your answer.'} />
            <HearButton text={plainInstruction(node.youDoCheck.instruction ?? 'Work it out and type your answer.')} label="Hear the top line" />
          </div>
          <p className="mb-3 mt-2 font-accent text-2xl font-extrabold">{pp(node.youDoCheck.prompt)}</p>
          <AnswerInput
            value={p.input}
            onChange={p.setInput}
            onSubmit={p.submit}
            keys={node.keys}
            form={node.youDoCheck.form}
            disabled={p.locked}
            prompt={node.youDoCheck.prompt}
            feedback={<FeedbackBox f={p.feedback} />}
            collapse={collapseKeys}
            onRetry={() => p.setInput(p.input)}
            dockEl={dockEl}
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
        <section>
          <h2 className="text-xl font-semibold">How sure are you?</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className="min-h-[44px] rounded-xl border-2 border-[#E2E0EC] bg-white px-4 py-2 font-heading text-base font-bold text-[#14111F] active:bg-[#E7F9EE]"
              onClick={() => p.submitConfidence(1)}
            >
              {'\u2605'} Not sure
            </button>
            <button
              type="button"
              className="min-h-[44px] rounded-xl border-2 border-[#E2E0EC] bg-white px-4 py-2 font-heading text-base font-bold text-[#14111F] active:bg-[#E7F9EE]"
              onClick={() => p.submitConfidence(2)}
            >
              {'\u2605\u2605'} Quite sure
            </button>
            <button
              type="button"
              className="min-h-[44px] rounded-xl border-2 border-[#E2E0EC] bg-white px-4 py-2 font-heading text-base font-bold text-[#14111F] active:bg-[#E7F9EE]"
              onClick={() => p.submitConfidence(3)}
            >
              {'\u2605\u2605\u2605'} Very sure
            </button>
          </div>
        </section>
      )}

      {p.phase === 'confirm' && (
        <section>
          <h2 className="text-xl font-semibold">
            {p.confirmVia === 'weDo' ? 'Good work. Now try some on your own.' : 'Correct. Straight to the rounds.'}
          </h2>
          <Dock el={dockEl}>
            <button type="button" className={primary} onClick={p.continueFromConfirm}>
              Continue
            </button>
          </Dock>
        </section>
      )}

      {(p.phase === 'weDo' || p.phase === 'practice') && weItem && (
        <section>
          <div className="tl-instrrow">
            <GlossLine text={('instruction' in weItem && weItem.instruction) || 'Work it out. Type your answer.'} />
            <HearButton text={plainInstruction(('instruction' in weItem && weItem.instruction) || 'Work it out. Type your answer.')} label="Hear the top line" />
          </div>
          <p className="mb-3 mt-2 font-accent text-2xl font-extrabold">{pp(weItem.prompt)}</p>
          {weItem.answer === null ? (
            <Dock el={dockEl}>
              <button type="button" className={primary} onClick={p.next}>
                Next
              </button>
            </Dock>
          ) : (
            <>
              {p.weFix ? (
                <FixWalk fix={p.weFix} />
              ) : (
              <AnswerInput
                value={p.input}
                onChange={p.setInput}
                onSubmit={p.submit}
                keys={node.keys}
                disabled={p.locked}
                prompt={weItem.prompt}
                feedback={<FeedbackBox f={p.feedback} />}
                collapse={collapseKeys}
                onRetry={() => p.setInput(p.input)}
                dockEl={dockEl}
              />
              )}
              {p.locked && p.weFix && p.weFix.idx <= p.weFix.steps.length && (
                <Dock el={dockEl}>
                  <button type="button" className={primary} onClick={p.fixNext}>
                    Next
                  </button>
                </Dock>
              )}
              {p.locked && !(p.weFix && p.weFix.idx <= p.weFix.steps.length) && (
                <Dock el={dockEl}>
                  <button type="button" className={primary} onClick={p.next}>
                    {p.phase === 'practice'
                      ? p.practiceIdx + 1 >= weTotal
                        ? 'Back to the question'
                        : 'Next'
                      : p.weIdx + 1 >= weTotal
                        ? 'Start practice'
                        : 'Next'}
                  </button>
                </Dock>
              )}
            </>
          )}
        </section>
      )}

      {p.phase === 'round' && p.round && curQ && qNode && (
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-[#038A43]">
            Question {p.round.idx + 1} of {p.roundSize}
          </h2>
          <p className="mb-3 mt-1 whitespace-pre-line text-lg">{pp(curQ.prompt)}</p>
          {fixing ? (
            <FixWalk fix={p.fix as Fix} />
          ) : (
            <AnswerInput
              key={curQ.id}
              value={p.input}
              onChange={p.setInput}
              onSubmit={p.submit}
              keys={curKeys}
              form={curQ.form}
              disabled={p.locked}
              prompt={curQ.prompt}
              feedback={<FeedbackBox f={p.feedback} />}
              collapse={collapseKeys}
              onRetry={() => p.setInput(p.input)}
              dockEl={dockEl}
            />
          )}
          {p.locked && fixing && !fixDone && (
            <Dock el={dockEl}>
              <button type="button" className={primary} onClick={p.fixNext}>
                Next
              </button>
            </Dock>
          )}
          {p.locked && !(fixing && !fixDone) && (
            <Dock el={dockEl}>
              <button type="button" className={primary} onClick={p.next}>
                {p.round.idx + 1 >= p.roundSize ? 'See results' : 'Next'}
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
        <section className="rounded-xl border-l-4 border-[#FFC81E] bg-[#FFF8E1] p-4">
          <h2 className="text-xl font-semibold">Let us go back a step</h2>
          {p.prereqId ? (
            (() => {
              const title = friendly(
                prereqEntry(p.prereqId)?.title ?? (p.prereqId === node.prereqNodeId ? node.prereqTitle : null),
                null
              )
              return prereqEntry(p.prereqId) ? (
                <p className="mt-2">
                  This one builds on <strong>{pp(title ?? '')}</strong>. A quick look there will help.
                </p>
              ) : (
                <p className="mt-2">
                  <strong>{pp(title!.replace(/^./, (c) => c.toUpperCase()))}</strong> is coming soon. Keep practising here for now.
                </p>
              )
            })()
          ) : (
            <p className="mt-2">Take a short break from this one and try again later.</p>
          )}
          <Dock el={dockEl}>
            {p.prereqId && prereqEntry(p.prereqId) && (
              <Link to={`/learner/player/${p.prereqId}`} className={primary + ' flex items-center justify-center'}>
                Open that lesson
              </Link>
            )}
            <button type="button" className={secondary} onClick={p.continueAfterStepDown}>
              Keep practising here
            </button>
          </Dock>
        </section>
      )}

      {p.phase === 'summary' && (
        <section>
          <h2 className="text-2xl font-semibold">
            {p.round ? p.round.score : 0} out of {p.round ? p.round.total : p.roundSize}
          </h2>
          {p.round && (
            <p className="mt-2 text-base">
              Highest level reached: <strong>{BAND_LABEL[p.round.maxBand]}</strong>
            </p>
          )}
          <ol className="mt-4 flex flex-wrap gap-2" aria-label="Steps this round">
            {node.steps.map((st, i) => {
              const n = p.round?.missCounts[st.id] ?? 0
              return (
                <li
                  key={st.id}
                  aria-label={`Step ${i + 1}: ${pp(st.label)}, ${n === 0 ? 'got it' : 'one to practise'}`}
                  className={`flex h-8 min-w-[32px] items-center justify-center rounded-full border px-3 text-sm font-semibold ${
                    n === 0 ? 'border-[#05BE55] bg-[#E7F9EE] text-[#038A43]' : 'border-[#FFC81E] bg-[#FFC81E] text-[#14111F]'
                  }`}
                >
                  {i + 1} {n === 0 ? '\u2713' : 'practise'}
                </li>
              )
            })}
          </ol>
          {failedSteps.length > 0 && (
            <div className="mt-3">
              <p className="text-base">Steps to practise:</p>
              <ul className="mt-2 list-disc pl-5">
                {failedSteps.map((id) => {
                  const i = node.steps.findIndex((x) => x.id === id)
                  return <li key={id}>{i >= 0 ? `Step ${i + 1}: ${pp(node.steps[i].label)}` : id}</li>
                })}
              </ul>
            </div>
          )}
          {p.visitRoundCount === 1 && !p.roundCheckinAsked && (
            <div className="mt-4">
              <h3 className="text-base font-semibold">How was this round?</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {(['too_easy', 'just_right', 'too_hard'] as const).map((rating) => (
                  <button
                    key={rating}
                    type="button"
                    className="min-h-[44px] rounded-xl border-2 border-[#E2E0EC] bg-white px-4 py-2 font-heading text-base font-bold text-[#14111F] active:bg-[#E7F9EE]"
                    onClick={() => p.submitRoundCheckin(rating)}
                  >
                    {rating === 'too_easy' ? 'Too easy' : rating === 'just_right' ? 'Just right' : 'Too hard'}
                  </button>
                ))}
              </div>
            </div>
          )}
          <Dock el={dockEl}>
            {!(p.visitRoundCount === 1 && !p.roundCheckinAsked) && (
              <button type="button" className={primary} onClick={p.another}>
                Another round
              </button>
            )}
            <Link to="/learner/player" className={secondary}>
              Back
            </Link>
          </Dock>
        </section>
      )}
    </div>
    <div
      ref={setDockEl}
      className={`sticky bottom-0 -mx-4 flex flex-col gap-2 px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+12px)] empty:hidden md:static md:mx-0 md:mt-2 md:border-0 md:bg-transparent md:p-0 ${p.phase === 'iDo' && node.iDoScreens ? 'bg-transparent' : 'border-t border-gray-200 bg-white'}`}
    />
    </div>
    </div>
    </SignedMath.Provider>
  )
}
