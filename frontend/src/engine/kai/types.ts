/** The public types of the learner mascot, Kai. The names (VibeState, VibeHandle...) are kept so call sites did not change when Kai replaced the purple Vibe. */

export type VibeState = 'idle' | 'watch' | 'point' | 'joy' | 'no' | 'encourage' | 'goggles' | 'crouch' | 'slide' | 'armsUp'
/** Kept for the old API. Kai has no costumes, so this does nothing. */
export type VibeCostume = 'none' | 'goggles'
export type VibeLook = { x: number; y: number } | 'front' | null
export type VibePose = 'idle' | 'watch' | 'point' | 'encourage' | 'oops' | 'cheer'

export type VibeHandle = {
  /** Set the state; the promise resolves true when its sequence has played (false if it was replaced). Same as the `state` prop. */
  setState: (s: VibeState) => Promise<boolean>
  setPos: (x: number, y: number) => void
  getPos: () => { x: number; y: number }
  setTilt: (deg: number) => void
  /** No-op for Kai (the purple Vibe had hair and a sun that streamed back). */
  setStream: (v: number) => void
  squash: (sx: number, sy: number) => void
  lean: (deg: number) => void
  /** Happy closed-eye smile on or off (used in the ending). */
  happy: (on: boolean) => void
  lookAt: (look: VibeLook) => void
  jump: (h: number, ms: number, shimmy: boolean) => Promise<boolean>
  /** One small hop from where Kai stands to (x, y). */
  hopTo: (x: number, y: number) => Promise<boolean>
  /** A static pose with no sequence (cheer, watch, idle...). The states above are usually what you want. */
  pose: (p: VibePose) => void
  /** Back to the start: standing, eyes open, idle. */
  reset: () => void
}
