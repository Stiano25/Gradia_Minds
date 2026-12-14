import { Link } from 'react-router-dom'
import { ICO } from './careers'
import { logoDarkSvg } from './GradiaLogo'
import { NAV_ITEMS } from './nav'

/** Footer concept 3: one wrapping row of icon links; hovering one blurs the rest. */
export function Footer() {
  return (
    <footer className="ft f3" id="ft3">
      <div className="in">
        <span className="lgx">
          <span className="lgD" dangerouslySetInnerHTML={{ __html: logoDarkSvg }} />
        </span>
        <ul className="big">
          {NAV_ITEMS.map((item) => {
            const inner = (
              <>
                <svg className="gi" viewBox="0 0 64 64" dangerouslySetInnerHTML={{ __html: ICO[item.key] }} />
                {item.label}
              </>
            )
            return (
              <li key={item.key}>
                {item.to ? (
                  <Link to={item.to}>{inner}</Link>
                ) : (
                  <a href="#" onClick={(e) => e.preventDefault()}>
                    {inner}
                  </a>
                )}
              </li>
            )
          })}
        </ul>
        <Link className="btn" to="/signup">
          Create a parent account
        </Link>
        <p className="fine">© 2026 Gradia Minds</p>
      </div>
    </footer>
  )
}
