import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

// Open over the hero. After 24px of scroll the bar lifts into a floating pill.
export const Navbar = () => {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <header className="h-nav" data-solid={solid}>
      <div className="h-nav__bar">
        <Link to="/" aria-label="Gradia Minds home" className="shrink-0 flex items-center">
          <img src="/brand/gradia/horizontal-gradia-colour-light.svg" alt="Gradia" className="h-7 md:h-9 min-[1200px]:h-10 w-auto" />
        </Link>
        <Link to="/login" className="h-nav__link group">
          <span>I have an account</span>
          <ArrowRight size={20} strokeWidth={2} aria-hidden="true" className="shrink-0 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </header>
  )
}
