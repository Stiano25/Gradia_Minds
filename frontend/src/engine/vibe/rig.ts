/**
 * The Vibe rig: one joined silhouette (feet, torso, separate head on a neck, two-bone arms, three hair strands and the sun),
 * driven by springs. Ported from the agreed colour-sorting prototype. This file holds the SVG markup and the animation maths;
 * Vibe.tsx wraps it as a React component. Units are the rig's own 300-wide box; `scale` maps them to the stage.
 */
import { ease, clamp, lerp, Timeline } from './motion'
import { VIBE_PROFILE, VIBE_T, type VibePose } from './timings'

export type { VibePose }

export type VibeState = 'idle' | 'watch' | 'point' | 'joy' | 'no' | 'encourage' | 'goggles' | 'crouch' | 'slide' | 'armsUp'
/** What Vibe wears. 'none' and 'goggles' are drawn today; more (hat, cape...) are added in docs/vibe-rig-spec.md. */
export type VibeCostume = 'none' | 'goggles'
export type VibeLook = { x: number; y: number } | 'front' | null

export type VibeHandle = {
  /** Set the state; the promise resolves true when its sequence has played (false if it was replaced). Same as the `state` prop. */
  setState: (s: VibeState) => Promise<boolean>
  setPos: (x: number, y: number) => void
  getPos: () => { x: number; y: number }
  setTilt: (deg: number) => void
  /** Slide speed in px/s: hair and sun stream back. */
  setStream: (v: number) => void
  squash: (sx: number, sy: number) => void
  lean: (deg: number) => void
  /** Happy closed-eye smile on or off (used in the ending). */
  happy: (on: boolean) => void
  lookAt: (look: VibeLook) => void
  jump: (h: number, ms: number, shimmy: boolean) => Promise<boolean>
  /** One small hop from where Vibe stands to (x, y). */
  hopTo: (x: number, y: number) => Promise<boolean>
  /** A static pose with no sequence (cheer, watch, idle...). The states above are usually what you want. */
  pose: (p: VibePose) => void
  /** Back to the start: standing, eyes open, no goggles. */
  reset: () => void
}

type Spring = { x: number; v: number; t: number; k: number; d: number }
const spring = (v: number, k: number, d: number): Spring => ({ x: v, v: 0, t: v, k, d })

const DK = '#3F2A7A'
const PU = '#5B3FA8'
const SH = '#4A3392'
const HI = '#8E78CF'
export const BODY = 'M150 90 C 196 90 226 126 230 176 C 236 238 204 280 150 280 C 96 280 64 238 70 176 C 74 126 104 90 150 90 Z'
const HEAD = 'M70 164 a80 74 0 1 0 160 0 a80 74 0 1 0 -160 0 Z'
const NECK = { x: 150, y: 205 }
const band = (cx: number, cy: number, rx: number, ry: number) => `M-400 -400 H800 V800 H-400 Z M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`
export const STRANDS = [
  [108, 118, 118, 82, 158, 54, 206, 38],
  [146, 96, 160, 72, 184, 54, 210, 42],
  [188, 106, 196, 84, 206, 64, 216, 48],
]
export const hairD = (ox: number, oy: number) => STRANDS.map((s) => `M${s[0]} ${s[1]} C ${s[2] + ox * 0.25} ${s[3] + oy * 0.25}, ${s[4] + ox * 0.6} ${s[5] + oy * 0.6}, ${s[6] + ox} ${s[7] + oy}`).join(' ')
export const armPath = (sx: number, sy: number, a1: number, a2: number) => {
  const r = Math.PI / 180
  const L = 30
  const ex = sx + L * Math.cos(a1 * r)
  const ey = sy + L * Math.sin(a1 * r)
  const hx = ex + L * Math.cos(a2 * r)
  const hy = ey + L * Math.sin(a2 * r)
  return { d: `M${sx} ${sy} Q ${2 * ex - (sx + hx) / 2} ${2 * ey - (sy + hy) / 2} ${hx} ${hy}`, hx, hy, ux: Math.cos(a2 * r), uy: Math.sin(a2 * r) }
}

