import { useEffect, useRef } from 'react'
import { gsap } from '@/lib/gsap'
import { getThing } from '../things/catalog'
import { addMotion, type MotionState } from '../motion/motions'
import { ThingArt } from './ThingArt'

type AnimatedThingProps = {
  id: string
  state: MotionState
  /** Change this to replay the same state. */
  playKey?: number
  /** Size in px. */
  size?: number
  showShadow?: boolean
  /** After a one-off state finishes, go back to rest (default true). */
  returnToRest?: boolean
  onDone?: () => void
  className?: string
  /** After this many ms at rest with no tap, key press or pointer move on the page, give a small nudge. Default 6000; 0 turns it off. */
  nudgeAfterMs?: number
}

/** One thing that plays a motion state. Same id + state always looks the same. */
export const AnimatedThing = ({
  id,
  state,
  playKey = 0,
  size = 120,
  showShadow = true,
  returnToRest = true,
  onDone,
  className,
  nudgeAfterMs = 6000,
}: AnimatedThingProps) => {
  const bodyRef = useRef<HTMLDivElement>(null)
  const shadowRef = useRef<HTMLDivElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  useEffect(() => {
    const body = bodyRef.current
    if (!body) return
    const feel = getThing(id).feel
    const syncShadow = () => {
      const sh = shadowRef.current
      if (!sh) return
      const y = Number(gsap.getProperty(body, 'y')) || 0
      const x = Number(gsap.getProperty(body, 'x')) || 0
      const k = Math.max(0.35, Math.min(1, 1 + y / (size * 2.2)))
      gsap.set(sh, { scaleX: k, x, opacity: 0.1 + 0.2 * k })
    }
    let nudgeTimer: number | undefined
    const armNudge = () => {
      window.clearTimeout(nudgeTimer)
      if (nudgeAfterMs > 0) nudgeTimer = window.setTimeout(() => run('nudge', true), nudgeAfterMs)
    }
    const onInput = () => {
      if (tlRef.current && nudging) return
      armNudge()
    }
    let nudging = false
    const run = (s: MotionState, isFollowUp: boolean) => {
      tlRef.current?.kill()
      nudging = s === 'nudge'
      window.clearTimeout(nudgeTimer)
      gsap.set(body, { x: 0, y: 0, opacity: 1, rotation: 0, scaleX: 1, scaleY: 1, transformOrigin: '50% 100%' })
      const tl = gsap.timeline({
        onUpdate: syncShadow,
        onComplete: () => {
          if (!isFollowUp) onDoneRef.current?.()
          if (s === 'nudge' || (s !== 'rest' && returnToRest)) run('rest', true)
        },
      })
      tlRef.current = tl
      addMotion(tl, s, body, scaleFeel(feel, size))
      syncShadow()
      if (s === 'rest') armNudge()
    }
    run(state, false)
    window.addEventListener('pointerdown', onInput)
    window.addEventListener('keydown', onInput)
    return () => {
      window.clearTimeout(nudgeTimer)
      window.removeEventListener('pointerdown', onInput)
      window.removeEventListener('keydown', onInput)
      tlRef.current?.kill()
      tlRef.current = null
    }
  }, [id, state, playKey, size, returnToRest, nudgeAfterMs])

  return (
    <div
      className={className}
      style={{ position: 'relative', width: size, height: size * 1.25, display: 'inline-block' }}
    >
      {showShadow && (
        <div
          ref={shadowRef}
          aria-hidden
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 0,
            width: size * 0.8,
            height: size * 0.13,
            marginLeft: -size * 0.4,
            borderRadius: '50%',
            background: '#0F172A',
            opacity: 0.3,
            filter: 'blur(3px)',
          }}
        />
      )}
      <div ref={bodyRef} style={{ position: 'absolute', left: 0, bottom: size * 0.04, width: size, height: size }}>
        <ThingArt id={id} className="block w-full h-full" />
      </div>
    </div>
  )
}

/**
 * Motion heights are tuned for a ~120px thing. Smaller things hop proportionally
 * lower by making them feel a little heavier.
 */
const scaleFeel = (feel: ReturnType<typeof getThing>['feel'], size: number) => {
  const k = Math.max(0.35, Math.min(1.4, size / 120))
  return { ...feel, mass: feel.mass / k }
}
