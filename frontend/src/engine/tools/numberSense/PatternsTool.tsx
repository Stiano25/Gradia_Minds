import { useMemo } from 'react'
import { ALL_MODES } from '../../core/modes'
import { patternScene } from '../../packs/maths/numberSense/patterns'
import { ladderLevelOf } from '../../packs/maths/numberSense/items'
import { numberToWords } from '../../packs/maths/placeValue/numbers'
import { INK, PURPLE, PieceAt, PieceChip, SUN, Stage } from './art'
import { useIsNonReader } from '../../core/childText'
import { useSeed } from './parts'
import { NsFooter, ToolTitle, type NsToolProps } from './Shell'
import { useNsRun } from './useNsRun'

/**
 * Patterns: what comes next? Three kinds of picture.
 * Pieces (AB, ABB, ABC with things or colours): the letters sit under the pieces; the child continues the pattern, fills
 * the empty place, or names the part that repeats.
 * Growing: stacks of blocks that grow by the same number each time, with the number under each stack.
 * Number: numbers that go up by the same step, with the hops drawn between them and the number words under them.
 */
export const PatternsTool = ({ task = 'pattern_continue', n, grade = 1, seed = 1, toolLevel, modes = ALL_MODES, allowNew = true, autoStart = false, onNew, onEvent }: NsToolProps) => {
  const { sd, next } = useSeed(seed, onNew)
  const level = toolLevel ?? ladderLevelOf('patterns', task as never)
  const scene = useMemo(() => patternScene({ task, grade, level, seed: sd, n }), [task, grade, level, sd, n])
  const key = `patterns|${scene.task}|${grade}|${sd}|${scene.kind}|${scene.letters}|${scene.step}|${scene.terms[0] ?? ''}`
  const run = useNsRun({
    steps: scene.steps,
    itemKey: key,
    seed: sd,
    representation: scene.kind === 'pieces' ? 'concrete' : 'pictorial',
    toolLevel: level,
    methodId: `patterns_${scene.task}`,
    modes,
    autoStart,
    onEvent,
  })
  const nonReader = useIsNonReader()
  const lastIdx = scene.steps.length - 1

  // a hidden place (piece or term) is filled once the step that fills it is done
  const filled = (place: number) => {
    const i = scene.steps.findIndex((s) => s.meta?.fills === place)
    return i >= 0 && run.done > i
  }
  const stepKnown = scene.kind !== 'pieces' && run.done >= 1
  const allDone = run.done >= scene.steps.length

  const renderPicture = (pic: string) => {
    const piece = scene.kinds[pic.slice(2)]
    return piece ? <PieceChip piece={piece} /> : null
  }

  let picture: React.ReactNode = null
  let h = 50
  let line = ''

  if (scene.kind === 'pieces') {
    const total = scene.seq.length
    const sp = Math.min(14, 90 / total)
    const x0 = (100 - (total - 1) * sp) / 2
    const size = sp * 0.8
    const len = scene.letters.length
    const unitDone = run.done >= lastIdx
    h = 50
    picture = (
      <>
        {scene.seq.map((p, i) => {
          const hidden = scene.hidden.includes(i) && !filled(i)
          const x = x0 + i * sp
          return (
            <g key={p.id}>
              {hidden ? (
                <>
                  <rect x={x - size / 2} y={22 - size / 2} width={size} height={size} rx={2} fill="#fff" stroke={SUN} strokeWidth={0.9} strokeDasharray="2 1.5" />
                  <text x={x} y={22 + 2.2} textAnchor="middle" fontSize={6} fontWeight={700} fill={PURPLE} className="font-encode">
                    ?
                  </text>
                </>
              ) : (
                <>
                  <PieceAt piece={p} x={x} y={22} size={size} />
                  <text x={x} y={40} textAnchor="middle" fontSize={5.5} fontWeight={700} fill={INK} className="font-encode">
                    {nonReader ? '' : scene.letters[i % len]}
                  </text>
                </>
              )}
            </g>
          )
        })}
        {unitDone && (
          <g aria-hidden>
            <line x1={x0 - size / 2} y1={45} x2={x0 + (len - 1) * sp + size / 2} y2={45} stroke={PURPLE} strokeWidth={1.1} />
            <line x1={x0 - size / 2} y1={43} x2={x0 - size / 2} y2={45} stroke={PURPLE} strokeWidth={1.1} />
            <line x1={x0 + (len - 1) * sp + size / 2} y1={43} x2={x0 + (len - 1) * sp + size / 2} y2={45} stroke={PURPLE} strokeWidth={1.1} />
          </g>
        )}
      </>
    )
    if (unitDone) line = `The part that repeats: ${scene.unitWords}.`
  } else if (scene.kind === 'grow') {
    const shown = scene.terms.map((t, i) => (i < 3 || filled(i) ? t : null))
    const maxT = Math.max(...scene.terms)
    const bs = Math.min(7, 38 / maxT)
    const base = 52
    h = 70
    picture = (
      <>
        <line x1={4} y1={base} x2={96} y2={base} stroke={INK} strokeWidth={0.6} />
        {scene.terms.map((_t, i) => {
          const x = 14 + i * 18
          const v = shown[i]
          return (
            <g key={i}>
              {v === null ? (
                <>
                  <rect x={x - 5} y={base - bs} width={10} height={bs} fill="#fff" stroke={SUN} strokeWidth={0.8} strokeDasharray="2 1.5" />
                  <text x={x} y={base - bs - 2} textAnchor="middle" fontSize={6} fontWeight={700} fill={PURPLE} className="font-encode">
                    ?
                  </text>
                </>
              ) : (
                Array.from({ length: v }, (_, k) => <rect key={k} x={x - 5} y={base - (k + 1) * bs} width={10} height={bs * 0.92} rx={0.6} fill={i % 2 ? '#8B73D1' : PURPLE} stroke="#fff" strokeWidth={0.3} />)
              )}
              <text x={x} y={base + 9} textAnchor="middle" fontSize={6.5} fontWeight={700} fill={INK} className="font-encode">
                {v === null ? '?' : v}
              </text>
              {stepKnown && i > 0 && shown[i] !== null && (
                <text x={x - 9} y={8} textAnchor="middle" fontSize={5} fontWeight={700} fill={PURPLE} className="font-encode">
                  +{scene.step}
                </text>
              )}
            </g>
          )
        })}
      </>
    )
    const known = shown.filter((v): v is number => v !== null)
    line = known.slice(-8).map((v) => numberToWords(v)).join(', ')
  } else {
    const shown = scene.terms.map((t, i) => (i < 3 || filled(i) ? t : null))
    h = 56
    picture = (
      <>
        <line x1={6} y1={46} x2={94} y2={46} stroke={INK} strokeWidth={0.6} />
        {scene.terms.map((_t, i) => {
          const x = 14 + i * 18
          const v = shown[i]
          return (
            <g key={i}>
              <circle cx={x} cy={46} r={1.3} fill={PURPLE} />
              <rect x={x - 7.5} y={24} width={15} height={12} rx={3} fill={v === null ? '#fff' : '#E7F9EE'} stroke={v === null ? SUN : PURPLE} strokeWidth={0.9} strokeDasharray={v === null ? '2 1.5' : undefined} />
              <text x={x} y={32.6} textAnchor="middle" fontSize={String(v ?? '?').length > 3 ? 4.8 : 6.2} fontWeight={700} fill={INK} className="font-encode">
                {v === null ? '?' : v}
              </text>
              {stepKnown && i > 0 && shown[i] !== null && (
                <g aria-hidden>
                  <path d={`M ${x - 18} 22 Q ${x - 9} 8 ${x} 22`} fill="none" stroke={SUN} strokeWidth={0.9} />
                  <text x={x - 9} y={11} textAnchor="middle" fontSize={5} fontWeight={700} fill={PURPLE} className="font-encode">
                    +{scene.step}
                  </text>
                </g>
              )}
            </g>
          )
        })}
      </>
    )
    const known = shown.filter((v): v is number => v !== null)
    line = known.slice(-8).map((v) => numberToWords(v)).join(', ')
  }

  const title =
    scene.kind === 'pieces' ? (allDone ? `The part that repeats: ${scene.letters}` : 'What comes next?') : scene.kind === 'grow' ? (stepKnown ? `Add ${scene.step} each time` : 'A growing pattern') : stepKnown ? `Count by ${scene.step}` : 'A number pattern'

  return (
    <div className="space-y-3">
      <ToolTitle title={title} say={run.S.sayNow} />
      <Stage w={100} h={h} label={scene.kind === 'pieces' ? 'A pattern of pieces' : scene.kind === 'grow' ? 'Stacks of blocks that grow' : 'A number pattern'}>
        {picture}
      </Stage>
      {line && !nonReader && <p className="font-lexend text-lg font-bold text-[var(--gradia-ink)]">{line.charAt(0).toUpperCase() + line.slice(1)}</p>}
      <NsFooter run={run} modes={modes} allowNew={allowNew} onNew={next} renderPicture={renderPicture} />
    </div>
  )
}
