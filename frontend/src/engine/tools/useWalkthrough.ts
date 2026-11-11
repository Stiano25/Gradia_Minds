import { useCallback, useRef, useState } from 'react'

/**
 * "Show me" as a teacher would do it: a list of small steps, each with one
 * sentence and one animation. The steps play on their own, one after another,
 * with a short pause between them, so a child can just watch. There are no
 * step buttons; at the end the tool offers "Watch again".
 */

export type WalkStep = {
  /** What the teacher says during this step (a tool can change it while the step runs with `sayLive`). */
  say: string
  tone?: 'good'
  /** Start the animation; call done() when it has finished. */
  run: (done: () => void) => void
  /** Wait after this step before the next one starts (ms). */
  pause?: number
}

export type Walkthrough = ReturnType<typeof useWalkthrough>

/** Pause between steps (about a stage). */
const DEFAULT_PAUSE = 1200

export const useWalkthrough = (onFinish?: () => void) => {
  const [steps, setSteps] = useState<WalkStep[]>([])
  const [index, setIndex] = useState(-1)
  const [stepDone, setStepDone] = useState(false)
  const [text, setText] = useState('')
  const onFinishRef = useRef(onFinish)
  onFinishRef.current = onFinish
  const r = useRef({ steps: [] as WalkStep[], timer: 0, token: 0 })

  const runStep = useCallback((i: number) => {
    const s = r.current
    window.clearTimeout(s.timer)
    const step = s.steps[i]
    if (!step) return
    const token = ++s.token
    setIndex(i)
    setStepDone(false)
    setText(step.say)
    step.run(() => {
      if (token !== r.current.token) return
      setStepDone(true)
      if (i === s.steps.length - 1) {
        onFinishRef.current?.()
        return
      }
      s.timer = window.setTimeout(() => runStep(i + 1), step.pause ?? DEFAULT_PAUSE)
    })
  }, [])

  /** Forget any walkthrough in progress (call from the tool's reset). */
  const stop = useCallback(() => {
    const s = r.current
    window.clearTimeout(s.timer)
    s.token++
    s.steps = []
    setSteps([])
    setIndex(-1)
    setStepDone(false)
    setText('')
  }, [])

  const start = useCallback(
    (list: WalkStep[]) => {
      stop()
      r.current.steps = list
      setSteps(list)
      runStep(0)
    },
    [stop, runStep]
  )

  const active = index >= 0
  const finished = active && index === steps.length - 1 && stepDone
  const current = active ? steps[index] : undefined

  return { steps, index, stepDone, active, finished, current, say: text, sayLive: setText, start, stop }
}
