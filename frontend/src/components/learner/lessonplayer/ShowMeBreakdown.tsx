import { Fragment, useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react'
import { prettyPowers } from '@/pages/learner/player/prettyPowers'
import { Dock } from './Dock'
import { BlockCube, CopyTiles, Ladder, PlainCube, PlainSquare, SquareGrid, Triangle } from './ShowMeShapes'
import { Fx } from './mathFraction'
import { TableCutout } from './TableCutout'
import type { Draw, Screen, Seg, ShowMe } from './breakdowns'
import { shownSharePhrase, shownWrote } from '@/pages/learner/player/answerBoxes'
import { oneLine } from '@/pages/learner/player/oneLine'
import { MainButton } from '@/components/ui/MainButton'

const glue = (t: string) => oneLine(prettyPowers(t)).replace(/(\d) : (\d)/g, '$1\u00a0:\u00a0$2')

/** `*bold*` and `[green answer]`, with fractions stacked. */
function rich(text: string): ReactNode {
  return text.split(/(\*[^*]+\*|\[[^\]]+\])/).map((p, i) => {
    if (/^\*[^*]+\*$/.test(p)) return <b key={i}>{rich(p.slice(1, -1))}</b>
    if (/^\[[^\]]+\]$/.test(p)) return <b key={i} className="g">{rich(p.slice(1, -1))}</b>
    return p ? <Fx key={i} text={p} /> : null
  })
}
const Rich = ({ text }: { text: string }) => <>{rich(glue(text))}</>

const same = (a: string, b: string) => a.replace(/[\s,]/g, '') === b.replace(/[\s,]/g, '')

const punct = (t: string) => /^[.,?!;:)]+/.exec(t)?.[0] ?? ''

/** The question, with the phrases the screens pick out. Only the phrase asked for now is a button. */
function Question({ text, marks, want, dim, big, onTap }: { text: Seg[]; marks: Set<string>; want: string | null; dim: boolean; big: boolean; onTap: (k: string) => void }) {
  // A long question is set smaller, so it fits a small phone.
  const length = text.reduce((t, s) => t + (typeof s === 'string' ? s : s.t).length, 0)
  const whole = text.map((s) => (typeof s === 'string' ? s : s.t)).join('')
  const size = length > 200 ? ' len-2' : length > 110 ? ' len-1' : ''
  return (
    <div className={`tl-bd-q${big ? ' big tl-prompt' : ''}${size}${dim ? ' dim' : ''}`}>
      {text.map((s, i) => {
        if (typeof s === 'string') {
          const taken = i > 0 && typeof text[i - 1] !== 'string' ? punct(s) : ''
          // Each part, "(a)", "(b)", starts its own line.
          return <Fragment key={i}><Rich text={s.replace(/([.?!]) (?=\([a-c]\) )/g, '$1\n').slice(taken.length)} /></Fragment>
        }
        // A comma or full stop stays on the line of the phrase before it.
        const next = text[i + 1]
        const tail = typeof next === 'string' ? punct(next) : ''
        const hold = (el: ReactNode) => (tail ? <span key={i} className={s.t.length > 20 ? undefined : 'tl-nowrap'}>{el}{tail}</span> : <Fragment key={i}>{el}</Fragment>)
        const marked = marks.has(s.k)
        const tap = want === s.k && !marked
        // A short phrase stays on one line. A long one has to be able to wrap.
        const cls = `tl-bd-k${s.m === 'n' ? ' name' : ''}${marked ? ` mk mk-${s.m}` : ''}${tap ? ' tapme' : ''}${s.t.length > 20 ? ' wraps' : ''}`
        if (!tap) return hold(<span className={cls}><Rich text={shownSharePhrase(s.t, whole)} /></span>)
        const key = (e: KeyboardEvent) => {
          if (e.key !== 'Enter' && e.key !== ' ') return
          e.preventDefault()
          onTap(s.k)
        }
        return hold(
          <span className={cls} role="button" tabIndex={0} onClick={() => onTap(s.k)} onKeyDown={key}>
            <Rich text={shownSharePhrase(s.t, whole)} />
          </span>
        )
      })}
    </div>
  )
}

/* ---------------------------------------------------------------- drawings */

