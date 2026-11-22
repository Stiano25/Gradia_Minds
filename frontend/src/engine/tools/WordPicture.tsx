import type { Representation } from '../core/types'
import { ThingArt } from '../components/ThingArt'
import type { Story } from '../packs/maths/storyMaker'
import type { Hot } from './wordProblemFlow'

/** How many real things or dots to draw in one group before a bar or a "+ more" takes over. */
const CAP = 10
const DOT_CAP = 20

type GroupProps = {
  n: number
  unknown: boolean
  thingId: string
  representation: Representation
  /** Draw this many of the last things crossed out (taking away). */
  crossed?: number
  leaving?: boolean
  hot: boolean
  scaleMax: number
  label: string
}

const Cross = () => (
  <svg viewBox="0 0 10 10" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
    <path d="M1 1l8 8M9 1l-8 8" stroke="#B45309" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
)

const GroupBox = ({ n, unknown, thingId, representation, crossed = 0, leaving, hot, scaleMax, label }: GroupProps) => {
  const frame = `rounded-2xl border-2 p-2 min-w-[4.5rem] transition-colors ${hot ? 'border-[var(--gradia-yellow)] bg-[var(--gradia-yellow)]/20 ring-4 ring-[var(--gradia-yellow)]/60' : leaving ? 'border-dashed border-[var(--gradia-green)]/50 bg-white' : 'border-[var(--gradia-green)]/30 bg-white'}`
  if (unknown) {
    return (
      <div className={`${frame} flex flex-col items-center justify-center`} aria-label={`${label}: not known yet`}>
        <span className="font-encode text-3xl font-bold text-[var(--gradia-ink)]">?</span>
        <span className="text-xs font-bold text-slate-500">{label}</span>
      </div>
    )
  }
  const shown = Math.min(n, representation === 'concrete' ? CAP : DOT_CAP)
  const useBar = representation === 'pictorial' && n > DOT_CAP
  return (
    <div className={`${frame} flex flex-col items-center gap-1`} aria-label={`${label}: ${n}`}>
      <span className="font-encode text-2xl font-bold text-[var(--gradia-ink)]">{n}</span>
      {useBar ? (
        <div className="h-5 w-24 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-[var(--gradia-green)]" style={{ width: `${Math.max(8, Math.round((n / scaleMax) * 100))}%` }} />
        </div>
      ) : (
        <div className="flex max-w-[11rem] flex-wrap justify-center gap-1">
          {Array.from({ length: shown }, (_, i) => {
            const isCrossed = crossed > 0 && n <= shown && i >= n - crossed
            return representation === 'concrete' ? (
              <span key={i} className={`relative inline-block h-8 w-8 ${isCrossed ? 'opacity-40' : ''}`}>
                <ThingArt id={thingId} decorative className="block h-full w-full" />
                {isCrossed ? <Cross /> : null}
              </span>
            ) : (
              <span key={i} className={`relative inline-block h-4 w-4 rounded-full ${isCrossed ? 'bg-slate-300' : 'bg-[var(--gradia-green)]'}`}>
                {isCrossed ? <Cross /> : null}
              </span>
            )
          })}
          {n > shown ? <span className="self-center text-sm font-bold text-slate-600">+{n - shown}</span> : null}
        </div>
      )}
    </div>
  )
}

const Sign = ({ text, hot }: { text: string; hot: boolean }) => (
  <span className={`flex h-10 w-10 items-center justify-center rounded-full font-encode text-2xl font-bold ${hot ? 'bg-[var(--gradia-yellow)] text-[var(--gradia-ink)] ring-4 ring-[var(--gradia-yellow)]/60' : 'text-[var(--gradia-ink)]'}`} aria-hidden>
    {text}
  </span>
)


/**
 * compare_bars: two rows side by side, the bigger group above the smaller one. The smaller row ends where its
 * group ends, and the gap (how many more) is drawn as a dashed piece on the end of it. Concrete uses the real
 * things for small groups; otherwise (and for pictures) bars.
 */
