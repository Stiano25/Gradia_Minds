import { forwardRef, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef } from 'react'
import { clamp, ease, lerp } from './motion'
import { BODY, armPath, hairD } from './rig'


const DK = '#3F2A7A'
const PU = '#5B3FA8'
const SH = '#4A3392'
const HI = '#8E78CF'
const band = (cx: number, cy: number, rx: number, ry: number) => `M-400 -400 H800 V800 H-400 Z M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`

/** A mini Vibe's scene state. The scene changes these fields; the mini draws itself every frame. */
export type MiniState = { x: number; y: number; phase: number; amt: number; pop: number; sx: number; sy: number; lean: number; look: number; wave: number; wt: number; happy: number; cheer: number; hop: number; hx: number; roll: number }
export type MiniHandle = { m: MiniState; show: (on: boolean) => void; reset: () => void }

/** Run cycle numbers (rig units). ph = 0..1 over two steps; the left foot lands at 0, the right at .5. */
const RUN = { S: 100, lift: 40, bob: 14, armA: 30, lean: 12, sway: 2, air: 6, plant: 0.5 }
export const MINI_SCALE = 0.55 * 0.4 // 40% of Vibe

const gaitPose = (ph: number, amt: number) => {
  const P = RUN
  const foot = (p0: number) => {
    const p = ((p0 % 1) + 1) % 1
    if (p < 0.5) return { x: lerp(P.S, -P.S, p / 0.5), y: 0, c: p < 0.14 ? 1 - p / 0.14 : 0 }
    const u = (p - 0.5) / 0.5
    return { x: lerp(-P.S, P.S, ease.inOutSine(u)), y: -Math.sin(Math.PI * u) * P.lift, c: 0 }
  }
  const mk = (f: { x: number; y: number; c: number }) => ({ x: f.x * amt, y: f.y * amt, sx: 1 + 0.12 * f.c * amt * P.plant, sy: 1 - 0.18 * f.c * amt * P.plant })
  const q = (ph * 2) % 1
  return { fl: mk(foot(ph)), fr: mk(foot(ph + 0.5)), bob: P.bob * (1 - Math.sin(Math.PI * q)) * amt, arm: P.armA * Math.sin(2 * Math.PI * ph) * amt, lean: P.lean * amt, air: P.air * Math.sin(Math.PI * q) * amt }
}
const footT = (fx: number, f: { x: number; y: number; sx: number; sy: number }, dy = 0) => `translate(${f.x} ${f.y - dy}) translate(${fx} 297) scale(${f.sx} ${f.sy}) translate(${-fx} -297)`

const miniMarkup = (u: string) => `<defs><clipPath id="${u}mc"><path d="${BODY}"/></clipPath></defs>
  <path data-m="hairO" fill="none" stroke="${DK}" stroke-width="23" stroke-linecap="round"/>
  <g fill="${DK}" stroke="${DK}" stroke-width="10" stroke-linejoin="round"><path d="${BODY}"/><ellipse data-m="fLO" cx="120" cy="284" rx="28" ry="13"/><ellipse data-m="fRO" cx="180" cy="284" rx="28" ry="13"/><circle data-m="hLO" r="14"/><circle data-m="hRO" r="14"/></g>
  <path data-m="aLO" fill="none" stroke="${DK}" stroke-width="30" stroke-linecap="round"/><path data-m="aRO" fill="none" stroke="${DK}" stroke-width="30" stroke-linecap="round"/>
  <path data-m="hairF" fill="none" stroke="${PU}" stroke-width="13" stroke-linecap="round"/>
  <g fill="${PU}"><path d="${BODY}"/><ellipse data-m="fLF" cx="120" cy="284" rx="28" ry="13"/><ellipse data-m="fRF" cx="180" cy="284" rx="28" ry="13"/></g>
  <g clip-path="url(#${u}mc)"><path fill-rule="evenodd" fill="${SH}" d="${band(128, 170, 84, 96)}"/><ellipse cx="94" cy="150" rx="9" ry="30" fill="${HI}" transform="rotate(10 94 150)"/></g>
  <path data-m="aLF" fill="none" stroke="${PU}" stroke-width="20" stroke-linecap="round"/><path data-m="aRF" fill="none" stroke="${PU}" stroke-width="20" stroke-linecap="round"/>
  <circle data-m="hLF" r="14" fill="${PU}"/><circle data-m="hRF" r="14" fill="${PU}"/>
  <circle data-m="sunO" r="22" fill="#C97F08"/><circle data-m="sunF" r="17" fill="#F5A524"/>
  <g data-m="face">
    <g data-m="eyes"><ellipse cx="124" cy="152" rx="19" ry="22" fill="#fff" stroke="${DK}" stroke-width="4"/><ellipse cx="176" cy="152" rx="19" ry="22" fill="#fff" stroke="${DK}" stroke-width="4"/>
      <circle data-m="pL" cx="124" cy="152" r="10" fill="#1E1B2E"/><circle data-m="pR" cx="176" cy="152" r="10" fill="#1E1B2E"/></g>
    <g data-m="happyE" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0"><path d="M108 158 Q124 140 140 158"/><path d="M160 158 Q176 140 192 158"/></g>
    <ellipse cx="100" cy="180" rx="11" ry="7" fill="#FF7A59" fill-opacity=".55"/><ellipse cx="200" cy="180" rx="11" ry="7" fill="#FF7A59" fill-opacity=".55"/>
    <path d="M136 192 Q150 206 164 192" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
  </g>`

