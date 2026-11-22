/**
 * The learner mascot is Kai (engine/kai). This file keeps the old Vibe names so every call site (ExerciseShell, BrainBreak,
 * VibeBubble, BallSort...) still imports from here with the same props and the same handle.
 */
export { Kai as Vibe, KaiDefs as VibeDefs } from '../kai/Kai'
export type { KaiProps as VibeProps, VibeCostume, VibeHandle, VibeLook, VibePose, VibeState } from '../kai/Kai'
