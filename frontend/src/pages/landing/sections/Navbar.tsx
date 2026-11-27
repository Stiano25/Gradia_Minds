import { Link } from 'react-router-dom'
import { Logo } from '@/components/brand/Logo'

// Just the logo, centred, over the hero. It scrolls away with the page.
export const Navbar = () => (
  <header className="h-nav">
    <Link to="/" aria-label="Gradia Minds home" className="flex items-center justify-center min-h-14">
      <Logo variant="horizontal" tone="light" className="h-7 md:h-9 w-auto" />
    </Link>
  </header>
)
