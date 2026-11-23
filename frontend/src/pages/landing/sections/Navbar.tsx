import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

// Transparent over the hero; solid white (90%) with blur after 24px of scroll.
export const Navbar = () => {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <header
      className="fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] duration-200 ease-out"
      style={{
        background: solid ? 'rgba(255,255,255,0.9)' : 'transparent',
        backdropFilter: solid ? 'blur(12px)' : 'none',
        WebkitBackdropFilter: solid ? 'blur(12px)' : 'none',
        boxShadow: solid ? 'var(--l1)' : 'none',
      }}
    >
      <div className="mx-auto max-w-[1200px] px-4 md:px-16 h-16 md:h-[72px] flex items-center justify-between gap-3">
        <Link to="/" aria-label="Gradia Minds home" className="shrink-0 flex items-center">
          <img src="/brand/gradia/horizontal-gradia-colour-light.svg" alt="Gradia" className="h-7 md:h-9 min-[1200px]:h-10 w-auto" />
        </Link>
        <Link
          to="/login"
          className="group inline-flex items-center gap-2 min-h-14 whitespace-nowrap text-base md:text-lg font-semibold text-[color:var(--g-ink)] hover:underline underline-offset-4"
          style={{ fontFamily: 'var(--g-font-head)' }}
        >
          <span>I have an account</span>
          <ArrowRight size={20} strokeWidth={2} aria-hidden="true" className="shrink-0 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </header>
  )
}
