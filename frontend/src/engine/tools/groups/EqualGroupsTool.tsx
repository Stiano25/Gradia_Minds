import { useMemo } from 'react'
import { ALL_MODES } from '../../core/modes'
import { equalGroupsScene, groupId, thingId } from '../../packs/maths/groups/equalGroups'
import { gpLevelOf } from '../../packs/maths/groups/items'
import { relationText } from '../../packs/maths/groups/shared'
import { Badge, GROUP_COLOURS, Hit, INK, Stage } from '../numberSense/art'
import { Ring, nextTarget, useSeed } from '../numberSense/parts'
import { NsFooter, ToolTitle, type NsToolProps } from '../numberSense/Shell'
import { useNsRun } from '../numberSense/useNsRun'
import { Glide, SumLine, WordsLine, groupLayout } from './art'

/**
 * Equal groups. Things sit in rings (groups).
 *   Are the groups equal? Touch each group to count it, then say yes or no, with the reason ("this group has 3, the others have 4").
 *   Make the groups equal: find the group with too many, pick up a thing and move it to the group that needs one more.
 *   Groups of (Grades 2 and 3): "3 groups of 4". Touch each group and count on (4, 8, 12), then say how many altogether.
 * The things, the numbers and the words (groups of, in each group, altogether) are on screen together. Grade 1 has no times sign.
 *
 * Show me (I do): the tool touches and moves things and says why. Let me try (we do): the next touch pulses and is outlined.
 * On my own (you do): nothing is pointed out until a miss.
 */
export const EqualGroupsTool = ({ task = 'groups_equal', n, b, grade = 1, seed = 1, toolLevel, modes = ALL_MODES, allowNew = true, autoStart = false, onNew, onEvent }: NsToolProps) => {
  const { sd, next } = useSeed(seed, onNew)
  const level = toolLevel ?? gpLevelOf('equal_groups', task as never)
  const scene = useMemo(() => equalGroupsScene({ task, grade, level, seed: sd, n, b }), [task, grade, level, sd, n, b])
  const key = `equal_groups|${scene.task}|${grade}|${sd}|${scene.n}|${scene.b}`
  const run = useNsRun({ steps: scene.steps, itemKey: key, seed: sd, representation: 'concrete', toolLevel: level, methodId: `equal_groups_${scene.task}`, modes, autoStart, onEvent })
  const target = nextTarget(run)
  const idOf = (id: string) => scene.steps.findIndex((s) => s.id === id)
  const make = scene.task === 'groups_make'
  const count = scene.task === 'groups_count'
  const maxSize = Math.max(...scene.sizes)
  const L = useMemo(() => groupLayout(scene.n, maxSize), [scene.n, maxSize])

  const fromIdx = idOf('eg_move_from')
  const toIdx = idOf('eg_move_to')
  const moved = make && run.done > toIdx
  const picked = make && run.done > fromIdx && !moved
  const sizesNow = scene.sizes.map((s) => (moved ? scene.b : s))
  const answeredAt = idOf(make ? 'group_equal_now' : count ? 'group_total' : 'group_equal')
  const answered = answeredAt >= 0 && run.done > answeredAt

  const counted = scene.sizes.map((_, i) => run.labels[groupId(i)]).filter((v) => v !== undefined).map(Number)
  const title = make
    ? relationText(sizesNow)
    : count
      ? `${scene.n} groups of ${scene.b}`
      : counted.length === 0
        ? 'Are the groups equal?'
        : `${relationText(counted)}${answered ? (scene.equal ? ' · equal' : ' · not equal') : ''}`
  const words = make
    ? moved
      ? `${scene.n} groups, ${scene.b} in each group`
      : `${scene.n} groups`
    : count
      ? `${scene.n} groups of ${scene.b}${answered ? `, ${scene.total} altogether` : ''}`
      : answered
        ? scene.equal
          ? `${scene.n} groups, ${scene.b} in each group`
          : 'Not the same in each group'
        : `${scene.n} groups`

  return (
    <div className="space-y-3">
      <ToolTitle title={title} say={run.S.sayNow} />
      <WordsLine>{words}.</WordsLine>
      <Stage
        w={L.w}
        h={L.h}
        label={`${scene.n} groups of ${scene.thing.many}`}
        hits={
          <>
            {L.centres.map((c, i) => (
              <Hit key={groupId(i)} w={L.w} h={L.h} x={c.x} y={c.y} size={L.r * 2} label={`Group ${i + 1}`} onClick={() => run.onTap(groupId(i))} refCb={run.refFor(groupId(i))} disabled={!run.tapping} />
            ))}
            {make &&
              scene.sizes.flatMap((size, g) =>
                Array.from({ length: size }, (_, k) => {
                  const p = L.slot(g, k)
                  return <Hit key={thingId(g, k)} w={L.w} h={L.h} x={p.x} y={p.y} size={L.size * 1.15} label={`${scene.thing.one} ${k + 1} in group ${g + 1}`} onClick={() => run.onTap(thingId(g, k))} refCb={run.refFor(thingId(g, k))} disabled={!run.tapping} />
                })
              )}
          </>
        }
      >
        {L.centres.map((c, i) => {
          const lit = run.labels[groupId(i)] !== undefined
          const colour = GROUP_COLOURS[i % GROUP_COLOURS.length]
          return (
            <g key={groupId(i)}>
              <circle cx={c.x} cy={c.y} r={L.r} fill={lit ? '#FFF4CF' : '#fff'} stroke={colour} strokeWidth={1.2} />
              {target === groupId(i) && <Ring x={c.x} y={c.y} r={L.r + 1.6} />}
              {run.labels[groupId(i)] !== undefined && <Badge x={c.x + L.r * 0.78} y={c.y - L.r * 0.78} text={run.labels[groupId(i)]} tone={count && i === scene.n - 1 ? 'sun' : 'green'} />}
              {make && (
                <text x={c.x} y={c.y + L.r + 6} textAnchor="middle" fontSize={5.4} fontWeight={700} fill={INK} className="font-heading">
                  {moved ? scene.b : scene.sizes[i]}
                </text>
              )}
            </g>
          )
        })}
        {scene.sizes.flatMap((size, g) =>
          Array.from({ length: size }, (_, k) => {
            const id = thingId(g, k)
            const p = L.slot(g, k)
            const isMoving = make && id === scene.moveId
            const dst = isMoving ? L.slot(scene.to, scene.sizes[scene.to]) : p
            return (
              <g key={id}>
                {target === id && <Ring x={p.x} y={p.y} r={L.size * 0.7} />}
                {isMoving && picked && <circle cx={p.x} cy={p.y} r={L.size * 0.66} fill="#FFF4CF" stroke="#FFC81E" strokeWidth={0.8} aria-hidden />}
                <Glide id={scene.thing.id} x={p.x} y={p.y} size={L.size} dx={dst.x - p.x} dy={dst.y - p.y} moved={isMoving && moved} />
              </g>
            )
          })
        )}
      </Stage>
      {count && <SumLine>{`${scene.n} × ${scene.b} = ${answered ? scene.total : '?'}`}</SumLine>}
      <NsFooter run={run} modes={modes} allowNew={allowNew} onNew={next} />
    </div>
  )
}
