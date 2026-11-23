import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { STEP_TITLES } from './landingSteps'

const GREEN = '#05BE55'
const DEEP = '#038A43'
const INK = '#14111F'
const YELLOW = '#FFC81E'
const MINT = '#E7F9EE'

const btn =
  'inline-flex items-center justify-center h-14 px-7 rounded-[14px] font-encode font-semibold text-xl transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC81E]'

const css = `
@keyframes g-rise { from { transform: translateY(110%); } to { transform: translateY(0); } }
@keyframes g-draw { from { stroke-dashoffset: 900; } to { stroke-dashoffset: 0; } }
@keyframes g-pop { 0% { transform: scale(0); } 70% { transform: scale(1.15); } 100% { transform: scale(1); } }
@keyframes g-bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
@keyframes g-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
@keyframes g-spin { to { transform: rotate(360deg); } }
.g-block { transform-box: fill-box; transform-origin: bottom; animation: g-grow .8s cubic-bezier(.2,.9,.3,1.2) both; }
@keyframes g-grow { from { transform: scaleY(0); } to { transform: scaleY(1); } }
.g-path { stroke-dasharray: 900; animation: g-draw 1.6s .9s ease-out both; }
.g-dot { transform-box: fill-box; transform-origin: center; animation: g-pop .6s 2.2s both, g-bob 3s 2.8s ease-in-out infinite; }
.g-line > span { display: inline-block; animation: g-rise .9s cubic-bezier(.2,.8,.2,1) both; }
.g-mask { display: block; overflow: hidden; padding-bottom: .08em; }
.g-marquee { animation: g-marquee 32s linear infinite; }
.g-reveal { opacity: 0; transform: translateY(28px); transition: opacity .8s ease, transform .8s cubic-bezier(.2,.8,.2,1); }
.g-reveal.is-in { opacity: 1; transform: none; }
.g-grain { background-image: url(/brand/grain.png); background-size: 220px; mix-blend-mode: multiply; opacity: .18; }
.g-spin { animation: g-spin 24s linear infinite; }
@media (prefers-reduced-motion: reduce) {
  .g-block,.g-path,.g-dot,.g-line > span,.g-marquee,.g-spin { animation: none !important; }
  .g-reveal { opacity: 1; transform: none; transition: none; }
}
`