function Bars({ draw }: { draw: Extract<Draw, { bars: unknown }> }) {
  const total = draw.bars.reduce((t, b) => t + b.n, 0)
  const longest = Math.max(0, ...draw.bars.map((b) => (b.solid ? 0 : (b.l ?? '').length)))
  // One row, or one row per group when the blocks would be too small to read.
  const rows = total > 7 || draw.bars.length >= 3 || (longest > 4 && total > 4)
  const most = Math.max(...draw.bars.map((b) => b.n))
  const cols = Math.min(most, longest > 4 ? 4 : longest > 2 ? 7 : 8)
  let k = 0
  const block = (b: (typeof draw.bars)[number], key: string, style: CSSProperties, label?: string) => (
    <span key={key} className={`tl-bd-block ${b.c}${b.lit ? ' lit' : ''}${b.part ? ' part' : ''}`} style={{ ...style, '--i': k++, ...(b.part && { '--part': `${b.part * 100}%` }) } as CSSProperties}>
      {label && <Rich text={label} />}
    </span>
  )
  const of = (b: (typeof draw.bars)[number], g: number, style: (span: number) => CSSProperties) =>
    b.solid ? [block(b, `${g}`, style(b.n), b.l)] : Array.from({ length: b.n }, (_, i) => block(b, `${g}-${i}`, style(1), b.l))
  return (
    <>
      {rows ? (
        draw.bars.map((b, g) => (
          <div key={g} className="tl-bd-group">
            {b.who && <p className="tl-bd-who">{b.who}</p>}
            <div className="tl-bd-bar-row grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
              {of(b, g, (span) => ({ gridColumn: `span ${Math.min(span, cols)}` }))}
            </div>
          </div>
        ))
      ) : (
        <div className="tl-bd-bar-row">{draw.bars.flatMap((b, g) => of(b, g, (span) => ({ flex: `${span} ${span} 0` })))}</div>
      )}
      {draw.cap && <p className="tl-bd-cap"><Rich text={draw.cap} /></p>}
    </>
  )
}

const num = (n: number) => String(Math.round(n * 1000) / 1000).replace('-', '\u2212')

