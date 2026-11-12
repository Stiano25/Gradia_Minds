import type { ReactNode } from 'react'
import { FracStack } from './art'

/** Draws an answer option's picture ("frac:1/2" is a fraction written stacked). */
export const fracPicture = (picture: string): ReactNode => {
  const m = /^frac:(\d+)\/(\d+)$/.exec(picture)
  return m ? <FracStack num={m[1]} den={m[2]} className="text-xl" tone="purple" /> : null
}
