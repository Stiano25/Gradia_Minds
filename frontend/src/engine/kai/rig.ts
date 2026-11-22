/**
 * Kai: the learner mascot (a short, sturdy girl in a coral hoodie, jeans and white sneakers with green soles).
 * Ported from kai-states-v4.html. Every body part is its own SVG group with its own pivot, built once and moved by transforms.
 * GSAP tweens a flat set of pose numbers (P); each frame the rig turns those numbers into transforms, leg IK, springs and face shapes.
 * One call to createKai makes one independent Kai (its own pose, springs, timers and element ids).
 * Kai's art is drawn in a 300-wide, ~460-tall box with the feet at y=452; FIT maps that into the old 300 x 300 Vibe box
 * (feet at box (150, 292)) so existing placements still land right.
 */
import { gsap } from 'gsap'
import type { VibeHandle, VibeLook, VibePose, VibeState } from './types'

type Mat = number[]
type Pt = [number, number]
type Num = Record<string, number>
type Key = [number, Num, string?, number?]
type ClipDef = { name: string; dur: number; hold?: boolean; keys: Key[]; loop?: (tl: gsap.core.Timeline, t0: number) => void; fx?: (tl: gsap.core.Timeline) => void }
type KNode = {
  id: string
  g: SVGGElement
  parent: KNode | null
  pivot: Pt
  x: number
  y: number
  r: number
  sx: number
  sy: number
  W: Mat
  L: Mat
  custom: Mat | null
  ik: boolean
  rest?: Pt
  cx?: number
  cy?: number
  pre?: (n: KNode) => void
}
type KaiKind = 'idle' | 'greeting' | 'thinking' | 'correct' | 'wrong' | 'encouraging' | 'complete' | 'proud' | 'sleepy'

/** Kai's art box to the old 300 x 300 Vibe box. */
export const KAI_FIT = 0.68
const FEET_Y = 452
const BOX_FEET_Y = 292

const C = { G: '#05BE55', Y: '#FFC81E', CORAL: '#E8715A', MOUTH: '#2A100C' }
let cid = 0
const f = (n: number) => Math.round(n * 10) / 10
const f2 = (n: number) => Math.round(n * 1000) / 1000
const DEG = Math.PI / 180
const NS = 'http://www.w3.org/2000/svg'

function shaded(d: string, base: string, dark: string, dx = -6, dy = -8) {
  const id = 'c' + cid++
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${dark}"/><g clip-path="url(#${id})"><path d="${d}" fill="${base}" transform="translate(${dx} ${dy})"/></g>`
}
const poly = (p: Pt[]) => 'M' + p.map((q) => f(q[0]) + ' ' + f(q[1])).join(' L') + 'Z'
function ell(cx: number, cy: number, rx: number, ry: number, rot = 0, n = 28) {
  const r = (rot * Math.PI) / 180
  const P: Pt[] = []
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n
    const x = rx * Math.cos(a)
    const y = ry * Math.sin(a)
    P.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)])
  }
  return poly(P)
}
function tube(pts: Pt[], ws: number[], N = 14) {
  const P = [pts[0], ...pts, pts[pts.length - 1]]
  const S: number[][] = []
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = P[i], p1 = P[i + 1], p2 = P[i + 2], p3 = P[i + 3]
    for (let k = 0; k < N; k++) {
      const t = k / N, t2 = t * t, t3 = t2 * t
      const c = (j: number) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)
      S.push([c(0), c(1), ws[i] + (ws[i + 1] - ws[i]) * t])
    }
  }
  const e = pts[pts.length - 1]
  S.push([e[0], e[1], ws[ws.length - 1]])
  const nrm = (i: number) => {
    const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)]
    const dx = b[0] - a[0], dy = b[1] - a[1]
    const l = Math.hypot(dx, dy) || 1
    return [-dy / l, dx / l, dx / l, dy / l]
  }
  const L: Pt[] = [], R: Pt[] = []
  S.forEach((s, i) => {
    const [nx, ny] = nrm(i)
    L.push([s[0] + (nx * s[2]) / 2, s[1] + (ny * s[2]) / 2])
    R.push([s[0] - (nx * s[2]) / 2, s[1] - (ny * s[2]) / 2])
  })
  const end: Pt[] = []
  {
    const i = S.length - 1, s = S[i], [nx, ny, dx, dy] = nrm(i), r = s[2] / 2
    for (let j = 1; j < 8; j++) {
      const th = (Math.PI * j) / 8
      end.push([s[0] + nx * r * Math.cos(th) + dx * r * Math.sin(th), s[1] + ny * r * Math.cos(th) + dy * r * Math.sin(th)])
    }
  }
  const stp: Pt[] = []
  {
    const s = S[0], [nx, ny, dx, dy] = nrm(0), r = s[2] / 2
    for (let j = 1; j < 8; j++) {
      const th = (Math.PI * j) / 8
      stp.push([s[0] - nx * r * Math.cos(th) - dx * r * Math.sin(th), s[1] - ny * r * Math.cos(th) - dy * r * Math.sin(th)])
    }
  }
  return poly([...L, ...end, ...R.reverse(), ...stp])
}
const SK = ['#A66B45', '#835030', '#BC7F55']
const LIPS = ['#7A3E2E', '#8F4E3A']
const HAIR = ['#1B120E', '#0A0605']
const DK = '#1B120E'
function nose(skd: string, sk3: string) {
  return `<path d="M146 128 C144 138 143 146 144 152" fill="none" stroke="${skd}" stroke-width="3" opacity=".35" stroke-linecap="round"/>
 <path d="${ell(150, 152, 9.5, 7.5)}" fill="${sk3}" opacity=".9"/><path d="${ell(141.5, 156, 5.5, 4.5, -20)}" fill="${skd}" opacity=".95"/><path d="${ell(158.5, 156, 5.5, 4.5, 20)}" fill="${skd}" opacity=".95"/>
 <ellipse cx="145.5" cy="159" rx="2.4" ry="1.7" fill="#2A1209"/><ellipse cx="154.5" cy="159" rx="2.4" ry="1.7" fill="#2A1209"/><path d="M143 162 C148 165 152 165 157 162" fill="none" stroke="${skd}" stroke-width="2" opacity=".6"/>`
}
const WH = ['#F6F6F2', '#D9DCD6']
const Q = (d: string, c: string[]) => shaded(d, c[0], c[1], -6, -7)
const FL = (d: string, c: string) => `<path d="${d}" fill="${c}"/>`
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const M0 = { cx: 150, sY: 200, hipY: 318, sw: 58, hw: 60 }
const Td = (M: typeof M0, len: number, flare: number, ease = 4, top = 8) => {
  const cx = M.cx, sx = M.sw + ease, y0 = M.sY + top, y1 = M.hipY + len, hx = M.hw + ease + flare
  return `M${cx - sx} ${y0} C${cx - sx - 2} ${y0 + 30} ${cx - hx + 4} ${y1 - 40} ${cx - hx} ${y1} Q${cx} ${y1 + 8} ${cx + hx} ${y1} C${cx + hx - 4} ${y1 - 40} ${cx + sx + 2} ${y0 + 30} ${cx + sx} ${y0} C${cx + sx - 14} ${y0 - 10} ${cx - sx + 14} ${y0 - 10} ${cx - sx} ${y0}Z`
}
const clipD = (d: string, inner: string) => {
  const id = 'k' + cid++
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`
}
const clampN = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x))
const CORALS = ['#E8715A', '#C94E37']
const JEAN = ['#2F4E7E', '#223A60']

function ikSolve(Sx: number, Sy: number, Tx: number, Ty: number, l1: number, l2: number, px: number, py: number) {
  let dx = Tx - Sx, dy = Ty - Sy, d = Math.hypot(dx, dy) || 1
  const dm = l1 + l2 - 1.5, dn = Math.abs(l1 - l2) + 2
  if (d > dm) { dx *= dm / d; dy *= dm / d; d = dm } else if (d < dn) { dx *= dn / d; dy *= dn / d; d = dn }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a))
  const mx = Sx + (dx * a) / d, my = Sy + (dy * a) / d, nx = -dy / d, ny = dx / d
  const e1: Pt = [mx + nx * h, my + ny * h], e2: Pt = [mx - nx * h, my - ny * h]
  const s1 = (e1[0] - Sx) * px + (e1[1] - Sy) * py, s2 = (e2[0] - Sx) * px + (e2[1] - Sy) * py
  return [[Sx, Sy], s1 >= s2 ? e1 : e2, [Sx + dx, Sy + dy]] as Pt[]
}

const hash = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
const CONF = Array.from({ length: 56 }, (_, i) => {
  const a = (-90 + (hash(i) - 0.5) * 170) * DEG, v = 140 + hash(i + 99) * 170
  return { x0: (hash(i + 7) - 0.5) * 120, vt: 70 + hash(i + 31) * 110, vx: Math.cos(a) * v * 1.6, vy: Math.sin(a) * v * 1.2, c: [C.G, C.Y, C.CORAL, '#fff', '#7B5BD6', '#2FB5A3'][i % 6], z: 7 + (i % 3) * 3, spin: 200 + ((i * 71) % 400) }
})

const mul = (A: Mat, B: Mat): Mat => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]]
const inv = (M: Mat): Mat => { const d = M[0] * M[3] - M[1] * M[2]; return [M[3] / d, -M[1] / d, -M[2] / d, M[0] / d, (M[2] * M[5] - M[3] * M[4]) / d, (M[1] * M[4] - M[0] * M[5]) / d] }
const app = (M: Mat, x: number, y: number): Pt => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]]
const trans = (x: number, y: number): Mat => [1, 0, 0, 1, x, y]
const rotM = (a: number): Mat => { const c = Math.cos(a * DEG), s = Math.sin(a * DEG); return [c, s, -s, c, 0, 0] }
const IDM: Mat = [1, 0, 0, 1, 0, 0]

const [sk, skd, sk3] = SK
const [lipU, lipL] = LIPS
const SKN = [sk, skd]
const T0 = Td(M0, 6, 4, 6, 8)
const SHO = { L: [98, 222] as Pt, R: [202, 222] as Pt }
const UA = 52, FA = 54, THIGH = 62.1, SHIN = 56.2
const ANKW: Pt[] = [[123, 436], [177, 436]]
const HEAD_D = 'M90 118 C88 80 114 60 150 60 C186 60 212 80 210 118 C210 138 206 150 198 162 C188 178 172 190 150 190 C128 190 112 178 102 162 C94 150 90 138 90 118Z'
const STAR1 = 'M0 -1 Q.14 -.14 1 0 Q.14 .14 0 1 Q-.14 .14 -1 0 Q-.14 -.14 0 -1Z'

function handFist(sd: 'L' | 'R') {
  const x = sd === 'R' ? -1 : 1, H = [SHO[sd][0], 328], u = [0, 1], n = [x, 0]
  const s = Q(ell(H[0], H[1], 14.6, 13.6, 90), SKN)
  let c = ''
  const kx = H[0] + u[0] * 6, ky = H[1] + u[1] * 6
  ;[-6, 0, 6].forEach((o) => { c += `<path d="M${f(kx + n[0] * o - u[0] * 4)} ${f(ky + n[1] * o - u[1] * 4)} L${f(kx + n[0] * o + u[0] * 6)} ${f(ky + n[1] * o + u[1] * 6)}" stroke="${skd}" stroke-width="2.2" stroke-linecap="round"/>` })
  c += `<path d="${ell(H[0] + n[0] * 9, H[1] - 2, 8, 5, sd === 'R' ? 110 : 70)}" fill="${sk3}"/>`
  return s + `<g id="fdet-${sd}" opacity="0">${c}</g>`
}
function handPoint(sd: 'L' | 'R') {
  const x = sd === 'R' ? -1 : 1, H = [SHO[sd][0], 328]
  return Q(tube([[H[0] + x * 3, H[1] + 6], [H[0] + x * 3, H[1] + 28]], [9, 7.5]), SKN) + Q(ell(H[0], H[1], 14.6, 13.6, 90), SKN) + `<path d="${ell(H[0] + x * 9, H[1] - 2, 8, 5, sd === 'R' ? 110 : 70)}" fill="${sk3}"/>`
}
function handPalm(sd: 'L' | 'R') {
  const x = sd === 'R' ? -1 : 1, H = [SHO[sd][0], 328], n = [x, 0], ang = 90
  const cx = H[0], cy = H[1] + 2
  let s = ''
  ;[[-26, 13], [-9, 16], [8, 15], [24, 12]].forEach(([d, len]) => {
    const a2 = ang * DEG + d * DEG * (x > 0 ? 1 : -1) * -1
    const b: Pt = [cx + Math.cos(a2) * 8, cy + Math.sin(a2) * 8]
    s += Q(tube([b, [b[0] + Math.cos(a2) * len, b[1] + Math.sin(a2) * len]], [8, 6.5]), SKN)
  })
  const tb: Pt = [cx + n[0] * 9, cy + n[1] * 9]
  s += Q(tube([tb, [tb[0] + n[0] * 7, tb[1] + 7]], [9, 7]), SKN)
  s += Q(ell(cx, cy, 13, 12.5, 90), SKN)
  return s
}
function handThumb(sd: 'L' | 'R') {
  const k = sd === 'R' ? 1 : -1, x = SHO[sd][0], y = 328
  const P_ = (dx: number, dy: number) => `${f(x + k * dx)} ${f(y + dy)}`
  let s = Q(`M${P_(-15, -9)} Q${P_(-16, 14)} ${P_(-2, 15)} L${P_(8, 15)} Q${P_(17, 13)} ${P_(16, 0)} L${P_(15, -10)} Q${P_(0, -15)} ${P_(-15, -9)}Z`, SKN)
  ;[-3, 4, 11].forEach((o) => { s += `<path d="M${P_(-12, o)} Q${P_(0, o + 2)} ${P_(13, o - 1)}" fill="none" stroke="${skd}" stroke-width="2" stroke-linecap="round" opacity=".85"/>` })
  s += Q(tube([[x - k * 7, y - 9], [x - k * 6, y - 21], [x - k * 4, y - 27]], [14, 13, 12]), SKN)
  s += `<path d="M${P_(-8, -30)} q${4 * k} -2 ${7 * k} 0" fill="none" stroke="${sk3}" stroke-width="2.5" stroke-linecap="round"/>`
  return s
}
function starS(x: number, y: number, r: number, rot: number, fill: string) {
  return `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})" d="M0 ${-r} Q${r * 0.14} ${-r * 0.14} ${r} 0 Q${r * 0.14} ${r * 0.14} 0 ${r} Q${-r * 0.14} ${r * 0.14} ${-r} 0 Q${-r * 0.14} ${-r * 0.14} 0 ${-r}Z" fill="${fill}"/>`
}