const FOOT = (n: string, cx: number, fill: string, extra = '') => `<ellipse data-v="${n}" cx="${cx}" cy="284" rx="28" ry="13" fill="${fill}" ${extra}/>`

/** The rig's SVG markup. `u` makes the clip-path ids unique when more than one Vibe is on a page. */
export const vibeMarkup = (u: string) => `<defs>
      <clipPath id="${u}vbClip"><path d="${BODY}"/></clipPath>
      <clipPath id="${u}vhClip"><path d="${HEAD}"/></clipPath>
      <clipPath id="${u}veL"><ellipse data-v="veLc" cx="124" cy="152" rx="19" ry="22"/></clipPath>
      <clipPath id="${u}veR"><ellipse data-v="veRc" cx="176" cy="152" rx="19" ry="22"/></clipPath>
      <clipPath id="${u}vmClip"><path data-v="vmClipP" d="M0 0"/></clipPath>
    </defs>
    <g data-v="vSquash">
      <g data-v="hb1">
        <path data-v="hairO" fill="none" stroke="${DK}" stroke-width="23" stroke-linecap="round"/>
        <g data-v="gogBack" opacity="0"><path d="M52 160 Q150 124 248 160" fill="none" stroke="#1E1B2E" stroke-width="14" stroke-linecap="round"/></g>
        <path d="${HEAD}" fill="${DK}" stroke="${DK}" stroke-width="10" stroke-linejoin="round"/>
      </g>
      <g data-v="uOut">
        <g fill="${DK}" stroke="${DK}" stroke-width="10" stroke-linejoin="round"><path d="${BODY}"/><circle data-v="hLO" r="14"/><circle data-v="hRO" r="14"/></g>
        <path data-v="aLO" fill="none" stroke="${DK}" stroke-width="30" stroke-linecap="round"/>
        <path data-v="aRO" fill="none" stroke="${DK}" stroke-width="30" stroke-linecap="round"/>
        <path data-v="fO" fill="none" stroke="${DK}" stroke-width="19" stroke-linecap="round"/>
      </g>
      <g stroke="${DK}" stroke-width="10" stroke-linejoin="round">${FOOT('fLo', 120, DK)}${FOOT('fRo', 180, DK)}</g>
      <g data-v="hb2"><path data-v="hairF" fill="none" stroke="${PU}" stroke-width="13" stroke-linecap="round"/></g>
      <g data-v="uFil">
        <path d="${BODY}" fill="${PU}"/>
        <g clip-path="url(#${u}vbClip)">
          <g data-v="tBand"><path fill-rule="evenodd" fill="${SH}" d="${band(128, 170, 84, 96)}"/></g>
          <ellipse data-v="tHi" cx="92" cy="226" rx="6.5" ry="22" fill="${HI}" transform="rotate(10 92 226)"/>
          <ellipse data-v="chinSh" cx="150" cy="248" rx="58" ry="13" fill="${DK}" fill-opacity=".4"/>
        </g>
      </g>
      <g>${FOOT('fLf', 120, PU)}${FOOT('fRf', 180, PU)}<ellipse data-v="fLs" cx="120" cy="286" rx="26" ry="10" fill="${DK}" fill-opacity=".45"/><ellipse data-v="fRs" cx="180" cy="286" rx="26" ry="10" fill="${DK}" fill-opacity=".45"/></g>
      <g data-v="hf1">
        <path d="${HEAD}" fill="${PU}"/>
        <g clip-path="url(#${u}vhClip)">
          <g data-v="hBand"><path fill-rule="evenodd" fill="${SH}" d="${band(138, 152, 76, 70)}"/></g>
          <ellipse data-v="hHi" cx="112" cy="116" rx="22" ry="9" fill="${HI}" transform="rotate(-34 112 116)"/>
        </g>
      </g>
      <g data-v="uFront">
        <g data-v="frontR"><path data-v="aRO2" fill="none" stroke="${DK}" stroke-width="30" stroke-linecap="round"/><circle data-v="hRO2" r="19" fill="${DK}"/></g>
        <path data-v="aLF" fill="none" stroke="${PU}" stroke-width="20" stroke-linecap="round"/>
        <path data-v="aRF" fill="none" stroke="${PU}" stroke-width="20" stroke-linecap="round"/>
        <path data-v="fF" fill="none" stroke="${PU}" stroke-width="9" stroke-linecap="round"/>
        <circle data-v="hLF" r="14" fill="${PU}"/><circle data-v="hRF" r="14" fill="${PU}"/>
      </g>
      <g data-v="hf2">
        <circle data-v="sunO" r="22" fill="#C97F08"/><circle data-v="sunF" r="17" fill="#F5A524"/><circle data-v="sunG" r="5" fill="#fff" fill-opacity=".55"/>
        <g data-v="vFace">
          <g data-v="eyesOpen">
            <ellipse data-v="ewL" cx="124" cy="152" rx="19" ry="22" fill="#fff"/><ellipse data-v="ewR" cx="176" cy="152" rx="19" ry="22" fill="#fff"/>
            <g clip-path="url(#${u}veL)"><circle data-v="pL" r="9.5" fill="#1E1B2E"/><circle data-v="gL" r="3.5" fill="#fff"/></g>
            <g clip-path="url(#${u}veR)"><circle data-v="pR" r="9.5" fill="#1E1B2E"/><circle data-v="gR" r="3.5" fill="#fff"/></g>
            <ellipse data-v="eoL" cx="124" cy="152" rx="19" ry="22" fill="none" stroke="${DK}" stroke-width="4"/><ellipse data-v="eoR" cx="176" cy="152" rx="19" ry="22" fill="none" stroke="${DK}" stroke-width="4"/>
          </g>
          <g data-v="eyesHappy" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"><path d="M108 158 Q124 140 140 158"/><path d="M160 158 Q176 140 192 158"/></g>
          <g data-v="eyesClosed" fill="none" stroke="${DK}" stroke-width="6" stroke-linecap="round" opacity="0"><path d="M106 150 Q124 162 142 150"/><path d="M158 150 Q176 162 194 150"/></g>
          <path data-v="brows" fill="none" stroke="${DK}" stroke-width="5.5" stroke-linecap="round"/>
          <ellipse cx="100" cy="180" rx="11" ry="7" fill="#FF7A59" fill-opacity=".55"/><ellipse cx="200" cy="180" rx="11" ry="7" fill="#FF7A59" fill-opacity=".55"/>
          <path data-v="mOpen" fill="#2A1D55" stroke="#2A1D55" stroke-width="3" stroke-linejoin="round"/>
          <g clip-path="url(#${u}vmClip)"><ellipse data-v="tongue" rx="13" ry="8" fill="#FF7A59"/></g>
          <path data-v="mLine" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
        </g>
        <g data-v="gogFront" style="display:none">
          <path d="M98 152 L66 156 M202 152 L234 156" fill="none" stroke="#1E1B2E" stroke-width="11" stroke-linecap="round"/>
          <rect x="93" y="125" width="114" height="54" rx="25" fill="#1E1B2E"/>
          <rect x="99" y="131" width="48" height="42" rx="19" fill="#2C2850" stroke="#4A4478" stroke-width="2"/>
          <rect x="153" y="131" width="48" height="42" rx="19" fill="#2C2850" stroke="#4A4478" stroke-width="2"/>
          <path d="M108 146 L120 137 M162 146 L174 137" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".92"/>
          <circle cx="128" cy="136" r="2.6" fill="#fff" opacity=".75"/><circle cx="182" cy="136" r="2.6" fill="#fff" opacity=".75"/>
        </g>
      </g>
    </g>`