// Adds .is-in to elements with .g-reveal when they scroll into view.
const useReveal = () => {
  useEffect(() => {
    const els = document.querySelectorAll('.g-reveal')
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('is-in')),
      { threshold: 0.15 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

const HeroArt = () => (
  <svg viewBox="0 0 520 460" className="w-full max-w-[520px] h-auto" role="img" aria-label="Steps that rise to a yellow dot">
    <rect className="g-block" style={{ animationDelay: '.15s' }} x="20" y="320" width="140" height="120" rx="24" fill={DEEP} />
    <rect className="g-block" style={{ animationDelay: '.35s' }} x="150" y="230" width="140" height="210" rx="24" fill={DEEP} />
    <rect className="g-block" style={{ animationDelay: '.55s' }} x="280" y="140" width="140" height="300" rx="24" fill={DEEP} />
    <text x="90" y="395" textAnchor="middle" fontFamily="Encode Sans" fontWeight="600" fontSize="44" fill={MINT}>1</text>
    <text x="220" y="305" textAnchor="middle" fontFamily="Encode Sans" fontWeight="600" fontSize="44" fill={MINT}>2</text>
    <text x="350" y="215" textAnchor="middle" fontFamily="Encode Sans" fontWeight="600" fontSize="44" fill={MINT}>3</text>
    <path className="g-path" d="M40 300 C 90 300, 120 260, 170 215 S 270 135, 320 115 S 390 70, 440 60" fill="none" stroke={INK} strokeLinecap="round" strokeWidth="7" />
    <circle className="g-dot" cx="452" cy="56" r="38" fill={YELLOW} />
  </svg>
)

// A small real task the visitor can do: tap the dots to show 7.
const TenFrame = () => {
  const [on, setOn] = useState<boolean[]>(Array(10).fill(false))
  const count = on.filter(Boolean).length
  const done = count === 7
  return (
    <div className="bg-white rounded-[28px] p-4 md:p-8 shadow-[0_24px_0_-8px_#038A43] border-2 border-[#14111F]">
      <p className="text-base text-[#4b4658]">Try a task</p>
      <p className="font-encode font-semibold text-[28px] leading-tight mt-1">Show 7.</p>
      <div className="mt-6 grid grid-cols-5 gap-2 md:gap-3 p-2 md:p-3 rounded-[18px] bg-[#E7F9EE]">
        {on.map((v, i) => (
          <button
            key={i}
            aria-label={`Dot ${i + 1}, ${v ? 'on' : 'off'}`}
            aria-pressed={v}
            onClick={() => setOn((o) => o.map((x, j) => (j === i ? !x : x)))}
            className="aspect-square min-h-[56px] rounded-[14px] bg-white border-2 border-[#D2F0DF] flex items-center justify-center focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC81E]"
          >
            <span
              className="block w-3/5 h-3/5 rounded-full transition-transform duration-300"
              style={{ background: done ? YELLOW : GREEN, transform: v ? 'scale(1)' : 'scale(0)' }}
            />
          </button>
        ))}
      </div>
      <p className="mt-5 min-h-[32px] font-encode font-semibold text-xl" aria-live="polite">
        {done ? 'Yes! That is 7.' : count > 7 ? 'Too many. Take some away.' : count === 0 ? 'Tap the dots.' : `${count}`}
      </p>
      <p className="text-base text-[#4b4658] mt-1">Children see it, then try it, then do it on their own.</p>
    </div>
  )
}

// The adaptive path: a hard step makes the path go back a little, then up again.
const PathMap = () => {
  const nodes = [
    { x: 40, y: 200, l: 'Count each once' },
    { x: 170, y: 150, l: 'Number bonds' },
    { x: 300, y: 100, l: 'Make a ten' },
    { x: 400, y: 190, l: 'Back a little' },
    { x: 520, y: 90, l: 'Make a ten' },
    { x: 650, y: 40, l: 'Take away' },
  ]
  return (
    <svg viewBox="-70 -10 840 270" className="w-full h-auto" role="img" aria-label="A learning path. It goes back one step when a step is hard, then rises again.">
      <polyline points={nodes.map((n) => `${n.x},${n.y}`).join(' ')} fill="none" stroke={MINT} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 18" />
      {nodes.map((n, i) => {
        const back = i === 3
        const last = i === nodes.length - 1
        return (
          <g key={i}>
            <circle cx={n.x} cy={n.y} r={last ? 22 : 16} fill={last ? YELLOW : back ? 'transparent' : GREEN} stroke={back ? YELLOW : 'none'} strokeWidth="5" />
            <text x={n.x} y={n.y + (i % 2 ? 46 : -30)} textAnchor="middle" fontFamily="Lexend" fontSize="21" fill="#fff">{n.l}</text>
          </g>
        )
      })}
    </svg>
  )
}

const skills = STEP_TITLES.filter((_, i) => i % 4 === 0).map(([, t]) => t)

const audiences = {
  parents: {
    title: 'You see how your child learns.',
    text: 'Your parent page shows real progress. It tells you what goes well and what helps next.',
    points: ['See the skills your child knows.', 'See where your child needs a little help.', 'Add each child to one account.'],
    cta: { to: '/signup', label: 'Create a parent account' },
  },
  schools: {
    title: 'Each pupil gets a next step that fits.',
    text: 'One class can have many levels. Gradia gives each pupil the right task, and teachers see who needs help.',
    points: ['Grade 1 to Grade 3 maths.', 'Short tasks that fit a lesson.', 'A clear view of each pupil.'],
    cta: { href: 'mailto:info@gradiaminds.co.ke', label: 'Write to us' },
  },
  ambassadors: {
    title: 'Bring Gradia to your community.',
    text: 'Do you lead a group of families? Tell them about Gradia. We give you what you need to start.',
    points: ['Help children near you.', 'We send you simple guides.', 'We answer your questions.'],
    cta: { href: 'mailto:info@gradiaminds.co.ke', label: 'Become an ambassador' },
  },
} as const

type Aud = keyof typeof audiences

const Audiences = () => {
  const [tab, setTab] = useState<Aud>('parents')
  const a = audiences[tab]
  return (
    <div>
      <div role="tablist" aria-label="Who are you?" className="inline-flex flex-wrap gap-1 md:gap-2 p-1.5 md:p-2 rounded-[20px] bg-white border-2 border-[#D2F0DF]">
        {(Object.keys(audiences) as Aud[]).map((k) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={`h-14 px-4 md:px-6 rounded-[14px] font-encode font-semibold text-lg capitalize transition-colors ${tab === k ? 'bg-[#14111F] text-white' : 'hover:bg-[#E7F9EE]'}`}
          >
            {k}
          </button>
        ))}
      </div>
      <div key={tab} className="mt-10 grid md:grid-cols-[1.2fr_1fr] gap-10 items-start" style={{ animation: 'g-rise-fade .5s ease both' }}>
        <div>
          <h3 className="font-encode font-semibold text-[32px] leading-[38px] md:text-[44px] md:leading-[50px] tracking-[-0.025em]">{a.title}</h3>
          <p className="mt-5 text-xl max-w-[540px]">{a.text}</p>
          {'to' in a.cta ? (
            <Link to={a.cta.to} className={`${btn} mt-8 bg-[#14111F] text-white`}>{a.cta.label}</Link>
          ) : (
            <a href={a.cta.href} className={`${btn} mt-8 bg-[#14111F] text-white`}>{a.cta.label}</a>
          )}
        </div>
        <ul className="space-y-4">
          {a.points.map((p, i) => (
            <li key={p} className="flex items-center gap-4 bg-white rounded-[18px] p-5 border-2 border-[#D2F0DF]">
              <span className="w-12 h-12 shrink-0 rounded-[14px] flex items-center justify-center font-encode font-semibold text-xl" style={{ background: i === 2 ? YELLOW : GREEN }}>
                {i + 1}
              </span>
              <span className="text-lg">{p}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export const Landing = () => {
  useReveal()
    return (
    <div className="font-lexend bg-white text-[#14111F] text-lg leading-relaxed overflow-x-hidden">
      <style>{css + '@keyframes g-rise-fade{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}'}</style>

      <header className="sticky top-0 z-30 bg-[#05BE55]/95 backdrop-blur border-b border-[#14111F]/10">
        <div className="mx-auto max-w-[1200px] px-4 md:px-8 h-20 flex items-center justify-between gap-4">
          <Link to="/" aria-label="Gradia home">
            <img src="/brand/gradia-horizontal-colour.svg" alt="Gradia" className="h-8 md:h-9" />
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-[17px]" aria-label="Main">
            <a href="#try" className="hover:underline underline-offset-4">Try it</a>
            <a href="#path" className="hover:underline underline-offset-4">How it works</a>
            <a href="#who" className="hover:underline underline-offset-4">Who it is for</a>
            <a href="#contact" className="hover:underline underline-offset-4">Contact</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/login" className="hidden sm:inline-flex items-center h-14 px-4 font-semibold hover:underline underline-offset-4">Sign in</Link>
            <Link to="/signup" className={`${btn} bg-[#14111F] text-white !h-12 !px-5 !text-lg md:!h-14 md:!px-7 md:!text-xl`}>Get started</Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative bg-[#05BE55] overflow-hidden">
          <div className="absolute inset-0 g-grain pointer-events-none" aria-hidden="true" />
          <svg className="hidden md:block absolute -right-24 -top-24 w-[380px] opacity-25 g-spin pointer-events-none" viewBox="0 0 200 200" aria-hidden="true">
            <defs><path id="g-circ" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" /></defs>
            <text fontFamily="Encode Sans" fontWeight="600" fontSize="17" fill={INK} letterSpacing="3">
              <textPath href="#g-circ">ONE STEP Â· THEN THE NEXT Â· ONE STEP Â· THEN THE NEXT Â·</textPath>
            </text>
          </svg>
          <div className="relative mx-auto max-w-[1200px] px-4 md:px-8 pt-14 pb-20 md:pt-24 md:pb-28 grid md:grid-cols-[1.15fr_1fr] gap-10 items-center">
            <div>
              <p className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-[#14111F] text-white text-base">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FFC81E]" /> Now open: Grade 1 to Grade 3 maths
              </p>
              <h1 className="font-encode font-semibold text-[48px] leading-[50px] md:text-[84px] md:leading-[84px] tracking-[-0.035em] mt-6">
                <span className="g-mask g-line"><span style={{ animationDelay: '.05s' }}>Every child</span></span>
                <span className="g-mask g-line"><span style={{ animationDelay: '.2s' }}>climbs at</span></span>
                <span className="g-mask g-line">
                  <span style={{ animationDelay: '.35s' }}>
                    their <span className="relative inline-block">own pace.<svg className="absolute left-0 -bottom-2 w-full" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path className="g-path" d="M4 14 Q 150 0 296 12" fill="none" stroke={YELLOW} strokeWidth="8" strokeLinecap="round" /></svg></span>
                  </span>
                </span>
              </h1>
              <p className="text-xl md:text-[22px] leading-8 mt-8 max-w-[520px]">
                Gradia is a maths app for Kenyan children. It sees how your child learns. Then it gives the next step that is right for them.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/signup" className={`${btn} bg-[#14111F] text-white shadow-[0_6px_0_#000]`}>Start learning</Link>
                <a href="#try" className={`${btn} border-2 border-[#14111F] hover:bg-[#14111F]/10`}>Try a task</a>
              </div>
            </div>
            <div className="flex justify-center md:justify-end"><HeroArt /></div>
          </div>
          {/* Stair edge into next section */}
          <svg className="absolute bottom-0 left-0 w-full h-10 md:h-14" viewBox="0 0 1200 56" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 56 V40 H300 V26 H600 V12 H900 V0 H1200 V56 Z" fill={INK} />
          </svg>
        </section>

        {/* Skills marquee */}
        <section className="bg-[#14111F] text-white py-6 overflow-hidden" aria-label="Skills in Gradia">
          <div className="flex w-max g-marquee">
            {[...skills, ...skills].map((s, i) => (
              <span key={i} className="flex items-center gap-6 px-6 font-encode font-semibold text-2xl md:text-3xl whitespace-nowrap">
                {s} <span className="w-3 h-3 rounded-full" style={{ background: i % 3 === 2 ? YELLOW : GREEN }} />
              </span>
            ))}
          </div>
        </section>

        {/* Try it */}
        <section id="try" className="bg-[#E7F9EE]">
          <div className="mx-auto max-w-[1200px] px-4 md:px-8 py-20 md:py-28 grid md:grid-cols-2 gap-14 items-center">
            <div className="g-reveal">
              <p className="font-encode font-semibold text-[#038A43] text-lg">Try it now</p>
              <h2 className="font-encode font-semibold text-[36px] leading-[42px] md:text-[56px] md:leading-[60px] tracking-[-0.03em] mt-2">
                Children learn with their hands first.
              </h2>
              <p className="mt-6 text-xl max-w-[480px]">
                Gradia uses objects that children can tap and move. Then pictures. Then numbers. Each idea becomes clear one step at a time.
              </p>
              <div className="mt-8 flex gap-3 flex-wrap">
                {['Objects', 'Pictures', 'Numbers'].map((t, i) => (
                  <span key={t} className="h-12 px-5 rounded-full inline-flex items-center gap-2 bg-white border-2 border-[#14111F] font-semibold">
                    <span className="font-encode">{i + 1}</span> {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="g-reveal md:rotate-[-1.5deg]"><TenFrame /></div>
          </div>
        </section>

        {/* Path */}
        <section id="path" className="relative bg-[#14111F] text-white overflow-hidden">
          <div className="mx-auto max-w-[1200px] px-4 md:px-8 py-20 md:py-28">
            <div className="grid md:grid-cols-[1fr_1.4fr] gap-12 items-end g-reveal">
              <h2 className="font-encode font-semibold text-[36px] leading-[42px] md:text-[56px] md:leading-[60px] tracking-[-0.03em]">
                The path changes for <span style={{ color: YELLOW }}>each</span> child.
              </h2>
              <p className="text-xl text-white/85 max-w-[520px]">
                When a step is clear, the next step opens. When a step is hard, Gradia goes back a little. Then your child climbs again.
              </p>
            </div>
            <div className="mt-14 g-reveal"><PathMap /></div>
            <ol className="mt-14 grid md:grid-cols-3 gap-6">
              {[
                ['Learn by doing', 'Your child taps and moves things to find the answer.'],
                ['Learn one step', 'Each lesson shows an idea. Then your child tries it.'],
                ['Move on at the right time', 'Gradia opens the next step only when your child is ready.'],
              ].map(([t, d], i) => (
                <li key={t} className="g-reveal rounded-[24px] p-7 border-2 border-white/15 hover:border-[#05BE55] transition-colors" style={{ transitionDelay: `${i * 120}ms` }}>
                  <span className="font-encode font-semibold text-[64px] leading-none" style={{ color: i === 2 ? YELLOW : GREEN }}>0{i + 1}</span>
                  <h3 className="font-encode font-semibold text-2xl mt-4">{t}</h3>
                  <p className="mt-2 text-white/85">{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Audiences */}
        <section id="who" className="bg-[#E7F9EE]">
          <div className="mx-auto max-w-[1200px] px-4 md:px-8 py-20 md:py-28 g-reveal">
            <p className="font-encode font-semibold text-[#038A43] text-lg">Who it is for</p>
            <h2 className="font-encode font-semibold text-[36px] leading-[42px] md:text-[56px] md:leading-[60px] tracking-[-0.03em] mt-2 mb-10">Who are you?</h2>
            <Audiences />
          </div>
        </section>

        {/* Closing */}
        <section className="relative bg-[#FFC81E] overflow-hidden">
          <div className="absolute inset-0 g-grain pointer-events-none" aria-hidden="true" />
          <div className="relative mx-auto max-w-[1200px] px-4 md:px-8 py-20 md:py-28 text-center g-reveal">
            <h2 className="font-encode font-semibold text-[44px] leading-[48px] md:text-[88px] md:leading-[88px] tracking-[-0.035em]">
              Ready for the<br />first step?
            </h2>
            <div className="mt-10 flex flex-wrap gap-4 justify-center">
              <Link to="/signup" className={`${btn} bg-[#14111F] text-white shadow-[0_6px_0_#000]`}>Create an account</Link>
              <Link to="/login" className={`${btn} border-2 border-[#14111F] hover:bg-[#14111F]/10`}>Sign in</Link>
            </div>
          </div>
        </section>
      </main>

      <footer id="contact" className="bg-[#14111F] text-white">
        <div className="mx-auto max-w-[1200px] px-4 md:px-8 py-14 grid md:grid-cols-2 gap-8">
          <div>
            <img src="/brand/gradia-horizontal-reversed.svg" alt="Gradia" className="h-9" />
            <p className="mt-4 text-white/80">Gradia Minds. Maths for Grade 1 to Grade 3.</p>
          </div>
          <div className="md:justify-self-end space-y-2">
            <p>Website: <a className="underline underline-offset-4" href="https://gradiaminds.co.ke">gradiaminds.co.ke</a></p>
            <p>Email: <a className="underline underline-offset-4" href="mailto:info@gradiaminds.co.ke">info@gradiaminds.co.ke</a></p>
            <p>Phone: <a className="underline underline-offset-4" href="tel:0769972540">0769972540</a></p>
          </div>
        </div>
      </footer>
    </div>
  )
}





