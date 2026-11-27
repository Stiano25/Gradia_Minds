import '../landing.css'
import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import { Logo } from '@/components/brand/Logo'
import { GooDefs } from './Goo'

// Shared layout for login and sign-up: one Mint stage with a white form sheet.
export const AuthShell = ({ line, children }: { line: string; children: ReactNode }) => (
  <div className="landing relative min-h-screen overflow-hidden" style={{ background: 'var(--gradia-mint)' }}>
    <GooDefs />
    <div aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(50% 40% at 50% 28%, rgba(255,255,255,.7), rgba(255,255,255,0) 75%)' }} />
    <div aria-hidden="true" className="g-grain" />
    <header className="relative mx-auto max-w-[1200px] px-4 md:px-16 h-16 md:h-[72px] flex items-center">
      <Link to="/" aria-label="Gradia Minds home" className="flex items-center min-h-14">
        <Logo variant="horizontal" tone="light" className="h-7 md:h-9 min-[1200px]:h-10 w-auto" />
      </Link>
    </header>
    <main className="relative mx-auto w-full max-w-[560px] px-4 pb-12 md:pb-16">
      <div className="flex items-end justify-between gap-3 pl-1 pr-2 md:px-4">
        <h1 className="pb-5 md:pb-8 text-[36px] leading-[40px] md:text-[56px] md:leading-[58px] text-gradia-ink max-w-[5.5em]" style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600, letterSpacing: '-0.03em' }}>{line}</h1>
      </div>
      <div className="g-l2 relative bg-white rounded-[28px] px-5 py-8 sm:px-8 md:px-10 md:py-10">
        {children}
      </div>
    </main>
  </div>
)
