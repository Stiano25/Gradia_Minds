import { useCallback, useRef, useState } from 'react'

/**
 * "Show me" as a teacher would do it: a list of small steps, each with one
 * sentence and one animation. Steps play one after another with a pause
 * between them, so a child can just watch. The grown-up can pause, step on,
 * or watch again.
 */

export type WalkStep = {
  /** What the teacher says during this step. */
  say: string
  tone?: 'good'
  /** Start the animation; call done() when it has finished. */
  run: (done: () => void) => void
  /** Wait after this step before the next one starts (ms). */
  pause?: number
}

export type Walkthrough = ReturnType<typeof useWalkthrough>

const DEFAULT_PAUSE = 1400

export const useWalkthrough = (onFinish?: () => void) => {
  const [steps, setSteps] = useState<WalkStep[]>([])
  const [index, setIndex] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [stepDone, setStepDone] = useState(false)
  const onFinishRef = useRef(onFinish)
  onFinishRef.current = onFinish
  const r = useRef({ steps: [] as WalkStep[], index: -1, playing: false, done: false, timer: 0, token: 0 })

  const runStep = useCallback((i: number) => {
    const s = r.current
    window.clearTimeout(s.timer)
    const step = s.steps[i]
    if (!step) return
    const token = ++s.token
    s.index = i
    s.done = false
    setIndex(i)
    setStepDone(false)
    step.run(() => {
      if (token !== r.current.token) return
      s.done = true
      setStepDone(true)
      if (i === s.steps.length - 1) {
        s.playing = false
        setPlaying(false)
        onFinishRef.current?.()
        return
      }
      if (s.playing) s.timer = window.setTimeout(() => runStep(i + 1), step.pause ?? DEFAULT_PAUSE)
    })
  }, [])

  /** Forget any walkthrough in progress (call from the tool's reset). */
  const stop = useCallback(() => {
    const s = r.current
    window.clearTimeout(s.timer)
    s.token++
    s.steps = []
    s.index = -1
    s.playing = false
    s.done = false
    setSteps([])
    setIndex(-1)
    setPlaying(false)
    setStepDone(false)
  }, [])

  const start = useCallback(
    (list: WalkStep[]) => {
      stop()
      r.current.steps = list
      r.current.playing = true
      setSteps(list)
      setPlaying(true)
      runStep(0)
    },
    [stop, runStep]
  )

  const pause = useCallback(() => {
    window.clearTimeout(r.current.timer)
    r.current.playing = false
    setPlaying(false)
  }, [])

  const play = useCallback(() => {
    const s = r.current
    s.playing = true
    setPlaying(true)
    if (s.done && s.index < s.steps.length - 1) runStep(s.index + 1)
  }, [runStep])

  const next = useCallback(() => {
    const s = r.current
    if (s.done && s.index < s.steps.length - 1) runStep(s.index + 1)
  }, [runStep])

  const active = index >= 0
  const finished = active && index === steps.length - 1 && stepDone
  const current = active ? steps[index] : undefined

  return { steps, index, playing, stepDone, active, finished, current, start, stop, pause, play, next }
}