// ---------- pose parameters ----------
function anglesTo(sd: 'L' | 'R', tx: number, ty: number, plx?: number, ply?: number, ref = 180, uz = 1) {
  const dir = sd === 'L' ? -1 : 1, S = SHO[sd]
  const p = ikSolve(S[0], S[1], tx, ty, UA * uz, FA, plx === undefined ? dir : plx, ply === undefined ? 0.3 : ply)
  const a = Math.atan2(dir * (p[1][0] - S[0]), p[1][1] - S[1]) / DEG
  let fa = Math.atan2(dir * (p[2][0] - p[1][0]), p[2][1] - p[1][1]) / DEG
  while (fa < ref - 180) fa += 360
  while (fa > ref + 180) fa -= 360
  return [a, fa]
}
const ARMK = (sd: 'L' | 'R', tx: number, ty: number, plx?: number, ply?: number, uz = 1): Num => {
  const [a, fa] = anglesTo(sd, tx, ty, plx, ply, 180, uz)
  const k = sd === 'L' ? 'l' : 'r'
  return uz === 1 ? { [k + 'a']: a, [k + 'f']: fa } : { [k + 'a']: a, [k + 'f']: fa, [k + 'uz']: uz }
}
const [RA0, RF0] = (() => { const [a, fa] = anglesTo('R', 208, 300, 1, 0.2, 180); return [a, (fa + 360) % 360] })()
const [LA0, LF0] = (() => { const [a, fa] = anglesTo('L', 92, 300, -1, 0.2, 180); return [a, (fa + 360) % 360] })()
const IDLE: Num = {
  px: 0, py: 2, ptilt: 0, lean: 0, bsy: 1, lift: 0, flx: 0, fly: 0, frx: 0, fry: 0, flr: 0, frr: 0,
  cs: 1, shL: 0, shR: 0, la: LA0, lf: LF0, ra: RA0, rf: RF0, lz: 1, rz: 1, luz: 1, ruz: 1,
  lfist: 0, lpalm: 0, ltu: 0, rfist: 0, rpalm: 0, rtu: 0, lhr: 0, rhr: 0,
  hr: 0, hx: 0, hy: 0, hsq: 1, tx: 0, ty: -1.5, gx: 0, gy: 0,
  opL: 1, opR: 1, arcL: 0, arcR: 0, ew: 1, bL: 1, bR: 1, kL: 0, kR: 0,
  mw: 1, mm: 0, mr: 0, ms: 0.5, msm: 0.5, pf: 0, bl: 0, spL: 0, spR: 0, gig: 0, ml: 0, lpt: 0, rpt: 0,
}
export const KAI_IDLE = IDLE
const FX0: Num ={ conf: -1, st: 0, stt: 0, cy: -5, zo: 0, zt: 0 }
const ANGLE = new Set(['la', 'lf', 'ra', 'rf'])
const OV = new Set(['px', 'py', 'ptilt', 'lean', 'bsy', 'cs', 'hr', 'hx', 'hy', 'la', 'lf', 'ra', 'rf', 'shL', 'shR', 'rz', 'lz'])
const unwrapTo = (v: number, ref: number) => { while (v < ref - 180) v += 360; while (v > ref + 180) v -= 360; return v }

class Spring {
  w: number; z: number; x = 0; v = 0
  constructor(fr: number, z: number) { this.w = 2 * Math.PI * fr; this.z = z }
  step(u: number, dt: number) {
    const n = Math.max(1, Math.ceil(dt * 180)), h = dt / n
    for (let i = 0; i < n; i++) { this.v += (this.w * this.w * (u - this.x) - 2 * this.z * this.w * this.v) * h; this.x += this.v * h }
    return this.x
  }
  reset() { this.x = 0; this.v = 0 }
}

// ---------- clips ----------
const WOW: Num = { opL: 1.75, opR: 1.75, ew: 1.2, arcL: 0, arcR: 0, bL: 16, bR: 16, kL: -7, kR: -7, mw: 0.45, mm: 0.6, mr: 1, ms: 0, msm: 0, pf: 0, gy: -1, ty: -3 }
const GRIN: Num = { opL: 0.9, opR: 0.9, arcL: 0.25, arcR: 0.25, ew: 1.08, bL: 12, bR: 12, kL: -3, kR: -3, mw: 1.24, mm: 1, mr: 0, ms: 1.25, msm: 0, pf: 1, bl: 0.5, ty: -3.5 }
const HAPPY: Num = { arcL: 1, arcR: 1, opL: 0.2, opR: 0.2, bL: 9, bR: 9, kL: -4, kR: -4, mw: 1.2, mm: 0.85, mr: 0, ms: 1.2, msm: 0, pf: 1, bl: 0.5, ty: -3 }
const SMILE_EAGER: Num = { opL: 1.25, opR: 1.25, ew: 1.08, arcL: 0, arcR: 0, bL: 13, bR: 13, kL: -4, kR: -4, mw: 1.15, mm: 0.5, mr: 0, ms: 1.1, msm: 0, pf: 0.6, ty: -3 }
const EAGER = SMILE_EAGER
const clapAt = (x: number, y: number): Num => ({ ...ARMK('L', x, y, -1, 0.4), ...ARMK('R', 300 - x, y, 1, 0.4) })
const TA = ARMK('R', 170, 208, -1, 1, 0.55)
const PW = { ra: 62, rf: 185 }
const BR1 = ARMK('R', 110, 238, 1, 0.6), BR2 = ARMK('R', 124, 214, 1, 0.6)
const RS1 = ARMK('R', 116, 268, 1, 0.3), RS2 = ARMK('R', 134, 258, 1, 0.3)

