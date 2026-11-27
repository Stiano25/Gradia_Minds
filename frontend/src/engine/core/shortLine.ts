/**
 * Picks one short idea for the lesson's speech bubble from longer lesson words, at render time.
 * Grade 1 gets about 5 words, Grades 2-3 up to 8. First idea only: cut at the first sentence, comma or dash.
 * Never cuts a word in half and never adds dots.
 */
export const maxWordsFor = (grade?: number) => (grade === 1 ? 5 : 8)

export const shortLine = (text: string | undefined | null, grade?: number): string => {
  if (!text) return ''
  const first = text
    .trim()
    .split(/[.!?;:,–—]|\s-\s/)
    .map((p) => p.trim())
    .find((p) => p.length > 0)
  if (!first) return ''
  const words = first.split(/\s+/)
  const max = maxWordsFor(grade)
  return words.length <= max ? first : words.slice(0, max).join(' ')
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()

/** The first short line from the candidates that the other text on screen does not already say. */
export const pickLine = (candidates: (string | undefined | null)[], grade?: number, otherText?: string | null): string => {
  const other = otherText ? norm(otherText) : ''
  let fallback = ''
  for (const c of candidates) {
    const line = shortLine(c, grade)
    if (!line) continue
    if (!fallback) fallback = line
    if (!other || !other.includes(norm(line))) return line
  }
  return other && fallback && other.includes(norm(fallback)) ? '' : fallback
}
