import type { ReactNode } from 'react'
import { splitFractions, splitRaised } from '@/pages/learner/player/mathFraction'
import { Frac, Rec } from './mathFraction'

/** Superscript characters that prettyPowers produces. They stay attached to the digits they raise. */
const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼ⁿⁱ'

/**
 * A number run: optional sign right next to the digits, digits with decimal points or commas,
 * an optional fraction part (3/4) and any superscript power. "5." at the end of a sentence keeps its full stop in Caveat.
 */
const NUMBER_RUN = new RegExp(`(?:(?<![A-Za-z0-9])[\\u2212+-](?=\\d))?\\d+(?:[.,]\\d+)*(?:\\/\\d+)?[${SUPS}]*`, 'g')

/**
 * Handwritten text keeps Caveat for words, but every number is set in Lexend so digits stay easy to read.
 * Returns the text as nodes: plain strings for words, <span class="tl-dg"> for number runs.
 */
export function splitDigits(text: string, className = 'tl-dg'): ReactNode[] {
  if (!text) return []
  const out: ReactNode[] = []
  let k = 0
  for (const part of splitRaised(text)) {
    if (part.sup) { out.push(<sup key={`s${k++}`} className={`tl-sup ${className}`}>{part.text}</sup>); continue }
    for (const seg of splitFractions(part.text)) {
      if (seg.kind === 'frac') { out.push(<Frac key={`f${k++}`} raw={seg.raw} whole={seg.whole} n={seg.n} d={seg.d} />); continue }
      if (seg.kind === 'rec') { out.push(<Rec key={`f${k++}`} raw={seg.raw} head={seg.head} rep={seg.rep} />); continue }
      if (seg.paren) { out.push(<span key={`p${k++}`} className="tl-paren">{seg.text}</span>); continue }
      let at = 0
      for (const m of seg.text.matchAll(NUMBER_RUN)) {
        const i = m.index ?? 0
        if (i > at) out.push(seg.text.slice(at, i))
        out.push(
          <span key={k++} className={className}>
            {m[0]}
          </span>
        )
        at = i + m[0].length
      }
      if (at < seg.text.length) out.push(seg.text.slice(at))
    }
  }
  return out
}

/** Handwritten words with Lexend numbers. Use anywhere Caveat text is shown. */
export function Hand({ text, className }: { text: string; className?: string }) {
  return <>{splitDigits(text, className)}</>
}
