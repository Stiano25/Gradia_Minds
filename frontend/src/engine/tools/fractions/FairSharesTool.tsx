import { useMemo } from 'react'
import { ALL_MODES } from '../../core/modes'
import { fairScene, partId } from '../../packs/maths/fractions/fairShares'
import { frLevelOf } from '../../packs/maths/fractions/items'
import { FR_WHOLE_WORDS, frCap, frNumWord, frOne } from '../../packs/maths/fractions/shared'
import { Hit, Stage } from '../numberSense/art'
import { nextTarget, useSeed } from '../numberSense/parts'
import { NsFooter, ToolTitle, type NsToolProps } from '../numberSense/Shell'
import { useNsRun } from '../numberSense/useNsRun'
import { WordsLine } from '../groups/art'
import { SvgFrac, WholeArt, partShapes } from './art'
import { fracPicture } from './fracPicture'

const W = 100
const H = 58
const CX = 32
const CY = 29

/**
 * Fair shares of a whole. A chapati, an orange or a chocolate bar is cut into 2, 4 or 8 EQUAL parts (Grade 2: halves and quarters).
 *   Cut and shade: the whole is cut, the child touches one part to shade it, then says how many parts, what it is called and how it is written.
 *   Name the part: the cut whole has one part shaded; the child names it and writes it.
 * The whole (concrete), the shaded parts (picture), the fraction written stacked (symbol) and the words are on screen together.
 */
export const FairSharesTool = ({ task = 'cut_shade', n, grade = 2, seed = 1, toolLevel, modes = ALL_MODES, allowNew = true, autoStart = false, onNew, onEvent }: NsToolProps) => {
  const { sd, next } = useSeed(seed, onNew)
  const level = toolLevel ?? frLevelOf('fair_shares', task as never)
  const scene = useMemo(() => fairScene({ task, grade, level: toolLevel ?? undefined, seed: sd, n }), [task, grade, toolLevel, sd, n])
  const key = `fair_shares|${scene.task}|${grade}|${sd}|${scene.n}`
  const run = useNsRun({ steps: scene.steps, itemKey: key, seed: sd, representation: 'concrete', toolLevel: level, methodId: `fair_shares_${scene.task}`, modes, autoStart, onEvent })
  const target = nextTarget(run)
  const idOf = (id: string) => scene.steps.findIndex((s) => s.id === id)
  const cutTask = scene.task === 'cut_shade'
  const w = FR_WHOLE_WORDS[scene.whole]
  const r = 22

  // the cut shows once the intro is done (Cut and shade); a cut whole is there from the start (Name the part)
  const cutShown = !cutTask || run.idx < 0 || run.done > idOf('fr_intro')
  const cut = cutShown ? scene.cut : [24]
  const touched = run.hist.filter((id) => id.startsWith('p')).map((id) => Number(id.slice(1)))
  const shaded = cutTask ? touched.slice(-1) : [scene.shaded]
  const ring = cutShown && target && target.startsWith('p') ? Number(target.slice(1)) : null
  const counted = run.done > idOf('fr_how_many_parts')
  const named = run.done > idOf('fr_name')
  const written = run.done > idOf('fr_symbol')
  const shapes = useMemo(() => partShapes(scene.whole, scene.cut, CX, CY, r), [scene.whole, scene.cut, r])

  const words = [
    `${frCap(w.a)}${cutShown && counted ? ` cut into ${frNumWord(scene.n)} equal parts` : cutShown ? ' cut into equal parts' : ''}`,
    shaded.length > 0 ? (counted ? `one of ${frNumWord(scene.n)} equal parts is shaded` : 'one part is shaded') : '',
    named ? frOne(scene.n) : '',
  ]
    .filter(Boolean)
    .join('. ')

  return (
    <div className="space-y-3">
      <ToolTitle title={cutTask ? `Cut the ${w.name} into equal parts` : `Name the shaded part`} say={run.S.sayNow} />
      <WordsLine>{words}.</WordsLine>
      <Stage
        w={W}
        h={H}
        label={`${w.a}${cutShown ? ` cut into ${scene.n} equal parts` : ''}`}
        hits={
          cutTask && cutShown
            ? shapes.map((p, i) => <Hit key={partId(i)} w={W} h={H} x={p.x} y={p.y} size={Math.max(6, p.size)} label={`Part ${i + 1}`} onClick={() => run.onTap(partId(i))} refCb={run.refFor(partId(i))} disabled={!run.tapping} />)
            : undefined
        }
      >
        <WholeArt kind={scene.whole} cut={cut} shaded={cutShown ? shaded : []} ring={ring} cx={CX} cy={CY} r={r} />
        {written ? <SvgFrac x={78} y={27} num={1} den={scene.n} size={17} colour="#038A43" /> : <SvgFrac x={78} y={27} num="?" den="?" size={17} colour="#94A3B8" />}
        {cutShown && <text x={78} y={52} textAnchor="middle" fontSize={4.4} fontWeight={700} fill="#038A43" className="font-heading">{named ? frOne(scene.n) : ''}</text>}
      </Stage>
      <NsFooter run={run} modes={modes} allowNew={allowNew} onNew={next} renderPicture={fracPicture} />
    </div>
  )
}