/** Targets for each pose. Left arm angles stay in 90..270 so it swings out to the left, never across the body. */
const RIG: Record<VibePose, Record<string, number>> = {
  idle: { lean: 0, l1: 112, l2: 100, r1: 68, r2: 80, finger: 0, eyeOpen: 1, happy: 0, browOp: 0, browTilt: 0, smile: 0.8, open: 0, front: 0, hdrop: 0, hrot: 0 },
  point: { lean: -3, r1: -20, r2: -25, finger: 1 },
  watch: { lean: -6, r1: 60, r2: 160, smile: 0.4, front: 1 },
  cheer: { l1: 248, l2: 260, r1: -68, r2: -80, happy: 1, smile: 1, open: 0.9 },
  encourage: { lean: 7, r1: 30, r2: -60, eyeOpen: 0.72, browOp: 1, browTilt: -0.5, smile: 0.7, hrot: 6 },
  oops: { browOp: 1, browTilt: 1, smile: -0.8, eyeOpen: 0.9 },
}
const POSE_KEYS = ['lean', 'l1', 'l2', 'r1', 'r2', 'finger', 'eyeOpen', 'happy', 'browOp', 'browTilt', 'smile', 'open', 'hdrop', 'hrot']

const T = VIBE_T

export type Rig = ReturnType<typeof createRig>

