import { ReactNode } from 'react'
import { useAuthStore } from '@/store/useAuthStore'
import { LearnerFrame } from './LearnerFrame'
import '@/styles/parent-home.css'

interface ShellProps {
  children: ReactNode
}

/**
 * Learners get the full-height learner frame. Parent pages draw their own dark full-screen page
 * (Stage and Dock in pages/parent/home/parentParts.tsx) and admins use AdminShell (see App.tsx),
 * so neither gets a frame here; parents only get the dark backdrop behind the loading and load-failed states.
 */
export const Shell = ({ children }: ShellProps) => {
  const role = useAuthStore((s) => s.user?.role)
  if (role === 'parent') return <div className="ph-shell">{children}</div>
  if (role === 'admin') return <>{children}</>
  return <LearnerFrame>{children}</LearnerFrame>
}
