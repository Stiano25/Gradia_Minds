import { Link } from 'react-router-dom'
import { ArrowRight, UserRound } from 'lucide-react'

// Rising path: arc segments that get thicker toward the end (reuses the logo's rising-path idea).
const CX = 240
const CY = 240
const R = 226
const START = 135
const END = 315
const SEGS = 18
const pt = (deg: number) => {
  const a = (deg * Math.PI) / 180
  return [CX + R * Math.cos(a), CY + R * Math.sin(a)]
}
const segments = Array.from({ length: SEGS }, (_, i) => {
  const a0 = START + ((END - START) * i) / SEGS
  const a1 = START + ((END - START) * (i + 1)) / SEGS
  const [x0, y0] = pt(a0)
  const [x1, y1] = pt(a1)
  const w = 2 + (14 * (i + 1)) / SEGS
  return { d: `M${x0.toFixed(2)} ${y0.toFixed(2)} A${R} ${R} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`, w }
})
const [dotX, dotY] = pt(END)

const btnBase =
  'inline-flex items-center justify-center gap-2 min-h-14 rounded-full px-6 text-xl font-semibold text-[color:var(--g-ink)] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--g-ink)]'

export const Hero = () => (
  <section
    className="relative overflow-hidden"
    style={{ background: 'linear-gradient(135deg, #FFF4CF 0%, #DDF6E7 55%, #E3F6F1 100%)' }}
  >
    <style>{`
      @keyframes g-rise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
      @keyframes g-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
      .g-rise { animation: g-rise .7s ease-out both; }
      .g-float { animation: g-float 6s ease-in-out infinite; }
      @media (prefers-reduced-motion: reduce) { .g-rise, .g-float { animation: none; } }
    `}</style>

    {/* soft glows and grain */}
    <div aria-hidden="true" className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[color:var(--g-green)] opacity-20 blur-3xl" />
    <div aria-hidden="true" className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-[#E8715A] opacity-25 blur-3xl" />
    <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-[color:var(--g-yellow)] opacity-25 blur-3xl" />
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-[0.08]"
      style={{ backgroundImage: 'url(/brand/gradia/grain.png)' }}
    />

    <div className="relative mx-auto max-w-[1200px] px-4 md:px-16 py-12 md:py-16 min-h-[640px] grid items-center gap-8 md:gap-8 lg:grid-cols-2">
      {/* Part 2: words */}
      <div className="g-rise">
        <h1
          className="text-[40px] leading-[44px] md:text-[56px] md:leading-[60px] text-[color:var(--g-ink)]"
          style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600, letterSpacing: '-0.025em' }}
        >
          Every child climbs at their{' '}
          <span
            style={{
              background: 'linear-gradient(transparent 58%, #FFC81E 58%, #FFC81E 82%, transparent 82%)',
              boxDecorationBreak: 'clone',
              WebkitBoxDecorationBreak: 'clone',
              padding: '0 4px',
            }}
          >
            own pace
          </span>
          .
        </h1>
        <p className="mt-6 max-w-[30em] text-[18px] leading-[28px] md:text-[20px] md:leading-[30px] text-[color:var(--g-ink)]/80">
          Short daily maths lessons for Grades 1 to 3. Gradia sees what your child knows and picks the next step, and you see how they are doing.
        </p>
        <div className="mt-8 flex flex-col gap-4 md:flex-row md:flex-wrap">
          <Link
            to="/signup"
            className={`${btnBase} bg-[color:var(--g-green)]`}
            style={{ fontFamily: 'var(--g-font-head)', boxShadow: '0 8px 24px rgba(5,190,85,0.35)' }}
          >
            <span>Get started</span>
            <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
          </Link>
          <Link
            to="/login"
            className={`${btnBase} bg-white border-2 border-[color:var(--g-deep)]`}
            style={{ fontFamily: 'var(--g-font-head)' }}
          >
            <UserRound size={20} strokeWidth={2} aria-hidden="true" />
            <span>I already have an account</span>
          </Link>
        </div>
      </div>

      {/* Part 3: visual */}
      <div className="flex justify-center">
        <div className="g-float relative aspect-square w-[340px] md:w-[480px]">
          <div className="absolute rounded-full bg-[color:var(--g-green)]" style={{ left: '8%', top: '8%', width: '84%', height: '84%' }} />
          <svg viewBox="0 0 480 480" className="absolute inset-0 h-full w-full" aria-hidden="true">
            {segments.map((s, i) => (
              <path key={i} d={s.d} fill="none" stroke="#fff" strokeWidth={s.w} strokeLinecap="round" />
            ))}
            <circle cx={dotX} cy={dotY} r="14" fill="#FFC81E" />
          </svg>
          <iframe
            src="/kai/kai-states-v4.html?bare=1&s=greeting"
            title="Kai says hello"
            aria-hidden="true"
            tabIndex={-1}
            className="absolute pointer-events-none border-0 bg-transparent"
            style={{ left: '3%', top: '-13%', width: '94%', height: '113%' }}
          />
        </div>
      </div>
    </div>
  </section>
)
