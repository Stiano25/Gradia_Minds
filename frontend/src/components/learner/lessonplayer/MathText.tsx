import { useContext } from 'react'
import { prettyPowers } from '@/pages/learner/player/prettyPowers'
import { mathRuns, powerParts } from '@/pages/learner/player/mathRuns'
import { SignedMath } from './signedMath'
import { splitDigits } from './handwritten'
import { fractionNodes } from './mathFraction'

/** Correction text: words keep the surrounding font (digits in Lexend), expressions with powers sit in a Lexend highlighted pill. */
export function MathText({ text }: { text: string }) {
  const signed = useContext(SignedMath)
  return (
    <>
      {mathRuns(prettyPowers(text), signed).map((r, i) =>
        r.math ? (
          <span key={i} className="tl-math">
            {powerParts(r.text).map((p, k) => (p.sup ? <sup key={k}>{p.text}</sup> : <span key={k}>{fractionNodes(p.text)}</span>))}
          </span>
        ) : (
          <span key={i}>{splitDigits(r.text)}</span>
        )
      )}
    </>
  )
}
