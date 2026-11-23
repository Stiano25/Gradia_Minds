import { Link } from 'react-router-dom'

export const Footer = () => (
  <footer className="h-foot">
    <div className="h-foot__glow" aria-hidden="true" />
    <img src="/brand/gradia/mark-colour.svg" alt="" aria-hidden="true" className="h-foot__mark" />
    <div className="h-foot__grid">
      <div className="h-foot__brand">
        <img src="/brand/gradia/horizontal-gradia-colour-dark.svg" alt="Gradia Minds" className="h-9 md:h-10 w-auto" />
        <p>Every child climbs at their own pace.</p>
      </div>
      <div>
        <h3>Contact</h3>
        <ul>
          <li><a href="mailto:info@gradiaminds.co.ke">info@gradiaminds.co.ke</a></li>
          <li><a href="https://gradiaminds.co.ke">gradiaminds.co.ke</a></li>
        </ul>
      </div>
      <div>
        <h3>Start</h3>
        <ul>
          <li><Link to="/signup">Get started</Link></li>
          <li><Link to="/login">I have an account</Link></li>
        </ul>
      </div>
    </div>
    <p className="h-foot__legal">© 2026 Gradia Minds</p>
  </footer>
)
