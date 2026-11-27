/**
 * Tool ladder: how much a tool leaves to the child, level by level. Subject-neutral; a pack declares one
 * ladder per tool and the registry lists it in the catalog so lesson generation can choose a level.
 * Level 0 is fully supported; the top level is independent.
 * Mirrors backend/engine/core/toolLadder.js (generated: npm run gen:engine).
 */
export type ToolLadderStatus = 'live' | 'planned'

export type ToolLadderLevel = {
  level: number
  id: string
  label: string
  short: string
  /** live = the tool plays it; planned = declared, not built yet (render nothing for it). */
  status: ToolLadderStatus
}

export type ToolLadder = ToolLadderLevel[]

/** The levels a tool can play today. */
export const liveLevels = (ladder: ToolLadder) => ladder.filter((l) => l.status === 'live')

/** A level the tool can play: the one asked for if it is live, else the nearest live level below it, else the lowest live. */
export const playableLevel = (ladder: ToolLadder, wanted: number): number => {
  const live = liveLevels(ladder).map((l) => l.level)
  if (live.length === 0) return 0
  const below = live.filter((l) => l <= wanted)
  return below.length ? Math.max(...below) : Math.min(...live)
}
