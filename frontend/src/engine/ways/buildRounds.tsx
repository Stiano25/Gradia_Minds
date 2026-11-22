import type { ReactNode } from 'react'
import { mulberry32, pickInt } from '../core/random'
import { NS_THINGS, shuffled } from '../packs/maths/numberSense/shared'
import { ORDER_SCALES } from '../packs/maths/numberSense/sorting'
import { ThingAt } from '../tools/numberSense/art'
import type { StepSpec } from './stepContent'

/**
 * Round builders for the teaching ways. One spec (stepContent.ts) + a difficulty level + a seed gives the objects of one turn
 * for any template and mode. The same object list feeds the Drag, Tap, Draw and Story templates, so a way is only a different
 * way of doing the same skill. Difficulty climbs with `lv` (0 to 2): bigger numbers, more things, closer values, bigger jumps.
 */
export type Art = (size: number) => ReactNode
export type Obj = { id: string; art: Art; label?: string; group?: string; correct?: boolean; /** Order: drawn this many times the smallest size. */ grow?: number }
export type Tgt = { id: string; art: Art; label?: string; group?: string; scale?: number }
export type Made = {
  items: Obj[]
  targets?: Tgt[]
  /** Tap build: the number to make. Draw: the ids to ring, or item id to target id. */
  answer?: number | string[] | Record<string, string>
  /** Drag: how many each target takes (a drop past it is wrong). */
  cap?: Record<string, number>
  /** Seq in a scene: the numbers shown with the missing one (null) as a strip at the top. */
  strip?: (number | null)[]
  q: string
  done: string
  harder: boolean
}

export type Template = 'drag' | 'tap' | 'draw' | 'story'
export type Way = 'A' | 'B' | 'C'

const INK = '#1E1B2E'
const PURPLE = '#5B3FA8'
const SUN = '#F5A524'

const nameOf = (id: string) => NS_THINGS.find((t) => t.id === id) ?? { id, one: id, many: id }
const cap1 = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

const thing =
  (id: string): Art =>
  (size) => <ThingAt id={id} x={0} y={0} size={size} />
const crossed =
  (id: string): Art =>
  (size) => (
    <g>
      <ThingAt id={id} x={0} y={0} size={size} opacity={0.4} />
      <path d={`M${-size * 0.32} ${-size * 0.32} L${size * 0.32} ${size * 0.32} M${size * 0.32} ${-size * 0.32} L${-size * 0.32} ${size * 0.32}`} stroke={PURPLE} strokeWidth={Math.max(6, size * 0.09)} strokeLinecap="round" />
    </g>
  )
const tile =
  (text: string | number): Art =>
  (size) => (
    <g>
      <rect x={-size * 0.45} y={-size * 0.45} width={size * 0.9} height={size * 0.9} rx={size * 0.18} fill="#FFFFFF" stroke={PURPLE} strokeWidth={4} />
      <text textAnchor="middle" dy="0.35em" fontSize={size * (String(text).length > 2 ? 0.34 : 0.46)} fontWeight={700} fill={INK}>
        {text}
      </text>
    </g>
  )
/** A row of number cells; null is the empty one to fill. */
export const stripArt =
  (cells: (number | null)[]): Art =>
  (s) => {
    const c = s / cells.length
    return (
      <g>
        {cells.map((v, i) => (
          <g key={i} transform={`translate(${(i - (cells.length - 1) / 2) * c} 0)`}>
            <rect x={-c * 0.46} y={-c * 0.46} width={c * 0.92} height={c * 0.92} rx={c * 0.16} fill={v === null ? '#FEF3DC' : '#FFFFFF'} stroke={v === null ? SUN : '#DED9EE'} strokeWidth={3} strokeDasharray={v === null ? '8 6' : undefined} />
            {v === null ? null : (
              <text textAnchor="middle" dy="0.35em" fontSize={c * (String(v).length > 2 ? 0.3 : 0.4)} fontWeight={700} fill={INK}>
                {v}
              </text>
            )}
          </g>
        ))}
      </g>
    )
  }
const crate: Art = (s) => (
  <g>
    <rect x={-s * 0.5} y={-s * 0.32} width={s} height={s * 0.64} rx={s * 0.08} fill={SUN} fillOpacity={0.3} stroke={SUN} strokeWidth={5} />
    <path d={`M${-s * 0.5} ${-s * 0.1} H${s * 0.5} M${-s * 0.5} ${s * 0.12} H${s * 0.5}`} stroke={SUN} strokeWidth={4} />
  </g>
)
const spot: Art = (s) => <rect x={-s * 0.5} y={-s * 0.32} width={s} height={s * 0.64} rx={s * 0.08} fill="none" stroke="#DED9EE" strokeWidth={5} strokeDasharray="14 10" />

