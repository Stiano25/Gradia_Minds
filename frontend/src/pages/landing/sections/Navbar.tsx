import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export const Navbar = () => (
  <header className="sticky top-0 z-30 bg-white border-b border-[color:var(--g-ink)]/10">
    <div className="mx-auto max-w-[1200px] px-4 md:px-16 min-h-[72px] flex items-center justify-between gap-4">
      <Link to="/" aria-label="Gradia Minds home" className="shrink-0 flex items-center">
        <img src="/brand/gradia/horizontal-gradia-colour-light.svg" alt="Gradia" className="h-10 w-auto" />
      </Link>
      <Link
        to="/login"
        className="inline-flex items-center justify-end gap-2 min-h-14 text-right text-base md:text-lg font-semibold text-[color:var(--g-ink)] hover:underline underline-offset-4"
        style={{ fontFamily: 'var(--g-font-head)' }}
      >
        <span className="leading-tight">I already have an account</span>
        <ArrowRight size={20} strokeWidth={2} aria-hidden="true" className="shrink-0 text-[color:var(--g-green)]" />
      </Link>
    </div>
  </header>
)
