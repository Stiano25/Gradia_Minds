import { Gauge, Timer, Heart, MessageSquareText } from 'lucide-react'
import { Reveal } from './Reveal'

const points = [
  { Icon: Gauge, tile: '#FFF4CF', title: "Goes at your child's pace", text: 'Easy steps first, harder ones only when your child is ready.' },
  { Icon: Timer, tile: '#FFE6DE', title: 'Short and friendly', text: 'Quick lessons that fit into a busy day.' },
  { Icon: Heart, tile: '#FFFFFF', title: 'Kind about mistakes', text: '"Not quite yet. Let\'s look again." No scolding, ever.' },
  { Icon: MessageSquareText, tile: '#E3F6F1', title: 'Clear for parents', text: 'You see what is going well and what helps next, in plain words.' },
]

export const WhyGradia = () => (
  <section
    className="relative overflow-hidden py-16 md:py-24"
    style={{ background: 'linear-gradient(160deg, #CFF1DC 0%, #E3F6F1 100%)' }}
  >
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.08]" style={{ backgroundImage: 'url(/brand/gradia/grain.png)' }} />
    <div aria-hidden="true" className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-[color:var(--g-green)] opacity-15 blur-3xl" />

    <div className="relative mx-auto max-w-[1200px] px-4 md:px-16">
      <Reveal>
        <h2 className="max-w-[16em] text-[28px] leading-[34px] md:text-[36px] md:leading-[42px] text-[color:var(--g-ink)]" style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600, letterSpacing: '-0.025em' }}>
          Made for how children really learn
        </h2>
      </Reveal>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
        {points.map(({ Icon, tile, title, text }, i) => (
          <Reveal key={title} delay={(i % 2) * 120}>
            <div className="flex h-full items-start gap-5 rounded-3xl bg-white/70 p-6 md:p-8" style={{ boxShadow: '0 10px 28px rgba(3,138,67,0.10)' }}>
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full" style={{ background: tile, boxShadow: tile === '#FFFFFF' ? '0 0 0 2px #CFF1DC' : undefined }}>
                <Icon size={32} strokeWidth={2} color="#14111F" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-[24px] leading-[30px] text-[color:var(--g-ink)]" style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600 }}>{title}</h3>
                <p className="mt-2 text-[18px] leading-[28px] text-[color:var(--g-ink)]/80">{text}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
)
