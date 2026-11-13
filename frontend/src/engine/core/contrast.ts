/**
 * Contrast sets: items that LOOK alike but need different decisions (750 + 42, 768 + 42, 750 + 40), so a
 * child learns to look before choosing. The core only holds the shape and the stepping; a pack provides the
 * generator for each of its methods.
 * Mirrors backend/engine/core/contrast.js (generated: npm run gen:engine).
 */
export type ContrastItem<T> = {
  item: T
  /** What is different about this one, in a short sentence for a child. */
  note: string
}

export type ContrastSet<T> = {
  method: string
  seed: number
  /** What the whole set is about, one sentence. */
  why: string
  items: ContrastItem<T>[]
}

/** A pack's generator for one method: the same method, grade and seed always give the same set. */
export type ContrastGenerator<T> = (seed: number, grade?: number) => { why: string; items: ContrastItem<T>[] } | null

export type ContrastGenerators<T> = Record<string, ContrastGenerator<T>>

/** A look-alike set (pair or triple) for a method, or null when the pack has none for it. */
export const makeContrastSet = <T>(generators: ContrastGenerators<T>, method: string, seed: number, grade?: number): ContrastSet<T> | null => {
  const gen = generators[method]
  if (!gen) return null
  const made = gen(seed, grade)
  if (!made || made.items.length < 2) return null
  return { method, seed, why: made.why, items: made.items }
}

/** The index of the next item in a set (it loops back to the first). */
export const nextContrastIndex = (set: ContrastSet<unknown>, index: number) => (index + 1) % set.items.length

/** The next look-alike. `index` is the item on screen now (-1 if none yet). */
export const nextContrast = <T>(set: ContrastSet<T>, index: number): { index: number; entry: ContrastItem<T> } => {
  const i = nextContrastIndex(set, index)
  return { index: i, entry: set.items[i] }
}
