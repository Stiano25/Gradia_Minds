import '../landing.css'
import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import { Kai, type KaiState } from './Kai'
import { GooDefs } from './Goo'

// Shared layout for login and sign-up: one Mint stage, Kai stands on the top edge of the white form sheet.
export const AuthShell = ({ line, kai, children }: { line: string; kai: KaiState; children: ReactNode }) => (
  <div className="landing relative min-h-screen overflow-hidden" style={{ background: 'var(--mint-light)' }}>
    <GooDefs />
    <div aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(50% 40% at 50% 28%, rgba(255,255,255,.7), rgba(255,255,255,0) 75%)' }} />
    <div aria-hidden="true" className="g-grain" />
    <header className="relative mx-auto max-w-[1200px] px-4 md:px-16 h-16 md:h-[72px] flex items-center">
      <Link to="/" aria-label="Gradia home" className="flex items-center min-h-14">
        <img src="/brand/gradia/horizontal-gradia-colour-light.svg" alt="Gradia" className="h-7 md:h-9 min-[1200px]:h-10 w-auto" />
      </Link>
    </header>
    <main className="relative mx-auto w-full max-w-[560px] px-4 pb-12 md:pb-16">
      <div className="flex items-end justify-between gap-3 pl-1 pr-2 md:px-4">
        <h1 className="pb-5 md:pb-8 text-[36px] leading-[40px] md:text-[56px] md:leading-[58px] text-[color:var(--g-ink)] max-w-[5.5em]" style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600, letterSpacing: '-0.03em' }}>{line}</h1>
        <Kai title="Kai" initial={kai} delay={500} className="shrink-0 h-[150px] w-[102px] md:h-[210px] md:w-[143px] -mb-[7px] relative z-10" />
      </div>
      <div className="g-l2 relative bg-white rounded-[28px] px-5 py-8 sm:px-8 md:px-10 md:py-10">
        {children}
      </div>
    </main>
  </div>
)
