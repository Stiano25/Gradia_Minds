import { useEffect, useRef, useState } from 'react'
import { MenuOverlay } from './MenuOverlay'
import { NavBar } from './NavBar'

/** Hidden on the first screen and while scrolling down; slides in on scroll up after 60% of a screen. */
export function StickyNav() {
  const [show, setShow] = useState(false)
  const [open, setOpen] = useState(false)
  const [placeKey, setPlaceKey] = useState(0)
  const showRef = useRef(false)
  const openRef = useRef(false)
  openRef.current = open

  useEffect(() => {
    let ly = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      const dy = y - ly
      ly = y
      if (y < window.innerHeight * 0.6) {
        showRef.current = false
        setShow(false)
        return
      }
      if (dy < -4) {
        if (!showRef.current) {
          showRef.current = true
          setShow(true)
          setPlaceKey((k) => k + 1)
        }
      } else if (dy > 4 && !openRef.current) {
        showRef.current = false
        setShow(false)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [open])

  return (
    <>
      <header className={`gm-snav${show ? ' show' : ''}`}>
        <NavBar open={open} onToggle={() => setOpen((o) => !o)} placeKey={placeKey} />
      </header>
      <MenuOverlay open={open} fixed />
    </>
  )
}
