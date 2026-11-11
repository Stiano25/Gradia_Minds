import { toolButtonQuiet } from './events'
import type { Walkthrough } from '../core/useWalkthrough'

/**
 * End of a "Show me": only a "Watch again" button, and only once the walkthrough
 * has played to the end. Show me runs by itself, so there are no step buttons.
 */
export const ShowSteps = ({ walk, onReplay }: { walk: Walkthrough; onReplay: () => void }) => {
  if (!walk.finished) return null
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={onReplay} className={toolButtonQuiet}>
        Watch again
      </button>
    </div>
  )
}
