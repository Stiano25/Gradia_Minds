import { useEffect, useState, type ReactNode } from 'react'
import './gradia.css'
import { Footer } from './Footer'
import { MenuOverlay } from './MenuOverlay'
import { NavBar } from './NavBar'
import { StickyNav } from './StickyNav'
import { useDark } from './useDark'

/** Shared frame for the inner pages (About, Blog, posts): same nav, menu, sticky nav and footer as home. */
export function SitePage({ children }: { children: ReactNode }) {
  const dark = useDark()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])
  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [open])
  return (
    <div className={`gm-landing${dark ? ' dark' : ''}`}>
      <header className="subhead">
        <NavBar open={open} onToggle={() => setOpen((o) => !o)} />
      </header>
      <MenuOverlay open={open} fixed />
      <main className="pg">{children}</main>
      <Footer />
      <StickyNav />
    </div>
  )
}
