import type { ReactNode } from 'react'
import { Logo } from '@/components/brand/Logo'
import '@/styles/stage.css'

/**
 * Full-screen dark stage (design system section 0): logo mark top-left, centred content,
 * and an optional footer that holds the one main button fixed at the bottom.
 */
export const DarkStage = ({ children, footer }: { children: ReactNode; footer?: ReactNode }) => (
  <div className="gs fix">
    <div className="gs-main">
      <div className="gs-bar">
        <Logo variant="mark" tone="dark" alt="Gradia Minds" />
      </div>
      <main className="gs-body">{children}</main>
      {footer ? <div className="gs-foot">{footer}</div> : null}
    </div>
  </div>
)

export default DarkStage
