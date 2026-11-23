import { Link } from 'react-router-dom'

const linkCls = 'inline-flex items-center min-h-12 text-lg hover:underline underline-offset-4'

export const Footer = () => (
  <footer className="relative overflow-hidden bg-[color:var(--g-ink)] text-white">
    <img src="/brand/gradia/mark-colour.svg" alt="" aria-hidden="true" className="pointer-events-none absolute -right-10 -bottom-10 w-56 md:w-80 opacity-[0.07]" />
    <div className="relative mx-auto max-w-[1200px] px-4 md:px-16 py-14 md:py-16 grid grid-cols-[1.35fr_1fr] gap-x-6 gap-y-10 md:grid-cols-[1.4fr_1fr_1fr]">
      <div className="col-span-2 md:col-span-1">
        <img src="/brand/gradia/horizontal-gradia-colour-dark.svg" alt="Gradia Minds" className="h-9 md:h-10 w-auto" />
        <p className="mt-6 text-xl max-w-[16rem] [text-wrap:balance]" style={{ fontFamily: 'var(--g-font-head)', fontWeight: 600 }}>
          Every child climbs at their own pace.
        </p>
      </div>
      <div>
        <h3 className="text-base uppercase tracking-wider text-[color:var(--g-mint)]">Contact</h3>
        <ul className="mt-2 list-none p-0 text-lg">
          <li><a href="mailto:info@gradiaminds.co.ke" className={`${linkCls}`}>info@gradiaminds.co.ke</a></li>
          <li><a href="https://gradiaminds.co.ke" className={linkCls}>gradiaminds.co.ke</a></li>
        </ul>
      </div>
      <div>
        <h3 className="text-base uppercase tracking-wider text-[color:var(--g-mint)]">Start</h3>
        <ul className="mt-2 list-none p-0 text-lg">
          <li><Link to="/signup" className={linkCls}>Get started</Link></li>
          <li><Link to="/login" className={linkCls}>I have an account</Link></li>
        </ul>
      </div>
    </div>
    <div className="relative border-t border-white/15">
      <p className="mx-auto max-w-[1200px] px-4 md:px-16 py-6 text-base text-white/80">© 2026 Gradia Minds</p>
    </div>
  </footer>
)
