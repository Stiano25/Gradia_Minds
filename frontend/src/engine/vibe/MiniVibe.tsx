import { forwardRef, useId, useImperativeHandle, useLayoutEffect, useRef } from 'react'
import { createKai, KAI_IDLE, type KaiRig } from '../kai/rig'
import { clamp, ease, lerp } from './motion'

/** A mini Kai's scene state. The scene changes these fields; the mini draws itself every frame. */
export type MiniState = { x: number; y: number; phase: number; amt: number; pop: number; sx: number; sy: number; lean: number; look: number; wave: number; wt: number; happy: number; cheer: number; hop: number; hx: number; roll: number }
export type MiniHandle = { m: MiniState; show: (on: boolean) => void; reset: () => void }

/** Run cycle numbers (box units). ph = 0..1 over two steps; the left foot lands at 0, the right at .5. */
const RUN = { S: 100, lift: 40, bob: 14, armA: 30, lean: 12, air: 6 }
export const MINI_SCALE = 0.55 * 0.4 // 40% of the big Kai in the sorting stage

const gaitPose = (ph: number, amt: number) => {
  const P = RUN
  const foot = (p0: number) => {
    const p = ((p0 % 1) + 1) % 1
    if (p < 0.5) return { x: lerp(P.S, -P.S, p / 0.5), y: 0 }
    const u = (p - 0.5) / 0.5
    return { x: lerp(-P.S, P.S, ease.inOutSine(u)), y: -Math.sin(Math.PI * u) * P.lift }
  }
  const q = (ph * 2) % 1
  const fl = foot(ph), fr = foot(ph + 0.5)
  return { fl: { x: fl.x * amt, y: fl.y * amt }, fr: { x: fr.x * amt, y: fr.y * amt }, bob: P.bob * (1 - Math.sin(Math.PI * q)) * amt, arm: P.armA * Math.sin(2 * Math.PI * ph) * amt, lean: P.lean * amt, air: P.air * Math.sin(Math.PI * q) * amt }
}

const fresh = (): MiniState => ({ x: 0, y: 0, phase: 0, amt: 0, pop: 0.05, sx: 1, sy: 1, lean: 0, look: 0, wave: 0, wt: 0, happy: 0, cheer: 0, hop: 0, hx: 0, roll: 0 })

/**
 * A mini Kai (40% size): the same rig as the big one, driven by a run cycle instead of the state machine.
 * Used in the lesson ending: three minis pop out of Kai and run after her. Hidden until the scene calls show(true).
 */
export const MiniVibe = forwardRef<MiniHandle>(function MiniVibe(_props, ref) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const g = useRef<SVGGElement>(null)
  const state = useRef<MiniState>(fresh())
  const visible = useRef(false)

  useImperativeHandle(
    ref,
    () => ({
      m: state.current,
      show: (on) => {
        visible.current = on
        g.current?.setAttribute('visibility', on ? 'visible' : 'hidden')
      },
      reset: () => Object.assign(state.current, fresh()),
    }),
    []
  )

  useLayoutEffect(() => {
    const root = g.current
    if (!root) return
    const rig: KaiRig = createKai(root, { x: 0, y: 0, scale: 1, uid: 'm' + uid, manual: true, ownTransform: true, still: true })
    const P = rig.P
    const I = KAI_IDLE
    let raf = 0
    let last = performance.now()
    const draw = (m: MiniState, dt: number) => {
      const gp = gaitPose(m.phase, m.amt)
      const air = gp.air + m.hop
      const sc = MINI_SCALE * m.pop
      root.setAttribute('transform', `translate(${m.x} ${m.y - air}) rotate(${m.roll} 0 -22) rotate(${gp.lean + m.lean}) scale(${sc * m.sx} ${sc * m.sy}) translate(-150 -292)`)
      const a = m.amt
      const c = m.cheer
      const mix = (idle: number, up: number) => lerp(idle, up, c)
      // arms swing against each other while running, go up for a cheer, and the right one waves
      P.la = mix(I.la + gp.arm * 0.8, 140)
      P.ra = mix(I.ra - gp.arm * 0.8, 140)
      P.lf = mix(I.lf + 35 * a + gp.arm * 0.8, 140)
      P.rf = mix(I.rf + 35 * a - gp.arm * 0.8, 140)
      if (m.wave > 0) {
        P.ra = lerp(P.ra, 146, m.wave)
        P.rf = lerp(P.rf, 190 + Math.sin(m.wt * Math.PI * 6) * 18, m.wave)
        P.rpalm = m.wave
      } else P.rpalm = 0
      P.flx = gp.fl.x * 0.3; P.fly = gp.fl.y * 0.5
      P.frx = gp.fr.x * 0.3; P.fry = gp.fr.y * 0.5
      P.py = 2 + gp.bob * 0.15
      P.arcL = m.happy; P.arcR = m.happy
      P.opL = lerp(1, 0.2, m.happy); P.opR = lerp(1, 0.2, m.happy)
      P.gx = clamp(m.look * 6, -6, 6)
      P.tx = m.look * 3
      rig.step(dt)
    }
    const frame = (now: number) => {
      const dt = Math.min(1 / 30, (now - last) / 1000)
      last = now
      if (visible.current) draw(state.current, dt)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      rig.destroy()
    }
  }, [uid])

  return <g ref={g} visibility="hidden" aria-hidden="true" />
})
