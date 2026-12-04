import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import '@/styles/learner-states.css'

interface StatePanelProps {
  icon: LucideIcon
  title: string
  text: string
  /** Yellow icon chip for "something went wrong"; green for a calm empty state. */
  tone?: 'calm' | 'warn'
  action?: ReactNode
}

/** One calm card for empty and error states. */
export const StatePanel = ({ icon: Icon, title, text, tone = 'calm', action }: StatePanelProps) => (
  <div className="ls-state" role={tone === 'warn' ? 'alert' : 'status'}>
    <span className={`ls-state-ic ${tone === 'warn' ? 'warn' : ''}`}>
      <Icon strokeWidth={2} aria-hidden />
    </span>
    <h3>{title}</h3>
    <p>{text}</p>
    {action}
  </div>
)
