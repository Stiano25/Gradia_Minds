import { useEffect, useRef, type RefObject } from 'react'
import { GI } from './careers'

interface Body {
  i: number
  el: HTMLDivElement
  r: number
  oy: number
  x: number
  y: number
  vx: number
  vy: number
  a: number
  va: number
  t: number
  on: boolean
  k1: number
  k2: number
  k3: number
}

const CY: Record<string, number> = { c: 72, p: 74, s: 76, w: 80 }
const RF: Record<string, number> = { c: 0.37, p: 0.33, s: 0.4, w: 0.44 }

/**
 * Falling career-icon pile (physics) plus the scroll sweep and tumble.
 * Ported from the approved first screen. Everything is cleaned up on unmount.
 */
export function useCareerPile(
  heroRef: RefObject<HTMLElement | null>,
  pileRef: RefObject<HTMLDivElement | null>,
  copyRef: RefObject<HTMLDivElement | null>,
  onPick: (i: number, user: boolean) => void,
) {
  const pickRef = useRef(onPick)
  pickRef.current = onPick

  useEffect(() => {
    const hero = heroRef.current
    const pile = pileRef.current
    const copy = copyRef.current
    if (!hero || !pile || !copy) return
    const nav = hero.querySelector('nav') as HTMLElement | null
    const reduce = window.matchMedia('(prefers-reduced-motion:reduce)').matches

    let alive = true
    let raf = 0
    let W = 0
    let H = 0
    let S = 0
    const B: Body[] = []
    let LIST: number[] = []

    const size = () => {
      W = hero.clientWidth
      H = hero.clientHeight
      S = W < 500 ? Math.round(W / 4.6) : W < 860 ? 84 : Math.min(104, Math.round(W / 13))
    }
    size()

    const shuf = <T,>(a: T[]) => {
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[a[i], a[j]] = [a[j], a[i]]
      }
      return a
    }
    const plan = () => {
      const n = GI.C.length * (W >= 600 ? 2 : 1)
      LIST = []
      while (LIST.length < n) LIST.push(...shuf([...GI.C.keys()] as number[]))
      LIST = LIST.slice(0, n)
    }
    const balance = () => {
      const r = S * 0.4
      const per = Math.max(1, Math.floor(W / (1.75 * r)))
      const rows = Math.ceil(LIST.length / per)
      const pileH = rows * 1.55 * r + 10
      copy.style.paddingTop = '0px'
      const free = H - (nav ? nav.offsetHeight : 0) - copy.offsetHeight - pileH
      copy.style.paddingTop = Math.max(16, free / 2) + 'px'
    }
    plan()
    balance()
    document.fonts?.ready.then(() => {
      if (alive) balance()
    })

    let still = 0
    let run = false
    const t0 = performance.now()

    const step = (now: number) => {
      const el = now - t0
      for (const b of B) {
        if (!b.on) {
          if (el < b.t) continue
          b.on = true
        }
        b.vy += 0.42
        b.x += b.vx
        b.y += b.vy
        b.a += b.va
        b.vx *= 0.996
        b.va *= 0.985
        if (b.y > H - 10 - b.r) {
          b.y = H - 10 - b.r
          if (b.vy > 0) b.vy *= -0.28
          b.vx *= 0.86
          b.va = (b.vx / b.r) * 0.6 + b.va * 0.4
        }
        if (b.x < b.r) {
          b.x = b.r
          b.vx *= -0.4
        }
        if (b.x > W - b.r) {
          b.x = W - b.r
          b.vx *= -0.4
        }
      }
      for (let k = 0; k < 4; k++)
        for (let p = 0; p < B.length; p++) {
          const a = B[p]
          if (!a.on) continue
          for (let q = p + 1; q < B.length; q++) {
            const b = B[q]
            if (!b.on) continue
            const dx = b.x - a.x
            const dy = b.y - a.y
            const d = Math.hypot(dx, dy) || 0.01
            const o = a.r + b.r - d
            if (o <= 0) continue
            const nx = dx / d
            const ny = dy / d
            a.x -= (nx * o) / 2
            a.y -= (ny * o) / 2
            b.x += (nx * o) / 2
            b.y += (ny * o) / 2
            const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
            if (rv < 0) {
              const j = (-1.2 * rv) / 2
              a.vx -= j * nx
              a.vy -= j * ny
              b.vx += j * nx
              b.vy += j * ny
              const tv = (b.vx - a.vx) * -ny + (b.vy - a.vy) * nx
              a.va += tv * 0.004
              b.va -= tv * 0.004
            }
          }
        }
      let e = 0
      for (const b of B) {
        if (!b.on) continue
        b.a = Math.max(-0.4, Math.min(0.4, b.a))
        b.el.style.transform = `translate(${b.x - S / 2}px,${b.y - b.oy}px) rotate(${b.a}rad)`
        b.el.style.transformOrigin = `${S / 2}px ${b.oy}px`
        e += Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.va) * 10
      }
      const all = B.every((b) => b.on)
      still = all && e < B.length * 0.06 ? still + 1 : 0
      if (still > 90) {
        run = false
        return
      }
      raf = requestAnimationFrame(step)
    }
    const wake = () => {
      if (!alive) return
      if (!run) {
        run = true
        still = 0
        raf = requestAnimationFrame(step)
      }
    }

    LIST.forEach((i, k) => {
      const c = GI.C[i]
      const el = document.createElement('div')
      el.className = 'it'
      el.style.width = S + 'px'
      el.innerHTML = GI.svg(i)
      pile.appendChild(el)
      const r = RF[c.sh] * S
      const h = (S * 146) / 120
      const oy = ((CY[c.sh] + 6) / 146) * h
      const b: Body = {
        i,
        el,
        r,
        oy,
        x: r + Math.random() * (W - 2 * r),
        y: -r - 60 - Math.random() * 160,
        vx: (Math.random() - 0.5) * 2,
        vy: 0,
        a: (Math.random() - 0.5) * 0.6,
        va: (Math.random() - 0.5) * 0.08,
        t: k * (LIST.length > 20 ? 55 : 120) + Math.random() * 80,
        on: false,
        k1: 0.55 + Math.random() * 1.3,
        k2: (Math.random() - 0.5) * 160,
        k3: (Math.random() - 0.5) * 2,
      }
      // Wait above the hero until the drop delay ends; without this the icon shows stacked at the top left.
      el.style.transform = `translate(${b.x - S / 2}px,${b.y - b.oy}px) rotate(${b.a}rad)`
      el.style.transformOrigin = `${S / 2}px ${b.oy}px`
      B.push(b)
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault()
        pickRef.current(i, true)
        b.vy = -9 - Math.random() * 3
        b.vx = (Math.random() - 0.5) * 4
        b.va = (Math.random() - 0.5) * 0.25
        wake()
      })
    })

    // Scroll sweep: icons rise at different speeds and tumble (CSS translate/rotate compose with the physics transform).
    const sc = () => {
      if (reduce) return
      const p = Math.min(1, Math.max(0, window.scrollY / H))
      B.forEach((b) => {
        b.el.style.translate = `${(b.k2 * p).toFixed(1)}px ${(-p * H * 0.24 * b.k1).toFixed(1)}px`
        b.el.style.rotate = `${(p * b.k3 * 80).toFixed(1)}deg`
      })
    }
    window.addEventListener('scroll', sc, { passive: true })
    sc()
    if (reduce) {
      B.forEach((b) => {
        b.on = true
        b.t = 0
        b.y = H - b.r - Math.random() * S
        b.vy = 0
      })
    }
    wake()
    const onResize = () => {
      const oW = W
      size()
      balance()
      B.forEach((b) => {
        b.x = (b.x * W) / oW
      })
      wake()
    }
    window.addEventListener('resize', onResize)

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', sc)
      window.removeEventListener('resize', onResize)
      pile.innerHTML = ''
      copy.style.paddingTop = ''
    }
  }, [heroRef, pileRef, copyRef])
}
