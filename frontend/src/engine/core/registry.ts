/**
 * Registry: packs register here, and catalog() lists everything the engine can teach as plain JSON
 * (every method, tool, story type, ladder level, representation, mode, routine step, word, setting),
 * each with the grades it fits. A lesson generator reads this; the engine never picks what to learn next.
 *
 * Mirrors backend/engine/core/registry.js. No imports of components, so the server copy can match.
 */
import { ALL_MODES, MODE_LABELS } from './modes'
import { HINT_RULES, REPRESENTATIONS, type RoutineStep } from './types'
import { WORD_LADDER } from './ladder'

type Grades = { grades: number[] }

export type PackMethod = { id: string; label: string; op: string; tool: string; grades: number[] }
export type PackTool = { id: string; label: string } & Grades

/** What a subject pack hands to the registry. */
export type Pack = {
  id: string
  label: string
  methods: PackMethod[]
  tools: PackTool[]
  /** Plain-data description of each story type (no templates). */
  storyTypes: ({ id: string } & Grades & Record<string, unknown>)[]
  wordBank: ({ id: string } & Grades & Record<string, unknown>)[]
  routine: (RoutineStep & Grades)[]
  /** Settings, names and things stories can use. */
  storySettings: Record<string, unknown>
}

export const createRegistry = () => {
  const packs: Pack[] = []
  return {
    register(pack: Pack) {
      if (!packs.some((p) => p.id === pack.id)) packs.push(pack)
    },
    packs: () => packs.slice(),
    catalog() {
      const tag = <T extends { id: string }>(pack: Pack, list: T[]) => list.map((x) => ({ ...x, pack: pack.id }))
      const gradeSet = new Set<number>()
      for (const p of packs) for (const m of p.methods) m.grades.forEach((g) => gradeSet.add(g))
      const allGrades = [...gradeSet].sort((a, b) => a - b)
      return {
        version: 1,
        packs: packs.map((p) => ({ id: p.id, label: p.label })),
        modes: ALL_MODES.map((id) => ({ id, label: MODE_LABELS[id], grades: allGrades })),
        representations: REPRESENTATIONS.map((r) => ({ ...r, grades: allGrades })),
        hintRules: HINT_RULES.map((r) => ({ ...r })),
        ladderLevels: WORD_LADDER.map((l) => ({ ...l })),
        routineSteps: packs.flatMap((p) => tag(p, p.routine)),
        methods: packs.flatMap((p) => tag(p, p.methods)),
        tools: packs.flatMap((p) => tag(p, p.tools)),
        storyTypes: packs.flatMap((p) => tag(p, p.storyTypes)),
        wordBank: packs.flatMap((p) => tag(p, p.wordBank)),
        storySettings: packs.map((p) => ({ pack: p.id, grades: allGrades, ...p.storySettings })),
      }
    },
  }
}

export const registry = createRegistry()
export type Catalog = ReturnType<ReturnType<typeof createRegistry>['catalog']>
