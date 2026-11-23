import { Fragment } from 'react'
import { BookOpen, Route, ChartLine, ChevronRight } from 'lucide-react'
import { Reveal } from './Reveal'

const steps = [
  { n: 1, Icon: BookOpen, tile: '#DDF6E7', title: 'Your child plays a short lesson', text: 'A few minutes of maths, with Kai guiding every step.' },
  { n: 2, Icon: Route, tile: '#FFF4CF', title: 'Gradia picks the next step', text: 'It sees what your child knows and what needs more practice.' },
  { n: 3, Icon: ChartLine, tile: '#FFE6DE', title: 'You see how they are doing', text: 'Plain words and real numbers, so you know how to help.' },
]

export const HowItWorks = () => (
  <section
    className="relative overflow-hidden py-16 md:py-24"
    style={{ background: 'linear-gradient(180deg, #F6FCF9 0%, #E3F6F1 100%)' }}
  >
    <div aria-hidden="true" className="pointer-events-none absolute -top-32 -left-32 h-[26rem] w-[26rem] rounded-full bg-[color:var(--g-green)] opacity-15 blur-3xl" />
    <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -right-24 h-[24rem] w-[24rem] rounded-full bg-[color:var(--g-yellow)] opacity-20 blur-3xl" />
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.06]" style={{ backgroundImage: 'url(/brand/gradia/grain.png)' }} />

    <div className="relative mx-auto max-w-[1200px] px-4 md:px-16">
      <Reveal className="text-center">
        <h2 className="text-[28px] leading-[34px] md:text-[36px] md:leading-[42px] text-[color:var(--g-ink)]" style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600, letterSpacing: '-0.025em' }}>
          How Gradia works
        </h2>
        <p className="mt-2 text-[18px] leading-[28px] text-[color:var(--g-ink)]/80">Three simple steps, every day.</p>
      </Reveal>

      <div className="mt-10 md:mt-16 flex flex-col items-stretch gap-6 md:flex-row md:items-stretch md:gap-0">
        {steps.map(({ n, Icon, tile, title, text }, i) => (
          <Fragment key={n}>
            <Reveal delay={i * 120} className="md:flex-1">
              <div
                className="h-full rounded-3xl bg-white p-6 md:p-8 flex flex-col items-start gap-4"
                style={{ boxShadow: '0 12px 32px rgba(3,138,67,0.12)', marginTop: undefined }}
              >
                <div className="flex w-full items-start justify-between">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full" style={{ background: tile }}>
                    <Icon size={32} strokeWidth={2} color="#14111F" aria-hidden="true" />
                  </div>
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[color:var(--g-green)] text-[20px] text-[color:var(--g-ink)]"
                    style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600 }}
                    aria-label={`Step ${n}`}
                  >
                    {n}
                  </div>
                </div>
                <h3 className="text-[24px] leading-[30px] text-[color:var(--g-ink)]" style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600 }}>{title}</h3>
                <p className="text-[18px] leading-[28px] text-[color:var(--g-ink)]/80">{text}</p>
              </div>
            </Reveal>
            {i < steps.length - 1 && (
              <div
                aria-hidden="true"
                className="hidden md:flex w-16 shrink-0 items-center justify-center"
                style={{ marginTop: i === 0 ? '-24px' : '24px' }}
              >
                <div className="flex items-center text-[color:var(--g-deep)]">
                  <div className="w-6 border-t-2 border-dashed border-[color:var(--g-deep)]" />
                  <ChevronRight size={24} strokeWidth={2} />
                </div>
              </div>
            )}
          </Fragment>
        ))}
      </div>
    </div>
  </section>
)
