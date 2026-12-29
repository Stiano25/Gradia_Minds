import { useEffect, useState } from 'react'

/** Dark when ?theme=dark, or when the system prefers dark (unless ?theme=light). */
export function useDark() {
  const forced = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('theme')
  const [dark, setDark] = useState(() => {
    if (forced === 'dark') return true
    if (forced === 'light') return false
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })
  useEffect(() => {
    if (forced) return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const on = () => setDark(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [forced])
  return dark
}

