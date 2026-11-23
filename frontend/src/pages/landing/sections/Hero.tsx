import { GoLink } from '../ui/GoButton'
import { Kai } from '../ui/Kai'

const words = 'Learning that fits your child.'.split(' ')

export const Hero = () => (
  <section className="relative z-20 pt-16 md:pt-[72px]" style={{ minHeight: 'min(820px, 100svh)' }}>
    {/* background: one light source top left, extra light behind Kai, grain */}
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden" style={{ background: 'var(--mint-light)' }}>
      <div className="absolute inset-0" style={{ background: 'radial-gradient(60% 70% at 78% 45%, rgba(255,255,255,.55), rgba(255,255,255,0) 70%)' }} />
      <div className="g-grain" />
    </div>

    <div className="relative mx-auto max-w-[1200px] px-4 md:px-16 grid items-center gap-2 lg:gap-8 lg:grid-cols-2 pb-6 md:pb-12 lg:min-h-[640px]">
      <div className="order-2 lg:order-1 pt-2 lg:pt-0">
        <h1
          className="text-[color:var(--g-ink)] [font-size:var(--h1-size)] [line-height:var(--h1-lh)]"
          style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600 }}
          aria-label="Learning that fits your child."
        >
          {words.map((w, i) => (
            <span key={i} aria-hidden="true">
              <span className="g-word" style={{ ['--i' as string]: i }}>{w}</span>{' '}
            </span>
          ))}
        </h1>
        <p className="g-after mt-5 md:mt-6 max-w-[28em] text-[18px] leading-[28px] md:text-[20px] md:leading-[30px] text-[color:var(--g-ink)]/85" style={{ ['--d' as string]: '420ms' }}>
          Short, hands-on lessons. Gradia watches each answer and picks the next step. You see how your child grows.
        </p>
        <div className="g-after mt-7 md:mt-9 flex flex-col items-stretch lg:items-start" style={{ ['--d' as string]: '560ms' }}>
          <GoLink to="/signup" className="w-full lg:w-auto lg:min-w-[220px]">Get started</GoLink>
          <p className="mt-3 text-[16px] leading-[24px] text-[color:var(--g-ink-70)] text-center lg:text-left">Now for Grades 1 to 3.</p>
        </div>
      </div>

      {/* Kai: large, feet cross into the next section */}
      <div className="order-1 lg:order-2 flex justify-center lg:justify-end">
        <Kai
          title="Kai says hello"
          initial="greeting"
          delay={500}
          className="h-[220px] w-[150px] md:h-[300px] md:w-[204px] lg:h-[560px] lg:w-[380px] lg:mb-[-96px] -mb-4 lg:translate-y-[176px]"
        />
      </div>
    </div>
  </section>
)
