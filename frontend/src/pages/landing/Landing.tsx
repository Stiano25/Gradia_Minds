import { Link } from 'react-router-dom'

const GREEN = '#05BE55'
const DEEP = '#038A43'
const INK = '#14111F'
const YELLOW = '#FFC81E'

const btnBase =
  'inline-flex items-center justify-center h-14 px-7 rounded-[14px] font-encode font-semibold text-xl transition-transform active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC81E]'

// A rising path that thickens into the yellow dot. Echoes the logo.
const RisingPath = () => (
  <svg viewBox="0 0 480 420" className="w-full max-w-[480px] h-auto" role="img" aria-label="A path that rises in steps and ends in a yellow dot">
    <rect x="20" y="300" width="130" height="100" rx="22" fill={DEEP} />
    <rect x="140" y="220" width="130" height="180" rx="22" fill={DEEP} />
    <rect x="260" y="140" width="130" height="260" rx="22" fill={DEEP} />
    <path
      d="M40 290 C 90 290, 110 250, 160 210 S 250 140, 300 110 S 360 70, 400 60"
      fill="none"
      stroke={INK}
      strokeLinecap="round"
      strokeWidth="6"
    />
    <path
      d="M300 110 S 360 70, 400 60"
      fill="none"
      stroke={INK}
      strokeLinecap="round"
      strokeWidth="18"
    />
    <circle cx="410" cy="56" r="34" fill={YELLOW} />
  </svg>
)

const steps = [
  { n: '1', title: 'Find the start', text: 'Your child plays a short set of tasks. Gradia sees what they know.' },
  { n: '2', title: 'Learn one step', text: 'Each lesson shows an idea, then lets your child try it. Kai helps along the way.' },
  { n: '3', title: 'Move on at the right time', text: 'When a step is clear, the next one opens. If a step is hard, Gradia goes back a little.' },
]

