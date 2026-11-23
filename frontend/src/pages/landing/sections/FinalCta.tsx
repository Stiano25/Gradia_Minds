import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Reveal } from './Reveal'

const btnBase =
  'inline-flex items-center justify-center gap-2 min-h-14 rounded-full px-6 text-xl font-semibold text-[color:var(--g-ink)] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--g-ink)]'

export const FinalCta = () => (
  <section
    className="relative overflow-hidden py-16 md:py-24"
    style={{ background: 'linear-gradient(180deg, #FFF4CF 0%, #E3F6F1 100%)' }}
  >
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.06]" style={{ backgroundImage: 'url(/brand/gradia/grain.png)' }} />
    <div className="relative mx-auto max-w-[1200px] px-4 md:px-16">
      <Reveal>
        <div className="relative overflow-hidden rounded-[32px] bg-[color:var(--g-green)] px-4 py-10 md:px-14 md:py-12 grid items-center gap-6 md:grid-cols-[1.1fr_0.9fr]">
          {/* decoration: faint rising arc, grain, yellow dot */}
          <svg aria-hidden="true" viewBox="0 0 480 480" className="pointer-events-none absolute -right-24 -bottom-40 h-[560px] w-[560px] opacity-30">
            <path d="M 80 400 A 226 226 0 0 1 400 80" fill="none" stroke="#7BE0A3" strokeWidth="28" strokeLinecap="round" />
          </svg>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.08]" style={{ backgroundImage: 'url(/brand/gradia/grain.png)' }} />
          <div aria-hidden="true" className="pointer-events-none absolute left-6 top-6 h-4 w-4 rounded-full bg-[color:var(--g-yellow)]" />

          <div className="relative">
            <h2 className="text-[32px] leading-[38px] md:text-[40px] md:leading-[44px] text-[color:var(--g-ink)]" style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600, letterSpacing: '-0.025em' }}>
              Ready to help your child climb?
            </h2>
            <p className="mt-4 max-w-[26em] text-[18px] leading-[28px] md:text-[20px] md:leading-[30px] text-[color:var(--g-ink)]">
              Set up an account for your child and start the first lesson.
            </p>
            <div className="mt-8 flex flex-col gap-4 md:flex-row md:flex-wrap">
              <Link
                to="/signup"
                className={`${btnBase} bg-[color:var(--g-yellow)]`}
                style={{ fontFamily: 'var(--g-font-head)', boxShadow: '0 8px 20px rgba(20,17,31,0.15)' }}
              >
                <span>Get started</span>
                <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                className={`${btnBase} border-2 border-[color:var(--g-ink)] bg-transparent !px-4 md:!px-6`}
                style={{ fontFamily: 'var(--g-font-head)' }}
              >
                <span>I already have an account</span>
              </Link>
            </div>
          </div>

          <div className="relative flex justify-center md:justify-end">
            <div className="relative h-[260px] w-[260px] md:h-[360px] md:w-[360px]">
              <div className="absolute rounded-full bg-[#B8EDCB]" style={{ left: '8%', bottom: '0', width: '84%', height: '84%' }} />
              <iframe
                src="/kai/kai-states-v4.html?bare=1&s=encouraging"
                title="Kai cheers you on"
                aria-hidden="true"
                tabIndex={-1}
                className="absolute inset-0 h-full w-full pointer-events-none border-0 bg-transparent"
              />
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  </section>
)