function makeClips(P: Num, FX: Num): Record<KaiKind, ClipDef[]> {
  const LOOP = (fn: (lp: gsap.core.Timeline) => void) => (tl: gsap.core.Timeline, t0: number) => { const lp = gsap.timeline({ repeat: -1 }); fn(lp); tl.add(lp, t0) }
  const DROOP = LOOP((lp) => {
    lp.to(P, { hr: 10, hy: 8, ty: 5, lean: 2.5, opL: 0.12, opR: 0.12, duration: 1.7, ease: 'sine.in' }, 0)
      .to(P, { hr: 2, hy: 0, ty: -2, lean: 0, opL: 0.75, opR: 0.75, duration: 0.14, ease: 'power3.out' }, 1.75)
      .to(P, { opL: 0.32, opR: 0.32, ty: 1, duration: 0.7, ease: 'power1.inOut' }, 2.1).to(P, { duration: 0.3 }, 2.8)
  })
  const ZFX = (t: number) => (tl: gsap.core.Timeline) => { tl.to(FX, { zo: 1, duration: 0.5 }, t).fromTo(FX, { zt: 0 }, { zt: 200, duration: 200, ease: 'none', immediateRender: false }, t) }
  const confetti = (at: number) => (tl: gsap.core.Timeline) => { tl.fromTo(FX, { conf: 0 }, { conf: 3.3, duration: 3.3, ease: 'none', immediateRender: false }, at) }
  return {
    correct: [
      { name: '"Yes!" fist pump', dur: 1.4, keys: [
        [0.1, { ...WOW, mm: 0.35, mw: 0.5, ms: 0.2, ew: 1.18, opL: 1.7, opR: 1.7, bL: 16, bR: 16, kL: -6, kR: -6 }, 'power3.out', 0.1],
        [0.3, { bsy: 0.87, py: 8, lean: -5, hr: -9, ra: 150, rf: 178, ...ARMK('L', 100, 296, -1, 0.2) }, 'power2.inOut', 0.14],
        [0.28, { opL: 1.2, opR: 1.2, ew: 1.05, bL: 12, bR: 12, kL: 2, kR: 2, mw: 0.95, mm: 0.15, mr: 0, ms: 0.7, gy: 0, ty: 1 }, 'power2.out', 0.12],
        [0.4, { ...GRIN, opL: 0.85, opR: 0.85, mm: 0.95, spL: 1, spR: 1 }, 'power2.out', 0.1],
        [0.46, { bsy: 1.09, py: -3, lean: -7, hr: -12, ra: 132, rf: 182, lift: 5, shR: 5 }, 'power2.out', 0.16],
        [0.52, { opL: 0.6, opR: 0.6, arcL: 0.55, arcR: 0.55, kL: 5, kR: 5, bL: 9, bR: 9 }, 'power2.in', 0.1],
        [0.5, { ml: 1 }, 'none', 0.04],
        [0.58, { bsy: 0.88, py: 12, lean: 9, ptilt: 2, hr: 14, ra: 14, rf: 164, lift: 0, shR: -2 }, 'power3.in', 0.12],
        [0.64, { ml: 0 }, 'none', 0.1],
        [0.72, { bsy: 0.96, py: 5, lean: 6, ra: 26, rf: 172, hr: 11, ptilt: 0, shR: 2 }, 'power2.out', 0.14],
        [0.86, { bsy: 0.91, py: 9, lean: 8, ra: 16, rf: 166, hr: 13 }, 'power2.in', 0.14],
        [0.8, { spL: 0, spR: 0 }, 'power2.in', 0.3],
        [1.0, { bsy: 0.95, py: 6, ra: 26, rf: 170 }, 'power2.out', 0.14],
        [1.14, { bsy: 0.93, py: 8, ra: 19, rf: 167, hr: 12 }, 'power2.inOut', 0.14],
        [1.32, { bsy: 0.95, py: 6 }, 'power2.out', 0.18]] },
      { name: 'Cheeky thumbs up', dur: 1.4, keys: [
        [0.1, { arcL: 1, opL: 0.3, opR: 1.05, ew: 1.06, bL: -1, bR: 12, kL: 6, kR: -5, mw: 0.9, mm: 0.15, ms: 0.9, msm: 1.3, pf: 0.3, tx: 2, gx: 3, gy: -1, ty: -2.5 }, 'power3.out', 0.1],
        [0.3, { lean: 9, hr: 15, ptilt: 1, py: 5, bsy: 0.95, shL: 3, ra: 60, rf: 100 }, 'power2.inOut', 0.15],
        [0.38, { rtu: 1, rfist: 1 }, 'power2.inOut', 0.2],
        [0.46, { spR: 1, bl: 0.5 }, 'power2.out', 0.1],
        [0.52, { ...ARMK('R', 232, 176, 1, 0.3), rz: 1.4, py: 3, bsy: 1.02, lean: 11, hr: 16 }, 'power3.out', 0.16],
        [0.66, { rz: 1.55, lean: 12, py: 1, bsy: 1.04 }, 'back.out(3)', 0.14],
        [0.86, { rz: 1.4, lean: 10, py: 3, bsy: 1 }, 'power2.inOut', 0.2],
        [1.0, { rz: 1.58, py: 1, bsy: 1.03 }, 'power2.out', 0.14],
        [1.2, { rz: 1.45, py: 2 }, 'power2.inOut', 0.2],
        [1.12, { arcL: 0, opL: 1.05, msm: 0.8 }, 'power2.out', 0.12]] },
      { name: 'Happy giggle', dur: 1.1, keys: [
        [0.1, { ...HAPPY, mm: 0.4, mw: 0.88, ms: 1.1, gig: 1, ty: -3, gy: 0 }, 'power3.out', 0.1],
        [0.3, { ...ARMK('L', 116, 268, -1, 0.4), ...ARMK('R', 184, 268, 1, 0.4), lpalm: 1, rpalm: 1 }, 'power2.out', 0.16],
        [0.4, { ...ARMK('L', 147, 262, -1, 0.4), ...ARMK('R', 153, 262, 1, 0.4) }, 'power3.in', 0.08],
        [0.52, { ...ARMK('L', 112, 268, -1, 0.4), ...ARMK('R', 188, 268, 1, 0.4) }, 'power2.out', 0.1],
        [0.64, { ...ARMK('L', 147, 262, -1, 0.4), ...ARMK('R', 153, 262, 1, 0.4) }, 'power3.in', 0.1],
        [0.78, { ...ARMK('L', 118, 270, -1, 0.4), ...ARMK('R', 182, 270, 1, 0.4) }, 'power2.out', 0.12],
        [0.2, { shL: 9, shR: 9, py: 0 }, 'power2.out', 0.1], [0.3, { shL: -1, shR: -1, py: 4 }, 'power2.in', 0.1],
        [0.4, { shL: 9, shR: 9, py: 0 }, 'power2.out', 0.1], [0.5, { shL: -1, shR: -1, py: 4 }, 'power2.in', 0.1],
        [0.6, { shL: 9, shR: 9, py: 0 }, 'power2.out', 0.1], [0.7, { shL: -1, shR: -1, py: 4 }, 'power2.in', 0.1], [0.85, { shL: 2, shR: 2, py: 2 }, 'power2.out', 0.15],
        [0.3, { hr: 11, lean: 3 }, 'sine.inOut', 0.15], [0.5, { hr: -9, lean: -3 }, 'sine.inOut', 0.2], [0.7, { hr: 10, lean: 3 }, 'sine.inOut', 0.2], [0.95, { hr: 0, lean: 0 }, 'sine.inOut', 0.25]] },
    ],
    complete: [
      { name: 'Star jump', dur: 2.85, keys: [
        [0.08, { ...WOW }, 'power3.out', 0.1],
        [0.2, { shL: 5, shR: 5 }, 'power2.out', 0.15],
        [0.28, { hr: 13, tx: -3, gx: -4, lean: 2 }, 'sine.inOut', 0.14], [0.43, { hr: -13, tx: 3, gx: 4, lean: -2 }, 'sine.inOut', 0.15], [0.58, { hr: 11, tx: -3, gx: -3, lean: 2 }, 'sine.inOut', 0.15], [0.72, { hr: -8, tx: 2, gx: 3, lean: -1 }, 'sine.inOut', 0.14], [0.86, { hr: 0, tx: 0, gx: 0, lean: 0 }, 'sine.inOut', 0.14],
        [0.98, { opL: 1.2, opR: 1.2, bL: 11, bR: 11, kL: -2, kR: -2, mw: 1, mm: 0.25, mr: 0.2, ms: 0.8, gy: 0, ew: 1.08, shL: 0, shR: 0 }, 'power2.inOut', 0.2],
        [1.12, { opL: 0.85, opR: 0.85, kL: 6, kR: 6, bL: 8, bR: 8, mw: 1.15, mm: 0.3, ms: 1, ty: 2 }, 'power2.out', 0.12],
        [1.22, { bsy: 0.84, py: 12, ra: 14, rf: 14, la: 14, lf: 14, hr: -4, shL: -3, shR: -3 }, 'power2.inOut', 0.22],
        [1.34, { ...GRIN }, 'power3.out', 0.1],
        [1.36, { lift: 0, flx: 0, frx: 0, fly: 0, fry: 0, flr: 0, frr: 0 }, 'none', 0.01],
        [1.44, { bsy: 1.12, py: -2, ra: 138, rf: 140, la: 138, lf: 140, shL: 5, shR: 5, hr: -6 }, 'power3.out', 0.2],
        [1.62, { lift: 58, bsy: 1.08, flx: -30, frx: 30, fly: -6, fry: -6, flr: 10, frr: -10, spL: 1, spR: 1, hr: -8, ra: 140, la: 140, rf: 140, lf: 140 }, 'power2.out', 0.26],
        [1.8, { flx: -30, frx: 30, lift: 58, spL: 1, spR: 1 }, 'none', 0.18],
        [2.02, { lift: 0, flx: 0, frx: 0, fly: 0, fry: 0, flr: 0, frr: 0, bsy: 1.1 }, 'power2.in', 0.22],
        [2.08, { bsy: 0.8, py: 15, ra: 70, la: 70, rf: 80, lf: 80, hr: 6, spL: 0, spR: 0 }, 'power2.out', 0.12],
        [2.28, { bsy: 1.07, py: -1, ra: 150, la: 150, rf: 152, lf: 152, hr: -4, rfist: 1, lfist: 1 }, 'power2.out', 0.2],
        [2.48, { bsy: 0.97, py: 5, ra: 142, la: 142, rf: 146, lf: 146 }, 'power2.inOut', 0.2],
        [2.64, { bsy: 1, py: 2 }, 'power2.out', 0.16]],
        fx: (tl) => { tl.set(FX, { cy: -40 }, 1.6).fromTo(FX, { conf: 0 }, { conf: 3.3, duration: 3.3, ease: 'none', immediateRender: false }, 1.6) } },
      { name: 'Victory dance', dur: 3.2, keys: (() => {
        const K: Key[] = [[0.1, { ...HAPPY, gig: 0.5 }, 'power3.out', 0.1], [0.34, { bsy: 0.9, py: 8, lpalm: 1, rpalm: 1, ...ARMK('L', 92, 300, -1, 0.2), ...ARMK('R', 208, 300, 1, 0.2) }, 'power2.inOut', 0.18]]
        const t0 = 0.46, B = 0.34
        for (let i = 0; i < 8; i++) {
          const tb = t0 + i * B, d = i % 2 ? 1 : -1
          K.push([tb, { px: d * 14, ptilt: d * -6, lean: d * 8, py: 11, bsy: 0.95, hy: 4, hr: d * 14, shL: d > 0 ? 0 : 5, shR: d > 0 ? 5 : 0, ...ARMK('R', 236, 244, 1, 0.3), ...ARMK('L', 64, 244, -1, 0.3) }, 'power2.in', 0.12])
          K.push([tb + B * 0.5, { py: 0, bsy: 1.02, hy: -2, ...ARMK('R', 242, 108, 1, 0.3), ...ARMK('L', 58, 108, -1, 0.3) }, 'power2.out', 0.14])
        }
        K.push([t0 + 8 * B, { px: 0, ptilt: 0, lean: 0, py: 4, hy: 0, hr: 0, shL: 0, shR: 0, ...ARMK('R', 236, 150, 1, 0.3), ...ARMK('L', 64, 150, -1, 0.3) }, 'power2.out', 0.16])
        return K
      })(), fx: confetti(0.5) },
      { name: '"No way!"', dur: 2.75, keys: [
        [0.08, { ...WOW }, 'power3.out', 0.1],
        [0.3, { ...ARMK('L', 104, 172, -1, 0.5), ...ARMK('R', 196, 172, 1, 0.5), lpalm: 1, rpalm: 1, shL: 4, shR: 4, bsy: 0.97 }, 'back.out(2)', 0.16],
        [0.34, { mm: 0.75 }, 'power2.out', 0.1],
        [0.46, { hr: 12, tx: -3, gx: -4 }, 'sine.inOut', 0.12], [0.62, { hr: -12, tx: 3, gx: 4 }, 'sine.inOut', 0.14], [0.78, { hr: 10, tx: -3, gx: -3 }, 'sine.inOut', 0.14], [0.92, { hr: -7, tx: 2, gx: 3 }, 'sine.inOut', 0.13], [1.04, { hr: 0, tx: 0, gx: 0 }, 'sine.inOut', 0.12],
        [1.06, { ...GRIN, ty: -3.5 }, 'power3.out', 0.14],
        [1.2, { bl: 1, bsy: 0.86, py: 10, lpalm: 0, rpalm: 0, lfist: 1, rfist: 1, ...ARMK('L', 128, 262, -1, 0.4), ...ARMK('R', 172, 262, 1, 0.4), shL: 0, shR: 0 }, 'power2.inOut', 0.16],
        [1.34, { lift: 0, flr: 0, frr: 0 }, 'none', 0.01],
        [1.42, { bsy: 1.1, py: -2, la: 146, lf: 150, ra: 146, rf: 150, spL: 1, spR: 1 }, 'power3.out', 0.1],
        [1.52, { lift: 18, bsy: 1.08, flr: 6, frr: -6 }, 'power2.out', 0.18],
        [1.76, { lift: 0, bsy: 1.04, flr: 0, frr: 0 }, 'power2.in', 0.22],
        [1.8, { bsy: 0.88, py: 9 }, 'power2.out', 0.1],
        [1.84, { lift: 0 }, 'none', 0.01],
        [1.98, { lift: 22, bsy: 1.08, py: -2, flr: 6, frr: -6 }, 'power2.out', 0.16],
        [2.22, { lift: 0, bsy: 1.04, flr: 0, frr: 0 }, 'power2.in', 0.22],
        [2.26, { bsy: 0.88, py: 10 }, 'power2.out', 0.1],
        [2.42, { bsy: 1.04, py: 0 }, 'power2.out', 0.14], [2.56, { bsy: 0.99, py: 3, spL: 0, spR: 0 }, 'power2.out', 0.14]],
        fx: (tl) => {
          confetti(1.5)(tl)
          tl.fromTo(FX, { stt: 0 }, { stt: 30, duration: 30, ease: 'none', immediateRender: false }, 1.4).to(FX, { st: 1, duration: 0.2 }, 1.45).to(FX, { st: 0, duration: 0.4 }, 2.5)
        } },
    ],
    idle: [
      { name: 'Look around', dur: 1.9, keys: [
        [0.15, { gx: -5, gy: 0, tx: -2, hr: -4 }, 'power3.out', 0.05],
        [0.85, { gx: 5, gy: 1, tx: 2, hr: 3, px: 3.5, lean: 2, ptilt: -1.5 }, 'power2.inOut', 0.2],
        [1.45, { gx: 0, gy: 0, tx: 0, hr: 0, px: -3, lean: -1.5, ptilt: 1.3 }, 'power2.inOut', 0.2]] },
      { name: 'Little stretch', dur: 1.9, keys: [
        [0.2, { opL: 0.65, opR: 0.65, mw: 0.7, mm: 0.25, mr: 0.4, ms: 0.2 }, 'power2.out', 0.15],
        [0.55, { ra: 136, rf: 140, la: 136, lf: 140, bsy: 1.04, cs: 1.04, shL: 7, shR: 7, hr: 4, ty: -3, lean: 0 }, 'power2.out', 0.3],
        [1.1, { bsy: 1.04, shL: 7, shR: 7 }, 'none', 0.3],
        [1.45, { bsy: 0.98, cs: 0.98, shL: -1, shR: -1, mm: 0, mw: 1, mr: 0, opL: 1, opR: 1, ty: -1 }, 'power2.out', 0.3]] },
      { name: 'Hum and head bob', dur: 2.1, keys: (() => {
        const K: Key[] = [[0.1, { mw: 0.65, mm: 0.18, mr: 0.5, ms: 0.4, gx: 2, gy: -3, ty: -2.5 }, 'power2.out', 0.1]]
        for (let i = 0; i < 4; i++) {
          const t = 0.3 + i * 0.42, d = i % 2 ? 1 : -1
          K.push([t, { hy: 3, hr: d * 6, px: d * 3, py: 4, shL: d > 0 ? 3 : 0, shR: d > 0 ? 0 : 3 }, 'power2.in', 0.12])
          K.push([t + 0.21, { hy: -1, py: 1 }, 'power2.out', 0.1])
        }
        return K
      })() },
    ],
    greeting: [
      { name: 'Big wave', dur: 1.6, keys: (() => {
        const K: Key[] = [
          [0.08, { ...EAGER, mm: 0.55, ms: 1.2, pf: 0.7 }, 'power3.out', 0.1], [0.22, { bsy: 0.93, py: 6, lean: -2 }, 'power2.in', 0.12],
          [0.38, { bsy: 1.04, py: -2, lift: 5, ra: 146, rf: 190, rpalm: 1, lean: -3, hr: 8, shR: 4 }, 'power2.out', 0.16], [0.5, { lift: 0, bsy: 0.97, py: 3 }, 'power2.in', 0.12]]
        for (let i = 0; i < 6; i++) K.push([0.56 + i * 0.16, { rf: i % 2 ? 208 : 168, lean: i % 2 ? -4 : -1.5 }, 'sine.inOut', 0.14])
        K.push([1.5, { rf: 190, bsy: 1, py: 2 }, 'power2.out', 0.12])
        return K
      })() },
      { name: 'Two-hand hello hop', dur: 1.5, keys: [
        [0.08, { ...EAGER, mm: 0.7, ms: 1.25, opL: 1.2, opR: 1.2, pf: 0.8 }, 'power3.out', 0.1],
        [0.24, { bsy: 0.88, py: 9, ra: 20, la: 20, rf: 30, lf: 30, hr: -6 }, 'power2.inOut', 0.14], [0.36, { lift: 0 }, 'none', 0.01],
        [0.5, { lift: 16, bsy: 1.1, py: -2, ra: 140, la: 140, rf: 182, lf: 182, lpalm: 1, rpalm: 1, hr: 6, shL: 5, shR: 5 }, 'power2.out', 0.14],
        [0.7, { lift: 0, bsy: 1.04 }, 'power2.in', 0.2], [0.74, { bsy: 0.88, py: 8 }, 'power2.out', 0.08], [0.8, { lift: 0 }, 'none', 0.01],
        [0.94, { lift: 14, bsy: 1.08, py: -2, hr: -6 }, 'power2.out', 0.14], [1.14, { lift: 0, bsy: 1.03 }, 'power2.in', 0.2], [1.18, { bsy: 0.9, py: 8 }, 'power2.out', 0.08], [1.32, { bsy: 1, py: 2 }, 'power2.out', 0.14],
        [0.62, { rf: 170, lf: 196 }, 'sine.inOut', 0.14], [0.82, { rf: 196, lf: 170 }, 'sine.inOut', 0.2], [1.02, { rf: 170, lf: 196 }, 'sine.inOut', 0.2], [1.22, { rf: 188, lf: 188 }, 'sine.inOut', 0.2]] },
      { name: 'Peek-in "hi!"', dur: 1.3, keys: [
        [0.08, { bL: 17, bR: 17, kL: -6, kR: -6, opL: 1.4, opR: 1.4, ew: 1.12, mw: 1, mm: 0.3, ms: 0.9, msm: 0.5, gy: -1, ty: -3 }, 'power3.out', 0.1],
        [0.22, { bL: 9, bR: 9, mm: 0.4, ms: 1.2, mw: 1.2, opL: 1.15, opR: 1.15 }, 'power2.out', 0.1],
        [0.28, { lean: 11, hr: -13, bsy: 0.97, py: 4, px: 4, shL: 3, ...PW, rpalm: 1, rz: 1.1 }, 'power2.out', 0.14],
        [0.5, { rf: PW.rf - 20, rhr: 14 }, 'sine.inOut', 0.15], [0.68, { rf: PW.rf + 20, rhr: -14 }, 'sine.inOut', 0.15], [0.86, { rf: PW.rf - 20, rhr: 14 }, 'sine.inOut', 0.15], [1.04, { rf: PW.rf, rhr: 0, lean: 8, hr: -9 }, 'sine.inOut', 0.15]] },
    ],
    thinking: [
      { name: 'Chin tap', hold: true, dur: 0.6, keys: [
        [0.06, { gx: -6, gy: -6, opL: 1.05, opR: 1.05, bL: 3, bR: 11, kL: 6, kR: -3, mw: 0.6, mm: 0, ms: 0.1, msm: 1.2, ty: -3 }, 'power3.out', 0.06],
        [0.3, { ...TA, rpt: 1, hr: 9, lean: -2, px: -3.5, py: 3, ptilt: 1.4 }, 'power2.inOut', 0.25]],
        loop: LOOP((lp) => { lp.to(P, { rf: TA.rf - 9, rhr: -8, duration: 0.08, yoyo: true, repeat: 3, ease: 'power2.out' }, 0.3).to(P, { gx: 3, gy: -5, tx: -1, duration: 0.12, ease: 'power3.out' }, 1.1).to(P, { gx: -6, gy: -6, tx: 0, duration: 0.12, ease: 'power3.out' }, 2.1).to(P, { duration: 0.3 }, 2.7) }) },
      { name: 'Hand on hip, lip purse', hold: true, dur: 0.6, keys: [
        [0.06, { gx: 4, gy: -5, bL: 11, bR: 3, kL: -3, kR: 6, mw: 0.45, mm: 0.1, mr: 0.5, ms: 0, msm: 1.5, ty: -3, tx: 2 }, 'power3.out', 0.06],
        [0.3, { ptilt: 4, px: 7, lean: -4, hr: 14, py: 3, shL: 4, shR: -1 }, 'power2.inOut', 0.25]],
        loop: LOOP((lp) => { lp.to(P, { mw: 0.36, hr: 11, gx: 6, gy: -3, duration: 0.5, ease: 'sine.inOut' }, 0.2).to(P, { mw: 0.45, hr: 14, gx: 4, gy: -5, duration: 0.5, ease: 'sine.inOut' }, 1.3).to(P, { duration: 0.4 }, 1.8) }) },
      { name: '"Hmm", eyes darting', hold: true, dur: 0.5, keys: [
        [0.06, { bL: 8, bR: 4, kL: -2, kR: 4, mw: 0.5, mm: 0, ms: 0.1, msm: 0.8, ty: -2 }, 'power3.out', 0.06],
        [0.25, { hr: 6, lean: -2, px: -2 }, 'power2.inOut', 0.2]],
        loop: LOOP((lp) => { ([[0, -5, 0, -2], [0.5, 5, 0, 2], [1, -3, -3, -1], [1.5, 5, -2, 2], [2, 0, 0, 0]] as number[][]).forEach(([t, x, y, tx]) => lp.to(P, { gx: x, gy: y, tx, duration: 0.08, ease: 'power3.out' }, t)); lp.to(P, { bL: 3, bR: 9, duration: 0.2 }, 0.5).to(P, { bL: 9, bR: 3, duration: 0.2 }, 1.5).to(P, { duration: 0.3 }, 2.4) }) },
    ],
    wrong: [
      { name: 'Shrug, try again', dur: 1.5, keys: [
        [0.08, { opL: 1.4, opR: 1.4, ew: 1.1, bL: 14, bR: 14, kL: -8, kR: -8, mw: 0.8, mm: 0.2, ms: 0.2, msm: 0 }, 'power3.out', 0.1],
        [0.28, { shL: 10, shR: 10, la: 22, lf: 72, ra: 22, rf: 72, lpalm: 1, rpalm: 1, hr: 9, bsy: 0.98, lean: 2 }, 'back.out(1.4)', 0.16],
        [0.8, { opL: 1, opR: 1, ew: 1, bL: 5, bR: 5, kL: 3, kR: 3, mw: 1.1, ms: 1, mm: 0, msm: 0.2, pf: 0.3, shL: 0, shR: 0, la: LA0, lf: LF0, ra: RA0, rf: RF0, lpalm: 0, rpalm: 0, hr: 0, lean: 0 }, 'power2.inOut', 0.18],
        [1.0, { hy: 3 }, 'power2.inOut', 0.12], [1.16, { hy: -1 }, 'power2.out', 0.12]] },
      { name: '"Oh!", rolls up a sleeve', dur: 1.4, keys: [
        [0.08, { opL: 1.5, opR: 1.5, ew: 1.12, bL: 15, bR: 15, kL: -7, kR: -7, mw: 0.45, mm: 0.45, mr: 1, ms: 0, msm: 0, gy: 2, ty: -2 }, 'power3.out', 0.1],
        [0.3, { ...ARMK('L', 142, 260, -1, 0.4), ...RS1, rfist: 1, lean: 3, hr: 5, gy: 4 }, 'power2.inOut', 0.2],
        [0.5, { ...RS2 }, 'sine.inOut', 0.12], [0.62, { ...RS1 }, 'sine.inOut', 0.12], [0.74, { ...RS2 }, 'sine.inOut', 0.12], [0.86, { ...RS1 }, 'sine.inOut', 0.12],
        [0.92, { gy: -1, opL: 1, opR: 1, ew: 1, bL: 5, bR: 5, kL: 3, kR: 3, mw: 1.1, mm: 0, mr: 0, ms: 1, msm: 0.3, pf: 0.3 }, 'power2.out', 0.14],
        [1.02, { hy: 3 }, 'power2.inOut', 0.12], [1.18, { hy: -1 }, 'power2.out', 0.12]] },
      { name: 'Head shake, cheeky grin', dur: 1.45, keys: [
        [0.08, { bL: 14, bR: 14, kL: -6, kR: -6, mw: 0.7, mm: 0.1, ms: 0, msm: 0 }, 'power3.out', 0.1],
        [0.22, { shL: 6, shR: 6 }, 'power2.out', 0.1],
        [0.26, { hr: 10, tx: -3, gx: -3 }, 'sine.inOut', 0.1], [0.4, { hr: -10, tx: 3, gx: 3 }, 'sine.inOut', 0.1], [0.54, { hr: 8, tx: -2, gx: -2 }, 'sine.inOut', 0.1], [0.68, { hr: 0, tx: 0, gx: 0 }, 'sine.inOut', 0.1],
        [0.76, { arcR: 1, opR: 0.3, opL: 0.95, bL: 9, kL: 3, bR: 0, kR: 5, mw: 1.1, mm: 0.2, ms: 1.1, msm: 1.3, pf: 0.5, shL: 0, shR: 0 }, 'power3.out', 0.1],
        [0.9, { hr: -7, lean: 4, py: 3, bsy: 0.97 }, 'power2.out', 0.14]] },
    ],
    encouraging: [
      { name: '"Go on!" fist and nod', dur: 1.4, keys: [
        [0.08, { ...EAGER, mm: 0.3, ms: 1 }, 'power3.out', 0.1],
        [0.22, { ra: 128, rf: 181, rfist: 1, lean: 3, py: 3, bsy: 0.97, shR: 3 }, 'back.out(1.6)', 0.14], [0.36, { py: 0, bsy: 1.03 }, 'power2.out', 0.12],
        [0.4, { spL: 1, spR: 1 }, 'power2.out', 0.1],
        [0.5, { hy: 3, hr: -3, ra: 118, rf: 184 }, 'power2.in', 0.12], [0.66, { hy: -2, hr: 3 }, 'power2.out', 0.1], [0.7, { ra: 132, rf: 180 }, 'power2.out', 0.1], [0.9, { hy: 3, ra: 118, rf: 184 }, 'power2.in', 0.12], [1.06, { hy: -1, ra: 128, rf: 181 }, 'power2.out', 0.12],
        [1.1, { spL: 0, spR: 0 }, 'power2.in', 0.2]] },
      { name: 'Wink and point at you', dur: 1.4, keys: [
        [0.08, { arcR: 1, opR: 0.3, opL: 1.08, ew: 1.05, bR: -1, bL: 12, kR: 5, kL: -4, mw: 0.95, mm: 0.15, ms: 0.9, msm: 1.3, pf: 0.3, ty: -2.5, gx: -2 }, 'power3.out', 0.1],
        [0.28, { lean: -7, hr: -12, py: 4, bsy: 0.96 }, 'power2.out', 0.14], [0.3, { rpt: 1 }, 'power2.out', 0.1],
        [0.44, { ...ARMK('R', 232, 172, 1, 0.3), rz: 1.3 }, 'power3.out', 0.16], [0.6, { rz: 1.5 }, 'back.out(3)', 0.12], [0.78, { rz: 1.3 }, 'power2.inOut', 0.15], [0.94, { rz: 1.5 }, 'back.out(3)', 0.12], [1.12, { rz: 1.35 }, 'power2.inOut', 0.15],
        [0.55, { spL: 1 }, 'power2.out', 0.1], [1.1, { arcR: 0, opR: 1.05, spL: 0 }, 'power2.out', 0.12]] },
      { name: 'Two claps, lean in', dur: 1.15, keys: [
        [0.08, { ...EAGER, mm: 0.4, ms: 1.1 }, 'power3.out', 0.1],
        [0.2, { lean: 7, py: 4, bsy: 0.96, hr: -6, ...clapAt(116, 268), lpalm: 1, rpalm: 1 }, 'power2.out', 0.14],
        [0.34, { ...clapAt(147, 262) }, 'power3.in', 0.08], [0.46, { ...clapAt(112, 268), hy: 3 }, 'power2.out', 0.1], [0.58, { ...clapAt(147, 262), hy: -1 }, 'power3.in', 0.1], [0.7, { ...clapAt(114, 268) }, 'power2.out', 0.1],
        [0.95, { hr: 0, lean: 5 }, 'power2.inOut', 0.2]] },
    ],
    proud: [
      { name: 'Chest out, chin up', hold: true, dur: 1.1, keys: [
        [0.06, { opL: 0.8, opR: 0.8, bL: 3, bR: 3, mw: 1.05, mm: 0, ms: 0.95, msm: 0.35, bl: 1, ty: -5 }, 'power2.inOut', 0.1],
        [0.2, { ra: RA0 - 4, rf: RF0 + 6, la: LA0 - 4, lf: LF0 + 6, cs: 1.06, shL: 5, shR: 5, hr: -6, hy: -2 }, 'power2.inOut', 0.3],
        [0.5, { spL: 1, spR: 1 }, 'power2.out', 0.2], [0.8, { hy: 1 }, 'power2.inOut', 0.14], [0.98, { hy: -2 }, 'power2.out', 0.14]],
        loop: LOOP((lp) => { lp.to(P, { cs: 1.045, shL: 4, shR: 4, duration: 1.4, ease: 'sine.inOut' }).to(P, { cs: 1.065, shL: 6, shR: 6, duration: 1.4, ease: 'sine.inOut' }) }) },
      { name: 'Closed-eye smile and nod', hold: true, dur: 1.2, keys: [
        [0.06, { arcL: 1, arcR: 1, opL: 0.2, opR: 0.2, bL: 8, bR: 8, kL: -3, kR: -3, mw: 1.1, mm: 0, ms: 1, msm: 0.2, bl: 0.9, ty: -4, pf: 0.4 }, 'power2.out', 0.1],
        [0.2, { cs: 1.05, shL: 4, shR: 4, hr: -5, ra: RA0 - 3, la: LA0 - 3, rf: RF0 + 5, lf: LF0 + 5 }, 'power2.inOut', 0.25],
        [0.45, { hy: 3 }, 'power2.in', 0.12], [0.6, { hy: -2 }, 'power2.out', 0.12], [0.95, { hy: 3 }, 'power2.in', 0.12], [1.1, { hy: -2 }, 'power2.out', 0.12]],
        loop: LOOP((lp) => { lp.to(P, { hy: 3, duration: 0.15, ease: 'power2.in' }, 0.3).to(P, { hy: -2, duration: 0.2, ease: 'power2.out' }, 0.45).to(P, { cs: 1.04, duration: 1, ease: 'sine.inOut' }, 0).to(P, { cs: 1.055, duration: 1, ease: 'sine.inOut' }, 1).to(P, { duration: 0.1 }, 2) }) },
      { name: 'Brush off the shoulder', hold: true, dur: 1.4, keys: [
        [0.06, { opL: 0.75, opR: 0.75, bL: 4, bR: 9, kL: 3, kR: -2, mw: 1, mm: 0, ms: 0.8, msm: 1.4, ty: -4, hr: -8, gy: 1 }, 'power2.out', 0.1],
        [0.24, { ...BR1, rpalm: 1, cs: 1.04, shL: 6, lean: -2 }, 'power2.inOut', 0.2],
        [0.45, { ...BR2 }, 'sine.inOut', 0.12], [0.6, { ...BR1 }, 'sine.inOut', 0.12], [0.75, { ...BR2 }, 'sine.inOut', 0.12], [0.9, { ...BR1 }, 'sine.inOut', 0.12],
        [1.05, { ra: RA0 - 4, rf: RF0 + 6, rpalm: 0, shL: 5, shR: 5, lean: 0, hr: -6, gy: 0 }, 'back.out(1.3)', 0.2], [1.3, { la: LA0 - 4, lf: LF0 + 6 }, 'power2.out', 0.3]],
        loop: LOOP((lp) => { lp.to(P, { cs: 1.035, duration: 1.4, ease: 'sine.inOut' }).to(P, { cs: 1.055, duration: 1.4, ease: 'sine.inOut' }) }) },
    ],
    sleepy: [
      { name: 'Yawn and nod off', hold: true, dur: 2.2, keys: [
        [0.1, { opL: 0.45, opR: 0.45, bL: -1, bR: -1, kL: -4, kR: -4, ms: 0.3, gy: 1, ty: -1 }, 'power1.inOut', 0.4],
        [0.6, { shL: 7, shR: 7, cs: 1.035, ty: -4, hr: 3, mm: 1, mw: 0.78, ms: 0.1, arcL: 0.8, arcR: 0.8, opL: 0.15, opR: 0.15 }, 'power1.inOut', 0.4],
        [0.9, { ...ARMK('R', 158, 184, 1, 0.4), rpalm: 1 }, 'power2.inOut', 0.5],
        [1.7, { mm: 0.06, mw: 1, shL: -1, shR: -1, cs: 0.97, ty: 1, arcL: 0, arcR: 0, opL: 0.35, opR: 0.35 }, 'power2.out', 0.4],
        [1.9, { ra: RA0, rf: RF0, rpalm: 0 }, 'power2.inOut', 0.4]], loop: DROOP, fx: ZFX(2.2) },
      { name: 'Stretch and droop', hold: true, dur: 1.9, keys: [
        [0.1, { opL: 0.4, opR: 0.4, bL: -1, bR: -1, kL: -4, kR: -4, ms: 0.3 }, 'power1.inOut', 0.3],
        [0.55, { ra: 125, rf: 170, la: 125, lf: 170, bsy: 1.04, shL: 8, shR: 8, cs: 1.04, hr: 5, arcL: 0.9, arcR: 0.9, opL: 0.15, opR: 0.15, mm: 1, mw: 0.8, ms: 0.1, ty: -4 }, 'power2.out', 0.4],
        [1.4, { ra: RA0, rf: RF0, la: LA0, lf: LF0, bsy: 0.97, arcL: 0, arcR: 0, opL: 0.3, opR: 0.3, mm: 0.05, mw: 1, shL: -1, shR: -1, cs: 0.97, hr: 2, ty: 1 }, 'power2.out', 0.4]], loop: DROOP, fx: ZFX(1.9) },
      { name: 'Slow sway, closed eyes, z', hold: true, dur: 0.5, keys: [
        [0.3, { opL: 0.03, opR: 0.03, bL: 0, bR: 0, ms: 0.5, mm: 0, ty: 0, hr: 2 }, 'power1.inOut', 0.4]],
        loop: LOOP((lp) => { lp.to(P, { px: 5, lean: 3, hr: 6, ptilt: -2, duration: 1.8, ease: 'sine.inOut' }, 0).to(P, { px: -5, lean: -3, hr: -6, ptilt: 2, duration: 1.8, ease: 'sine.inOut' }, 1.8) }), fx: ZFX(0.6) },
    ],
  }
}

