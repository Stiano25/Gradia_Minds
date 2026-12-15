import { Component, type ReactNode } from 'react'
import { ProblemPage } from '@/components/learner/states/States'

interface Props {
  children: ReactNode
}

/**
 * Catches a page that failed to load (for example a lazy chunk with no internet).
 * Shows the offline message with "Try again", and reloads when the phone comes back online.
 * A failed lazy import stays failed, so retrying reloads the page.
 */
export class ChunkErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return <ProblemPage kind="load" countdown={false} homeTo={null} onRetry={() => window.location.reload()} />
  }
}