/** What the board does for each template and mode: drag/tap/draw modes the templates know. */
export const resolveMode = (form: StepSpec['form'], template: Template, wayMode: string): string => {
  const drag = template === 'drag' || (template === 'story' && wayMode === 'drag')
  const tap = template === 'tap' || (template === 'story' && wayMode === 'tap')
  if (drag) return form === 'cmp' ? 'match' : form === 'join' ? 'group' : 'sort'
  if (tap) return form === 'join' ? 'count' : form === 'qty' ? (template === 'tap' && wayMode === 'count' ? 'count' : 'build') : 'pick'
  return form === 'cmp' || form === 'seq' ? 'line' : wayMode === 'line' ? 'line' : 'ring'
}

const fill = (q: string, tok: Record<string, string | number>) => q.replace(/\{(\w+)\}/g, (_, k) => String(tok[k] ?? ''))
const split = (total: number, groups: number, r: () => number): number[] => {
  const out = Array<number>(groups).fill(1)
  for (let i = groups; i < total; i++) out[pickInt(r, 0, groups - 1)] += 1
  return out
}
const items = (id: string, n: number, prefix: string, extra: Partial<Obj> = {}, art: Art = thing(id)): Obj[] =>
  Array.from({ length: n }, (_, i) => ({ id: `${prefix}${i}`, art, label: `${nameOf(id).one} ${i + 1}`, ...extra }))
const numerals = (n: number, r: () => number): Tgt[] => shuffled(r, Array.from({ length: n }, (_, i) => ({ id: `t${i + 1}`, art: tile(i + 1), label: `number ${i + 1}` })))
const lineTo = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`o${i}`, `t${i + 1}`]))

/** Numbers for a seq turn: s is the number shown, ans the one that comes next (or before). */
const seqPicks = (spec: StepSpec, lv: number, r: () => number, count: number) => {
  const step = spec.step?.[lv] ?? 1
  const dir = spec.dir ?? 1
  const [lo, hi] = spec.n[lv]
  const pool: number[] = []
  for (let s = lo + step; s <= hi - step; s++) pool.push(s)
  const over = lv === 2 && step === 1 ? pool.filter((s) => s % 10 === (dir > 0 ? 9 : 0)) : []
  const from = over.length >= count ? over : pool.length >= count ? pool : [lo + step]
  const picked = shuffled(r, from).slice(0, count)
  return picked.map((s) => ({ s, ans: s + dir * step, prev: s - dir * step, step, dir }))
}

type Args = { spec: StepSpec; template: Template; wayMode: string; way: Way; lv: number; turn: number; seed: number }

