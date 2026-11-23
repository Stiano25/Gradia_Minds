import { useEffect, useRef, useState } from 'react'

export const reducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// True once the element has entered the viewport (once by default).
export function useInView<T extends HTMLElement>(threshold = 0.3, once = true) {
  const ref = useRef<T>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') { setOn(true); return }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) { setOn(true); if (once) io.disconnect() }
        else if (!once) setOn(false)
      },
      { threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold, once])
  return [ref, on] as const
}