function NumberLine({ draw }: { draw: Extract<Draw, { line: unknown }> }) {
  const { from, jumps, dir, unit, land, arrow } = draw.line
  const to = from + dir * jumps * unit
  // With only the direction shown, leave room that way without giving the landing away.
  const reach = arrow && !jumps ? from + dir * unit * 3 : to
  let lo = Math.min(from, reach)
  let hi = Math.max(from, reach)
  if (Math.max(hi, 0) - Math.min(lo, 0) <= 16 * unit) {
    lo = Math.min(lo, 0)
    hi = Math.max(hi, 0)
  }
  // A lone dot gets three ticks each side.
  const pad = hi === lo ? 3 * unit : Math.max(unit, Math.round((hi - lo) * 0.1))
  lo = Math.floor(lo - pad)
  hi = Math.ceil(hi + pad)
  const x = (v: number) => 16 + ((v - lo) / (hi - lo)) * 288
  // A tick every jump, counted from the start, and one at 0.
  const ticks: number[] = []
  for (let v = from + Math.ceil((lo - from) / unit) * unit; v < hi; v += unit) if (v > lo) ticks.push(v)
  if (lo <= 0 && hi >= 0 && !ticks.includes(0)) ticks.push(0)
  const Y = 66
  const landed = !!land && !arrow && jumps > 0 && dir !== 0
  // Labels at the start, 0 and the landing only. 0 gives way when it would crowd another.
  const labels = [from, ...(landed ? [to] : [])]
  if (lo <= 0 && hi >= 0 && labels.every((v) => Math.abs(x(v) - x(0)) >= 34)) labels.push(0)
  const id = useId()
  const bead = (c: 'g' | 'y') => `url(#${id}${c})`
  const delay = Math.min(0.35, 1.8 / Math.max(1, jumps))
  const said = arrow || !jumps
    ? `Number line. Start at ${num(from)}${dir ? `, moving ${dir > 0 ? 'right' : 'left'}` : ''}.`
    : `Number line. Start at ${num(from)}, ${jumps} ${jumps === 1 ? 'jump' : 'jumps'} of ${num(unit)} to the ${dir > 0 ? 'right' : 'left'}${landed ? `, landing on ${num(to)}` : ''}.`
  return (
    <>
      <svg className="tl-bd-line" viewBox="0 0 320 100" role="img" aria-label={said}>
        <defs>
          {([['g', '#8CF5BC', '#05BE55', '#027A3B'], ['y', '#FFF0B0', '#FFC81E', '#C28A00']] as const).map(([c, top, mid, edge]) => (
            <radialGradient key={c} id={`${id}${c}`} cx="35%" cy="30%" r="75%">
              <stop offset="0" stopColor={top} />
              <stop offset=".5" stopColor={mid} />
              <stop offset="1" stopColor={edge} />
            </radialGradient>
          ))}
        </defs>
        <path d={`M4 ${Y}H316M10 ${Y - 6}L3 ${Y}L10 ${Y + 6}M310 ${Y - 6}L317 ${Y}L310 ${Y + 6}`} className="axis" />
        {ticks.map((v) => <path key={v} d={`M${x(v)} ${Y - (v === 0 ? 11 : 6)}V${Y + (v === 0 ? 11 : 6)}`} className="tick" />)}
        {!arrow && dir !== 0 && Array.from({ length: jumps }, (_, i) => {
          const a = x(from + dir * i * unit)
          const b = x(from + dir * (i + 1) * unit)
          const h = Math.min(46, Math.max(20, Math.abs(b - a) * 0.9))
          const c = (a + b) / 2
          // The head follows the curve's end. Tight jumps carry one head only, on the last.
          const t = Math.atan2(h, b - c)
          const head = (turn: number) => `${b - 8 * Math.cos(t + turn)} ${Y - 7 - 8 * Math.sin(t + turn)}`
          return (
            <g key={i}>
              <path d={`M${a} ${Y - 7}Q${c} ${Y - 7 - h} ${b} ${Y - 7}`} pathLength={1} className="arc" style={{ animationDelay: `${0.2 + i * delay}s` }} />
              {(i === jumps - 1 || Math.abs(b - a) >= 22) && <path d={`M${head(0.5)}L${b} ${Y - 7}L${head(-0.5)}`} className="head" style={{ animationDelay: `${0.2 + (i + 0.8) * delay}s` }} />}
            </g>
          )
        })}
        {arrow && dir !== 0 && <path d={`M${x(from)} ${Y - 22}h${dir * 46}m${-dir * 8} -6l${dir * 8} 6l${-dir * 8} 6`} className="head" />}
        {[{ v: from, c: 'g' as const, show: true, wait: 0 }, { v: to, c: landed ? ('g' as const) : ('y' as const), show: !arrow && jumps > 0 && dir !== 0, wait: 0.2 + jumps * delay }].map((d, i) =>
          d.show ? (
            <g key={i} className={i ? 'bead land' : 'bead'} style={{ animationDelay: `${d.wait}s` }}>
              <circle cx={x(d.v)} cy={Y} r={8.5} fill={bead(d.c)} />
              <ellipse cx={x(d.v) - 2.5} cy={Y - 3.5} rx={3} ry={2} className="gloss" />
            </g>
          ) : null
        )}
        {labels.map((v, i) => (
          <text key={i} x={x(v)} y={94} textAnchor="middle" className={landed && i === 1 ? 'end' : undefined}>{num(v)}</text>
        ))}
      </svg>
      {draw.cap && <p className="tl-bd-cap"><Rich text={draw.cap} /></p>}
    </>
  )
}

const PLACE_NAMES: Record<number, string> = {
  [-8]: 'hundred millions', [-7]: 'ten millions', [-6]: 'millions', [-5]: 'hundred thousands', [-4]: 'ten thousands', [-3]: 'thousands', [-2]: 'hundreds', [-1]: 'tens', 0: 'ones',
  1: 'tenths', 2: 'hundredths', 3: 'thousandths', 4: 'ten-thousandths', 5: 'hundred-thousandths', 6: 'millionths',
}

