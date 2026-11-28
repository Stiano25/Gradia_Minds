import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { AnswerInput } from './AnswerInput'
import { StepBoxes } from './StepBoxes'
import { useLessonPlayer } from '@/pages/learner/player/useLessonPlayer'
import type { Feedback } from '@/pages/learner/player/useLessonPlayer'
import type { PlayerIndexEntry, PlayerNode } from '@/pages/learner/player/types'

interface Props {
  node: PlayerNode
  index: PlayerIndexEntry[]
}

const primary =
  'h-12 w-full rounded-xl bg-[#05BE55] px-4 text-base font-semibold text-white active:bg-[#038A43]'
const secondary =
  'h-12 w-full rounded-xl border-2 border-[#05BE55] bg-white px-4 text-base font-semibold text-[#038A43] flex items-center justify-center'

function FeedbackBox({ f }: { f: Feedback | null }) {
  if (!f) return null
  const tone =
    f.kind === 'correct'
      ? 'bg-[#E7F9EE] border-[#05BE55]'
      : f.kind === 'nudge'
        ? 'bg-[#FFF8E1] border-[#FFC81E]'
        : 'bg-[#FFF8E1] border-[#FFC81E]'
  return (
    <p role="status" className={`mt-3 rounded-xl border-l-4 p-3 text-[#14111F] ${tone}`}>
      {f.text}
    </p>
  )
}