/** One turn's objects. `lv` climbs 0 to 2 across the turns; the last turns are marked harder. */
export const makeRound = ({ spec, template, wayMode, way, lv, turn, seed }: Args): Made => {
  const r = mulberry32((Math.imul(seed | 0, 2654435761) ^ Math.imul(turn + 1, 40503)) >>> 0)
  const mode = resolveMode(spec.form, template, wayMode)
  const kind = template === 'story' ? (wayMode === 'tap' ? 'tap' : 'drag') : template
  const q = spec.q[way === 'A' ? 0 : way === 'B' ? 1 : 2]
  const harder = turn >= 3
  const [lo, hi] = spec.n[lv]
  const main = spec.things[0]
  const other = spec.things[1] ?? spec.things[0]
  const mn = nameOf(main)
  const N = pickInt(r, lo, hi)
  const done = (text: string) => ({ done: text, harder })

  // ---- order: one shelf of empty slots, the things in a mixed row (smallest goes first). One thing per way: A, B, C.
  if (spec.form === 'order') {
    const id = spec.things[way === 'A' ? 0 : way === 'B' ? 1 : 2] ?? main
    const scales = ORDER_SCALES[N] ?? ORDER_SCALES[3]
    const ranked = scales.map((sc, k) => ({ id: `o${k}`, group: `r${k}`, art: thing(id), grow: 1 + (sc - scales[0]) / (scales[scales.length - 1] - scales[0]) * 0.8 }))
    let mixed = shuffled(r, ranked)
    for (let k = 0; k < 20 && (mixed.every((o, i) => o.id === ranked[i].id) || mixed.every((o, i) => o.id === ranked[ranked.length - 1 - i].id)); k++) mixed = shuffled(r, ranked)
    return {
      items: mixed.map((o, i) => ({ ...o, label: `${nameOf(id).one} ${i + 1}` })),
      targets: ranked.map((o, k) => ({ id: `s${k}`, group: o.group, art: () => null, label: `spot ${k + 1}` })),
      q: fill(q, {}),
      ...done('Nice work!'),
    }
  }

  // ---- sort: each one with its own kind
  if (spec.form === 'sort') {
    const kinds = shuffled(r, spec.things).slice(0, lv + 2)
    if (kind === 'tap') {
      const odd = kinds[1]
      const list = [...items(kinds[0], 3 + lv, 'x'), ...items(odd, 1, 'y', { correct: true })]
      return { items: shuffled(r, list), q: fill(q, {}), ...done('That one is different.') }
    }
    const counts = split(N, kinds.length, r)
    const list = kinds.flatMap((k, ki) => items(k, counts[ki], `${k}-`, { group: k }))
    return { items: shuffled(r, list), targets: kinds.map((k) => ({ id: `k-${k}`, group: k, art: thing(k), label: `place for ${nameOf(k).many}`, scale: 1.4 })), q: fill(q, {}), ...done('All sorted!') }
  }

  // ---- cmp: two sets
  if (spec.form === 'cmp') {
    const d = lv === 0 ? pickInt(r, 2, 3) : lv === 1 ? pickInt(r, 1, 2) : 1
    const a = Math.max(2, N)
    const b = a - d >= 1 ? a - d : a + d
    const A = nameOf(spec.things[0])
    const B = nameOf(spec.things[1])
    const diff = Math.abs(a - b)
    const bigger = a > b ? A : B
    const said = `${diff} ${diff === 1 ? bigger.one : bigger.many} ${diff === 1 ? 'has' : 'have'} no partner. ${cap1(bigger.many)} have more!`
    const ia = items(A.id, a, 'a')
    if (kind === 'tap') {
      const mixed = shuffled(r, [...ia.map((o) => ({ ...o, correct: a > b })), ...items(B.id, b, 'b', { correct: b > a })])
      return { items: mixed, q: fill(q, {}), ...done(`${cap1(bigger.many)} have more!`) }
    }
    const ib = items(B.id, b, 'b')
    if (kind === 'draw') return { items: ia.map((o, i) => ({ ...o, id: `o${i}` })), targets: ib.map((o, i) => ({ id: `t${i}`, art: o.art, label: o.label })), q: fill(q, {}), ...done(said) }
    return { items: ia, targets: ib.map((o) => ({ id: o.id, art: o.art, label: o.label })), q: fill(q, {}), ...done(said) }
  }

  // ---- seq: the next number (or the one before)
  if (spec.form === 'seq') {
    const jump = (spec.step?.[lv] ?? 1) * (spec.dir ?? 1)
    const j = `${Math.abs(jump)} ${jump > 0 ? 'more' : 'less'}`
    if (kind === 'tap') {
      const [p] = seqPicks(spec, lv, r, 1)
      const near = [p.ans + 1, p.ans - 1, p.ans + p.step, p.ans - p.step, p.ans + 10].filter((v, i, all) => v >= 0 && v !== p.ans && all.indexOf(v) === i)
      const opts = shuffled(r, [p.ans, ...shuffled(r, near).slice(0, lv === 0 ? 2 : 3)])
      return { items: opts.map((v) => ({ id: `n${v}`, art: tile(v), label: String(v), correct: v === p.ans })), strip: [p.prev, p.s, null], q: fill(q, { j }), ...done(`${p.s}, then ${p.ans}.`) }
    }
    const ps = seqPicks(spec, lv, r, kind === 'draw' ? 3 + lv : 3)
    if (kind === 'draw') {
      const outs = shuffled(r, ps.map((p, i) => ({ id: `t${i}`, p })))
      return {
        items: ps.map((p, i) => ({ id: `o${i}`, art: tile(p.s), label: String(p.s) })),
        targets: outs.map(({ id, p }) => ({ id, art: tile(p.ans), label: String(p.ans) })),
        answer: Object.fromEntries(ps.map((_, i) => [`o${i}`, `t${i}`])),
        q: fill(q, { j }),
        ...done(`${j}.`),
      }
    }
    return {
      items: shuffled(r, ps.map((p, i) => ({ id: `n${i}`, art: tile(p.ans), label: String(p.ans), group: `g${i}` }))),
      targets: ps.map((p, i) => ({ id: `h${i}`, group: `g${i}`, scale: 2, art: stripArt([p.prev, p.s, null]), label: `after ${p.s}` })),
      q: fill(q, { j }),
      ...done('Right on.'),
    }
  }

  // ---- join: groups put together
  if (spec.form === 'join') {
    const parts = split(N, spec.groups ?? 2, r)
    const list = parts.flatMap((n, g) => items(spec.things[g], n, `g${g}-`, { correct: true }))
    const sum = `${parts.join(' and ')} make ${N}.`
    if (kind === 'draw' && mode === 'line') return { items: list.map((o, i) => ({ ...o, id: `o${i}` })), targets: numerals(list.length, r), answer: lineTo(list.length), q: fill(q, {}), ...done(sum) }
    if (kind === 'draw') return { items: list, q: fill(q, {}), ...done(sum) }
    if (kind === 'tap') return { items: list, q: fill(q, {}), ...done(sum) }
    return { items: list, targets: [{ id: 'yard', art: spot, scale: 3, label: 'together' }], q: fill(q, {}), ...done(sum) }
  }

  // ---- qty / take / parts: one kind, a few of another, or some crossed out
  const e = 2 + lv
  const tok = { n: N, t: mn.many, a: N }
  if (spec.form === 'qty') {
    if (kind === 'draw' && mode === 'line') {
      const m = Math.min(N, 8)
      return { items: items(main, m, 'o'), targets: numerals(m, r), answer: lineTo(m), q: fill(q, tok), ...done(`${m} ${mn.many}.`) }
    }
    if (kind === 'draw') {
      const m = Math.min(N, 10)
      const mine = items(main, m, 'm', { correct: true })
      const rest = items(other, e, 'x')
      return { items: r() < 0.5 ? [...mine, ...rest] : [...rest, ...mine], q: fill(q, { ...tok, n: m }), ...done(`${m} ${mn.many}.`) }
    }
    if (kind === 'tap') {
      if (mode === 'count') return { items: items(main, N, 'c'), q: fill(q, tok), ...done(`${N} ${mn.many}.`) }
      return { items: items(main, N + e, 'c'), answer: N, q: fill(q, tok), ...done(`${N} ${mn.many}!`) }
    }
    const list = [...items(main, N, 'i', { group: 'in' }), ...items(main, e, 'j', { group: 'out' })]
    return { items: list, targets: [{ id: 'in', group: 'in', art: crate, scale: 2, label: 'crate' }, { id: 'out', group: 'out', art: spot, scale: 2, label: 'leave here' }], cap: { in: N, out: e }, q: fill(q, tok), ...done(`${N} ${mn.many} in the crate!`) }
  }

  if (spec.form === 'take') {
    const P = N
    const k = lv === 0 ? pickInt(r, 1, Math.min(2, P - 1)) : lv === 1 ? pickInt(r, 1, Math.min(3, P - 1)) : pickInt(r, 2, P - 1)
    const left = P - k
    const t2 = { ...tok, a: k }
    const said = `${left} left.`
    if (kind === 'draw' && mode === 'line') return { items: items(main, left, 'o'), targets: numerals(left, r), answer: lineTo(left), q: fill(q, t2), ...done(said) }
    if (kind === 'draw' || kind === 'tap') return { items: [...items(main, left, 'm', { correct: true }), ...items(main, k, 'x', {}, crossed(main))], q: fill(q, t2), ...done(said) }
    return {
      items: [...items(main, k, 'g', { group: 'gone' }), ...items(main, left, 's', { group: 'stay' })],
      targets: [{ id: 'gone', group: 'gone', art: spot, scale: 2, label: 'out the gate' }, { id: 'stay', group: 'stay', art: crate, scale: 2, label: 'stay here' }],
      cap: { gone: k, stay: left },
      q: fill(q, t2),
      ...done(said),
    }
  }

  // parts: a whole split in two
  const W = N
  const a = pickInt(r, 1, W - 1)
  const said = `${a} and ${W - a} make ${W}.`
  const t3 = { ...tok, a }
  if (kind === 'draw' && mode === 'line') return { items: items(main, W, 'o'), targets: numerals(W, r), answer: lineTo(W), q: fill(q, t3), ...done(said) }
  if (kind === 'draw' || kind === 'tap') return { items: [...items(main, a, 'm', { correct: true }), ...items(other, W - a, 'x')], q: fill(q, t3), ...done(said) }
  return {
    items: [...items(main, a, 'l', { group: 'left' }), ...items(main, W - a, 'r', { group: 'right' })],
    targets: [{ id: 'left', group: 'left', art: crate, scale: 2, label: 'here' }, { id: 'right', group: 'right', art: spot, scale: 2, label: 'there' }],
    cap: { left: a, right: W - a },
    q: fill(q, t3),
    ...done(said),
  }
}
