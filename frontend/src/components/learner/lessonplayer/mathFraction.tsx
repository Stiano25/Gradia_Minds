import type { ReactNode } from 'react'
import { splitFractions, splitRaised } from '@/pages/learner/player/mathFraction'

/** A fraction stacked like a school book: numerator, bar, denominator. A whole number before it stays a separate whole. */
export function Frac({ raw, whole, n, d }: { raw: string; whole: string; n: string; d: string }) {
  return (
    <span className="tl-fr" role="img" aria-label={raw}>
      {whole && <span className="tl-fr-w" aria-hidden="true">{whole}</span>}
      <span className="tl-fr-s" aria-hidden="true">
        <span className="tl-fr-n">{n}</span>
        <span className="tl-fr-d">{d}</span>
      </span>
    </span>
  )
}

/** A recurring decimal: a dot over the repeating digit, or over the first and last when there are several. */
export function Rec({ raw, head, rep }: { raw: string; head: string; rep: string }) {
  const digits = [...rep]
  return (
    <span className="tl-rec" role="img" aria-label={raw}>
      <span aria-hidden="true">
        {head}
        {digits.map((c, i) => (
          <span key={i} className={i === 0 || i === digits.length - 1 ? 'tl-rd' : undefined}>{c}</span>
        ))}
      </span>
    </span>
  )
}

/** Text as nodes with fractions, recurring decimals and powers drawn properly. `plain` sets the words between them (default: as they are). */
export function fractionNodes(text: string, plain: (s: string) => ReactNode = (s) => s): ReactNode[] {
  return splitRaised(text).flatMap((p, j) =>
    p.sup ? [<sup key={`s${j}`} className="tl-sup">{p.text}</sup>] : splitFractions(p.text).map((s, i) =>
      s.kind === 'frac' ? <Frac key={`${j}.${i}`} raw={s.raw} whole={s.whole} n={s.n} d={s.d} /> :
      s.kind === 'rec' ? <Rec key={`${j}.${i}`} raw={s.raw} head={s.head} rep={s.rep} /> :
      <span key={`${j}.${i}`} className={s.paren ? 'tl-paren' : 'tl-fr-t'}>{plain(s.text)}</span>
    )
  )
}

/** For `{pp(text)}` spots: the same text, drawn with stacked fractions, dotted recurring decimals and raised powers. */
export function Fx({ text }: { text: string }) {
  return <>{splitRaised(text).flatMap((p, j) =>
    p.sup ? [<sup key={`s${j}`} className="tl-sup">{p.text}</sup>] : splitFractions(p.text).map((s, i) =>
      s.kind === 'frac' ? <Frac key={`${j}.${i}`} raw={s.raw} whole={s.whole} n={s.n} d={s.d} /> :
      s.kind === 'rec' ? <Rec key={`${j}.${i}`} raw={s.raw} head={s.head} rep={s.rep} /> :
      s.paren ? <span key={`${j}.${i}`} className="tl-paren">{s.text}</span> : s.text
    )
  )}</>
}
