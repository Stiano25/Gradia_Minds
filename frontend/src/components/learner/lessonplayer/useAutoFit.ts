import { useEffect, type RefObject } from 'react'

export function useAutoFit(rootRef: RefObject<HTMLDivElement | null>, topRef: RefObject<HTMLDivElement | null>) {
  // Phone auto-fit: if a screen is taller than the viewport, shrink the whole content (text, icons, notes, spacing) a step at a time
  // until it fits, down to a readable floor. Below the floor the frame scrolls as a last resort.
  useEffect(() => {
    const root = rootRef.current
    const top = topRef.current
    if (!root || !top || typeof MutationObserver === 'undefined') return
    const mq = window.matchMedia('(max-width: 767px)')
    const MIN = 0.8
    const STEP = 0.02
    let raf = 0
    let timer = 0
    const apply = (f: number) => {
      if (f >= 1) {
        top.style.removeProperty('zoom')
        top.style.removeProperty('min-height')
        top.style.removeProperty('--fit')
      } else {
        top.style.setProperty('--fit', String(f))
        top.style.setProperty('zoom', String(f))
        top.style.setProperty('min-height', `calc(100dvh / ${f})`)
      }
    }
    // Question text stays full size unless the screen would not fit. 20px at the smallest zoom is still 16px on screen.
    const PROMPT_MIN = 20
    const overflows = () => root.scrollHeight > root.clientHeight
    const fit = () => {
      // A recap already fitted above the sheet was laid out at this zoom: leave it (a resize clears the mark first).
      if (top.querySelector('.tl-stage[data-tight]')) return
      const prompts = [...top.querySelectorAll<HTMLElement>('.tl-prompt')]
      prompts.forEach((el) => el.style.removeProperty('font-size'))
      if (!mq.matches) {
        apply(1)
        root.removeAttribute('data-fit')
        return
      }
      // Reduced motion gives every property a tiny transition, which leaves the old size to be measured.
      top.style.setProperty('transition', 'none', 'important')
      let f = 1
      apply(f)
      for (const el of prompts) {
        let px = Math.floor(parseFloat(getComputedStyle(el).fontSize))
        while (overflows() && px > PROMPT_MIN) el.style.fontSize = `${--px}px`
      }
      while (overflows() && f > MIN + 0.001) {
        f = Math.round((f - STEP) * 100) / 100
        apply(f)
      }
      root.setAttribute('data-fit', overflows() ? 'scroll' : String(f))
      top.style.removeProperty('transition')
    }
    const schedule = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(fit)
      window.clearTimeout(timer)
      timer = window.setTimeout(fit, 450)
    }
    const mo = new MutationObserver(schedule)
    mo.observe(top, { childList: true, subtree: true, characterData: true })
    window.addEventListener('resize', schedule)
    schedule()
    return () => {
      mo.disconnect()
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(raf)
      window.clearTimeout(timer)
    }
  }, [rootRef, topRef])
}