/** How the app's old state names map to Kai's states. */
export const KAI_OF_STATE: Record<VibeState, KaiKind> = {
  idle: 'idle', watch: 'thinking', point: 'encouraging', joy: 'correct', no: 'wrong', encourage: 'encouraging',
  goggles: 'idle', crouch: 'thinking', slide: 'complete', armsUp: 'complete',
}
const KAI_OF_POSE: Record<VibePose, KaiKind> = { idle: 'idle', watch: 'thinking', point: 'encouraging', encourage: 'encouraging', oops: 'wrong', cheer: 'correct' }

export type KaiOptions = {
  x: number
  y: number
  scale: number
  /** Unique, letters and digits only: prefixes every element id so two Kais on one page do not share clipPaths. */
  uid: string
  onDone?: (s: VibeState) => void
  /** Skip the ticker: the owner calls step(dt) itself (used by the mini Kais). */
  manual?: boolean
  /** The owner sets the host transform (mini Kais). */
  ownTransform?: boolean
  /** No autonomous idle life (glances, weight shifts). Breathing and blinks stay. */
  still?: boolean
}

export type KaiRig = {
  handle: VibeHandle
  P: Num
  /** The pose numbers GSAP tweens; mini Kais write some of these directly. */
  step: (dt: number) => void
  setBox: (x: number, y: number, scale: number) => void
  destroy: () => void
}

