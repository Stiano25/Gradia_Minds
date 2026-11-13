import { createContext, useContext, type ReactNode } from 'react'

/**
 * When true, tools hide the buttons that let the child switch mode (Show me, Let me try, On my own, New).
 * Used by the system-driven lesson player; the default (false) leaves every tool exactly as it was.
 */
export const SystemDrivenContext = createContext(false)

/** The row of mode buttons under a tool. Renders nothing when the player is system driven. */
export const ModeControls = ({ className, children }: { className?: string; children: ReactNode }) => {
  const systemDriven = useContext(SystemDrivenContext)
  if (systemDriven) return null
  return <div className={className}>{children}</div>
}