const CompareBars = ({ story, order, representation, hot, revealed }: { story: Story; order: string[]; representation: Representation; hot: Hot; revealed: boolean }) => {
  const [big, small, diff] = order
  const nb = story.numbers[big]
  const ns = story.numbers[small]
  const nd = story.numbers[diff]
  const gapUnknown = story.unknown === diff && !revealed
  const things = representation === 'concrete' && nb <= 12
  const lit = (role: string) => hot.roles.includes(role)
  const ring = 'ring-4 ring-[var(--gradia-yellow)]/60 bg-[var(--gradia-yellow)]/20'
  const pct = (n: number) => `${Math.max(6, Math.round((n / nb) * 100))}%`
  const label = (text: string, n: number | string) => (
    <span className="w-28 shrink-0 text-xs font-bold text-slate-600">
      {text} <span className="font-encode text-lg text-[var(--gradia-ink)]">{n}</span>
    </span>
  )
  const thingRow = (count: number, ghost = 0) => (
    <div className="flex flex-wrap gap-1">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="inline-block h-8 w-8">
          <ThingArt id={story.thingId} decorative className="block h-full w-full" />
        </span>
      ))}
      {Array.from({ length: ghost }, (_, i) => (
        <span key={`g${i}`} className="inline-block h-8 w-8 rounded-md border-2 border-dashed border-[var(--gradia-yellow)] opacity-60">
          <ThingArt id={story.thingId} decorative className="block h-full w-full" />
        </span>
      ))}
    </div>
  )
  return (
    <div className="space-y-2" role="img" aria-label="Two groups side by side. The bigger group is above. The gap is how many more it has.">
      <div className={`flex items-center gap-2 rounded-xl p-1 transition-colors ${lit(big) ? ring : ''}`}>
        {label('Bigger group', nb)}
        {things ? thingRow(nb) : <div className="h-8 rounded-lg bg-[var(--gradia-green)]" style={{ width: '100%' }} />}
      </div>
      <div className={`flex items-center gap-2 rounded-xl p-1 transition-colors ${lit(small) ? ring : ''}`}>
        {label('Smaller group', ns)}
        {things ? (
          thingRow(ns, gapUnknown ? 0 : nd)
        ) : (
          <div className="flex h-8 w-full">
            <div className="h-8 rounded-l-lg bg-[var(--gradia-green)]/60" style={{ width: pct(ns) }} />
            <div
              className={`flex h-8 items-center justify-center rounded-r-lg border-2 border-dashed border-[var(--gradia-yellow)] px-1 font-encode text-base font-bold text-[var(--gradia-ink)] ${lit(diff) || hot.sign ? ring : 'bg-white'}`}
              style={{ width: `${100 - Math.max(6, Math.round((ns / nb) * 100))}%` }}
            >
              {gapUnknown ? '?' : nd}
            </div>
          </div>
        )}
      </div>
      <p className={`rounded-lg px-2 py-1 text-sm font-bold ${lit(diff) ? ring : ''} text-[var(--gradia-ink)]`}>
        The gap: {gapUnknown ? 'how many more?' : `${nd} more`}
      </p>
    </div>
  )
}

/**
 * The picture for a story: join_groups, take_away, part_whole_bar, compare_bars, equal_groups or sharing. Concrete = the real things,
 * pictorial = dots and bars, abstract = no picture (the number sentence carries it).
 */
