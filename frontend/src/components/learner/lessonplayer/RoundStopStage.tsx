import { RoundMomentStage } from '@/components/learner/celebrations/RoundMoments'
import type { RoundMomentProps } from '@/components/learner/celebrations/RoundMoments'

/**
 * The "go back a step" on a round's last question. It is not its own screen any more: it folds into the approved
 * round-done finishing moment (the thread) as one extra, lead choice, "Open that lesson" or "Keep practising here",
 * and names the step that tripped the learner when the last miss matched a listed mistake.
 */
export function RoundStopStage(props: Omit<RoundMomentProps, 'stepBack'> & Required<Pick<RoundMomentProps, 'stepBack'>>) {
  return <RoundMomentStage {...props} />
}
