/**
 * Tiny seeded random, shared by every pack. Same seed => same numbers on the app and the server
 * (only integer maths and one division, so every JavaScript engine agrees).
 */
export const mulberry32 = (seed: number): (() => number) => {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Small stable hash of a string (FNV-1a), used to mix a label into a seed. */
export const hashString = (s: string): number => {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Whole number from lo to hi, both included. */
export const pickInt = (rand: () => number, lo: number, hi: number): number => lo + Math.floor(rand() * (hi - lo + 1))

/** One item of a list (the list must not be empty). */
export const pickOne = <T>(rand: () => number, list: readonly T[]): T => list[Math.floor(rand() * list.length)]
