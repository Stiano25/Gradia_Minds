import { forwardRef, useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef } from 'react'
import { Timeline } from './motion'
import { createRig, vibeMarkup, type Rig, type VibeCostume, type VibeHandle, type VibeState } from './rig'

export type { VibeCostume, VibeHandle, VibeLook, VibePose, VibeState } from './rig'

export type VibeProps = {
  /** What Vibe is doing: idle, watch, point, joy, no (the oops sequence), encourage, goggles, crouch, slide or armsUp. Each state sets its own spring mood. */
  state?: VibeState
  /** What Vibe wears: 'none' or 'goggles'. */
  costume?: VibeCostume
  /** Where Vibe stands, in the parent SVG's units (the top-left of his 300 x 300 box), and how big he is (0.55 in the sorting stage). */
  x?: number
  y?: number
  scale?: number
  /** Share one Timeline with the rest of the scene so slow motion and a restart stop Vibe too. */
  timeline?: Timeline
  /** Fires when a state with a sequence (point, joy, no, goggles, crouch, armsUp) has finished playing. */
  onStateDone?: (s: VibeState) => void
}

/**
 * Vibe, the purple buddy: a React SVG component to place inside an <svg> (it draws a `<g>`). The rig runs its own animation loop;
 * drive it with the `state` and `costume` props, or imperatively through the ref (VibeHandle) for per-frame things like riding a slide.
 * See docs/vibe-rig-spec.md.
 */
export const Vibe = forwardRef<VibeHandle, VibeProps>(function Vibe({ state = 'idle', costume = 'none', x = 20, y = 586, scale = 0.55, timeline, onStateDone }, ref) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const host = useRef<SVGGElement>(null)
  const shadow = useRef<SVGEllipseElement>(null)
  const rig = useRef<Rig | null>(null)
  const doneRef = useRef(onStateDone)
  doneRef.current = onStateDone
  const markup = useMemo(() => ({ __html: vibeMarkup(`v${uid}`) }), [uid])

  useLayoutEffect(() => {
    if (!host.current || !shadow.current) return
    const r = createRig(host.current, shadow.current, { scale, x, y, timeline: timeline ?? new Timeline(), onDone: (s) => doneRef.current?.(s) })
    rig.current = r
    r.setCostume(costume)
    void r.handle.setState(state)
    return () => {
      r.destroy()
      rig.current = null
    }
    // the rig is built once; props below are applied by their own effects
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scale, timeline])

  useEffect(() => {
    void rig.current?.handle.setState(state)
  }, [state])
  useEffect(() => {
    rig.current?.setCostume(costume)
  }, [costume])
  useEffect(() => {
    rig.current?.setScalePos(x, y)
  }, [x, y])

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
      <ellipse ref={shadow} fill="url(#vibeShadowGrad)" />
      <g ref={host} dangerouslySetInnerHTML={markup} />
    </g>
  )
})

/** The soft contact-shadow gradient Vibe's shadows use. Put it once in the parent SVG's <defs>. */
export const VibeDefs = () => (
  <radialGradient id="vibeShadowGrad">
    <stop offset="0" stopColor="#1E1B2E" stopOpacity=".18" />
    <stop offset=".6" stopColor="#1E1B2E" stopOpacity=".14" />
    <stop offset="1" stopColor="#1E1B2E" stopOpacity="0" />
  </radialGradient>
)