export function LessonPlayer({ node, index }: Props) {
  const p = useLessonPlayer(node)
  const topRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    topRef.current?.scrollIntoView?.({ block: 'start' })
  }, [p.phase, p.round?.idx])

  const prereqEntry = (id: string | null) => (id ? index.find((e) => e.nodeId === id) : undefined)
  const failedSteps = p.round?.failedSteps ?? []
  const showSteps = p.phase !== 'intro'

  const weItem = node.weDo[p.weIdx]
  const idoLines = node.iDo.lines.slice(0, p.iDoShown)
  const mistakeVisible = node.iDo.mistake && p.iDoShown > node.iDo.lines.length

  return (
    <div ref={topRef} className="mx-auto w-full max-w-xl px-4 pb-10 pt-4 font-sans text-[#14111F]">
      <div className="flex items-center justify-between gap-3">
        <Link to="/learner/player" className="flex min-h-[44px] items-center text-sm text-[#038A43] underline">
          Back
        </Link>
        <span className="text-xs text-gray-500">{node.nodeId}</span>
      </div>
      <div
        className="mb-4 h-2 w-full overflow-hidden rounded-full bg-gray-200"
        role="progressbar"
        aria-valuenow={Math.round(p.progress)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="h-full bg-[#05BE55] transition-all duration-300" style={{ width: `${p.progress}%` }} />
      </div>

      {showSteps && (
        <div className="mb-4">
          <StepBoxes steps={node.steps} active={p.activeStep} failed={failedSteps} />
        </div>
      )}

      {p.phase === 'intro' && (
        <section>
          <h1 className="text-2xl font-semibold">{node.title}</h1>
          <p className="mt-3 text-base">{node.why}</p>
          <h2 className="mb-2 mt-5 text-sm font-semibold uppercase tracking-wide text-[#038A43]">The steps</h2>
          <StepBoxes steps={node.steps} />
          <div className="mt-6 space-y-3">
            <button type="button" className={primary} onClick={p.begin}>
              Start
            </button>
            {p.checked && (
              <button type="button" className={secondary} onClick={p.skipToRounds}>
                Skip to practice
              </button>
            )}
          </div>
        </section>
      )}

      {p.phase === 'iDo' && (
        <section>
          <h2 className="text-xl font-semibold">{node.iDo.heading}</h2>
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
                {l.text}
              </li>
            ))}
          </ul>
          {mistakeVisible && node.iDo.mistake && (
            <div className="mt-4 rounded-xl border-l-4 border-[#FFC81E] bg-[#FFF8E1] p-3">
              <p className="text-lg line-through decoration-2">{node.iDo.mistake.wrong}</p>
              <p className="mt-1 text-sm">{node.iDo.mistake.note}</p>
            </div>
          )}
          <button type="button" className={`${primary} mt-5`} onClick={p.nextIDo}>
            {p.iDoShown >= p.iDoTotal ? 'Your turn' : 'Next'}
          </button>
        </section>
      )}

      {p.phase === 'youDo' && (
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-[#038A43]">You try</h2>
          <p className="mb-3 mt-1 text-lg">{node.youDoCheck.prompt}</p>
          <AnswerInput
            value={p.input}
            onChange={p.setInput}
            onSubmit={p.submit}
            keys={node.keys}
            form={node.youDoCheck.form}
            disabled={p.locked}
          />
          <FeedbackBox f={p.feedback} />
          {p.locked && (
            <button type="button" className={`${primary} mt-3`} onClick={p.next}>
              Work through it together
            </button>
          )}
        </section>
      )}

      {p.phase === 'weDo' && weItem && (
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-[#038A43]">
            Together, {p.weIdx + 1} of {node.weDo.length}
          </h2>
          <p className="mb-3 mt-1 text-lg">{weItem.prompt}</p>
          {weItem.answer === null ? (
            <button type="button" className={primary} onClick={p.next}>
              Next
            </button>
          ) : (
            <>
              <AnswerInput
                value={p.input}
                onChange={p.setInput}
                onSubmit={p.submit}
                keys={node.keys}
                disabled={p.locked}
              />
              <FeedbackBox f={p.feedback} />
              {p.locked && (
                <button type="button" className={`${primary} mt-3`} onClick={p.next}>
                  {p.weIdx + 1 >= node.weDo.length ? 'Start practice' : 'Next'}
                </button>
              )}
            </>
          )}
        </section>
      )}

      {p.phase === 'round' && p.round && p.round.current && (
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-[#038A43]">
            Question {p.round.idx + 1} of {p.roundSize}
          </h2>
          {p.round.current.context && <p className="mt-1 text-base text-gray-700">{p.round.current.context}</p>}
          <p className="mb-3 mt-1 text-lg">{p.round.current.prompt}</p>
          <AnswerInput
            value={p.input}
            onChange={p.setInput}
            onSubmit={p.submit}
            keys={node.keys}
            form={p.round.current.form}
            disabled={p.locked}
          />
          <FeedbackBox f={p.feedback} />
          {p.locked && (
            <button type="button" className={`${primary} mt-3`} onClick={p.next}>
              {p.round.idx + 1 >= p.roundSize ? 'See results' : 'Next'}
            </button>
          )}
        </section>
      )}

      {p.phase === 'stepDown' && (
        <section className="rounded-xl border-l-4 border-[#FFC81E] bg-[#FFF8E1] p-4">
          <h2 className="text-xl font-semibold">Let us go back a step</h2>
          {p.prereqId ? (
            <p className="mt-2">
              This one builds on{' '}
              <strong>{prereqEntry(p.prereqId)?.title ?? (p.prereqId === node.prereqNodeId ? node.prereqTitle : null) ?? p.prereqId}</strong>
              . A quick look there will help.
            </p>
          ) : (
            <p className="mt-2">Take a short break from this one and try again later.</p>
          )}
          <div className="mt-4 space-y-3">
            {p.prereqId && prereqEntry(p.prereqId) && (
              <Link to={`/learner/player/${p.prereqId}`} className={primary + ' flex items-center justify-center'}>
                Open that lesson
              </Link>
            )}
            <button type="button" className={secondary} onClick={p.continueAfterStepDown}>
              Keep practising here
            </button>
          </div>
        </section>
      )}

      {p.phase === 'summary' && (
        <section>
          <h2 className="text-2xl font-semibold">
            {p.round ? p.round.score : 0} out of {p.roundSize}
          </h2>
          {failedSteps.length > 0 ? (
            <div className="mt-3">
              <p className="text-base">Steps to look at again:</p>
              <ul className="mt-2 list-disc pl-5">
                {failedSteps.map((id) => {
                  const i = node.steps.findIndex((x) => x.id === id)
                  return <li key={id}>{i >= 0 ? `Step ${i + 1}: ${node.steps[i].label}` : id}</li>
                })}
              </ul>
            </div>
          ) : (
            <p className="mt-3">No steps tripped you up this round.</p>
          )}
          <div className="mt-6 space-y-3">
            <button type="button" className={primary} onClick={p.another}>
              Another round
            </button>
            <Link to="/learner/player" className={secondary}>
              Back
            </Link>
          </div>
        </section>
      )}
    </div>
  )
}
