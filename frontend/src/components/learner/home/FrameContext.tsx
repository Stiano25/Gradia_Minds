import { createContext, useContext, type MutableRefObject } from 'react'

/** What the learner home needs from the learner frame (band, avatar). */
export interface LearnerFrameApi {
  /** The element inside the band where the greeting bubble is drawn. */
  slot: HTMLElement | null
  /** Fold the tall home band down (bubble gone, cards slide up). */
  setFolded: (folded: boolean) => void
  /** The home page puts its "avatar was tapped" handler here. */
  avatarTap: MutableRefObject<(() => void) | null>
}

const fallback: LearnerFrameApi = {
  slot: null,
  setFolded: () => {},
  avatarTap: { current: null },
}

export const LearnerFrameContext = createContext<LearnerFrameApi>(fallback)
export const useLearnerFrame = () => useContext(LearnerFrameContext)

/** True when the child asked their device for less motion. */
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