export const createKai = (host: SVGGElement, o: KaiOptions): KaiRig => {
  const U = `k${o.uid}_`
  const reduced = typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const px = (html: string) => html.replace(/\bid="([^"]+)"/g, `id="${U}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${U}$1)`)
  const cache = new Map<string, Element>()
  const $ = (id: string) => {
    let e = cache.get(id)
    if (!e) { e = host.querySelector('#' + U + id) as Element; cache.set(id, e) }
    return e
  }
  const setD = (id: string, d: string) => $(id).setAttribute('d', d)
  const setA = (id: string, k: string, v: string | number) => $(id).setAttribute(k, String(v))

  const P: Num = { ...IDLE }
  const FX: Num = { ...FX0 }
  const CHAN = { bk: 1, breath: 0 }
  const CLIPS = makeClips(P, FX)
  const SPR = { hoodR: new Spring(3.8, 0.26), hoodY: new Spring(4.6, 0.28), hemR: new Spring(4.2, 0.28), hemS: new Spring(5, 0.28) }
  const strL = new Spring(2.8, 0.16), strR = new Spring(3.2, 0.16)
  const trk = { ok: false, hp: [0, 0] as Pt, tp: [0, 0] as Pt, ha: 0, hv: [0, 0] as Pt, tv: [0, 0] as Pt, hw: 0, hand: [[0, 0, 0], [0, 0, 0]], hvel: [[0, 0], [0, 0]] }
  let simT = 0
  const LIM: { cur: { L: number | null; R: number | null } } = { cur: { L: null, R: null } }
  let dead = false

  // ---------- the host: outer transform (position, tilt, squash) > fit group (Kai's art into the 300 box) ----------
  host.replaceChildren()
  const fit = document.createElementNS(NS, 'g')
  fit.setAttribute('transform', `translate(150 ${BOX_FEET_Y}) scale(${KAI_FIT}) translate(-150 ${-FEET_Y})`)
  host.appendChild(fit)

  const nodes: KNode[] = []
  const byId: Record<string, KNode> = {}
  function node(id: string, parent: KNode | null, pivot: Pt, html?: string) {
    const g = document.createElementNS(NS, 'g') as SVGGElement
    g.setAttribute('id', U + id)
    if (html) g.innerHTML = px(html)
    ;(parent ? parent.g : fit).appendChild(g)
    const n: KNode = { id, g, parent, pivot, x: 0, y: 0, r: 0, sx: 1, sy: 1, W: IDM, L: IDM, custom: null, ik: false }
    nodes.push(n)
    byId[id] = n
    return n
  }
  const N = (id: string) => byId[id]
  function updateNode(n: KNode) {
    if (n.custom) n.L = n.custom
    else {
      const c = Math.cos(n.r * DEG), s = Math.sin(n.r * DEG), a = c * n.sx, b = s * n.sx, cc = -s * n.sy, d = c * n.sy, px_ = n.pivot[0], py_ = n.pivot[1]
      n.L = [a, b, cc, d, n.x + px_ - (a * px_ + cc * py_), n.y + py_ - (b * px_ + d * py_)]
    }
    n.W = n.parent ? mul(n.parent.W, n.L) : n.L
  }

  const root = node('kai-root', null, [0, 0])
  node('shadow', root, [150, 450], `<ellipse id="shadow-shape" cx="150" cy="450" rx="112" ry="9" fill="#14111F" opacity=".13"/>`)
  const body = node('body', root, [150, 442])
  const hips = node('hips', body, [150, 318], Q(ell(150, 322, 40, 16), JEAN))
  const mx = (S: string, x: number) => (S === 'L' ? x : 300 - x)
  ;(['L', 'R'] as const).forEach((S) => {
    const H0: Pt = [mx(S, 130), 318], K0: Pt = [mx(S, 127), 380], A0: Pt = [mx(S, 123), 436]
    const th = node('thigh-' + S, hips, H0, Q(tube([H0, K0], [46, 36]), JEAN))
    const sh = node('shin-' + S, th, K0, Q(tube([K0, A0], [36, 30]), JEAN))
    const fx = mx(S, 110)
    const ft = node('foot-' + S, sh, A0, Q(ell(fx, 442, 28, 10), WH) + FL(`M${fx - 28} ${442 + 4.5} Q${fx} ${442 + 13} ${fx + 28} ${442 + 4.5} L${fx + 27} ${452} Q${fx} ${456} ${fx - 27} ${452}Z`, '#05BE55'))
    th.ik = sh.ik = ft.ik = true
    th.rest = [K0[0] - H0[0], K0[1] - H0[1]]
    sh.rest = [A0[0] - K0[0], A0[1] - K0[1]]
  })

  const torso = node('torso', hips, [150, 318])
  node('hoodie-body', torso, [150, 318], Q(Td(M0, 6, 4, 6, 8), CORALS) + Q(`M${M0.cx - 46} ${M0.hipY - 26} L${M0.cx + 46} ${M0.hipY - 26} L${M0.cx + 56} ${M0.hipY + 4} L${M0.cx - 56} ${M0.hipY + 4}Z`, ['#D9624B', '#B9442F']))
  node('hoodie-hem', torso, [150, 312], clipD(T0, `<rect x="${M0.cx - 90}" y="${M0.hipY - 6}" width="180" height="40" fill="#B9442F"/>`))
  node('drawstring-L', torso, [136, 222], `<path d="M136 222 L134 276" stroke="#F6F6F2" stroke-width="3.5" stroke-linecap="round" fill="none"/><circle cx="134" cy="278" r="3.4" fill="#F6F6F2"/>`)
  node('drawstring-R', torso, [164, 222], `<path d="M164 222 L166 276" stroke="#F6F6F2" stroke-width="3.5" stroke-linecap="round" fill="none"/><circle cx="166" cy="278" r="3.4" fill="#F6F6F2"/>`)
  node('hood', torso, [150, 200], Q(ell(150, 202, 68, 28), CORALS) + `<path d="${ell(150, 200, 46, 16)}" fill="#A93C29"/>`)
  const neck = node('neck', torso, [150, 206], Q(tube([[150, 174], [150, 206]], [34, 40]), SKN))
  node('hood-front', neck, [150, 202], Q(`M100 202 C110 230 190 230 200 202 C180 214 120 214 100 202Z`, CORALS))
  const head = node('head', neck, [150, 186])
  const earH = (cx: number, sg: number) => shaded(ell(cx, 137, 10, 15, sg * 8), sk, skd, -2, -3) + `<path d="${ell(cx - sg, 138, 5, 9, sg * 8)}" fill="${skd}" opacity=".7"/>`
  node('ear-L', head, [88, 137], earH(88, -1))
  node('ear-R', head, [212, 137], earH(212, 1))
  node('hair-back', head, [150, 112], shaded(ell(150, 70, 82, 50, 0, 40) + ' ' + ell(84, 98, 28, 34, -10) + ' ' + ell(216, 98, 28, 34, 10) + ' ' + ell(150, 46, 42, 30), HAIR[0], HAIR[1], -6, -8))
  node('face', head, [150, 125], shaded(HEAD_D, sk, skd, -3, -5))
  node('hair-front', head, [150, 112], shaded('M88 128 C78 82 108 48 150 46 C192 48 222 82 212 128 C208 110 202 100 196 96 C180 90 120 90 104 96 C98 100 92 110 88 128Z', HAIR[0], HAIR[1], -5, -7))
  ;([['L', 113], ['R', 187]] as const).forEach(([S, cx]) => node('cheek-' + S, head, [cx, 163],
    `<g id="puff-${S}" opacity="0"><path d="${ell(cx, 164, 15, 12)}" fill="${sk}"/><path d="${ell(cx - 1, 160, 9, 6)}" fill="${sk3}" opacity=".5"/></g><path id="blush-${S}" d="${ell(cx, 163, 12, 8)}" fill="${C.CORAL}" opacity=".2"/>`))
  node('nose', head, [150, 152], nose(skd, sk3))
  function makeEye(S: 'L' | 'R', cx: number, cy: number) {
    const g = node('eye-' + S, head, [cx, cy], `<clipPath id="eclip-${S}"><path id="ecp-${S}"/></clipPath>`)
    node('eyeball-' + S, g, [cx, cy], `<path id="scl-${S}" fill="#fff"/>`)
    const cl = node('eyeclip-' + S, g, [cx, cy])
    cl.g.setAttribute('clip-path', `url(#${U}eclip-${S})`)
    node('iris-' + S, cl, [cx, cy + 0.5], `<circle cx="${cx}" cy="${cy + 0.5}" r="7.8" fill="#4A2C1A"/><circle cx="${cx}" cy="${cy + 0.5}" r="7.8" fill="none" stroke="#2A170D" stroke-width="1.6"/><circle cx="${cx}" cy="${cy + 0.5}" r="3.7" fill="#140C08"/><circle cx="${cx + 2.6}" cy="${cy - 2.1}" r="2.3" fill="#fff"/><circle cx="${cx - 2.4}" cy="${cy + 3.5}" r="1" fill="#fff" opacity=".8"/>`)
    cl.g.insertAdjacentHTML('beforeend', px(`<path id="shd-${S}" fill="#000" opacity=".16"/>`))
    node('lid-bottom-' + S, g, [cx, cy], `<path id="mnd-${S}" d="${ell(cx, cy + 9, 14, 6)}" fill="${sk3}" opacity="0"/><path id="low-${S}" fill="none" stroke="${skd}" stroke-width="1.6"/>`)
    node('lid-top-' + S, g, [cx, cy], `<path id="cre-${S}" fill="none" stroke="${skd}" stroke-width="1.8" stroke-linecap="round"/><path id="lash-${S}" fill="none" stroke="${DK}" stroke-linecap="round"/>`)
    node('sparkle-' + S, g, [cx + 4, cy - 3], starS(cx + 4, cy - 4, 6.5, 0, '#fff') + starS(cx - 6, cy + 4, 3, 0, '#fff'))
    g.cx = cx
    g.cy = cy
  }
  makeEye('L', 122, 138)
  makeEye('R', 178, 138)
  node('brow-L', head, [121, 117], `<path d="${tube([[103, 124], [121, 115], [141, 118]], [3.5, 8, 6.5])}" fill="${HAIR[0]}"/>`)
  node('brow-R', head, [179, 117], `<path d="${tube([[160, 118], [180, 115], [198, 124]], [6.5, 8, 3.5])}" fill="${HAIR[0]}"/>`)
  const mouth = node('mouth', head, [150, 169], `<clipPath id="mclip"><path id="mcp"/></clipPath><path id="m-in" fill="${C.MOUTH}"/><g clip-path="url(#mclip)"><rect id="m-teeth" fill="#fff"/><path id="m-tline" stroke="#D8D2C8" stroke-width="1.3" fill="none"/><path id="m-tongue" fill="${C.CORAL}"/></g><path id="m-low" fill="${lipL}"/><path id="m-up" fill="${lipU}"/><path id="m-line" fill="none" stroke="#2A100C" stroke-width="2.4" stroke-linecap="round"/>`)
  ;(['L', 'R'] as const).forEach((S) => {
    const sx = SHO[S][0]
    const up = node('upperarm-' + S, torso, [sx, 222], Q(tube([[sx, 222], [sx, 274]], [31, 37]), CORALS))
    const fo = node('forearm-' + S, up, [sx, 274], Q(tube([[sx, 274], [sx, 328]], [37, 33]), CORALS) + `<path d="${ell(sx, 328, 7, 18.5, 90)}" fill="#B9442F"/>`)
    node('hand-' + S, fo, [sx, 328], `<g id="fist-${S}">${handFist(S)}</g><g id="palm-${S}" opacity="0">${handPalm(S)}</g><g id="thumb-${S}" opacity="0">${handThumb(S)}</g><g id="point-${S}" opacity="0">${handPoint(S)}</g>`)
  })
  const fxG = document.createElementNS(NS, 'g')
  fxG.setAttribute('id', U + 'fx')
  root.g.appendChild(fxG)
  fxG.innerHTML = px(`<g id="fx-lines">${[0, 1].map((i) => [0, 1, 2].map((j) => `<path id="ml-${i}-${j}" d="M0 0" stroke="#fff" stroke-width="4.5" stroke-linecap="round" fill="none" opacity="0"/>`).join('')).join('')}</g><g id="fx-stars">${[0, 1, 2, 3, 4].map((i) => `<path id="st-${i}" d="${STAR1}" fill="${i % 2 ? '#fff' : C.Y}" opacity="0"/>`).join('')}</g><g id="fx-z">${[0, 1, 2].map((i) => `<text id="z-${i}" x="0" y="0" font-family="Segoe UI,Arial" font-weight="900" fill="#fff" stroke="#14111F" stroke-opacity=".2" stroke-width="1.5" opacity="0">Z</text>`).join('')}</g><g id="fx-conf">${CONF.map((p, i) => `<rect id="cf-${i}" x="${-p.z / 2}" y="${-p.z / 4}" width="${p.z}" height="${p.z / 2}" rx="1" fill="${p.c}" opacity="0"/>`).join('')}</g>`)

  const FEAT = ['cheek-L', 'cheek-R', 'nose', 'eye-L', 'eye-R', 'brow-L', 'brow-R', 'mouth'].map(N)

  // elbow joint limit: flexion only, never a backward bend
  function elbowLimit(isL: boolean, a: number, fa: number, uz: number) {
    const dir = isL ? -1 : 1, key = isL ? 'L' : 'R', ref = LIM.cur[key]
    let d = fa - a
    while (d > 180) d -= 360
    while (d < -180) d += 360
    const ua = UA * uz, ux = dir * Math.sin(a * DEG), uy = Math.cos(a * DEG)
    const score = (dd: number) => {
      const fx = dir * Math.sin((a + dd) * DEG), fy = Math.cos((a + dd) * DEG), cx = ux * ua + fx * FA, cy = uy * ua + fy * FA
      return (ux * ua - cx / 2) * dir + (uy * ua - cy / 2) * 1.2
    }
    const m = Math.min(Math.abs(d), 150)
    let sg = Math.sign(d) || 1
    if (score(sg * m) < 0 && score(-sg * m) > score(sg * m)) sg = -sg
    const tgt = sg * m
    const out = ref == null ? tgt : ref + Math.max(-22, Math.min(22, tgt - ref))
    LIM.cur[key] = out
    return a + out
  }
  function applyPose() {
    const br = CHAN.breath
    N('shadow').sx = N('shadow').sy = Math.max(0.3, 1 - P.lift / 140)
    body.y = -P.lift
    body.sy = P.bsy
    body.sx = Math.pow(P.bsy, -0.75)
    hips.x = P.px
    hips.y = P.py
    hips.r = P.ptilt
    const tsy = P.cs * (1 + br * 0.007), tsx = 1 + (P.cs - 1) * 0.5
    torso.r = P.lean
    torso.sy = tsy
    torso.sx = tsx
    ;(['L', 'R'] as const).forEach((S) => {
      const up = N('upperarm-' + S), fo = N('forearm-' + S), isL = S === 'L'
      const a = isL ? P.la : P.ra, z = isL ? P.lz : P.rz, uz = isL ? P.luz : P.ruz, fa = elbowLimit(isL, a, isL ? P.lf : P.rf, uz)
      up.y = -(isL ? P.shL : P.shR)
      up.r = isL ? a : -a
      up.sx = z / tsx
      up.sy = (z * uz) / tsy
      fo.r = isL ? fa - a : -(fa - a)
      fo.custom = uz === 1 ? null : mul(trans(fo.pivot[0], fo.pivot[1]), mul([1, 0, 0, 1 / uz, 0, 0], mul(rotM(fo.r), trans(-fo.pivot[0], -fo.pivot[1]))))
    })
    neck.r = 0.35 * P.hr
    head.r = -8 + 0.65 * P.hr
    head.x = P.hx
    head.y = P.hy
    const hs = Math.pow(P.bsy, -0.5) / tsy
    head.sy = hs * P.hsq
    head.sx = Math.pow(P.bsy, 0.3) / tsx
    const ey = -0.7 * (P.ty + 1.5)
    N('ear-L').y = N('ear-R').y = ey
    N('face').sx = 1 + 0.025 * P.pf
    FEAT.forEach((n) => { n.x = P.tx; n.y = P.ty })
    ;(['L', 'R'] as const).forEach((S) => {
      const c = N('cheek-' + S)
      c.y = P.ty - P.pf * 2.5
      c.sx = c.sy = 1 + 0.2 * P.pf
      const e = N('eye-' + S)
      e.sx = e.sy = P.ew
      const i = N('iris-' + S)
      i.x = 2 + clampN(P.gx, -6, 6)
      i.y = 1 + clampN(P.gy, -5, 5)
      i.sx = i.sy = 1 - clampN(((S === 'L' ? P.opL : P.opR) - 1.1) * 0.22, 0, 0.14)
      const b = N('brow-' + S)
      b.y = P.ty - (S === 'L' ? P.bL : P.bR)
      b.r = S === 'L' ? P.kL : -P.kR
      const sp = S === 'L' ? P.spL : P.spR, s = N('sparkle-' + S)
      s.sx = s.sy = Math.max(0.001, sp)
      s.r = sp * 50 + simT * 40
    })
    mouth.y = P.ty + P.mm * 1.5
  }
  function aim(n: KNode, rest: Pt, tv: Pt) {
    n.r = (Math.atan2(tv[1], tv[0]) - Math.atan2(rest[1], rest[0])) / DEG
    n.sy = Math.hypot(tv[0], tv[1]) / Math.hypot(rest[0], rest[1])
    n.sx = Math.pow(n.sy, -0.5)
  }
  function legsIK() {
    const Ih = inv(hips.W)
    ;([['L', -1, 0], ['R', 1, 1]] as const).forEach(([S, sd, i]) => {
      const th = N('thigh-' + S), sh = N('shin-' + S), ft = N('foot-' + S)
      const H0 = th.pivot, K0 = sh.pivot, A0 = ft.pivot
      const off = S === 'L' ? [P.flx, P.fly] : [P.frx, P.fry]
      const Tw: Pt = [ANKW[i][0] + off[0], ANKW[i][1] + off[1] - P.lift]
      let t = app(Ih, Tw[0], Tw[1])
      let dx = t[0] - H0[0], dy = t[1] - H0[1], d = Math.hypot(dx, dy)
      const Lm = THIGH + SHIN, clamped = d > Lm * 1.05
      if (clamped) { t = [H0[0] + (dx * Lm * 1.05) / d, H0[1] + (dy * Lm * 1.05) / d]; dx = t[0] - H0[0]; dy = t[1] - H0[1]; d = Lm * 1.05 }
      const de = Math.min(d, Lm - 0.01), ux = dx / d, uy = dy / d
      const a = (THIGH * THIGH - SHIN * SHIN + de * de) / (2 * de), h = Math.sqrt(Math.max(0, THIGH * THIGH - a * a))
      const K: Pt = [H0[0] + ux * a + uy * sd * h * 0.3, H0[1] + uy * a - ux * sd * h * 0.3]
      aim(th, th.rest as Pt, [K[0] - H0[0], K[1] - H0[1]])
      updateNode(th)
      const tt = app(inv(th.W), ...app(hips.W, t[0], t[1]))
      aim(sh, sh.rest as Pt, [tt[0] - K0[0], tt[1] - K0[1]])
      updateNode(sh)
      const Wp = clamped ? app(sh.W, A0[0], A0[1]) : Tw
      const rr = S === 'L' ? P.flr : P.frr
      ft.custom = mul(inv(sh.W), mul(trans(Wp[0], Wp[1]), mul(rotM(rr), trans(-A0[0], -A0[1]))))
      updateNode(ft)
    })
  }
  N('hand-L').pre = (n) => { n.sx = n.sy = 1 + 0.14 * P.lfist; n.r = lerp(P.lhr, -Math.atan2((n.parent as KNode).W[1], (n.parent as KNode).W[0]) / DEG, P.ltu) }
  N('hand-R').pre = (n) => { n.sx = n.sy = 1 + 0.14 * P.rfist; n.r = lerp(P.rhr, -Math.atan2((n.parent as KNode).W[1], (n.parent as KNode).W[0]) / DEG, P.rtu) }
  const SPN = { hd: N('hood'), hdf: N('hood-front'), hm: N('hoodie-hem'), sL: N('drawstring-L'), sR: N('drawstring-R') }
  function springs(dt: number) {
    const hp = app(head.W, 150, 120), tp = app(torso.W, 150, 260), ha = Math.atan2(head.W[1], head.W[0]) / DEG
    if (trk.ok && dt > 1e-5) {
      const lim = (v: number) => clampN(v, -1400, 1400)
      trk.hv = [lim((hp[0] - trk.hp[0]) / dt), lim((hp[1] - trk.hp[1]) / dt)]
      trk.tv = [lim((tp[0] - trk.tp[0]) / dt), lim((tp[1] - trk.tp[1]) / dt)]
      trk.hw = clampN((ha - trk.ha) / dt, -900, 900)
    }
    trk.hp = hp; trk.tp = tp; trk.ha = ha; trk.ok = true
    const tv = trk.tv, hw = trk.hw
    const dr = SPR.hoodR.step(clampN(-tv[0] * 0.014 - hw * 0.01, -10, 10), dt), dy = SPR.hoodY.step(clampN(-tv[1] * 0.014, -6, 6), dt)
    const mr = SPR.hemR.step(clampN(-tv[0] * 0.02, -10, 10), dt), ms = SPR.hemS.step(clampN(-tv[1] * 0.0004, -0.12, 0.12), dt)
    const sl = strL.step(clampN(-tv[0] * 0.035, -34, 34), dt), sr = strR.step(clampN(-tv[0] * 0.035, -34, 34), dt)
    SPN.hd.r = dr; SPN.hd.y = dy; SPN.hdf.r = dr * 0.5; SPN.hdf.y = dy * 0.5
    SPN.hm.r = mr; SPN.hm.sy = 1 + ms; SPN.hm.sx = 1 - ms * 0.5
    SPN.sL.r = sl; SPN.sR.r = sr
    Object.values(SPN).forEach(updateNode)
  }
  function eyeUpdate(S: 'L' | 'R') {
    const g = N('eye-' + S), cx = g.cx as number, cy = g.cy as number, w = 13
    const op = S === 'L' ? P.opL : P.opR, a = clampN(S === 'L' ? P.arcL : P.arcR, 0, 1.2)
    const oo = Math.max(0, 0.76 * op * CHAN.bk), h = 8.2 * oo, ey = cy + 1 + 2 * a
    const cu = lerp(cy - h * 1.6 - 1, cy - 9, a)
    let cl = lerp(cy + h * 1.1 + 1, cy - 8, a)
    cl = Math.max(cl, cu + 0.4)
    const up = `M${cx - w} ${f(ey)} C${cx - w / 2} ${f(cu)} ${cx + w / 2} ${f(cu)} ${cx + w} ${f(ey)}`
    const all = up + ` C${cx + w / 2} ${f(cl)} ${cx - w / 2} ${f(cl)} ${cx - w} ${f(ey)}Z`
    setD('scl-' + S, all); setD('ecp-' + S, all); setD('lash-' + S, up)
    setA('lash-' + S, 'stroke-width', f(lerp(3.4, 4.6, Math.min(1, a))))
    setD('cre-' + S, `M${cx - w + 2} ${cy - 3} C${cx - w / 2} ${f(cu - 5)} ${cx + w / 2} ${f(cu - 5)} ${cx + w - 2} ${cy - 3}`)
    setA('cre-' + S, 'opacity', f(0.75 * (1 - Math.min(1, a))))
    setD('low-' + S, `M${cx - w + 1} ${cy + 3} C${cx - w / 2} ${f(cl + 2)} ${cx + w / 2} ${f(cl + 2)} ${cx + w - 1} ${cy + 3}`)
    setA('low-' + S, 'opacity', f(0.4 * (1 - Math.min(1, a))))
    setD('shd-' + S, `M${cx - w} ${f(cy - h * 2)} H${cx + w} V${f(cy - h * 0.35)} C${cx + 4} ${f(cy - h * 0.9)} ${cx - 4} ${f(cy - h * 0.9)} ${cx - w} ${f(cy - h * 0.35)}Z`)
    setA('mnd-' + S, 'opacity', f(0.6 * Math.min(1, a)))
    const vis = clampN((0.9 - a) * 4, 0, 1)
    setA('scl-' + S, 'opacity', f(vis))
    N('eyeclip-' + S).g.setAttribute('opacity', String(f(vis)))
    N('sparkle-' + S).g.setAttribute('opacity', (S === 'L' ? P.spL : P.spR) > 0.02 ? '1' : '0')
  }
  function mouthUpdate() {
    const gg = P.gig * Math.sin(simT * 46), mm = clampN(P.mm + gg * 0.12, 0, 1.2), ms = P.ms + gg * 0.12
    const hw = 21.5 * P.mw, xl = 150 - hw, xr = 150 + hw
    const yb = 169.5 - ms * 9, yl = yb + P.msm * 3, yr = yb - P.msm * 5
    const d = mm * 26, uc = 170 - P.mr * 14 + mm * 2, c1 = xl + hw * 0.65, c2 = xr - hw * 0.65, lowC = uc + d * 1.35
    const up = `M${f(xl)} ${f(yl)} C${f(c1)} ${f(uc)} ${f(c2)} ${f(uc)} ${f(xr)} ${f(yr)}`
    const back = `C${f(c2)} ${f(lowC)} ${f(c1)} ${f(lowC)} ${f(xl)} ${f(yl)}Z`
    const open = mm > 0.04
    setA('m-in', 'visibility', open ? 'visible' : 'hidden')
    if (open) {
      setD('m-in', up + ' ' + back); setD('mcp', up + ' ' + back)
      const ym = 0.75 * uc + 0.25 * yb, th = Math.min(14, 6 + d * 0.5) * (1 - P.mr * 0.9)
      const te = $('m-teeth')
      te.setAttribute('x', String(f(xl - 4))); te.setAttribute('y', String(f(ym - 6))); te.setAttribute('width', String(f(hw * 2 + 8))); te.setAttribute('height', String(f(Math.max(0, th + 6))))
      setD('m-tline', `M${f(xl - 4)} ${f(ym + th)} H${f(xr + 4)}`); setA('m-tline', 'opacity', th > 1 ? 1 : 0)
      const lm = 0.25 * yb + 0.75 * lowC
      setD('m-tongue', mm > 0.3 ? ell(150, lm - d * 0.28, hw * 0.55, Math.max(0.1, d * 0.4)) : 'M0 0')
    }
    setD('m-low', `M${f(xl)} ${f(yl)} C${f(c1)} ${f(lowC)} ${f(c2)} ${f(lowC)} ${f(xr)} ${f(yr)} C${f(c2)} ${f(lowC + 9)} ${f(c1)} ${f(lowC + 9)} ${f(xl)} ${f(yl)}Z`)
    setD('m-up', `${up} C${f(c2)} ${f(uc - 4)} ${f(c1)} ${f(uc - 4)} ${f(xl)} ${f(yl)}Z`)
    const so = clampN(1 - mm / 0.15, 0, 1)
    setD('m-line', up); setA('m-line', 'opacity', f(so))
  }
  const TWIN = [[8, 70, 16, 0], [262, 96, 13, 1.1], [244, -8, 10, 2.3], [14, 200, 11, 3.1], [272, 206, 9, 4.2]]
  function fxUpdate(dt: number) {
    ;(['L', 'R'] as const).forEach((S, i) => {
      const h = N('hand-' + S), p = app(h.W, SHO[S][0], 328), T = trk.hand[i]
      if (T[2]) {
        const v = [(p[0] - T[0]) / Math.max(dt, 1e-4), (p[1] - T[1]) / Math.max(dt, 1e-4)]
        trk.hvel[i] = [lerp(trk.hvel[i][0], v[0], 0.45), lerp(trk.hvel[i][1], v[1], 0.45)]
      }
      trk.hand[i] = [p[0], p[1], 1]
      const v = trk.hvel[i], sp = Math.hypot(v[0], v[1]), k = P.ml * clampN((sp - 380) / 520, 0, 1)
      const ux = v[0] / (sp || 1), uy = v[1] / (sp || 1), nx = -uy, ny = ux
      ;[0, 1, 2].forEach((j) => {
        const oo = (j - 1) * 10, L = (14 + k * 26) * (j === 1 ? 1 : 0.7), x0 = p[0] - ux * 20 + nx * oo, y0 = p[1] - uy * 20 + ny * oo
        setD(`ml-${i}-${j}`, `M${f(x0)} ${f(y0)} L${f(x0 - ux * L)} ${f(y0 - uy * L)}`)
        setA(`ml-${i}-${j}`, 'opacity', f(k * 0.9))
      })
    })
    TWIN.forEach(([x, y, r, ph], i) => {
      const e = $('st-' + i), k = clampN((FX.stt - ph * 0.12) * 4, 0, 1), pulse = 0.75 + 0.25 * Math.cos((FX.stt * 2.2 + ph) * Math.PI), oo = FX.st * k
      e.setAttribute('opacity', String(f(oo)))
      if (oo > 0) e.setAttribute('transform', `translate(${x} ${y}) scale(${f(r * k * pulse)})`)
    })
    const cg = $('fx-conf')
    if (FX.conf >= 0) {
      cg.setAttribute('display', 'inline')
      const t = FX.conf, oo = clampN(3.2 - t, 0, 1), k = 3.2, vt = 120, e = (1 - Math.exp(-k * t)) / k
      CONF.forEach((p, i) => {
        const x = 150 + p.x0 + p.vx * 1.6 * e, y = FX.cy + (p.vy - vt) * e + vt * t, el = $('cf-' + i)
        el.setAttribute('transform', `translate(${f(x + Math.sin(t * 5 + i) * 7 * Math.min(1, t * 2))} ${f(Math.min(y, 470))}) rotate(${f(t * p.spin)})`)
        el.setAttribute('opacity', String(f(oo)))
      })
    } else cg.setAttribute('display', 'none')
    for (let i = 0; i < 3; i++) {
      const ph = (FX.zt * 0.45 + i / 3) % 1, e = $('z-' + i), oo = FX.zo * Math.sin(ph * Math.PI)
      e.setAttribute('opacity', String(f2(oo))); e.setAttribute('x', String(f2(214 + ph * 40))); e.setAttribute('y', String(f2(70 - ph * 70))); e.setAttribute('font-size', String(f2(16 + ph * 18)))
    }
  }
  function frame(dt: number) {
    simT += dt
    applyPose()
    nodes.forEach((n) => { if (n.ik) return; if (n.pre) n.pre(n); updateNode(n) })
    legsIK()
    springs(dt)
    nodes.forEach((n) => { const L = n.L; n.g.setAttribute('transform', `matrix(${f2(L[0])} ${f2(L[1])} ${f2(L[2])} ${f2(L[3])} ${f2(L[4])} ${f2(L[5])})`) })
    setA('shadow-shape', 'opacity', f2(0.13 * Math.max(0, 1 - P.lift / 90)))
    ;(['L', 'R'] as const).forEach((S) => {
      setA('puff-' + S, 'opacity', f2(clampN(P.pf * 2.5, 0, 1)))
      setA('blush-' + S, 'opacity', f2(0.2 + P.bl * 0.3))
      const tuA = S === 'L' ? P.ltu : P.rtu, paA = S === 'L' ? P.lpalm : P.rpalm, fiA = S === 'L' ? P.lfist : P.rfist, ptA = S === 'L' ? P.lpt : P.rpt
      setA('point-' + S, 'opacity', f2(clampN(ptA * (1 - tuA), 0, 1)))
      setA('fist-' + S, 'opacity', f2(clampN((1 - tuA) * (1 - paA) * (1 - ptA), 0, 1)))
      setA('fdet-' + S, 'opacity', f2(clampN(fiA, 0, 1)))
      setA('palm-' + S, 'opacity', f2(clampN(paA * (1 - tuA), 0, 1)))
      setA('thumb-' + S, 'opacity', f2(clampN(tuA, 0, 1)))
    })
    eyeUpdate('L'); eyeUpdate('R'); mouthUpdate(); fxUpdate(dt)
  }

  // ---------- outer layer: position, tilt, squash, look-at, happy and jump sit on top of the clips ----------
  const ext = { x: o.x, y: o.y, scale: o.scale, tilt: 0, lean: 0, sx: 1, sy: 1, jy: 0, happy: 0, happyT: 0, lookOn: false, lgx: 0, lgy: 0, tgx: 0, tgy: 0 }
  const applyHost = () => {
    if (o.ownTransform) return
    host.setAttribute('transform', `translate(${f2(ext.x)} ${f2(ext.y)}) scale(${ext.scale}) translate(150 ${BOX_FEET_Y}) rotate(${f2(ext.tilt + ext.lean)}) scale(${f2(ext.sx)} ${f2(ext.sy)}) translate(-150 ${-BOX_FEET_Y})`)
  }
  function step(dt: number) {
    if (dead) return
    const sv = { gx: P.gx, gy: P.gy, tx: P.tx, ty: P.ty, arcL: P.arcL, arcR: P.arcR, opL: P.opL, opR: P.opR, mw: P.mw, ms: P.ms, pf: P.pf, lift: P.lift }
    if (ext.lookOn) {
      const k = Math.min(1, dt * 14)
      ext.lgx += (ext.tgx - ext.lgx) * k
      ext.lgy += (ext.tgy - ext.lgy) * k
      P.gx = ext.lgx; P.gy = ext.lgy; P.tx = ext.lgx * 0.45; P.ty = -1.5 + ext.lgy * 0.25
    }
    ext.happy += (ext.happyT - ext.happy) * Math.min(1, dt * 10)
    if (ext.happy > 0.01) {
      const h = ext.happy
      P.arcL = Math.max(P.arcL, h); P.arcR = Math.max(P.arcR, h)
      P.opL = lerp(P.opL, 0.2, h); P.opR = lerp(P.opR, 0.2, h)
      P.mw = lerp(P.mw, 1.2, h); P.ms = lerp(P.ms, 1.2, h); P.pf = Math.max(P.pf, h)
    }
    P.lift += ext.jy / KAI_FIT
    frame(dt)
    Object.assign(P, sv)
    applyHost()
  }

  // ---------- idle life, blinks, breathing ----------
  let idleOn = false
  let idleCalls: gsap.core.Tween[] = []
  let blinkCall: gsap.core.Tween | null = null
  let side = 1
  const R = gsap.utils.random
  const later = (t: number, fn: () => void) => { const c = gsap.delayedCall(t, fn); idleCalls.push(c); return c }
  function blink() {
    if (dead) return
    const tl = gsap.timeline()
    tl.to(CHAN, { bk: 0, duration: 0.06, ease: 'power2.in' }).to(CHAN, { bk: 1, duration: 0.11, ease: 'power2.out' }, '+=.03')
    if (Math.random() < 0.18) tl.to(CHAN, { bk: 0, duration: 0.05, ease: 'power2.in' }, '+=.06').to(CHAN, { bk: 1, duration: 0.1, ease: 'power2.out' }, '+=.02')
    blinkCall = gsap.delayedCall(R(2, 5.2), blink)
  }
  function weightShift() {
    if (!idleOn) return
    side = -side
    const d = R(0.55, 0.8)
    gsap.to(P, { px: side * 3.2, ptilt: -side * 1.3, lean: side * 1.7, py: 2 + R(0, 1.2), duration: d, ease: 'power2.inOut', overwrite: 'auto' })
    gsap.to(P, { hr: -side * 1.4, duration: d + 0.1, delay: 0.08, ease: 'power2.inOut', overwrite: 'auto' })
    later(R(2.6, 5), weightShift)
  }
  const LOOKS = [[0, 0], [0, 0], [0, 0], [-4, 0.5], [4, 1], [3, -3], [-2, 2.5]]
  function glance() {
    if (!idleOn) return
    const [x, y] = LOOKS[Math.floor(Math.random() * LOOKS.length)]
    gsap.to(P, { gx: x, gy: y, duration: 0.05, ease: 'power3.out', overwrite: 'auto' })
    gsap.to(P, { tx: x * 0.45, ty: -1.5 + y * 0.25, duration: 0.32, delay: 0.07, ease: 'power2.out', overwrite: 'auto' })
    if (Math.abs(x) > 3 && Math.random() < 0.5) gsap.to(CHAN, { bk: 0.15, duration: 0.05, yoyo: true, repeat: 1 })
    later(R(1.2, 3.4), glance)
  }
  function startIdle() {
    if (idleOn || reduced || o.still) return
    idleOn = true
    later(R(0.6, 1.4), weightShift)
    later(R(0.3, 1), glance)
  }
  function stopIdle() { idleOn = false; idleCalls.forEach((c) => c.kill()); idleCalls = [] }

  // ---------- clip builder and state machine ----------
  function buildClip(def: ClipDef) {
    const tl = gsap.timeline()
    const segs: { p: string; v: number; t0: number; t1: number; ease: string }[] = []
    const first: Record<string, number> = {}
    const last: Record<string, { t: number; v: number }> = {}
    def.keys.slice().sort((a, b) => a[0] - b[0]).forEach(([t, props, ease0, lead0]) => {
      const ease = ease0 || 'power2.out'
      const lead = lead0 === undefined ? 0.16 : lead0
      for (const p in props) {
        const prev = last[p]
        let v = props[p], t0: number
        if (prev) t0 = prev.t
        else { t0 = Math.max(0, t - lead); first[p] = t0 }
        if (ANGLE.has(p)) v = unwrapTo(v, prev ? prev.v : P[p])
        segs.push({ p, v, t0, t1: Math.max(t, t0 + 0.001), ease })
        last[p] = { t, v }
      }
    })
    for (const p in IDLE) {
      if (!(p in first)) segs.push({ p, v: ANGLE.has(p) ? unwrapTo(IDLE[p], P[p]) : IDLE[p], t0: 0, t1: 0.3, ease: 'power2.inOut' })
      else if (first[p] > 0.03) segs.push({ p, v: ANGLE.has(p) ? unwrapTo(IDLE[p], P[p]) : IDLE[p], t0: 0, t1: Math.min(0.3, first[p]), ease: 'power2.inOut' })
    }
    const g: Record<string, { t0: number; t1: number; ease: string; v: Num }> = {}
    segs.forEach((s) => { const k = s.t0 + '|' + s.t1 + '|' + s.ease; (g[k] = g[k] || { t0: s.t0, t1: s.t1, ease: s.ease, v: {} }).v[s.p] = s.v })
    Object.values(g).forEach((og) => tl.to(P, { ...og.v, duration: og.t1 - og.t0, ease: og.ease }, og.t0))
    const A: Num = {}, B: Num = {}
    for (const p in IDLE) {
      const cur = last[p] ? last[p].v : P[p], tv = ANGLE.has(p) ? unwrapTo(IDLE[p], cur) : IDLE[p]
      ;(OV.has(p) ? A : B)[p] = tv
    }
    if (!def.hold) tl.to(P, { ...A, duration: 0.46, ease: 'back.out(1.5)' }, def.dur).to(P, { ...B, duration: 0.4, ease: 'power2.inOut' }, def.dur + 0.02)
    else if (def.loop) def.loop(tl, def.dur)
    if (def.fx) def.fx(tl)
    return tl
  }
  const lastVar: Partial<Record<KaiKind, number>> = {}
  let current: gsap.core.Timeline | null = null
  let currentKind: KaiKind | null = null
  let stateRes: ((ok: boolean) => void) | null = null
  const settleState = (ok: boolean) => { const r = stateRes; stateRes = null; r?.(ok) }

  function playKind(kind: KaiKind, src: VibeState): Promise<boolean> {
    if (dead) return Promise.resolve(false)
    const defs = CLIPS[kind]
    const hold = !!defs[0].hold
    if (hold && currentKind === kind && current) return Promise.resolve(true)
    const opts = [0, 1, 2].filter((i) => i !== lastVar[kind])
    const v = opts[Math.floor(Math.random() * opts.length)]
    lastVar[kind] = v
    settleState(false)
    stopIdle()
    if (current) current.kill()
    gsap.killTweensOf(P)
    gsap.killTweensOf(FX)
    Object.assign(FX, FX0)
    const def = defs[v]
    const tl = buildClip(def)
    current = tl
    currentKind = kind
    return new Promise<boolean>((resolve) => {
      stateRes = resolve
      const endAt = def.hold ? def.dur : def.dur + 0.46
      // the old 'goggles' state (mapped to idle) is awaited by the ball sort, so idle answers quickly instead of after the whole clip
      if (kind === 'idle') tl.call(() => { if (current === tl) settleState(true) }, undefined, 0.35)
      tl.call(() => {
        if (current !== tl) return
        if (!def.hold) { current = null; currentKind = null; startIdle() }
        settleState(true)
        if (kind !== 'idle' && !def.hold) o.onDone?.(src)
      }, undefined, endAt)
    })
  }
  const setState = (s: VibeState) => {
    if (s === 'idle' && !current && currentKind === null) { startIdle(); return Promise.resolve(true) }
    return playKind(KAI_OF_STATE[s], s)
  }

  // ---------- outer moves: jump and hop (one at a time; a new one replaces the old) ----------
  let moveTl: gsap.core.Timeline | null = null
  let moveRes: ((ok: boolean) => void) | null = null
  const startMove = (build: (tl: gsap.core.Timeline) => void): Promise<boolean> => {
    moveRes?.(false)
    moveRes = null
    moveTl?.kill()
    return new Promise((resolve) => {
      moveRes = resolve
      const tl = gsap.timeline({ onComplete: () => { if (moveTl === tl) { moveRes = null; resolve(true) } } })
      moveTl = tl
      build(tl)
    })
  }
  const dur = (ms: number) => (reduced ? Math.min(ms, 120) : ms) / 1000

  const handle: VibeHandle = {
    setState,
    setPos: (x, y) => { ext.x = x; ext.y = y },
    getPos: () => ({ x: ext.x, y: ext.y }),
    setTilt: (d) => { ext.tilt = d },
    setStream: () => {},
    squash: (sx, sy) => { ext.sx = sx; ext.sy = sy },
    lean: (d) => { ext.lean = d },
    happy: (on) => { ext.happyT = on ? 1 : 0 },
    lookAt: (look: VibeLook) => {
      if (look === null) { ext.lookOn = false; return }
      ext.lookOn = true
      if (look === 'front') { ext.tgx = 0; ext.tgy = 0; return }
      const hx = ext.x + ext.scale * (150 + (150 - 150) * KAI_FIT), hy = ext.y + ext.scale * (BOX_FEET_Y + (125 - FEET_Y) * KAI_FIT)
      const s = 70 * ext.scale
      ext.tgx = clampN((look.x - hx) / s, -1, 1) * 6
      ext.tgy = clampN((look.y - hy) / s, -1, 1) * 5
    },
    jump: (h, ms, shimmy) => startMove((tl) => {
      const d = dur(ms)
      tl.to(ext, { jy: h, duration: d * 0.5, ease: 'power2.out' }).to(ext, { jy: 0, duration: d * 0.5, ease: 'power2.in' })
      if (shimmy && !reduced) tl.to(ext, { tilt: 5, duration: d * 0.25, ease: 'sine.inOut' }, 0).to(ext, { tilt: -5, duration: d * 0.5, ease: 'sine.inOut' }, d * 0.25).to(ext, { tilt: 0, duration: d * 0.25, ease: 'sine.inOut' }, d * 0.75)
    }),
    hopTo: (x, y) => startMove((tl) => {
      const d = dur(380)
      tl.to(ext, { x, y, duration: d, ease: 'power1.inOut' }, 0).to(ext, { jy: 14, duration: d * 0.5, ease: 'power2.out' }, 0).to(ext, { jy: 0, duration: d * 0.5, ease: 'power2.in' }, d * 0.5)
    }),
    pose: (p) => { void playKind(KAI_OF_POSE[p], p === 'cheer' ? 'joy' : 'idle') },
    reset: () => {
      settleState(false)
      stopIdle()
      current?.kill()
      current = null
      currentKind = null
      moveRes?.(false); moveRes = null; moveTl?.kill(); moveTl = null
      gsap.killTweensOf(P); gsap.killTweensOf(FX)
      LIM.cur = { L: null, R: null }
      Object.assign(P, IDLE); Object.assign(FX, FX0)
      Object.values(SPR).forEach((s) => s.reset()); strL.reset(); strR.reset()
      trk.ok = false; trk.hand = [[0, 0, 0], [0, 0, 0]]; trk.hvel = [[0, 0], [0, 0]]
      Object.assign(ext, { tilt: 0, lean: 0, sx: 1, sy: 1, jy: 0, happy: 0, happyT: 0, lookOn: false, lgx: 0, lgy: 0 })
      startIdle()
    },
  }

  // ---------- go ----------
  let breathTw: gsap.core.Tween | null = null
  if (!reduced) {
    breathTw = gsap.to(CHAN, { breath: 1, duration: 1.9, ease: 'sine.inOut', yoyo: true, repeat: -1, startAt: { breath: -1 } })
    blinkCall = gsap.delayedCall(R(1.5, 3), blink)
  }
  const tick = (_time: number, delta: number) => step(Math.min(delta, 50) / 1000)
  if (!o.manual) gsap.ticker.add(tick)
  frame(1 / 60)
  applyHost()

  return {
    handle,
    P,
    step,
    setBox: (x, y, scale) => { ext.x = x; ext.y = y; ext.scale = scale; applyHost() },
    destroy: () => {
      dead = true
      gsap.ticker.remove(tick)
      stopIdle()
      settleState(false)
      moveRes?.(false); moveRes = null
      moveTl?.kill()
      current?.kill()
      blinkCall?.kill()
      breathTw?.kill()
      gsap.killTweensOf(P); gsap.killTweensOf(FX); gsap.killTweensOf(CHAN); gsap.killTweensOf(ext)
      cache.clear()
      host.replaceChildren()
    },
  }
}
