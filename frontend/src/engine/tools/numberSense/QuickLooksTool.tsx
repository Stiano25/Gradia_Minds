import { useMemo, useState } from 'react'
import { ALL_MODES } from '../../core/modes'
import { FLASH_MS, quickScene } from '../../packs/maths/numberSense/quickLooks'
import { ladderLevelOf } from '../../packs/maths/numberSense/items'
import { useIsNonReader } from '../../core/childText'
import { toolButtonQuiet } from '../events'
import { GROUP_COLOURS, INK, PURPLE, Stage } from './art'
import { NsFooter, ToolTitle, type NsToolProps } from './Shell'
import { useNsRun } from './useNsRun'

/**
 * Quick looks. A set of dots (a dice pattern, a ten frame or scattered dots) is flashed for about a second and a half.
 * The child says how many without counting. Then the set comes back with its groups marked ("3 and 2 make 5").
 *
 * Show me (I do): "Look fast. Do not count. Look for groups you know." The set flashes, the answer is shown with its
 * reason, and the groups are marked.
 * Let me try (we do): the set flashes, the child picks how many. A wrong pick says why and flashes the set again.
 * On my own (you do): the same with no words until a miss.
 */
export const QuickLooksTool = ({ task = 'look_dice', n, grade = 1, seed = 1, toolLevel, modes = ALL_MODES, allowNew = true, autoStart = false, onNew, onEvent }: NsToolProps) => {
  const nonReader = useIsNonReader()
  const [own, setOwn] = useState(seed)
  const sd = onNew ? seed : own
  const level = toolLevel ?? ladderLevelOf('quick_looks', task as never)
  const scene = useMemo(() => quickScene({ task, grade, level, seed: sd, n }), [task, grade, level, sd, n])
  const [again, setAgain] = useState(false)
  const key = `quick_looks|${scene.task}|${grade}|${sd}|${scene.n}`

  const run = useNsRun({
    steps: scene.steps,
    itemKey: key,
    seed: sd,
    representation: scene.layout === 'frame' ? 'pictorial' : 'concrete',
    toolLevel: level,
    methodId: `quick_looks_${scene.task}`,
    modes,
    autoStart,
    onEvent,
    onMiss: () => flashAgain(),
  })
  const { S } = run
  const flashAgain = () => {
    setAgain(true)
    S.later(() => setAgain(false), FLASH_MS)
  }

  const revealed = run.idx >= 2 || S.solved
  const flashing = run.mode !== 'idle' && run.idx === 0
  const visible = revealed || flashing || again
  const askOpen = run.idx === 1 && !!S.decision.active && !again && run.mode !== 'show'
  const { w, h } = scene
  const colour = (g: number) => (revealed ? GROUP_COLOURS[g % GROUP_COLOURS.length] : PURPLE)

  return (
    <div className="space-y-3">
      <ToolTitle title={revealed ? `${scene.n}: ${scene.groups.join(' + ')}` : 'Quick look'} say={S.sayNow} />
      <Stage w={w} h={h} label={visible ? `${scene.n} dots` : 'The dots are hidden'}>
        {scene.layout === 'frame' &&
          Array.from({ length: 10 }, (_, i) => (
            <rect key={i} x={10 + (i % 5) * 16} y={6 + Math.floor(i / 5) * 16} width={16} height={16} fill="#fff" stroke={INK} strokeWidth={0.9} />
          ))}
        {!visible && scene.layout !== 'frame' && (
          <g>
            <rect x={20} y={5} width={60} height={40} rx={6} fill="#E7F9EE" stroke={PURPLE} strokeWidth={0.9} strokeDasharray="3 2" />
            <text x={50} y={33} textAnchor="middle" fontSize={22} fontWeight={700} fill={PURPLE} className="font-encode">
              ?
            </text>
          </g>
        )}
        {!visible && scene.layout === 'frame' && (
          <text x={50} y={32} textAnchor="middle" fontSize={20} fontWeight={700} fill={PURPLE} className="font-encode">
            ?
          </text>
        )}
        {visible && scene.layout === 'dice' && scene.dice.map((d, i) => <rect key={i} x={d.x} y={d.y} width={d.size} height={d.size} rx={6} fill="#fff" stroke={INK} strokeWidth={1.1} />)}
        {visible && revealed && scene.layout === 'scatter' &&
          scene.groups.map((_, gi) => {
            const pts = scene.dots.filter((d) => d.g === gi)
            const x0 = Math.min(...pts.map((p) => p.x)) - 4.5
            const x1 = Math.max(...pts.map((p) => p.x)) + 4.5
            const y0 = Math.min(...pts.map((p) => p.y)) - 4.5
            const y1 = Math.max(...pts.map((p) => p.y)) + 4.5
            return <rect key={gi} x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={5} fill="none" stroke={colour(gi)} strokeWidth={0.9} strokeDasharray="2 1.5" />
          })}
        {visible && scene.dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={scene.layout === 'frame' ? 5.2 : 3.9} fill={colour(d.g)} stroke="#fff" strokeWidth={0.6} />)}
      </Stage>
      <NsFooter run={run} modes={modes} allowNew={allowNew} onNew={() => (onNew ? onNew() : setOwn((v) => v + 1))}>
        {askOpen && (
          <button type="button" onClick={flashAgain} aria-label="Look again" className={toolButtonQuiet}>
            {nonReader ? (
              <svg viewBox="0 0 24 24" className="mx-auto h-7 w-7" aria-hidden="true">
                <path d="M2 12 C6 5 18 5 22 12 C18 19 6 19 2 12 Z" fill="none" stroke="#05BE55" strokeWidth={2} strokeLinejoin="round" />
                <circle cx="12" cy="12" r="3.2" fill="#05BE55" />
              </svg>
            ) : (
              'Look again'
            )}
          </button>
        )}
      </NsFooter>
    </div>
  )
}