const fresh = (): MiniState => ({ x: 0, y: 0, phase: 0, amt: 0, pop: 0.05, sx: 1, sy: 1, lean: 0, look: 0, wave: 0, wt: 0, happy: 0, cheer: 0, hop: 0, hx: 0, roll: 0 })

/**
 * A mini Vibe (40% size): the same design, simplified (no separate head, no arm outline layer), driven by a run cycle.
 * Used in the lesson ending: three minis pop out of Vibe and slide after him. Hidden until the scene calls show(true).
 */
export const MiniVibe = forwardRef<MiniHandle>(function MiniVibe(_props, ref) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const g = useRef<SVGGElement>(null)
  const sh = useRef<SVGEllipseElement>(null)
  const state = useRef<MiniState>(fresh())
  const visible = useRef(false)
  const markup = useMemo(() => ({ __html: miniMarkup(`m${uid}`) }), [uid])

  useImperativeHandle(
    ref,
    () => ({
      m: state.current,
      show: (on) => {
        visible.current = on
        g.current?.setAttribute('visibility', on ? 'visible' : 'hidden')
        sh.current?.setAttribute('visibility', on ? 'visible' : 'hidden')
      },
      reset: () => Object.assign(state.current, fresh()),
    }),
    []
  )

  useLayoutEffect(() => {
    const root = g.current
    const shadow = sh.current
    if (!root || !shadow) return
    const P: Record<string, SVGElement> = {}
    root.querySelectorAll<SVGElement>('[data-m]').forEach((n) => {
      P[n.getAttribute('data-m') as string] = n
    })
    const set = (n: SVGElement, a: Record<string, number | string>) => {
      for (const k in a) n.setAttribute(k, String(a[k]))
    }
    let raf = 0
    let last = performance.now()
    let px: number | null = null
    const MS = MINI_SCALE
    const draw = (m: MiniState, dt: number) => {
      const gp = gaitPose(m.phase, m.amt)
      const air = gp.air + m.hop
      const sc = MS * m.pop
      root.setAttribute('transform', `translate(${m.x} ${m.y - air}) rotate(${m.roll} 0 -22) rotate(${gp.lean + m.lean}) scale(${sc * m.sx} ${sc * m.sy}) translate(-150 ${gp.bob - 296})`)
      ;([['L', 120, gp.fl], ['R', 180, gp.fr]] as const).forEach(([s, fx, f]) => {
        const tf = footT(fx, f, gp.bob)
        P['f' + s + 'O'].setAttribute('transform', tf)
        P['f' + s + 'F'].setAttribute('transform', tf)
      })
      const a = m.amt
      const c = m.cheer
      const ga = gp.arm
      const mix = (idle: number, run: number, up: number) => lerp(lerp(idle, run, a), up, c)
      const l1 = mix(112, 128, 248) + ga
      const l2 = mix(100, 150, 260) + ga * 1.2
      let r1 = mix(68, 52, -68) + ga
      let r2 = mix(80, 30, -80) + ga * 1.2
      if (m.wave > 0) {
        r1 = lerp(r1, -75 + Math.sin(m.wt * Math.PI * 6) * 16, m.wave)
        r2 = lerp(r2, -85 + Math.sin(m.wt * Math.PI * 6 + 1) * 22, m.wave)
      }
      const aL = armPath(82, 186, Math.max(l1, 92), l2)
      const aR = armPath(218, 186, Math.min(r1, c > 0 || m.wave > 0 ? 270 : 88), r2)
      ;[P.aLO, P.aLF].forEach((n) => n.setAttribute('d', aL.d))
      ;[P.aRO, P.aRF].forEach((n) => n.setAttribute('d', aR.d))
      ;[P.hLO, P.hLF].forEach((n) => set(n, { cx: aL.hx, cy: aL.hy }))
      ;[P.hRO, P.hRF].forEach((n) => set(n, { cx: aR.hx, cy: aR.hy }))
      const vx = px == null ? 0 : (m.x - px) / Math.max(dt, 1e-4)
      px = m.x
      m.hx += (clamp(-vx * 0.12, -30, 30) - m.hx) * Math.min(1, dt * 9)
      const hd = hairD(m.hx, -gp.bob * 1.2)
      P.hairO.setAttribute('d', hd)
      P.hairF.setAttribute('d', hd)
      const sx = 220 + m.hx * 1.1
      const sy = 34 - gp.bob * 1.3
      set(P.sunO, { cx: sx, cy: sy })
      set(P.sunF, { cx: sx, cy: sy })
      P.face.setAttribute('transform', `translate(${m.look * 15} 0)`)
      P.pL.setAttribute('cx', String(124 + m.look * 7))
      P.pR.setAttribute('cx', String(176 + m.look * 7))
      P.eyes.setAttribute('opacity', String(1 - m.happy))
      P.happyE.setAttribute('opacity', String(m.happy))
      const af = clamp(1 - air / 20, 0.5, 1)
      set(shadow, { cx: m.x, cy: m.y + 3, rx: 120 * MS * m.pop * m.sx * af, ry: 22 * MS * m.pop * af, opacity: af * af })
    }
    const frame = (now: number) => {
      const dt = Math.min(1 / 30, (now - last) / 1000)
      last = now
      if (visible.current) draw(state.current, dt)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <>
      <ellipse ref={sh} fill="url(#vibeShadowGrad)" visibility="hidden" aria-hidden="true" />
      <g ref={g} visibility="hidden" aria-hidden="true" dangerouslySetInnerHTML={markup} />
    </>
  )
})