export const Landing = () => {
  return (
    <div className="font-lexend bg-white text-[#14111F] text-lg leading-relaxed">
      {/* Top bar */}
      <header className="sticky top-0 z-20 bg-white border-b border-[#D2F0DF]">
        <div className="mx-auto max-w-[1200px] px-4 md:px-8 h-20 flex items-center justify-between gap-4">
          <Link to="/" aria-label="Gradia home">
            <img src="/brand/gradia-horizontal-colour.svg" alt="Gradia" className="h-8 md:h-9" />
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-[17px]" aria-label="Main">
            <a href="#how" className="hover:underline underline-offset-4">How it works</a>
            <a href="#parents" className="hover:underline underline-offset-4">For parents</a>
            <a href="#schools" className="hover:underline underline-offset-4">For schools</a>
            <a href="#contact" className="hover:underline underline-offset-4">Contact</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/login" className="hidden sm:inline-flex items-center h-14 px-4 font-semibold hover:underline underline-offset-4">
              Sign in
            </Link>
            <Link to="/signup" className={`${btnBase} bg-[#05BE55] text-[#14111F] hover:brightness-95 !h-12 !px-5 !text-lg md:!h-14 md:!px-7 md:!text-xl`}>
              Get started
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="bg-[#05BE55] text-[#14111F]">
          <div className="mx-auto max-w-[1200px] px-4 md:px-8 py-14 md:py-24 grid md:grid-cols-2 gap-10 items-center">
            <div>
              <h1 className="font-encode font-semibold text-[40px] leading-[44px] md:text-[56px] md:leading-[60px] tracking-[-0.025em]">
                Every child climbs at their own pace.
              </h1>
              <p className="text-xl md:text-[22px] leading-8 mt-6 max-w-[520px]">
                Gradia is a learning app for Kenyan children. It sees how your child learns. Then it gives the next step that is right for them.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/signup" className={`${btnBase} bg-[#14111F] text-white hover:bg-black`}>
                  Start learning
                </Link>
                <a href="#how" className={`${btnBase} border-2 border-[#14111F] text-[#14111F] hover:bg-[#14111F]/10`}>
                  See how it works
                </a>
              </div>
              <p className="mt-6 text-base">Now open: Grade 1 to Grade 3 maths.</p>
            </div>
            <div className="flex justify-center md:justify-end" aria-hidden={false}>
              <RisingPath />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="bg-white">
          <div className="mx-auto max-w-[1200px] px-4 md:px-8 py-16 md:py-24">
            <h2 className="font-encode font-semibold text-[28px] leading-[34px] md:text-[36px] md:leading-[42px] tracking-[-0.025em] max-w-[640px]">
              One small step, then the next one.
            </h2>
            <ol className="mt-12 grid md:grid-cols-3 gap-10 md:gap-12">
              {steps.map((s, i) => (
                <li key={s.n} style={{ marginTop: `${i * 28}px` }} className="md:block">
                  <div
                    className="w-14 h-14 rounded-[16px] flex items-center justify-center font-encode font-semibold text-2xl"
                    style={{ background: i === 2 ? YELLOW : GREEN, color: INK }}
                  >
                    {s.n}
                  </div>
                  <h3 className="font-encode font-semibold text-2xl mt-5">{s.title}</h3>
                  <p className="mt-2">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* For parents */}
        <section id="parents" className="bg-[#E7F9EE]">
          <div className="mx-auto max-w-[1200px] px-4 md:px-8 py-16 md:py-24 grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-encode font-semibold text-[28px] leading-[34px] md:text-[36px] md:leading-[42px] tracking-[-0.025em] text-[#14111F]">
                You see how your child is doing.
              </h2>
              <p className="mt-5 max-w-[500px]">
                Your parent page shows real progress. It says what is going well. It says what helps next.
              </p>
              <ul className="mt-6 space-y-3 max-w-[500px]">
                {[
                  'See the skills your child has learned.',
                  'See where your child needs a little help.',
                  'Add each child to your own account.',
                ].map((t) => (
                  <li key={t} className="flex gap-3">
                    <span aria-hidden="true" className="mt-[11px] w-3 h-3 rounded-full shrink-0" style={{ background: GREEN }} />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
            {/* Example card */}
            <figure className="bg-white rounded-[24px] border-2 border-[#D2F0DF] p-6 md:p-8 max-w-[480px] md:justify-self-end w-full">
              <figcaption className="text-base text-[#4b4658]">Example parent page</figcaption>
              <p className="font-encode font-semibold text-2xl mt-3">Amina is getting stronger at fractions.</p>
              <p className="mt-2">Two more practice rounds will help.</p>
              <div className="mt-6 h-4 rounded-full bg-[#E7F9EE] overflow-hidden" role="img" aria-label="Progress: 7 of 10 steps">
                <div className="h-full rounded-full" style={{ width: '70%', background: GREEN }} />
              </div>
              <p className="text-base mt-2 text-[#4b4658]">7 of 10 steps done</p>
            </figure>
          </div>
        </section>

        {/* For schools and ambassadors */}
        <section id="schools" className="bg-[#14111F] text-white">
          <div className="mx-auto max-w-[1200px] px-4 md:px-8 py-16 md:py-24 grid md:grid-cols-2 gap-12">
            <div>
              <h2 className="font-encode font-semibold text-[28px] leading-[34px] md:text-[36px] md:leading-[42px] tracking-[-0.025em]">
                For schools and ambassadors.
              </h2>
              <p className="mt-5 max-w-[500px]">
                Do you teach, or lead a community group? Gradia can help the children near you. Tell us about your group. We will reply with the next steps.
              </p>
              <a
                href="mailto:info@gradiaminds.co.ke"
                className={`${btnBase} mt-8 bg-[#FFC81E] text-[#14111F] hover:brightness-95`}
              >
                Write to us
              </a>
            </div>
            <div className="grid gap-6 content-start">
              <div className="border-l-4 pl-5" style={{ borderColor: GREEN }}>
                <h3 className="font-encode font-semibold text-2xl">Schools</h3>
                <p className="mt-1 text-white/90">Give every pupil a next step that fits. Teachers see who needs help.</p>
              </div>
              <div className="border-l-4 pl-5" style={{ borderColor: GREEN }}>
                <h3 className="font-encode font-semibold text-2xl">Ambassadors</h3>
                <p className="mt-1 text-white/90">Tell families in your community about Gradia. We give you what you need.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Closing call */}
        <section className="bg-[#05BE55] text-[#14111F]">
          <div className="mx-auto max-w-[1200px] px-4 md:px-8 py-14 md:py-20 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
            <h2 className="font-encode font-semibold text-[28px] leading-[34px] md:text-[36px] md:leading-[42px] tracking-[-0.025em] max-w-[560px]">
              Ready for the first step?
            </h2>
            <div className="flex flex-wrap gap-4">
              <Link to="/signup" className={`${btnBase} bg-[#14111F] text-white hover:bg-black`}>
                Create an account
              </Link>
              <Link to="/login" className={`${btnBase} border-2 border-[#14111F] hover:bg-[#14111F]/10`}>
                Sign in
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="contact" className="bg-[#14111F] text-white border-t border-white/15">
        <div className="mx-auto max-w-[1200px] px-4 md:px-8 py-12 grid md:grid-cols-2 gap-8">
          <div>
            <img src="/brand/gradia-horizontal-reversed.svg" alt="Gradia" className="h-9" />
            <p className="mt-4 text-white/90">Gradia Minds</p>
          </div>
          <div className="md:justify-self-end space-y-2">
            <p>
              Website: <a className="underline underline-offset-4" href="https://gradiaminds.co.ke">gradiaminds.co.ke</a>
            </p>
            <p>
              Email: <a className="underline underline-offset-4" href="mailto:info@gradiaminds.co.ke">info@gradiaminds.co.ke</a>
            </p>
            <p>
              Phone: <a className="underline underline-offset-4" href="tel:0769972540">0769972540</a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