/** The point stays put between ones and tenths; with two rows the digits slide from their old columns to the new. */
function Chart({ draw, answered }: { draw: Extract<Draw, { chart: unknown }>; answered?: boolean }) {
  const { cols, rows, lit = [], hide } = draw.chart
  const first = (d: string[]) => d.findIndex((x) => x !== '' && x !== '0')
  // Places each digit moves: left is positive (times), right is negative (divide).
  const move = rows.length === 2 ? first(rows[0].d) - first(rows[1].d) : 0
  const last = rows[0].d.reduce((at, x, i) => (x ? i : at), 0)
  // With places after the point only those names are asked for; a whole number hides them all.
  const hidden = (k: number) => hide === 'names' && (k > 0 || !cols.some((c) => c > 0))
  const said = rows
    .map((r) => cols.map((k, i) => (r.d[i] && hide !== 'digits' ? `${r.d[i]} ${hidden(k) ? 'in a place to name' : PLACE_NAMES[k]}` : '')).filter(Boolean).join(', '))
    .join('. Then ')
  // The lit place, written across: sideways names are hard to read. Not while it is still the question.
  const named = lit.length === 1 && hide !== 'digits' && (hide !== 'names' || answered) ? PLACE_NAMES[lit[0]] : null
  const point = rows.length === 2 || cols.some((k) => k > 0)
  const style = { gridTemplateColumns: `repeat(${cols.length}, minmax(0, 1fr))` }
  return (
    <>
      <div className={`tl-bd-chart s${Math.min(3, Math.abs(move))}`} role="img" aria-label={`Place value chart. ${hide === 'digits' ? cols.map((k) => PLACE_NAMES[k]).join(', ') : said}.`}>
        <div className="tl-bd-ch-row head" style={style}>
          {cols.map((k) => (
            <span key={k} className={`${k > 0 ? 'small' : 'whole'}${lit.includes(k) && !hidden(k) ? ' lit' : ''}`}>
              {hidden(k) ? <b>?</b> : <em>{PLACE_NAMES[k]}</em>}
            </span>
          ))}
        </div>
        {rows.map((r, row) => (
          <Fragment key={row}>
            {r.tag && <p className="tl-bd-ch-tag"><Rich text={r.tag} /></p>}
            <div className="tl-bd-ch-row" style={style}>
              {cols.map((k, i) => {
                const digit = hide === 'digits' ? '?' : r.d[i]
                const moved = row === 1 && !!digit && i + move >= first(rows[0].d) && i + move <= last
                const filled = row === 1 && !!digit && !moved
                const tone = lit.includes(k) ? ' y' : row === 1 ? (filled ? ' fill' : ' g') : ''
                return (
                  <span key={k} className="tl-bd-ch-cell">
                    {digit && (
                      <span
                        className={`tl-bd-ch-dig${moved ? ` move m${Math.min(3, Math.abs(move))}` : ''}${filled ? ' late' : ''}`}
                        style={moved ? ({ '--s': move } as CSSProperties) : undefined}
                      >
                        <i className={`${tone}${digit === '?' ? ' q' : ''}`}>{digit}</i>
                      </span>
                    )}
                    {k === 0 && point && <span className="tl-bd-ch-pt" />}
                  </span>
                )
              })}
            </div>
          </Fragment>
        ))}
      </div>
      {named && <p className="tl-bd-ch-named">{named}</p>}
      {draw.cap && <p className={`tl-bd-cap${move ? ` after-move s${Math.min(3, Math.abs(move))}` : ''}`}><Rich text={draw.cap} /></p>}
    </>
  )
}

function Drawing({ draw, answered }: { draw: Draw; answered?: boolean }) {
  if ('chart' in draw) return <Chart draw={draw} answered={answered} />
  if ('copies' in draw || 'grid' in draw || 'cube' in draw || 'ladder' in draw || 'square' in draw || 'box' in draw || 'tri' in draw) {
    return (
      <>
        {'copies' in draw ? <CopyTiles draw={draw} /> : 'grid' in draw ? <SquareGrid draw={draw} /> : 'cube' in draw ? <BlockCube draw={draw} /> : 'ladder' in draw ? <Ladder draw={draw} /> : 'square' in draw ? <PlainSquare draw={draw} /> : 'box' in draw ? <PlainCube draw={draw} /> : <Triangle draw={draw} />}
        {draw.cap && <p className="tl-bd-cap"><Rich text={draw.cap} /></p>}
      </>
    )
  }
  if ('bars' in draw) return <Bars draw={draw} />
  if ('line' in draw) return <NumberLine draw={draw} />
  return (
    <>
      {draw.lines.map((l, i) => <p key={i} className={`tl-bd-wl${draw.dim ? ' dim' : ''}`} style={{ '--i': i } as CSSProperties}><Rich text={l} /></p>)}
    </>
  )
}

/* ---------------------------------------------------------------- the screens */

type Page = Screen | { t: 'read' } | { t: 'done' }

