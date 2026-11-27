import { useEffect, useMemo, useRef, useState } from 'react'
import { FeedbackBubble, type FeedbackTone } from '@/components/learner/player/FeedbackBubble'
import { guessRuleScene } from '../../packs/maths/numberSense/guessRule'
import { toolButtonMain, toolButtonQuiet } from '../events'
import { useSeed } from './parts'
import type { NsToolProps } from './Shell'

type Stage = 'rule' | 'next' | 'done'
type Say = { text: string; tone: FeedbackTone }

const choiceButton =
  'min-h-14 rounded-2xl border-2 border-gradia-deep bg-white px-5 py-2 font-heading text-xl font-bold text-gradia-deep hover:bg-gradia-mint focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gradia-yellow/60 disabled:opacity-60'

/**
 * Guess my rule. the lesson shows a few "in, out" pairs made by one rule. The child picks the rule (step 1), then gives the
 * output for one more number (step 2). Right: the lesson praises. Wrong: a soft hint, never red. After two misses on a step
 * the lesson shows the answer and moves on.
 */
export const GuessRuleTool = ({ grade = 1, seed = 1, allowNew = true, onNew, onEvent }: NsToolProps) => {
  const { sd, next } = useSeed(seed, onNew)
  const scene = useMemo(() => guessRuleScene({ task: 'rule_guess', grade, level: 0, seed: sd }), [grade, sd])
  const key = `guess_rule|${grade}|${sd}`
  const [stage, setStage] = useState<Stage>('rule')
  const [misses, setMisses] = useState(0)
  const [wrongPicks, setWrongPicks] = useState<string[]>([])
  const [shownRule, setShownRule] = useState(false)
  const [say, setSay] = useState<Say>({ text: 'I follow a secret rule. Look at the pairs. What is my rule?', tone: 'ask' })
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const eventRef = useRef(onEvent)
  eventRef.current = onEvent
  const helped = useRef(false)

  useEffect(() => {
    setStage('rule')
    setMisses(0)
    setWrongPicks([])
    setShownRule(false)
    helped.current = false
    setSay({ text: 'I follow a secret rule. Look at the pairs. What is my rule?', tone: 'ask' })
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [key])

  const goNext = () => {
    setStage('next')
    setMisses(0)
    setWrongPicks([])
    setSay({ text: `Now you try. My rule says ${scene.rule.text}. What comes out when ${scene.nextIn} goes in?`, tone: 'ask' })
  }

  const finish = () => {
    setStage('done')
    eventRef.current?.({ type: 'finished', mode: 'try' })
  }

  const pickRule = (id: string) => {
    if (stage !== 'rule' || wrongPicks.includes(id)) return
    if (id === scene.rule.id) {
      eventRef.current?.({ type: 'step_done', step: 0, helped: misses > 0 })
      setSay({ text: `Yes! My rule is ${scene.rule.text}. Well spotted!`, tone: 'praise' })
      timer.current = setTimeout(goNext, 1600)
      return
    }
    const m = misses + 1
    setMisses(m)
    setWrongPicks((w) => [...w, id])
    eventRef.current?.({ type: 'mistake', step: 0, tapped: 0, mistake: `rule_${id}` })
    if (m >= 2) {
      helped.current = true
      setShownRule(true)
      eventRef.current?.({ type: 'step_done', step: 0, helped: true })
      setSay({ text: `Let me show you. My rule is ${scene.rule.text}. ${scene.pairs[0].a} becomes ${scene.pairs[0].b}.`, tone: 'hint' })
      timer.current = setTimeout(goNext, 2600)
    } else {
      const p = scene.pairs[0]
      setSay({ text: `Good try! Check the first pair: ${p.a} goes in and ${p.b} comes out. Does that rule fit?`, tone: 'soft' })
    }
  }

  const pickOut = (v: number) => {
    if (stage !== 'next' || wrongPicks.includes(String(v))) return
    if (v === scene.nextOut) {
      eventRef.current?.({ type: 'step_done', step: 1, helped: misses > 0 || helped.current })
      setSay({ text: `Brilliant! ${scene.nextIn} becomes ${scene.nextOut}.`, tone: 'praise' })
      finish()
      return
    }
    const m = misses + 1
    setMisses(m)
    setWrongPicks((w) => [...w, String(v)])
    eventRef.current?.({ type: 'mistake', step: 1, tapped: v, mistake: 'wrong_output' })
    if (m >= 2) {
      eventRef.current?.({ type: 'step_done', step: 1, helped: true })
      setSay({ text: `Let me show you. ${scene.rule.text}: ${scene.nextIn} becomes ${scene.nextOut}.`, tone: 'hint' })
      finish()
    } else {
      setSay({ text: `Nearly! Use the rule, ${scene.rule.text}, on ${scene.nextIn}. Try again.`, tone: 'soft' })
    }
  }

  return (
    <div className="space-y-3">
      <FeedbackBubble text={say.text} tone={say.tone} />
      <div className="flex flex-wrap items-center justify-center gap-3" aria-label="In and out pairs">
        {scene.pairs.map((p) => (
          <div key={p.a} className="flex items-center gap-2 rounded-2xl border-2 border-[#E2E0EC] bg-white px-4 py-2 font-heading text-2xl font-bold text-gradia-ink">
            <span>{p.a}</span>
            <span aria-hidden="true" className="text-gradia-deep">&rarr;</span>
            <span className="sr-only">becomes</span>
            <span>{p.b}</span>
          </div>
        ))}
        <div className="flex items-center gap-2 rounded-2xl border-2 border-dashed border-[#FFC81E] bg-[#FFF4CF] px-4 py-2 font-heading text-2xl font-bold text-gradia-ink">
          <span>{scene.nextIn}</span>
          <span aria-hidden="true" className="text-gradia-deep">&rarr;</span>
          <span className="sr-only">becomes</span>
          <span>{stage === 'done' ? scene.nextOut : '?'}</span>
        </div>
      </div>
      {stage === 'rule' && (
        <div className="grid grid-cols-2 gap-3" role="group" aria-label="Pick the rule">
          {scene.choices.map((c) => (
            <button key={c.id} type="button" className={choiceButton} onClick={() => pickRule(c.id)} aria-disabled={wrongPicks.includes(c.id)} disabled={wrongPicks.includes(c.id)}>
              {c.text}
            </button>
          ))}
        </div>
      )}
      {stage === 'next' && (
        <div className="flex flex-wrap justify-center gap-3" role="group" aria-label="Pick the output">
          {scene.nextChoices.map((v) => (
            <button key={v} type="button" className={`${choiceButton} min-w-20`} onClick={() => pickOut(v)} disabled={wrongPicks.includes(String(v))}>
              {v}
            </button>
          ))}
        </div>
      )}
      {stage === 'done' && shownRule && <p className="text-center font-body text-lg font-bold text-gradia-ink">The rule was: {scene.rule.text}</p>}
      <div className="flex flex-wrap gap-2">
        {stage === 'done' && allowNew && (
          <button type="button" onClick={next} className={toolButtonMain}>
            Another rule
          </button>
        )}
        {stage !== 'done' && allowNew && (
          <button type="button" onClick={next} className={toolButtonQuiet}>
            New
          </button>
        )}
      </div>
    </div>
  )
}
