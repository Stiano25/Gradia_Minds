import { forwardRef, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef } from 'react'
import type { Timeline } from '../vibe/motion'
import { createKai, type KaiRig } from './rig'
import type { VibeCostume, VibeHandle, VibeState } from './types'

export type { VibeCostume, VibeHandle, VibeLook, VibePose, VibeState } from './types'

export type KaiProps = {
  /** What Kai is doing: idle, watch, point, joy, no (calm, never sad), encourage, goggles, crouch, slide or armsUp. Mapped to Kai's states in rig.ts. */
  state?: VibeState
  /** Kept for the old API; Kai has no costumes. */
  costume?: VibeCostume
  /** Where Kai stands, in the parent SVG's units (the top-left of her 300 x 300 box), and how big she is (0.55 in the sorting stage). */
  x?: number
  y?: number
  scale?: number
  /** Kept for the old API; Kai runs on GSAP's own clock. */
  timeline?: Timeline
  /** Fires when a state with a sequence (correct, wrong, encouraging, complete...) has finished playing. */
  onStateDone?: (s: VibeState) => void
}

/**
 * Kai, the learner mascot: a React SVG component to place inside an <svg> (it draws a `<g>`). She runs her own GSAP animation loop
 * (blinks, breathing, glances) and plays a random variation of each state. Drive her with the `state` prop, or imperatively through the ref (VibeHandle).
 */
export const Kai = forwardRef<VibeHandle, KaiProps>(function Kai({ state = 'idle', x = 20, y = 586, scale = 0.55, onStateDone }, ref) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const host = useRef<SVGGElement>(null)
  const rig = useRef<KaiRig | null>(null)
  const doneRef = useRef(onStateDone)
  doneRef.current = onStateDone

  useLayoutEffect(() => {
    if (!host.current) return
    const r = createKai(host.current, { x, y, scale, uid, onDone: (s) => doneRef.current?.(s) })
    rig.current = r
    void r.handle.setState(state)
    return () => {
      r.destroy()
      rig.current = null
    }
    // the rig is built once; props below are applied by their own effects
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid])

  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    void rig.current?.handle.setState(state)
  }, [state])
  useEffect(() => {
    rig.current?.setBox(x, y, scale)
  }, [x, y, scale])

  useImperativeHandle(
    ref,
    () => ({
      setState: (s) => rig.current?.handle.setState(s) ?? Promise.resolve(false),
      setPos: (px, py) => rig.current?.handle.setPos(px, py),
      getPos: () => rig.current?.handle.getPos() ?? { x, y },
      setTilt: (d) => rig.current?.handle.setTilt(d),
      setStream: (v) => rig.current?.handle.setStream(v),
      squash: (sx, sy) => rig.current?.handle.squash(sx, sy),
      lean: (d) => rig.current?.handle.lean(d),
      happy: (on) => rig.current?.handle.happy(on),
      lookAt: (l) => rig.current?.handle.lookAt(l),
      jump: (h, ms, shimmy) => rig.current?.handle.jump(h, ms, shimmy) ?? Promise.resolve(false),
      hopTo: (px, py) => rig.current?.handle.hopTo(px, py) ?? Promise.resolve(false),
      pose: (p) => rig.current?.handle.pose(p),
      reset: () => rig.current?.handle.reset(),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  return (
    <g aria-hidden="true">
      <g ref={host} />
    </g>
  )
})

/** Kept so existing scenes still compile: Kai draws her own shadow, so this adds nothing to the parent SVG's <defs>. */
export const KaiDefs = () => null
