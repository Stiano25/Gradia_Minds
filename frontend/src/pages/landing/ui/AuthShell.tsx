import '../landing.css'
import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import { Kai, type KaiState } from './Kai'
import { GooDefs } from './Goo'

// Shared layout for login and sign-up: Mint panel with Kai, white form sheet that overlaps it.
export const AuthShell = ({ line, kai, children }: { line: string; kai: KaiState; children: ReactNode }) => (
  <div className="landing min-h-screen bg-[#F3FCF6] lg:flex">
    <GooDefs />
    <aside className="relative lg:w-[45%] lg:shrink-0 lg:min-h-screen overflow-visible">
      <div aria-hidden="true" className="absolute inset-0" style={{ background: 'var(--mint-light)' }}>
        <div className="absolute inset-0" style={{ background: 'radial-gradient(55% 55% at 50% 70%, rgba(255,255,255,.6), rgba(255,255,255,0) 70%)' }} />
        <div className="g-grain" />
      </div>
      <div className="relative px-4 pt-4 pb-10 lg:px-12 lg:pt-10 lg:pb-12 lg:min-h-screen flex flex-col items-center lg:items-start">
        <Link to="/" aria-label="Gradia home" className="self-start flex items-center min-h-14">
          <img src="/brand/gradia/horizontal-gradia-colour-light.svg" alt="Gradia" className="h-7 md:h-9 min-[1200px]:h-10 w-auto" />
        </Link>
        <p
          className="hidden lg:block mt-16 text-[48px] leading-[52px] text-[color:var(--g-ink)] max-w-[8em]"
          style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600 }}
        >
          {line}
        </p>
        <Kai title="Kai" initial={kai} delay={500} className="mt-1 h-[160px] w-[110px] lg:mt-auto lg:self-center lg:h-[420px] lg:w-[286px]" />
      </div>
    </aside>
    <main className="relative z-10 -mt-6 lg:mt-0 lg:flex-1 lg:flex lg:items-center lg:justify-start lg:py-12 lg:pr-12">
      <div className="g-l2 relative bg-white rounded-t-[24px] lg:rounded-[28px] px-5 pt-8 pb-10 sm:px-8 lg:px-10 lg:py-10 w-full lg:max-w-[520px] lg:-ml-12">
        <h1 className="sr-only">{line}</h1>
        {children}
      </div>
    </main>
  </div>
)
