import { useMemo } from 'react'
import type { ReactNode } from 'react'
import { ALL_MODES } from '../../core/modes'
import { ladderLevelOf } from '../../packs/maths/numberSense/items'
import { wordsScene } from '../../packs/maths/numberSense/words'
import { numberToWords } from '../../packs/maths/placeValue/numbers'
import { useIsNonReader } from '../../core/childText'
import { Stage } from './art'
import { NumberBlocks, ThingsGrid, gridSize, useSeed } from './parts'
import { NsFooter, ToolTitle, type NsToolProps } from './Shell'
import { useNsRun } from './useNsRun'

const Card = ({ label, shown, children }: { label: string; shown: boolean; children: ReactNode }) => {
  const nonReader = useIsNonReader()
  return (
  <div className={`flex min-h-32 flex-col justify-between gap-2 rounded-2xl border-2 p-3 ${shown ? 'border-[var(--gradia-green)] bg-white' : 'border-dashed border-slate-300 bg-slate-50'}`}>
    <p className={nonReader ? 'sr-only' : 'font-encode text-sm font-bold uppercase tracking-wide text-slate-500'}>{label}</p>
    <div className="flex flex-1 items-center justify-center text-center">{shown ? children : <span className="font-encode text-4xl font-bold text-[var(--gradia-ink)]">?</span>}</div>
  </div>
  )
}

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
  const showSet = run.done >= reveal.set
  const lastIdx = scene.steps.length - 1
  const sentenceOn = run.idx >= lastIdx || run.done >= scene.steps.length
  const otherOn = scene.other !== null && run.done >= 2
  const g = gridSize(scene.n)
  const title = showNumeral && showWord ? `${scene.n} · ${scene.word}` : showNumeral ? String(scene.n) : showWord ? scene.word : 'Number words'

  return (
    <div className="space-y-3">
      <ToolTitle title={title} say={run.S.sayNow} />
      <div className={`grid gap-3 ${reveal.set < 99 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
        {reveal.set < 99 && (
        <Card label={scene.useBlocks ? 'Tens and ones' : 'Things'} shown={showSet}>
          <Stage w={100} h={scene.useBlocks ? 44 : g.h} label={`${scene.n} ${scene.useBlocks ? 'as hundreds, tens and ones' : scene.thing.many}`}>
            {scene.useBlocks ? <NumberBlocks n={scene.n} /> : <ThingsGrid id={scene.thing.id} n={scene.n} />}
          </Stage>
        </Card>
        )}
        <Card label="Numeral" shown={showNumeral}>
          <span className="font-encode text-6xl font-bold text-[var(--gradia-ink)]">{scene.n}</span>
        </Card>
        <Card label="Word" shown={showWord}>
          <span className="font-encode text-3xl font-bold text-[var(--gradia-ink)]">{scene.word}</span>
        </Card>
      </div>
      {scene.mode === 'build' && (
        <div className="flex flex-wrap items-center gap-2" aria-label="The parts of the word">
          {scene.parts.map((p, i) => (
            <div key={i} className="flex flex-col items-center rounded-2xl border-2 border-[var(--gradia-green)] bg-white px-4 py-2">
              <span className="font-encode text-2xl font-bold text-[var(--gradia-ink)]">{p.text}</span>
              <span className="font-encode text-xl font-bold text-[var(--gradia-ink)]">{run.done >= p.at ? p.value : '?'}</span>
            </div>
          ))}
        </div>
      )}
      {scene.mode === 'build' && sentenceOn && <p className="font-encode text-xl font-bold text-[var(--gradia-ink)]">{scene.sentence}</p>}
      {otherOn && scene.other !== null && (
        <p className="font-encode text-xl font-bold text-[var(--gradia-ink)]">
          {scene.other} · {numberToWords(scene.other)}
        </p>
      )}
      <NsFooter run={run} modes={modes} allowNew={allowNew} onNew={next} />
    </div>
  )
}