/** Builds the rig on an element that already holds vibeMarkup. Returns the handle plus start/destroy. */
export const createRig = (host: SVGGElement, shadow: SVGEllipseElement, o: { scale: number; x: number; y: number; timeline: Timeline; onDone?: (s: VibeState) => void }) => {
  const tl = o.timeline
  const VS = o.scale
  const V: Record<string, SVGElement> = {}
  host.querySelectorAll<SVGElement>('[data-v]').forEach((n) => {
    V[n.getAttribute('data-v') as string] = n
  })
  V.root = host
  const set = (n: Element, a: Record<string, string | number>) => {
    for (const k in a) n.setAttribute(k, String(a[k]))
  }

  let posX = o.x
  let posY = o.y
  let yaw = 0
  let prevYaw = 0
  let jumpY = 0
  let prevJumpY = 0
  let blink = 0
  let lookPt: VibeLook = null
  let curPose: VibePose = 'idle'
  let frontOn = 0
  let gogK = 0
  let gogWorn = false // goggles from the costume prop
  let gogFromState = false // goggles put on by the goggles state: they stay through crouch, slide and armsUp
  let streamV = 0
  let breathT = 0
  let clock = 0
  let lastT = performance.now()
  let nextBlink = 1.5
  let blinkStart = -1
  let token = 0
  let alive = true
  let raf = 0

  const R: Record<string, Spring> = {
    lean: spring(0, 120, 18), l1: spring(112, 170, 22), l2: spring(100, 170, 22), r1: spring(68, 170, 22), r2: spring(80, 170, 22),
    finger: spring(0, 200, 26), eyeOpen: spring(1, 260, 26), happy: spring(0, 220, 26), browOp: spring(0, 200, 26), browTilt: spring(0, 200, 24),
    smile: spring(0.8, 200, 22), open: spring(0, 220, 20), sx: spring(1, 420, 16), sy: spring(1, 420, 16),
    eyeClose: spring(0, 160, 22), px: spring(2, 300, 30), py: spring(2, 300, 30), hx: spring(0, 80, 6), hy: spring(0, 80, 6),
    hdrop: spring(0, 70, 14), hrot: spring(0, 70, 14), tilt: spring(0, 220, 24),
    // torso follows the head late and damped: critically damped, about 120 ms behind (T.torsoLag)
    tx: spring(0, 278, 33), tr: spring(0, 278, 33),
  }
  const setDirect = (k: string, v: number) => {
    R[k].x = v
    R[k].t = v
    R[k].v = 0
  }

  const pose = (name: VibePose) => {
    curPose = name
    const p: Record<string, number> = Object.assign({}, RIG.idle, RIG[name])
    // oops keeps the torso and arms exactly where they were: only the face and head move
    if (name === 'oops') {
      ;['lean', 'l1', 'l2', 'r1', 'r2'].forEach((key) => {
        p[key] = R[key].t
      })
      p.front = frontOn
    }
    const [k, d] = VIBE_PROFILE[name]
    POSE_KEYS.forEach((key) => {
      R[key].t = p[key]
      R[key].k = k
      R[key].d = d
    })
    frontOn = p.front
  }

  const draw = () => {
    const br = Math.sin((breathT * Math.PI * 2) / (T.breath.ms / 1000)) * 0.014
    const idleSway = Math.sin((clock * Math.PI * 2) / (T.sway.ms / 1000))
    const lean = R.lean.x
    // torso: sway + late counter-motion, breathes by scaling up from the feet (no vertical offset)
    const U = `translate(${idleSway * 1.4 + R.tx.x} 0) rotate(${lean + idleSway * 0.3 + R.tr.x} 150 290) translate(150 296) scale(${1 + br * 0.35} ${1 + br}) translate(-150 -296)`
    // head: pivots at the neck. yaw squashes the width a touch, shifts it, rolls it a little; the face slides further
    const H = `translate(${yaw * 3} ${R.hdrop.x * 8}) rotate(${yaw * 6 + R.hrot.x} ${NECK.x} ${NECK.y}) translate(${NECK.x} ${NECK.y}) scale(${1 - 0.06 * Math.abs(yaw)} ${1 - 0.03 * R.hdrop.x}) translate(${-NECK.x} ${-NECK.y})`
    V.root.setAttribute('transform', `translate(${posX} ${posY + jumpY}) rotate(${R.tilt.x} ${150 * VS} ${294 * VS}) scale(${VS})`)
    V.vSquash.setAttribute('transform', `translate(150 296) scale(${R.sx.x} ${R.sy.x}) translate(-150 -296)`)
    ;['uOut', 'uFil', 'uFront'].forEach((id) => V[id].setAttribute('transform', U))
    ;['hb1', 'hb2', 'hf1', 'hf2'].forEach((id) => V[id].setAttribute('transform', `${U} ${H}`))
    // contact shadow: shrinks and fades when Vibe is in the air, squashes wider on landing
    const air = clamp(1 + jumpY / 90, 0.4, 1)
    set(shadow, { cx: posX + 150 * VS, cy: posY + 294 * VS, rx: 92 * VS * R.sx.x * air, ry: 20 * VS * air, opacity: Math.pow(air, 1.5), transform: `rotate(${R.tilt.x} ${posX + 150 * VS} ${posY + 294 * VS})` })
    // goggles belong to the head group: they ride its transform; the lenses slide with the face
    V.gogBack.setAttribute('opacity', String(clamp(gogK * 2, 0, 1)))
    V.gogFront.style.display = gogK > 0.01 ? '' : 'none'
    V.gogFront.setAttribute('transform', `translate(${yaw * 17} ${R.hdrop.x * 3}) translate(150 152) scale(${gogK}) translate(-150 -152)`)
    // cel shading rides on the rig: head bands slide with yaw, torso bands follow the lean
    V.hBand.setAttribute('transform', `translate(${yaw * 14} 0)`)
    V.hHi.setAttribute('transform', `translate(${yaw * 20} 0) rotate(-34 112 116)`)
    V.tBand.setAttribute('transform', `translate(${lean * 1.8 + R.tx.x * 2} 0)`)
    V.tHi.setAttribute('transform', `translate(${lean * 0.8} 0) rotate(10 92 226)`)
    V.chinSh.setAttribute('transform', `translate(${yaw * 7} ${R.hdrop.x * 7})`)
    V.vFace.setAttribute('transform', `translate(${yaw * 17} ${R.hdrop.x * 3})`)
    const ox = R.hx.x
    const oy = R.hy.x
    const hd = hairD(ox, oy)
    V.hairO.setAttribute('d', hd)
    V.hairF.setAttribute('d', hd)
    const sx = 220 + ox * 1.1
    const sy = 34 + oy * 1.1
    set(V.sunO, { cx: sx, cy: sy })
    set(V.sunF, { cx: sx, cy: sy })
    set(V.sunG, { cx: sx - 6, cy: sy - 6 })
    const aL = armPath(82, 186, R.l1.x, R.l2.x)
    const aR = armPath(218, 186, R.r1.x, R.r2.x)
    ;[V.aLO, V.aLF].forEach((n) => n.setAttribute('d', aL.d))
    ;[V.aRO, V.aRF, V.aRO2].forEach((n) => n.setAttribute('d', aR.d))
    ;[V.hLO, V.hLF].forEach((n) => set(n, { cx: aL.hx, cy: aL.hy }))
    ;[V.hRO, V.hRF, V.hRO2].forEach((n) => set(n, { cx: aR.hx, cy: aR.hy }))
    const fd = `M${aR.hx} ${aR.hy} L${aR.hx + aR.ux * 16} ${aR.hy + aR.uy * 16}`
    const fo = clamp(R.finger.x, 0, 1)
    set(V.fO, { d: fd, opacity: fo })
    set(V.fF, { d: fd, opacity: fo })
    V.frontR.style.display = frontOn ? '' : 'none'
    const ec = clamp(R.eyeClose.x, 0, 1)
    const eo = clamp(R.eyeOpen.x, 0.05, 1.2)
    const open = eo * (1 - blink) * (1 - ec)
    const ry = Math.max(1, 22 * open)
    const cy = 152 + (1 - eo) * 6
    // turning squeezes the eye on the side the face turns towards
    const rxL = 19 * (1 - 0.25 * Math.max(0, -yaw))
    const rxR = 19 * (1 - 0.25 * Math.max(0, yaw))
    ;[V.ewL, V.eoL, V.veLc].forEach((n) => set(n, { cy, ry, rx: rxL }))
    ;[V.ewR, V.eoR, V.veRc].forEach((n) => set(n, { cy, ry, rx: rxR }))
    const px = R.px.x
    const py = R.py.x
    set(V.pL, { cx: 124 + px, cy: cy + py })
    set(V.pR, { cx: 176 + px, cy: cy + py })
    set(V.gL, { cx: 128 + px, cy: cy + py - 5 })
    set(V.gR, { cx: 180 + px, cy: cy + py - 5 })
    const hp = clamp(R.happy.x, 0, 1)
    V.eyesOpen.setAttribute('opacity', String((1 - hp) * (ec > 0.85 ? 0 : 1)))
    V.eyesHappy.setAttribute('opacity', String(hp))
    V.eyesClosed.setAttribute('opacity', String(ec * (1 - hp)))
    const t = R.browTilt.x
    set(V.brows, { d: `M104 ${138 + 4 * t} Q122 130 140 ${130 - 8 * t} M160 ${130 - 8 * t} Q178 130 196 ${138 + 4 * t}`, opacity: clamp(R.browOp.x, 0, 1) })
    const sm = R.smile.x
    const op = clamp(R.open.x, 0, 1)
    const w = 14 + op * 8
    const y0 = 190 + (sm < 0 ? 4 : 0)
    const od = `M${150 - w} ${y0} Q150 ${y0 - 2} ${150 + w} ${y0} Q150 ${y0 + 12 * sm + 40 * op} ${150 - w} ${y0} Z`
    const oo = clamp(op * 4, 0, 1)
    set(V.mOpen, { d: od, opacity: oo })
    V.vmClipP.setAttribute('d', od)
    set(V.tongue, { cx: 150, cy: y0 + 26 * op, opacity: oo })
    set(V.mLine, { d: `M${150 - 14} ${y0} Q150 ${y0 + 12 * sm} ${150 + 14} ${y0}`, opacity: 1 - oo })
  }

  const frame = (now: number) => {
    if (!alive) return
    const dt = Math.min(1 / 30, (now - lastT) / 1000) * tl.speed
    lastT = now
    clock += dt
    breathT += dt
    if (lookPt === 'front') {
      R.px.t = 0
      R.py.t = 2
    } else {
      const p = lookPt || { x: 512, y: 330 }
      const lx = (p.x - posX) / VS - 150
      const ly = (p.y - posY - jumpY) / VS - 152
      const len = Math.hypot(lx, ly) || 1
      R.px.t = (lx / len) * 6.5
      R.py.t = (ly / len) * 6.5
    }
    const d1 = Math.max(dt, 1e-4)
    const vy = (jumpY - prevJumpY) / d1
    prevJumpY = jumpY
    const yv = (yaw - prevYaw) / d1
    prevYaw = yaw
    // torso counter-motion (<= 20% of the head turn, late and damped); hair and sun lag last
    R.tx.t = -yaw * 2.4
    R.tr.t = -yaw * 0.9
    R.hx.t = clamp(-R.lean.v * 0.45 - yv * 3.5 - streamV * 0.03, -40, 40)
    R.hy.t = clamp(vy * 0.06 - streamV * 0.006, -30, 30)
    const gogT = gogWorn || gogFromState ? 1 : 0
    if (!popping) gogK = gogT ? 1 : Math.max(0, gogK - dt * 8)
    if (!tl.reduced) {
      for (const k in R) {
        const s = R[k]
        s.v += (s.k * (s.t - s.x) - s.d * s.v) * dt
        s.x += s.v * dt
      }
    } else for (const k in R) R[k].x = R[k].t
    if (clock >= nextBlink && blinkStart < 0) blinkStart = clock
    if (blinkStart >= 0) {
      const u = (clock - blinkStart) / (T.blink.ms / 1000)
      blink = u < 0.5 ? u * 2 : u < 1 ? (1 - u) * 2 : 0
      if (u >= 1) {
        blinkStart = -1
        blink = 0
        nextBlink = clock + (Math.random() < 0.2 ? 0.2 : 2.5 + Math.random() * 2.5)
      }
    }
    draw()
    raf = requestAnimationFrame(frame)
  }
  let popping = false

  async function jump(h: number, d: number, shimmy: boolean) {
    const my = token
    R.sx.t = 1.1
    R.sy.t = 0.84 // anticipation: crouch
    if (!(await tl.wait(d * 0.25))) return false
    R.sx.t = 0.93
    R.sy.t = 1.12 // launch: stretch
    if (!(await tl.tween(d * 0.75, (_e, t) => { jumpY = -Math.sin(Math.PI * t) * h }))) return false
    jumpY = 0
    R.sx.t = 1.14
    R.sy.t = 0.82 // land: squash
    if (!(await tl.wait(90))) return false
    R.sx.t = 1
    R.sy.t = 1
    if (shimmy && !(await tl.tween(520, (_e, t) => { R.lean.t = Math.sin(t * Math.PI * 4) * 6 * (1 - t) }))) return false
    if (my === token) R.lean.t = Object.assign({}, RIG.idle, RIG[curPose]).lean
    return true
  }

  /** "No": the HEAD turns (yaw). Three slow turns, left / right / left, small -> big -> small, sine in and out. Torso and feet are not driven here. */
  async function shake(d: number) {
    const ok = await tl.tween(d, (_e, t) => { yaw = -Math.sin(t * Math.PI * 3) * Math.sin(Math.PI * t) })
    yaw = 0
    return ok
  }

  /** Oops: sad brows and frown first, THEN the head droops, THEN the eyes close softly, THEN three slow head turns, THEN the eyes reopen slowly. */
  async function playNo(my: number) {
    pose('oops')
    const live = () => my === token && alive
    if (!(await tl.wait(T.oopsBrows.ms)) || !live()) return false
    if (!(await tl.tween(T.droop.ms, (e) => setDirect('hdrop', e), ease.inOutSine)) || !live()) return false
    if (!(await tl.tween(T.eyeClose.ms, (e) => setDirect('eyeClose', e), ease.inOutSine)) || !live()) return false
    if (!(await shake(T.shake.ms)) || !live()) return false
    const ok = await tl.tween(T.eyeReopen.ms, (e) => setDirect('eyeClose', 1 - e), ease.inOutSine)
    return ok && live()
  }

  /** A small anticipation before pointing: the arm draws back and Vibe leans away, then points. */
  async function playPoint(my: number) {
    pose('point')
    R.r1.t = 84
    R.r2.t = 110
    R.lean.t = 5
    if (!(await tl.wait(T.anticipate.ms)) || my !== token) return false
    pose('point')
    return true
  }

  /** Goggles pop on (200 ms, overshoot) while Vibe gives one confident nod. They sit in the head group, so they turn with it. */
  async function playGoggles(my: number) {
    popping = true
    gogFromState = true
    const pop = tl.tween(T.goggles.ms, (e) => { gogK = e }, ease.outBack)
    if (!(await tl.wait(90)) || my !== token) { popping = false; return false }
    R.hdrop.k = 320
    R.hdrop.d = 24
    R.hdrop.t = 1.3
    await tl.wait(130)
    R.hdrop.t = 0
    await pop
    popping = false
    await tl.wait(40)
    return my === token
  }

  const lookDefault = () => { lookPt = null }

  function setState(s: VibeState): Promise<boolean> {
    token += 1
    const my = token
    const done = (ok: boolean) => {
      if (ok && my === token) o.onDone?.(s)
      return ok
    }
    if (s === 'idle' || s === 'watch' || s === 'encourage' || s === 'point' || s === 'no') gogFromState = false
    switch (s) {
      case 'idle':
      case 'watch':
      case 'encourage':
        pose(s)
        return Promise.resolve(true)
      case 'point':
        return playPoint(my).then(done)
      case 'joy':
        pose('cheer')
        return Promise.all([jump(32, 680, true), tl.wait(T.cheer.ms)]).then(([a, b]) => done(a && b))
      case 'no':
        return playNo(my).then(done)
      case 'goggles':
        lookPt = 'front'
        return playGoggles(my).then(done)
      case 'crouch': {
        // sit low, lean back (anticipation)
        R.lean.t = -9
        R.sx.t = 1.14
        R.sy.t = 0.78
        R.tilt.t = 0
        return tl.wait(T.slide.crouch).then(done)
      }
      case 'slide':
        pose('cheer')
        R.lean.t = 0
        R.sx.t = 1.05
        R.sy.t = 0.93
        return Promise.resolve(true)
      case 'armsUp': {
        // landing: squash, arms up
        streamV = 0
        R.tilt.t = 0
        R.lean.t = 0
        pose('cheer')
        lookPt = 'front'
        R.sx.t = 1.28
        R.sy.t = 0.76
        return tl.wait(120).then((ok) => {
          if (ok && my === token) {
            R.sx.t = 1
            R.sy.t = 1
          }
          return done(ok)
        })
      }
    }
  }

  const handle: VibeHandle = {
    setState,
    setPos: (x, y) => { posX = x; posY = y },
    getPos: () => ({ x: posX, y: posY }),
    setTilt: (deg) => { R.tilt.t = deg },
    setStream: (v) => { streamV = v },
    squash: (sx, sy) => { R.sx.t = sx; R.sy.t = sy },
    lean: (deg) => { R.lean.t = deg },
    happy: (on) => { R.happy.t = on ? 1 : 0; R.smile.t = on ? 1 : 0.8 },
    lookAt: (l) => { lookPt = l },
    jump: (h, ms, shimmy) => jump(h, ms, shimmy),
    hopTo: async (x1, y1) => {
      const x0 = posX
      const y0 = posY
      R.sx.t = 1.1
      R.sy.t = 0.84
      if (!(await tl.wait(90))) return false
      R.sx.t = 0.94
      R.sy.t = 1.1
      const ok = await tl.tween(300, (e, t) => { posX = lerp(x0, x1, e); posY = lerp(y0, y1, e); jumpY = -Math.sin(Math.PI * t) * 56 }, ease.inOutSine)
      jumpY = 0
      R.sx.t = 1.14
      R.sy.t = 0.82
      await tl.wait(80)
      R.sx.t = 1
      R.sy.t = 1
      return ok
    },
    pose: (p) => pose(p),
    reset: () => {
      token += 1
      jumpY = 0
      yaw = 0
      prevYaw = 0
      gogK = 0
      gogFromState = false
      popping = false
      streamV = 0
      setDirect('tilt', 0)
      setDirect('eyeClose', 0)
      setDirect('hdrop', 0)
      R.sx.t = 1
      R.sy.t = 1
      pose('idle')
      lookDefault()
    },
  }

  pose('idle')
  raf = requestAnimationFrame(frame)
  draw()
  return {
    handle,
    setCostume: (c: VibeCostume) => { gogWorn = c === 'goggles' },
    setScalePos: (x: number, y: number) => { posX = x; posY = y },
    destroy: () => { alive = false; cancelAnimationFrame(raf) },
  }
}
