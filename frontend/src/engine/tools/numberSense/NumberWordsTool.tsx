import { useMemo } from 'react'
import type { ReactNode } from 'react'
import { ALL_MODES } from '../../core/modes'
import { ladderLevelOf } from '../../packs/maths/numberSense/items'
import { wordsScene } from '../../packs/maths/numberSense/words'
import { numberToWords } from '../../packs/maths/placeValue/numbers'
import { Badge, Hit, Stage, ThingAt } from './art'
import { Glow, NumberBlocks, Ring, ThingsGrid, gridPos, gridSize, nextTarget, useSeed } from './parts'
import { NsFooter, ToolTitle, type NsToolProps } from './Shell'
import { useNsRun } from './useNsRun'

const Card = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex min-h-24 flex-col justify-between gap-1 rounded-2xl border-2 border-brand-purple bg-white p-3">
    <p className="font-brand text-sm font-bold tracking-wide text-slate-500">{label}</p>
    <div className="flex flex-1 items-center justify-center text-center">{children}</div>
  </div>
)

/**
 * Number words. Three cards stay on screen together: the things (or tens and ones for big numbers), the numeral and the
 * word. A card with "?" is filled in as the child answers, so they always see how the three say the same number.
 * Match: from a set, a numeral or a word to the other two. Build: the word is split into parts, each with its value
 * (fourteen = four + teen = 10 + 4). Tricky: eleven, twelve, fifteen, and teen against ty (thirteen and thirty).
 */
export const NumberWordsTool = ({ task = 'words_match', n, grade = 1, seed = 1, toolLevel, modes = ALL_MODES, allowNew = true, autoStart = false, onNew, onEvent }: NsToolProps) => {
  const { sd, next } = useSeed(seed, onNew)
  const level = toolLevel ?? ladderLevelOf('number_words', task as never)
  const scene = useMemo(() => wordsScene({ task, grade, level, seed: sd, n }), [task, grade, level, sd, n])
  const key = `number_words|${scene.task}|${grade}|${sd}|${scene.n}`
  const run = useNsRun({ steps: scene.steps, itemKey: key, seed: sd, representation: scene.mode === 'match' ? 'concrete' : 'abstract', toolLevel: level, methodId: `number_words_${scene.task}`, modes, autoStart, onEvent })
  const { reveal } = scene
  const showNumeral = run.done >= reveal.numeral
  const showWord = run.done >= reveal.word
  const lastIdx = scene.steps.length - 1
  const sentenceOn = run.idx >= lastIdx || run.done >= scene.steps.length
  const otherOn = scene.other !== null && run.done >= 2
  const g = gridSize(scene.n)
  const target = nextTarget(run)
  const said = run.hist.length
  const counting = scene.ids.length > 0
  const title = showNumeral && showWord ? `${scene.n} · ${scene.word}` : showNumeral ? String(scene.n) : showWord ? scene.word : scene.ids.length ? (said === 0 ? 'Count them' : `${said} · ${numberToWords(said)}`) : 'Numbers and words'

  return (
    <div className="space-y-3">
      <ToolTitle title={title} say={run.S.sayNow} />
      {reveal.set < 99 && (
        <Stage
          bare
          w={g.w}
          h={scene.useBlocks ? 44 : g.h}
          label={`${scene.n} ${scene.useBlocks ? 'as hundreds, tens and ones' : scene.thing.many}`}
          hits={counting ? scene.ids.map((id, i) => {
            const { x, y } = gridPos(scene.n, i)
            return <Hit key={id} w={g.w} h={g.h} x={x} y={y} size={g.size * 1.2} label={`${scene.thing.one} ${i + 1}`} onClick={() => run.onTap(id)} refCb={run.refFor(id)} disabled={!run.tapping} />
          }) : undefined}
        >
          {scene.useBlocks ? (
            <NumberBlocks n={scene.n} />
          ) : counting ? (
            scene.ids.map((id, i) => {
              const { x, y } = gridPos(scene.n, i)
              const lit = run.hist.includes(id)
              return (
                <g key={id}>
                  {lit && <Glow x={x} y={y} r={g.size * 0.66} />}
                  <ThingAt id={scene.thing.id} x={x} y={y} size={g.size} />
                  {lit && run.labels[id] && <Badge x={x + g.size * 0.46} y={y - g.size * 0.46} text={run.labels[id]} tone={said >= scene.n && i === scene.n - 1 ? 'sun' : 'purple'} />}
                  {target === id && <Ring x={x} y={y} r={g.size * 0.72} />}
                </g>
              )
            })
          ) : (
            <ThingsGrid id={scene.thing.id} n={scene.n} />
          )}
        </Stage>
      )}
      {(showNumeral || showWord) && (
        <div className="grid grid-cols-2 gap-3">
          {showNumeral && (
            <Card label="Number">
              <span className="font-brand text-5xl font-bold text-brand-purple">{scene.n}</span>
            </Card>
          )}
          {showWord && (
            <Card label="Word">
              <span className="font-brand text-3xl font-bold text-brand-ink">{scene.word}</span>
            </Card>
          )}
        </div>
      )}
      {scene.mode === 'build' && (
        <div className="flex flex-wrap items-center gap-2" aria-label="The parts of the word">
          {scene.parts.map((p, i) => (
            <div key={i} className="flex flex-col items-center rounded-2xl border-2 border-brand-purple bg-white px-4 py-2">
              <span className="font-brand text-2xl font-bold text-brand-ink">{p.text}</span>
              <span className="font-brand text-xl font-bold text-brand-purple">{run.done >= p.at ? p.value : '?'}</span>
            </div>
          ))}
        </div>
      )}
      {scene.mode === 'build' && sentenceOn && <p className="font-brand text-xl font-bold text-brand-purple">{scene.sentence}</p>}
      {otherOn && scene.other !== null && (
        <p className="font-brand text-xl font-bold text-brand-ink">
          {scene.other} · {numberToWords(scene.other)}
        </p>
      )}
      <NsFooter bigOptions run={run} modes={modes} allowNew={allowNew} onNew={next} />
    </div>
  )
}
