// Right and wrong feedback on the object itself: a sparkle (sometimes a "Yay!" pop) where the child just placed or tapped, and a
// gentle shake for a miss. No red anywhere. Both do nothing under reduced motion (the sparkle is then a short fade only).
import { prefersReducedMotion } from './motions'

const STYLE_ID = 'ev-feedback-style'
const ensureStyle = () => {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return
  const el = document.createElement('style')
  el.id = STYLE_ID
  el.textContent = `
@keyframes ev-spark{0%{opacity:1;transform:translate(-50%,-50%) scale(.4)}100%{opacity:0;transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(1.1)}}
@keyframes ev-pop{0%{opacity:0;transform:translate(-50%,-50%) scale(.5)}30%{opacity:1;transform:translate(-50%,-90%) scale(1.15)}100%{opacity:0;transform:translate(-50%,-140%) scale(1)}}
@keyframes ev-fade{0%{opacity:.9}100%{opacity:0}}`
  document.head.appendChild(el)
}

/** Sparkle (or, when `yay` is true, a "Yay!" pop) at a point in the host's own box. The host must be position: relative or absolute. */
export const celebrateAt = (host: HTMLElement | null, x: number, y: number, yay = false) => {
  if (!host) return
  ensureStyle()
  const reduced = prefersReducedMotion()
  const box = document.createElement('div')
  box.setAttribute('aria-hidden', 'true')
  box.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:0;height:0;pointer-events:none;z-index:30`
  if (yay) {
    const t = document.createElement('span')
    t.textContent = 'Yay!'
    t.style.cssText = `position:absolute;left:0;top:0;font:800 28px Outfit,system-ui,sans-serif;color:#5B3FA8;text-shadow:0 2px 0 #fff;white-space:nowrap;animation:${reduced ? 'ev-fade' : 'ev-pop'} 1s ease-out forwards`
    box.appendChild(t)
  } else {
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6
      const s = document.createElement('span')
      s.textContent = '✦'
      s.style.cssText = `position:absolute;left:0;top:0;font-size:${14 + (i % 2) * 6}px;color:${i % 2 ? '#F5A524' : '#5B3FA8'};--dx:${Math.round(Math.cos(a) * 34)}px;--dy:${Math.round(Math.sin(a) * 34)}px;animation:${reduced ? 'ev-fade .6s' : 'ev-spark .7s'} ease-out forwards`
      box.appendChild(s)
    }
  }
  host.appendChild(box)
  window.setTimeout(() => box.remove(), 1100)
}

/** A gentle sideways shake of an element (a miss). Nothing under reduced motion. */
export const shakeGently = (el: HTMLElement | null) => {
  if (!el || prefersReducedMotion() || !el.animate) return
  el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }], { duration: 420, easing: 'ease-in-out' })
}
