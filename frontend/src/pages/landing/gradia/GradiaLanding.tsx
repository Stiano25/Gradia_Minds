import { useEffect, useState } from 'react'
import './gradia.css'
import { Faq } from './Faq'
import { Footer } from './Footer'
import { Hero } from './Hero'
import { PinnedStory } from './PinnedStory'
import { StickyNav } from './StickyNav'

/** Dark when ?theme=dark, or when the system prefers dark (unless ?theme=light). */
function useDark() {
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

export function GradiaLanding() {
  const dark = useDark()
  return (
    <div className={`gm-landing${dark ? ' dark' : ''}`}>
      <main>
        <Hero />
        <PinnedStory />
        <Faq />
      </main>
      <Footer />
      <StickyNav />
    </div>
  )
}