export const WordPicture = ({
  story,
  order,
  representation,
  hot,
  revealed,
}: {
  story: Story
  order: string[]
  representation: Representation
  hot: Hot
  /** Show the unknown group's real size (after the answer). */
  revealed: boolean
}) => {
  if (representation === 'abstract') return null
  const unknownRole = story.unknown === 'part' ? 'part2' : story.unknown
  const scaleMax = Math.max(...Object.values(story.numbers))
  const group = (role: string, label: string, extra: Partial<GroupProps> = {}) => (
    <GroupBox
      key={role}
      n={story.numbers[role]}
      unknown={role === unknownRole && !revealed}
      thingId={story.thingId}
      representation={representation}
      hot={hot.roles.includes(role)}
      scaleMax={scaleMax}
      label={label}
      {...extra}
    />
  )

  if (story.pictureModel === 'part_whole_bar') {
    const [p1, p2, whole] = order
    const total = story.numbers[whole]
    const w1 = Math.min(75, Math.max(25, Math.round((story.numbers[p1] / total) * 100)))
    return (
      <div className="space-y-2" role="img" aria-label="A bar: two parts that make the whole">
        <div className={`rounded-2xl border-2 p-2 text-center transition-colors ${hot.roles.includes(whole) || hot.sign ? 'border-[var(--gradia-yellow)] bg-[var(--gradia-yellow)]/20 ring-4 ring-[var(--gradia-yellow)]/60' : 'border-[var(--gradia-green)]/40 bg-[var(--gradia-mint)]'}`}>
          <span className="text-xs font-bold text-slate-600">Whole </span>
          <span className="font-encode text-2xl font-bold text-[var(--gradia-ink)]">{whole === unknownRole && !revealed ? '?' : total}</span>
        </div>
        <div className="flex gap-2">
          <div style={{ width: `${w1}%` }}>{group(p1, 'Part')}</div>
          <div style={{ width: `${100 - w1}%` }}>{group(p2, 'Part')}</div>
        </div>
      </div>
    )
  }

  if (story.pictureModel === 'compare_bars') return <CompareBars story={story} order={order} representation={representation} hot={hot} revealed={revealed} />

  if (story.pictureModel === 'equal_groups') {
    const [gr, sz, tot] = order
    const ng = story.numbers[gr]
    const ns = story.numbers[sz]
    const totalUnknown = tot === unknownRole && !revealed
    const lit = (role: string) => hot.roles.includes(role)
    const ring = 'border-[var(--gradia-yellow)] bg-[var(--gradia-yellow)]/20 ring-4 ring-[var(--gradia-yellow)]/60'
    const things = representation === 'concrete' && ng * ns <= 40
    return (
      <div className="space-y-2" role="img" aria-label={`${ng} equal groups with ${ns} in each group`}>
        <div className={`flex flex-wrap items-start justify-center gap-2 rounded-2xl p-1 transition-colors ${lit(gr) ? 'ring-4 ring-[var(--gradia-yellow)]/60' : ''}`}>
          {Array.from({ length: ng }, (_, i) => (
            <div key={i} className={`flex max-w-[7.5rem] flex-wrap justify-center gap-0.5 rounded-2xl border-2 p-1.5 transition-colors ${lit(sz) ? ring : 'border-[var(--gradia-green)]/30 bg-white'}`}>
              {Array.from({ length: ns }, (_, j) =>
                things ? (
                  <span key={j} className="inline-block h-6 w-6">
                    <ThingArt id={story.thingId} decorative className="block h-full w-full" />
                  </span>
                ) : (
                  <span key={j} className="inline-block h-3.5 w-3.5 rounded-full bg-[var(--gradia-green)]" />
                )
              )}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className={`rounded-xl border-2 px-2 py-1 text-sm font-bold text-slate-600 ${lit(gr) ? ring : 'border-transparent'}`}>
            <span className="font-encode text-xl text-[var(--gradia-ink)]">{ng}</span> groups
          </span>
          <Sign text="×" hot={hot.sign} />
          <span className={`rounded-xl border-2 px-2 py-1 text-sm font-bold text-slate-600 ${lit(sz) ? ring : 'border-transparent'}`}>
            <span className="font-encode text-xl text-[var(--gradia-ink)]">{ns}</span> in each
          </span>
          <Sign text="=" hot={false} />
          <span className={`rounded-xl border-2 px-2 py-1 font-encode text-2xl font-bold text-[var(--gradia-ink)] ${lit(tot) ? ring : 'border-[var(--gradia-green)]/40 bg-[var(--gradia-mint)]'}`}>{totalUnknown ? '?' : story.numbers[tot]}</span>
        </div>
      </div>
    )
  }

  if (story.pictureModel === 'sharing') {
    // The total sits on top and is dealt onto the plates, one for each who shares. What each plate gets is the ? until it is answered.
    const [tot, gr, ea] = order
    const nt = story.numbers[tot]
    const ng = story.numbers[gr]
    const ne = story.numbers[ea]
    const eachUnknown = ea === unknownRole && !revealed
    const lit = (role: string) => hot.roles.includes(role)
    const ring = 'border-[var(--gradia-yellow)] bg-[var(--gradia-yellow)]/20 ring-4 ring-[var(--gradia-yellow)]/60'
    const things = representation === 'concrete' && nt <= 40
    const mark = (key: number, size: string) =>
      things ? (
        <span key={key} className={`inline-block ${size}`}>
          <ThingArt id={story.thingId} decorative className="block h-full w-full" />
        </span>
      ) : (
        <span key={key} className="inline-block h-3.5 w-3.5 rounded-full bg-[var(--gradia-green)]" />
      )
    return (
      <div className="space-y-2" role="img" aria-label={`${nt} shared equally among ${ng}, so each gets ${eachUnknown ? 'how many?' : ne}`}>
        <div className={`flex max-w-full flex-wrap justify-center gap-0.5 rounded-2xl border-2 p-1.5 transition-colors ${lit(tot) ? ring : 'border-[var(--gradia-green)]/30 bg-white'}`}>
          {Array.from({ length: nt }, (_, i) => mark(i, 'h-6 w-6'))}
        </div>
        <div className={`flex flex-wrap items-start justify-center gap-2 rounded-2xl p-1 transition-colors ${lit(gr) ? 'ring-4 ring-[var(--gradia-yellow)]/60' : ''}`}>
          {Array.from({ length: ng }, (_, i) => (
            <div key={i} className={`flex min-h-[3rem] min-w-[3.5rem] max-w-[7.5rem] flex-wrap items-center justify-center gap-0.5 rounded-full border-2 p-1.5 transition-colors ${lit(ea) ? ring : 'border-[var(--gradia-green)]/30 bg-white'}`}>
              {eachUnknown ? <span className="font-encode text-2xl font-bold text-[var(--gradia-ink)]">?</span> : Array.from({ length: ne }, (_, j) => mark(j, 'h-6 w-6'))}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className={`rounded-xl border-2 px-2 py-1 text-sm font-bold text-slate-600 ${lit(tot) ? ring : 'border-transparent'}`}>
            <span className="font-encode text-xl text-[var(--gradia-ink)]">{nt}</span> in all
          </span>
          <Sign text="÷" hot={hot.sign} />
          <span className={`rounded-xl border-2 px-2 py-1 text-sm font-bold text-slate-600 ${lit(gr) ? ring : 'border-transparent'}`}>
            <span className="font-encode text-xl text-[var(--gradia-ink)]">{ng}</span> shares
          </span>
          <Sign text="=" hot={false} />
          <span className={`rounded-xl border-2 px-2 py-1 font-encode text-2xl font-bold text-[var(--gradia-ink)] ${lit(ea) ? ring : 'border-[var(--gradia-green)]/40 bg-[var(--gradia-mint)]'}`}>{eachUnknown ? '?' : ne}</span>
        </div>
      </div>
    )
  }

  const take = story.pictureModel === 'take_away'
  const [start, change, result] = order
  return (
    <div className="flex flex-wrap items-center justify-center gap-2" role="img" aria-label={take ? 'A group, then some go away' : 'Two groups that join'}>
      {group(start, 'Start', take && story.numbers[change] <= CAP && story.numbers[start] <= CAP ? { crossed: story.numbers[change] } : {})}
      <Sign text={take ? '−' : '+'} hot={hot.sign} />
      {group(change, take ? 'Go away' : 'More', { leaving: take })}
      <Sign text="=" hot={false} />
      {group(result, take ? 'Left' : 'In all')}
    </div>
  )
}

/** Tiny picture for a picture choice. */
export const ModelIcon = ({ model }: { model: string }) => {
  const c = '#038A43'
  if (model === 'compare_bars')
    return (
      <svg viewBox="0 0 64 40" className="h-10 w-16" aria-hidden>
        <rect x="4" y="6" width="56" height="11" rx="3" fill={c} />
        <rect x="4" y="23" width="34" height="11" rx="3" fill="#CBD5E1" />
        <rect x="40" y="23" width="20" height="11" rx="3" fill="#fff" stroke="#FFC81E" strokeWidth="2" strokeDasharray="4 2" />
      </svg>
    )
  if (model === 'part_whole_bar')
    return (
      <svg viewBox="0 0 64 40" className="h-10 w-16" aria-hidden>
        <rect x="4" y="4" width="56" height="12" rx="3" fill="#E9E3F7" stroke={c} strokeWidth="2" />
        <rect x="4" y="22" width="34" height="14" rx="3" fill="#fff" stroke={c} strokeWidth="2" />
        <rect x="40" y="22" width="20" height="14" rx="3" fill="#fff" stroke={c} strokeWidth="2" />
      </svg>
    )
  if (model === 'equal_groups')
    return (
      <svg viewBox="0 0 64 40" className="h-10 w-16" aria-hidden>
        {[4, 24, 44].map((x) => (
          <g key={x}>
            <rect x={x} y="8" width="16" height="24" rx="4" fill="#fff" stroke={c} strokeWidth="2" />
            <circle cx={x + 5} cy="16" r="2.5" fill={c} />
            <circle cx={x + 11} cy="16" r="2.5" fill={c} />
            <circle cx={x + 5} cy="24" r="2.5" fill={c} />
            <circle cx={x + 11} cy="24" r="2.5" fill={c} />
          </g>
        ))}
      </svg>
    )
  if (model === 'sharing')
    return (
      <svg viewBox="0 0 64 40" className="h-10 w-16" aria-hidden>
        {[10, 18, 26, 34].map((x) => (
          <circle key={x} cx={x + 6} cy="9" r="3" fill={c} />
        ))}
        {[4, 24, 44].map((x) => (
          <g key={x}>
            <ellipse cx={x + 8} cy="29" rx="9" ry="7" fill="#fff" stroke={c} strokeWidth="2" />
            <circle cx={x + 8} cy="29" r="2.5" fill="#FFC81E" />
          </g>
        ))}
      </svg>
    )
  if (model === 'take_away')
    return (
      <svg viewBox="0 0 64 40" className="h-10 w-16" aria-hidden>
        {[10, 24, 38].map((x) => (
          <circle key={x} cx={x} cy="20" r="6" fill={c} />
        ))}
        <circle cx="54" cy="20" r="6" fill="#CBD5E1" />
        <path d="M49 15l10 10M59 15l-10 10" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    )
  return (
    <svg viewBox="0 0 64 40" className="h-10 w-16" aria-hidden>
      {[8, 20].map((x) => (
        <circle key={x} cx={x} cy="20" r="6" fill={c} />
      ))}
      <path d="M30 20h8m-3-3l3 3-3 3" stroke={c} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {[46, 58].map((x) => (
        <circle key={x} cx={x} cy="20" r="6" fill="#FFC81E" />
      ))}
    </svg>
  )
}

/** Tiny picture for a word-bank picture cue. */
export const CueIcon = ({ cue }: { cue: string }) => {
  const c = '#038A43'
  const dots = (xs: number[], fill = c) => xs.map((x) => <circle key={x} cx={x} cy="20" r="6" fill={fill} />)
  let body
  if (cue === 'groups_merge') body = <>{dots([8, 20])}<path d="M30 20h8m-3-3l3 3-3 3" stroke={c} strokeWidth="2.5" fill="none" strokeLinecap="round" /><rect x="42" y="10" width="20" height="20" rx="6" fill="#FDECC8" stroke="#FFC81E" strokeWidth="2" /></>
  else if (cue === 'group_grows') body = <>{dots([8, 22, 36])}<circle cx="52" cy="20" r="6" fill="#FFC81E" /></>
  else if (cue === 'group_shrinks') body = <>{dots([8, 22, 36])}</>
  else if (cue === 'cross_out') body = <>{dots([10, 24, 38])}<circle cx="54" cy="20" r="6" fill="#CBD5E1" /><path d="M49 15l10 10M59 15l-10 10" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" /></>
  else if (cue === 'equal_groups') body = <>{[4, 24, 44].map((x) => <g key={x}><rect x={x} y="8" width="16" height="24" rx="4" fill="#fff" stroke={c} strokeWidth="2" /><circle cx={x + 5} cy="16" r="2.5" fill={c} /><circle cx={x + 11} cy="16" r="2.5" fill={c} /><circle cx={x + 5} cy="24" r="2.5" fill={c} /><circle cx={x + 11} cy="24" r="2.5" fill={c} /></g>)}</>
  else if (cue === 'sharing') body = <>{[8, 24, 40].map((x) => <circle key={x} cx={x + 8} cy="8" r="3" fill={c} />)}{[4, 24, 44].map((x) => <g key={x}><ellipse cx={x + 8} cy="28" rx="9" ry="7" fill="#fff" stroke={c} strokeWidth="2" /><circle cx={x + 8} cy="28" r="2.5" fill="#FFC81E" /></g>)}</>
  else if (cue === 'compare_gap') body = <><rect x="4" y="8" width="56" height="9" rx="3" fill={c} /><rect x="4" y="23" width="34" height="9" rx="3" fill="#CBD5E1" /></>
  else if (cue === 'bar_part') body = <><rect x="4" y="12" width="34" height="16" rx="3" fill="#FFC81E" /><rect x="40" y="12" width="20" height="16" rx="3" fill="#fff" stroke={c} strokeWidth="2" /></>
  else if (cue === 'bar_part_other') body = <><rect x="4" y="12" width="34" height="16" rx="3" fill="#fff" stroke={c} strokeWidth="2" /><rect x="40" y="12" width="20" height="16" rx="3" fill="#FFC81E" /></>
  else body = <><rect x="4" y="12" width="56" height="16" rx="3" fill="#FDECC8" stroke="#FFC81E" strokeWidth="2" /></>
  return (
    <svg viewBox="0 0 64 40" className="h-10 w-16 shrink-0" aria-hidden>
      {body}
    </svg>
  )
}
