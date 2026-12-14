import { useEffect, useState } from 'react'

/** Dark when ?theme=dark, or when the system prefers dark (unless ?theme=light). Same rule as the landing page. */
export function useDark() {
  const forced = new URLSearchParams(window.location.search).get('theme')
  const [dark, setDark] = useState(() =>
    forced === 'dark' ? true : forced === 'light' ? false : window.matchMedia('(prefers-color-scheme: dark)').matches,
  )
  useEffect(() => {
    if (forced) return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const on = () => setDark(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [forced])
  return dark
}
