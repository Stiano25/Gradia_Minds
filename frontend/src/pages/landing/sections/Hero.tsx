import { GoLink } from '../ui/GoButton'
import { KaiCluster } from './KaiCluster'

// Order on every screen: Kai first, then the headline, then the two buttons.
export const Hero = () => (
  <section className="h-hero">
    <div className="h-hero__bg" aria-hidden="true" />
    <div className="g-grain" aria-hidden="true" />
    <div className="h-hero__inner">
      <KaiCluster />
      <div className="h-hero__text">
        <h1>Short, hands-on lessons. Gradia watches each answer and picks the next step. You see how your child grows.</h1>
        <div className="h-hero__btns">
          <GoLink to="/signup">Get started</GoLink>
          <GoLink to="/login" variant="line" arrow={false}>I have an account</GoLink>
        </div>
      </div>
    </div>
  </section>
)
