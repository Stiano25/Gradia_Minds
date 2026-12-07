import type { ReactNode } from 'react'
import { Logo } from '@/components/brand/Logo'
import '@/styles/learner-states.css'

/**
 * Full-screen green stage (same look as the profiles page): white logo mark top-left,
 * glow and grain behind, content on the left of a centred column.
 */
export const GreenStage = ({ children }: { children: ReactNode }) => (
  <div className="ls-stage">
    <div className="ls-stage-fx" aria-hidden="true">
      <div className="glow y" />
      <div className="glow m" />
      <div className="grain" />
    </div>
    <div className="ls-stage-in">
      <span className="ls-stage-logo">
        <Logo variant="mark" tone="white" alt="Gradia Minds" />
      </span>
      <main className="ls-stage-c">{children}</main>
    </div>
  </div>
)
