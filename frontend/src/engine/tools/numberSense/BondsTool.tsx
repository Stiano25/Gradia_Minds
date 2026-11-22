import { useMemo } from 'react'
import { ALL_MODES } from '../../core/modes'
import { bondScene } from '../../packs/maths/numberSense/bonds'
import { ladderLevelOf } from '../../packs/maths/numberSense/items'
import { numberToWords } from '../../packs/maths/placeValue/numbers'
import { INK, PURPLE, SUN, Stage, ThingAt } from './art'
import { useIsNonReader } from '../../core/childText'
import { useSeed } from './parts'
import { NsFooter, ToolTitle, type NsToolProps } from './Shell'
import { useNsRun } from './useNsRun'

const CELL = 14
const X0 = 8
const Y0 = 8

/**
 * Number bonds: part and part make the whole. Things sit in a five frame (a whole of 5), a ten frame (up to 10) or two
 * ten frames (11 to 20); the first part is purple and the second part is gold. The bond diagram (whole on top, two parts
 * below) and the sum say the same thing, and the number words come with them once they are known.
 * The child finds the whole, finds the missing part (the empty places), or lists every way in order.
 */
export const BondsTool = ({ task = 'bond_whole', n, grade = 1, seed = 1, toolLevel, modes = ALL_MODES, allowNew = true, autoStart = false, onNew, onEvent }: NsToolProps) => {
  const { sd, next } = useSeed(seed, onNew)
  const level = toolLevel ?? ladderLevelOf('number_bonds', task as never)
  const scene = useMemo(() => bondScene({ task, grade, level, seed: sd, n }), [task, grade, level, sd, n])
  const key = `number_bonds|${scene.task}|${grade}|${sd}|${scene.whole}`
  const run = useNsRun({ steps: scene.steps, itemKey: key, seed: sd, representation: 'concrete', toolLevel: level, methodId: `number_bonds_${scene.task}`, modes, autoStart, onEvent })
  const nonReader = useIsNonReader()
  const { whole } = scene
  const ways = scene.task === 'bond_ways'

  // the asked steps in "all the ways", each with the row it fills
  const asked = scene.steps.map((s, i) => ({ i, row: s.meta?.row as number | undefined })).filter((a) => a.row !== undefined) as { i: number; row: number }[]
  const here = Math.max(run.idx, 0)
  const rowNow = ways ? (asked.find((a) => a.i >= here) ?? asked[asked.length - 1]) : null
  const answeredIdx = ways ? (rowNow ? rowNow.i : 0) : 1
  const answered = run.done > answeredIdx

  const A = ways ? (rowNow?.row ?? 2) : scene.partA
  const B = whole - A
  const hideWhole = scene.hide === 'whole' && !answered
  const hideB = (scene.hide === 'b' || ways) && !answered

  const cells = whole <= 5 ? 5 : whole <= 10 ? 10 : 20
  const rows = cells / 5
  const gap = cells > 10 ? 4 : 0
  const h = Math.max(66, Y0 + rows * CELL + gap + 10)
  const cellXY = (i: number) => {
    const r = Math.floor(i / 5)
    return { x: X0 + (i % 5) * CELL, y: Y0 + r * CELL + (r >= 2 ? gap : 0) }
  }
  const eq = ways ? `${A} + ${hideB ? '?' : B} = ${whole}` : scene.task === 'bond_missing' ? `${A} + ${hideB ? '?' : B} = ${whole}` : `${A} + ${B} = ${hideWhole ? '?' : whole}`
  const finished = run.done >= scene.steps.length
  const words = hideWhole || hideB ? '' : `${numberToWords(A)} and ${numberToWords(B)} make ${numberToWords(whole)}`

  const allWays = finished || run.idx >= scene.steps.length - 1
  const shownRows = ways ? (allWays ? scene.ways.length : 2 + asked.length) : 0

  return (
    <div className="space-y-3">
      <ToolTitle title={eq} say={run.S.sayNow} />
      {words && !nonReader && <p className="font-lexend text-lg font-bold capitalize text-[var(--gradia-ink)]">{words}.</p>}
      <Stage w={134} h={h} label={`${A} and ${hideB ? 'some more' : B} in a frame, and a bond diagram`}>
        {Array.from({ length: cells }, (_, i) => {
          const { x, y } = cellXY(i)
          const inA = i < A
          const inB = i >= A && i < whole
          const empty = inB && hideB
          return (
            <g key={i}>
              <rect x={x} y={y} width={CELL} height={CELL} fill={inA ? '#E7F9EE' : inB && !empty ? '#FFF3D6' : '#fff'} stroke={empty ? SUN : INK} strokeWidth={empty ? 0.9 : 0.7} strokeDasharray={empty ? '2 1.5' : undefined} />
              {inA && <ThingAt id={scene.thingA.id} x={x + CELL / 2} y={y + CELL / 2} size={11} />}
              {inB && !empty && <ThingAt id={scene.thingB.id} x={x + CELL / 2} y={y + CELL / 2} size={11} />}
            </g>
          )
        })}
        <line x1={100} y1={19} x2={92} y2={37} stroke={INK} strokeWidth={0.8} />
        <line x1={108} y1={19} x2={116} y2={37} stroke={INK} strokeWidth={0.8} />
        {[
          { x: 104, y: 13, text: hideWhole ? '?' : String(whole), fill: '#fff', stroke: PURPLE, label: 'whole', side: true },
          { x: 90, y: 45, text: String(A), fill: '#E7F9EE', stroke: PURPLE, label: 'part', side: false },
          { x: 118, y: 45, text: hideB ? '?' : String(B), fill: '#FFF3D6', stroke: SUN, label: 'part', side: false },
        ].map((c, i) => (
          <g key={i}>
            <circle cx={c.x} cy={c.y} r={8} fill={c.fill} stroke={c.stroke} strokeWidth={1.2} />
            <text x={c.x} y={c.y + 2.6} textAnchor="middle" fontSize={8} fontWeight={700} fill={INK} className="font-encode">
              {c.text}
            </text>
            <text x={c.side ? c.x + 11 : c.x} y={c.side ? c.y + 1.5 : c.y + 14} textAnchor={c.side ? 'start' : 'middle'} fontSize={4.4} fill={INK} className="font-lexend">
              {nonReader ? '' : c.label}
            </text>
          </g>
        ))}
      </Stage>
      {ways && (
        <div className="flex flex-wrap gap-2" aria-label="The ways so far">
          {scene.ways.slice(0, shownRows).map(([x, y], i) => {
            const open = i >= 2 && !allWays && !asked.some((a) => a.row === i && run.done > a.i)
            return (
              <span key={i} className="rounded-full border-2 border-[var(--gradia-green)] bg-white px-3 py-1 font-encode text-base font-bold text-[var(--gradia-ink)]">
                {x} + {open ? '?' : y}
              </span>
            )
          })}
        </div>
      )}
      <NsFooter run={run} modes={modes} allowNew={allowNew} onNew={next} />
    </div>
  )
}
