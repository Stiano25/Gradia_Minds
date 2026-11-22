import { useEffect, useMemo, useRef, useState } from 'react'
import { VibeBubble, type VibeBubbleTone } from '@/components/learner/player/VibeBubble'
import { guessRuleScene } from '../../packs/maths/numberSense/guessRule'
import { ModeControls } from '../../core/SystemDriven'
import { useIsNonReader } from '../../core/childText'
import { toolButtonMain, toolButtonQuiet } from '../events'
import { useSeed } from './parts'
import type { NsToolProps } from './Shell'

type Stage = 'rule' | 'next' | 'done'
type Say = { text: string; tone: VibeBubbleTone }

const choiceButton =
  'min-h-14 rounded-2xl border-2 border-[var(--gradia-green)] bg-white px-5 py-2 font-encode text-xl font-bold text-[var(--gradia-ink)] hover:bg-[var(--gradia-mint)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--gradia-deep)]/60 disabled:opacity-60'

/**
 * Guess my rule. Vibe shows a few "in, out" pairs made by one rule. The child picks the rule (step 1), then gives the
 * output for one more number (step 2). Right: Vibe praises. Wrong: a soft hint, never red. After two misses on a step
 * Vibe shows the answer and moves on.
 */
export const GuessRuleTool = ({ grade = 1, seed = 1, allowNew = true, onNew, onEvent }: NsToolProps) => {
  const { sd, next } = useSeed(seed, onNew)
  const nonReader = useIsNonReader()
  const scene = useMemo(() => guessRuleScene({ task: 'rule_guess', grade, level: 0, seed: sd }), [grade, sd])
  const key = `guess_rule|${grade}|${sd}`
  const [stage, setStage] = useState<Stage>('rule')
  const [misses, setMisses] = useState(0)
  const [wrongPicks, setWrongPicks] = useState<string[]>([])
  const [shownRule, setShownRule] = useState(false)
  const [say, setSay] = useState<Say>({ text: 'What is my secret rule?', tone: 'ask' })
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
    setSay({ text: 'What is my secret rule?', tone: 'ask' })
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [key])

  const goNext = () => {
    setStage('next')
    setMisses(0)
    setWrongPicks([])
    setSay({ text: `What comes out for ${scene.nextIn}?`, tone: 'ask' })
  }

  const finish = () => {
    setStage('done')
    eventRef.current?.({ type: 'finished', mode: 'try' })
  }

  const pickRule = (id: string) => {
    if (stage !== 'rule' || wrongPicks.includes(id)) return
    if (id === scene.rule.id) {
      eventRef.current?.({ type: 'step_done', step: 0, helped: misses > 0 })
      setSay({ text: 'You found my rule!', tone: 'praise' })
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
      setSay({ text: `It is ${scene.rule.text}`, tone: 'hint' })
      timer.current = setTimeout(goNext, 2600)
    } else {
      setSay({ text: 'Look at the first pair.', tone: 'soft' })
    }
  }

  const pickOut = (v: number) => {
    if (stage !== 'next' || wrongPicks.includes(String(v))) return
    if (v === scene.nextOut) {
      eventRef.current?.({ type: 'step_done', step: 1, helped: misses > 0 || helped.current })
      setSay({ text: 'Brilliant!', tone: 'praise' })
      finish()
      return
    }
    const m = misses + 1
    setMisses(m)
    setWrongPicks((w) => [...w, String(v)])
    eventRef.current?.({ type: 'mistake', step: 1, tapped: v, mistake: 'wrong_output' })
    if (m >= 2) {
      eventRef.current?.({ type: 'step_done', step: 1, helped: true })
      setSay({ text: `${scene.nextIn} becomes ${scene.nextOut}`, tone: 'hint' })
      finish()
    } else {
      setSay({ text: 'Have another go.', tone: 'soft' })
    }
  }

  return (
    <div className="space-y-3">
      <VibeBubble text={say.text} tone={say.tone} />
      <div className="flex flex-wrap items-center justify-center gap-3" aria-label="In and out pairs">
        {scene.pairs.map((p) => (
          <div key={p.a} className="flex items-center gap-2 rounded-2xl border-2 border-[#D2F0DF] bg-white px-4 py-2 font-encode text-2xl font-bold text-[var(--gradia-ink)]">
            <span>{p.a}</span>
            <span aria-hidden="true" className="text-[var(--gradia-ink)]">&rarr;</span>
            <span className="sr-only">becomes</span>
            <span>{p.b}</span>
          </div>
        ))}
        <div className="flex items-center gap-2 rounded-2xl border-2 border-dashed border-[#FFC81E] bg-[#FEF3DC] px-4 py-2 font-encode text-2xl font-bold text-[var(--gradia-ink)]">
          <span>{scene.nextIn}</span>
          <span aria-hidden="true" className="text-[var(--gradia-ink)]">&rarr;</span>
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
      {stage === 'done' && shownRule && !nonReader && <p className="text-center font-lexend text-lg font-bold text-[var(--gradia-ink)]">The rule was: {scene.rule.text}</p>}
      <ModeControls className="flex flex-wrap gap-2">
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
      </ModeControls>
    </div>
  )
}
