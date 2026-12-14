import logoLight from './art/logo-light.svg?raw'
import logoDark from './art/logo-dark.svg?raw'

export const GradiaLogo = () => (
  <span aria-label="Gradia Minds" className="lg">
    <span className="lgL" dangerouslySetInnerHTML={{ __html: logoLight }} />
    <span className="lgD" dangerouslySetInnerHTML={{ __html: logoDark }} />
  </span>
)

export const logoDarkSvg = logoDark