interface Props {
  show: ShowMe
  nextRound: number
  dockEl: HTMLElement | null
  onStartNext: () => void
  /** The last screen, the finished correction, has been reached. */
  onSeen?: () => void
  /** The finished lesson's card is next, not another round. */
  cardNext?: boolean
}

/** "Show me": a question broken down, one idea per screen. Nothing in it is recorded or counts as an answer. */
export function ShowMeBreakdown({ show, nextRound, dockEl, onStartNext, onSeen, cardNext }: Props) {
  const { bd, mode, step, steps, n, wrote, prompt, answer } = show
  const pages: Page[] = [{ t: 'read' }, ...bd.s.filter((s) => s.t === 'tap' || !s.only || mode === 'again' || s.step === step), { t: 'done' }]
  const [at, setAt] = useState(0)
  const [marks, setMarks] = useState<Set<string>>(new Set())
  const [picked, setPicked] = useState<number | null>(null)
  const [tries, setTries] = useState(0)
  const page = pages[Math.min(at, pages.length - 1)]
  const atEnd = page.t === 'done'
  useEffect(() => {
    if (atEnd) onSeen?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [atEnd])
  const cardRef = useRef<HTMLElement>(null)
  const goRef = useRef<HTMLButtonElement>(null)
  const byKeys = useRef(false)
  useEffect(() => {
    const el = cardRef.current
    if (!el) return
    el.scrollTop = 0
    const root = el.closest('.tl-root')
    if (root) root.scrollTop = 0
  }, [at])
  useEffect(() => {
    if (picked !== null && byKeys.current) goRef.current?.focus()
  }, [picked])

  const next = () => {
    setPicked(null)
    setAt((a) => a + 1)
  }
  const tap = (k: string) => setMarks((m) => new Set(m).add(k))

  const inText = (k: string) => bd.text.some((s) => typeof s !== 'string' && s.k === k)
  const tapped = page.t !== 'tap' || marks.has(page.k) || !inText(page.k)
  const mineOf = (mine?: Record<string, string>) =>
    mode === 'question' && wrote && mine ? Object.entries(mine).find(([k]) => same(k, wrote))?.[1] : undefined
  const dim = bd.s.some((s) => s.t === 'tap' && !!s.dim && marks.has(s.k))

  const stepNo = page.t === 'check' || page.t === 'work' ? page.step : undefined
  const slip = stepNo !== undefined && stepNo === step && mode !== 'again'
  // A work screen with no step is still breaking it down while a step is to come.
  const stepLater = pages.slice(at + 1).some((p) => (p.t === 'check' || p.t === 'work') && p.step !== undefined)
  const title = page.t === 'read' ? (mode === 'question' ? `Question ${n} again` : 'Here is an example') : page.t === 'check' ? 'Quick check' : page.t === 'work' && !stepLater ? 'Work it out' : 'Break it down'
  const ins = page.t === 'read' ? (mode === 'question' ? "Read it again. Don't work it out yet." : "Read it first. Don't work it out yet.") : page.t === 'done' ? '' : page.ins
  const draw = page.t === 'check' || page.t === 'work' ? page.draw : undefined
  // Working screens show the question in its essentials. The one that writes it as a sum keeps it whole.
  // So does a check whose short question would show what it asks (`full`).
  const whole = page.t === 'check' ? !!page.full : page.t === 'work' && page.ins === 'Write it as one sum.'
  const short = (page.t === 'check' || page.t === 'work') && !whole ? bd.short : undefined
  const table = page.t === 'check' || page.t === 'work' ? page.table : undefined
  // The cell is marked once it has been read: after the right choice, or on the screen that reads it.
  const lit = (page.t === 'check' && picked === page.r) || (page.t === 'work' && !!page.lit)

  let say: ReactNode = null
  let tone = ''
  if (page.t === 'read') {
    if (mode !== 'question') say = "Let's slow it down."
    else {
      tone = 'y'
      say = wrote ? <>You wrote <b className="ytx"><Rich text={shownWrote(wrote.trim().replace(/\.+$/, ''), prompt, answer).replace(/-(?=\d)/g, '−')} /></b> last time. Let's find where it went.</> : "Let's find where it went."
    }
  } else if (page.t === 'tap') {
    say = tapped ? <Rich text={page.after} /> : 'Tap it on the card.'
    tone = tapped ? '' : 'mute'
  } else if (page.t === 'work') {
    const mine = mineOf(page.mine)
    say = <Rich text={mine ?? page.after} />
    tone = mine ? 'y' : ''
  } else if (page.t === 'check' && picked !== null) {
    const ok = picked === page.r
    say = <Rich text={ok ? page.ok : page.no} />
    tone = ok ? '' : 'y'
  }

  const again = page.t === 'check' && picked !== null && picked !== page.r
  const goOn = page.t === 'check' ? picked !== null : tapped
  const go = () => {
    if (page.t === 'done') return onStartNext()
    if (again) {
      setPicked(null)
      setTries((t) => t + 1)
      return
    }
    next()
  }

  return (
    <>
      <div className="tl-bd-prog" role="progressbar" aria-label="Show me progress" aria-valuemin={1} aria-valuemax={pages.length} aria-valuenow={at + 1}>
        {pages.map((_, i) => <span key={i} className={i < at ? 'done' : i === at ? 'cur' : ''} />)}
      </div>
      <section ref={cardRef} className="tl-bd">
        <div className={`tl-paper tl-bd-card${table ? ' tl-has-cut' : ''}${draw ? ' work' : ''}${page.t === 'done' ? ' end' : ''}`}>
          <Fragment key={`${at}-${tries}`}>
            {page.t === 'done' ? (
              <>
                <span className="tl-bd-burst" aria-hidden="true">
                  {Array.from({ length: 22 }, (_, i) => {
                    const a = (i / 22) * 6.283
                    const r = 100 + (i % 5) * 22
                    return <i key={i} style={{ '--x': `${Math.cos(a) * r}px`, '--y': `${Math.sin(a) * r + 30}px` } as CSSProperties} />
                  })}
                </span>
                <h2 className="tl-bd-big">{mode === 'question' ? `Question ${n}, cracked!` : "You've got the steps!"}</h2>
                <div className="tl-bd-fin"><Drawing draw={bd.done.draw} /></div>
                <p className="tl-bd-sub"><Rich text={bd.done.sub} /></p>
              </>
            ) : (
              <>
                {stepNo !== undefined ? (
                  <p className={`tl-bd-step${slip ? ' slip' : ''}`}>
                    <span>{('nonum' in page && page.nonum) || ('name' in page && page.name) ? null : <>Step {stepNo + 1} · </>}<Rich text={(('name' in page && page.name) || steps[stepNo] || '').replace(/[.\s]+$/, '')} /></span>
                    {slip && <em>{mode === 'question' ? 'the step that slipped' : 'the step to practise'}</em>}
                  </p>
                ) : (
                  <p className="tl-bd-lab">{title}</p>
                )}
                <h2 className="tl-bd-ins"><Rich text={ins} /></h2>
                <Question text={short ?? bd.text} marks={marks} want={page.t === 'tap' ? page.k : null} dim={dim} big={!draw} onTap={tap} />
                {draw && <div className="tl-bd-work"><Drawing draw={draw} answered={page.t === 'check' && picked === page.r} /></div>}
                {table && <TableCutout table={table} marks={lit ? [{ s: table.target.s, what: 'cell' }] : []} />}
                {page.t === 'work' && page.ans && <p className="tl-bd-ans"><Rich text={page.ans} /></p>}
              </>
            )}
          </Fragment>
        </div>
      </section>
      <Dock el={dockEl}>
        {page.t === 'check' && (
          <div key={`o-${at}-${tries}`} className="tl-opts tl-bd-opts" role="group" aria-label="Choices">
            {page.o.map((o, i) =>
              picked === null || picked === i ? (
                <button
                  key={i}
                  type="button"
                  className={`tl-chip${picked === i ? (i === page.r ? ' picked' : ' wrong') : ''}`}
                  onClick={(e) => {
                    if (picked !== null) return
                    byKeys.current = e.detail === 0
                    setPicked(i)
                  }}
                >
                  <span><Rich text={o} /></span>
                </button>
              ) : null
            )}
          </div>
        )}
        <div className="tl-bd-say" aria-live="polite">
          {say && <p key={`${at}-${tries}-${tapped}-${picked}`} className={tone}>{say}</p>}
        </div>
        <MainButton ref={goRef} className={`tl-next show tl-bd-go${goOn ? '' : ' wait'}`} onClick={go}>
          {page.t === 'done' ? (cardNext ? 'See your card' : `Start round ${nextRound}`) : again ? 'Try again' : 'Next'}
        </MainButton>
      </Dock>
    </>
  )
}
